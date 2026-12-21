// Both password checks must send the Turnstile token to Supabase, or sign-in breaks once CAPTCHA is on.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const code = readFileSync(new URL("../src/app/actions/auth.ts", import.meta.url), "utf8");

test("signIn and changeOwnPassword pass captchaToken to signInWithPassword", () => {
  const calls = code.match(/signInWithPassword\([^;]*;/g) ?? [];
  assert.equal(calls.length, 2);
  for (const call of calls) assert.match(call, /options:\s*\{\s*captchaToken/);
});

test("a missing token is refused before the rate limit is charged", () => {
  const helper = code.indexOf("function captchaToken");
  assert.ok(helper > 0 && code.includes("cf-turnstile-response"));
  const sign = code.slice(code.indexOf("export async function signIn"));
  assert.ok(sign.indexOf("captchaToken(form)") < sign.indexOf("tryReserve"));
  const own = code.slice(code.indexOf("export async function changeOwnPassword"));
  assert.ok(own.indexOf("captchaToken(form)") < own.indexOf("tryReserve"));
});
