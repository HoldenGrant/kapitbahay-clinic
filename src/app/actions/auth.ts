"use server";

import { createClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { run, type ActionState } from "@/lib/action";
import { getViewer, homeFor, requireRole } from "@/lib/auth";
import { clientIp, isServiceError, loginGuard, passwordChangeGuard, TOO_MANY } from "@/lib/rate-limit";
import { adminClient, isConfigured, userClient } from "@/lib/supabase";
import { checkNewPassword, email, InputError, MAX_PASSWORD_INPUT, passwordChange } from "@/lib/validate";

const CAPTCHA_MISSING = "Please complete the check below, then try again.";
const CAPTCHA_FAILED = "The check could not be verified. Please try again.";

/** The Turnstile token from the form. When the site key is set, a missing one is refused (not a password guess). */
function captchaToken(form: FormData): string | undefined {
  const token = form.get("cf-turnstile-response");
  const value = typeof token === "string" && token ? token : undefined;
  if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !value) throw new InputError(CAPTCHA_MISSING);
  return value;
}

const isCaptchaError = (e: { code?: string; message?: string }) => e.code === "captcha_failed" || /captcha/i.test(e.message ?? "");

export async function signIn(_: ActionState, form: FormData): Promise<ActionState> {
  const result = await run(async () => {
    if (!isConfigured()) throw new InputError("Sign-in is not configured yet.");
    const address = email(form);
    const token = captchaToken(form);
    const ip = clientIp(await headers());
    // Check and reserve an attempt before the slow call below, so parallel requests are counted.
    // The same answer whether or not the account exists.
    if (!loginGuard.tryReserve(address, ip)) throw new InputError(TOO_MANY);
    const password = String(form.get("password") ?? "");
    const wrong = new InputError("Email or password is incorrect, or too many attempts. Please try again.");
    if (password.length > MAX_PASSWORD_INPUT) throw wrong; // keeps its reservation
    let error;
    try {
      ({ error } = await (await userClient()).auth.signInWithPassword({ email: address, password, options: { captchaToken: token } }));
    } catch (e) {
      loginGuard.serviceError(address, ip);
      throw e;
    }
    if (error) {
      if (isCaptchaError(error)) {
        loginGuard.serviceError(address, ip); // not a password guess
        throw new InputError(CAPTCHA_FAILED);
      }
      // An outage is not a wrong password: give the attempt back.
      if (isServiceError(error)) {
        loginGuard.serviceError(address, ip);
        throw new InputError("Sign-in is temporarily unavailable. Please try again shortly.");
      }
      throw wrong; // keeps its reservation
    }
    loginGuard.succeed(address, ip);
    return {};
  });
  if (result.error) return result;

  const viewer = await getViewer();
  if (!viewer) {
    await (await userClient()).auth.signOut();
    return { error: "This account is not set up. Please ask the front desk." };
  }
  redirect(viewer.mustChangePassword ? "/change-password" : homeFor(viewer.role));
}

export async function signOut() {
  if (isConfigured()) await (await userClient()).auth.signOut();
  redirect("/login");
}

const PASSWORD_ERRORS: Record<string, string> = {
  same_password: "Choose a different password from your current one.",
  weak_password: "That password is too weak. Use a longer one that is hard to guess.",
  reauthentication_needed: "For your security, sign out, sign in again, then change your password.",
};

/** Ends every other login of this user (other browsers and devices); the current one stays. */
async function revokeOtherSessions(supabase: { auth: { signOut(o: { scope: "others" }): Promise<{ error: unknown }> } }) {
  const { error } = await supabase.auth.signOut({ scope: "others" });
  if (error) console.error("Could not end other sessions:", error instanceof Error ? error.message : "unknown");
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  // Documented exception to requireRole-first: this page is exactly for people who must change their password.
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.mustChangePassword) redirect(homeFor(viewer.role));

  const result = await run(async () => {
    const password = String(form.get("password") ?? "");
    checkNewPassword(password);
    if (password !== form.get("confirm")) throw new InputError("The two passwords do not match.");
    // Supabase refuses a password equal to the current (temporary) one.
    const { error } = await viewer.supabase.auth.updateUser({ password });
    if (error) {
      console.error("Password change failed:", error.code ?? error.status);
      throw new InputError(PASSWORD_ERRORS[error.code ?? ""] ?? "Your password could not be changed. Please try again.");
    }
    // Users cannot edit profiles themselves; the server clears the flag for them. One retry.
    let cleared = await adminClient(viewer.id).from("profiles").update({ must_change_password: false }).eq("id", viewer.id);
    if (cleared.error) cleared = await adminClient(viewer.id).from("profiles").update({ must_change_password: false }).eq("id", viewer.id);
    // Sessions opened with the old temporary password must not survive, whether or not the flag cleared.
    await revokeOtherSessions(viewer.supabase);
    if (cleared.error) {
      // The password HAS changed. Signing in with the new one lands on this page again, where any
      // password different from the current one finishes the job, so the account is never stranded.
      console.error("Password changed but could not clear must_change_password:", cleared.error.message);
      throw new InputError(
        "Your password was changed, but we could not finish setting up your account. Sign in again with your new password. If you are asked to choose a password again, you must choose one different from the password you just set (submitting the same one is refused), or ask the front desk.",
      );
    }
    return {};
  });
  if (result.error) return result;
  redirect(homeFor(viewer.role));
}

/** Self-service change for any signed-in user; asks for the current password again. */
export async function changeOwnPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireRole("patient", "staff", "doctor");
  return run(async () => {
    const { current, next } = passwordChange(form);
    const token = captchaToken(form);
    const who = `pw:${viewer.id}`;
    const ip = clientIp(await headers());
    if (!passwordChangeGuard.tryReserve(who, ip)) throw new InputError(TOO_MANY);

    // Check the current password on a throwaway client so this login's cookies stay untouched.
    const checker = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    let wrong;
    try {
      ({ error: wrong } = await checker.auth.signInWithPassword({ email: viewer.email, password: current, options: { captchaToken: token } }));
    } catch (e) {
      passwordChangeGuard.serviceError(who, ip);
      throw e;
    } finally {
      await checker.auth.signOut({ scope: "local" }).catch(() => {}); // do not leave a live session or refresh token behind
    }
    if (wrong) {
      if (isCaptchaError(wrong)) {
        passwordChangeGuard.serviceError(who, ip); // not a password guess
        throw new InputError(CAPTCHA_FAILED);
      }
      if (isServiceError(wrong)) {
        passwordChangeGuard.serviceError(who, ip);
        throw new InputError("Your password could not be checked right now. Please try again shortly.");
      }
      throw new InputError("Your current password is not correct.");
    }
    passwordChangeGuard.succeed(who, ip);

    const { error } = await viewer.supabase.auth.updateUser({ password: next });
    if (error) {
      console.error("Password change failed:", error.code ?? error.status);
      throw new InputError(PASSWORD_ERRORS[error.code ?? ""] ?? "Your password could not be changed. Please try again.");
    }
    await revokeOtherSessions(viewer.supabase);
    return { ok: "Your password has been changed. Other devices have been signed out." };
  });
}
