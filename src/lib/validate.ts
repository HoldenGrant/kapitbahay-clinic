export class InputError extends Error {}

export function text(form: FormData, name: string, label: string, min: number, max: number) {
  const value = String(form.get(name) ?? "").trim();
  if (value.length < min) throw new InputError(min > 1 ? `${label} needs at least ${min} characters.` : `${label} is required.`);
  if (value.length > max) throw new InputError(`${label} must be ${max} characters or fewer.`);
  return value;
}

export const optionalText = (form: FormData, name: string, label: string, max: number) =>
  text(form, name, label, 0, max) || null;

export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export function email(form: FormData) {
  const value = text(form, "email", "Email", 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new InputError("Enter a valid email address.");
  return value;
}

export const MAX_PASSWORD_INPUT = 256; // longer than any real password; stops giant strings reaching Supabase

/** New passwords: at least 12 characters (counted as people see them, so an emoji is one), at most 72 BYTES (the bcrypt limit; accents and emoji take more than one). */
export function checkNewPassword(value: string) {
  if ([...value].length < 12 || new TextEncoder().encode(value).length > 72)
    throw new InputError("Use 12 to 72 bytes (about 70 characters; accented or emoji characters count extra).");
}

/** Self-service password change: current, new (see checkNewPassword, different), confirmation. */
export function passwordChange(form: FormData) {
  const current = String(form.get("current") ?? "");
  const next = String(form.get("password") ?? "");
  if (!current) throw new InputError("Enter your current password.");
  if (current.length > MAX_PASSWORD_INPUT) throw new InputError("Your current password is not correct.");
  checkNewPassword(next);
  if (next === current) throw new InputError("Choose a different password from your current one.");
  if (next !== form.get("confirm")) throw new InputError("The two passwords do not match.");
  return { current, next };
}

/** A real calendar date (YYYY-MM-DD) between 1900-01-02 and `max`. */
export function date(form: FormData, name: string, label: string, max: string) {
  const value = String(form.get(name) ?? "");
  const parsed = new Date(`${value}T00:00:00Z`);
  const real = /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
  if (!real || value <= "1900-01-01" || value > max) throw new InputError(`${label} is not a valid date.`);
  return value;
}

export function amount(form: FormData) {
  const value = String(form.get("amount") ?? "").trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value) || Number(value) <= 0)
    throw new InputError("Amount must be a positive number with up to 2 decimals.");
  return value;
}

/** A <input type="datetime-local"> value, read as Philippine time, in the future. */
export function futureManilaTime(form: FormData, name: string, now = Date.now()) {
  const value = String(form.get(name) ?? "");
  const parsed = new Date(`${value}:00+08:00`);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) || Number.isNaN(parsed.getTime()))
    throw new InputError("Choose a date and time.");
  if (parsed.getTime() <= now) throw new InputError("Choose a time in the future.");
  if (parsed.getTime() > now + 366 * 86_400_000) throw new InputError("Choose a time within the next year.");
  return parsed.toISOString();
}

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** File type from its first bytes; the name and browser-reported type are not trusted. */
export function sniffFile(bytes: Uint8Array) {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { mime: "application/pdf", ext: "pdf" };
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mime: "image/png", ext: "png" };
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg" };
  return null;
}
