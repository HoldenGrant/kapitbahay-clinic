// Input checks used by the server actions.
import assert from "node:assert/strict";
import { test } from "node:test";
import { amount, date, futureManilaTime, sniffFile } from "../src/lib/validate.ts";

const form = (values) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
};

test("file type comes from the content, not the name", () => {
  assert.equal(sniffFile(new TextEncoder().encode("%PDF-1.7")).mime, "application/pdf");
  assert.equal(sniffFile(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])).mime, "image/jpeg");
  assert.equal(sniffFile(new TextEncoder().encode("<html><script>")), null);
  assert.equal(sniffFile(new Uint8Array()), null);
});

test("amounts, dates and appointment times are validated", () => {
  assert.equal(amount(form({ amount: "250.50" })), "250.50");
  for (const bad of ["0", "-1", "1e5", "1.234", "abc", ""]) assert.throws(() => amount(form({ amount: bad })), bad);
  assert.equal(date(form({ d: "2000-02-29" }), "d", "D", "2030-01-01"), "2000-02-29");
  for (const bad of ["2001-02-29", "1899-01-01", "2031-01-01", "x"]) assert.throws(() => date(form({ d: bad }), "d", "D", "2030-01-01"), bad);
  const now = Date.parse("2026-01-01T00:00:00Z");
  assert.equal(futureManilaTime(form({ t: "2026-01-02T09:00" }), "t", now), "2026-01-02T01:00:00.000Z");
  assert.throws(() => futureManilaTime(form({ t: "2025-12-31T09:00" }), "t", now));
});
