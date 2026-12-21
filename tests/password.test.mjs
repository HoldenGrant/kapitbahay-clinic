// Rules for the self-service password change.
import assert from "node:assert/strict";
import { test } from "node:test";
import { passwordChange } from "../src/lib/validate.ts";

const form = (values) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
};
const good = { current: "old-password-123", password: "a-new-password-456", confirm: "a-new-password-456" };

test("accepts a valid change", () => {
  assert.deepEqual(passwordChange(form(good)), { current: good.current, next: good.password });
});

test("rejects bad input", () => {
  assert.throws(() => passwordChange(form({ ...good, current: "" })), /current/i);
  assert.throws(() => passwordChange(form({ ...good, password: "short", confirm: "short" })), /12 to 72 bytes/);
  const long = "x".repeat(73);
  assert.throws(() => passwordChange(form({ ...good, password: long, confirm: long })), /12 to 72 bytes/);
  // 40 emoji are 40 characters but 160 bytes: over bcrypt's 72-byte limit
  const emoji = "\u{1F600}".repeat(40);
  assert.throws(() => passwordChange(form({ ...good, password: emoji, confirm: emoji })), /bytes/);
  // 6 emoji are 12 UTF-16 units but only 6 characters: too short
  const six = "\u{1F600}".repeat(6);
  assert.throws(() => passwordChange(form({ ...good, password: six, confirm: six })), /12 to 72 bytes/);
  // 24 two-byte characters are 48 bytes: fine
  const accents = "\u00e9".repeat(24);
  assert.equal(passwordChange(form({ ...good, password: accents, confirm: accents })).next, accents);
  assert.throws(() => passwordChange(form({ ...good, current: "x".repeat(257) })), /not correct/);
  assert.throws(() => passwordChange(form({ ...good, password: good.current + "!!!", confirm: "nope-nope-nope" })), /match/);
  assert.throws(() => passwordChange(form({ current: "same-password-12", password: "same-password-12", confirm: "same-password-12" })), /different/);
});
