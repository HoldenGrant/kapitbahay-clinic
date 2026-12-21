// Static guard: every server action, signed-in page and route handler must check who is asking first.
// Everything under src/app is scanned except the public "(site)" group, so a new top-level folder
// cannot be skipped silently.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname;
const src = join(root, "src/app");

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(src).filter((f) => !relative(src, f).startsWith("(site)/"));

// Documented exceptions, each with its reason. Anything else must call requireRole first.
const EXCEPTIONS = {
  "actions/auth.ts#signIn": "anonymous visitors sign in",
  "actions/auth.ts#signOut": "ending a session needs no role",
  "actions/auth.ts#changePassword": "exists for people who must change their password; requireRole would redirect them in a loop, so it uses getViewer",
  "change-password/page.tsx#default": "same reason as changePassword",
};

const METHODS = "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS";
const FN = /export (?:default )?(?:async )?function (\w+)\s*\([^)]*\)[^{]*\{/g;
const ARROW = new RegExp(`export const (${METHODS})\\s*=\\s*(?:async\\s*)?\\([^)]*\\)[^{=]*=>\\s*\\{`, "g");
const ANY_CONST_HANDLER = new RegExp(`export const (?:${METHODS})\\b`, "g");

/** Exported functions with the first statement of each body. */
export function handlers(code) {
  const out = [];
  for (const re of [FN, ARROW]) {
    for (const m of code.matchAll(re)) {
      const rest = code.slice(m.index + m[0].length);
      const first = rest.split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("//"));
      const name = m[0].startsWith("export default") ? "default" : m[1];
      out.push({ name, first });
    }
  }
  return out;
}
const guarded = (first) => /requireRole\(/.test(first ?? "");

function check(file, code) {
  const rel = relative(src, file);
  const found = handlers(code);
  assert.ok(found.length > 0, `${rel}: no exported handler found`);
  const constHandlers = [...code.matchAll(ANY_CONST_HANDLER)].length;
  assert.equal(found.filter((h) => METHODS.split("|").includes(h.name)).length >= constHandlers, true, `${rel}: an exported handler is written in a form this test cannot read`);
  for (const { name, first } of found) {
    if (EXCEPTIONS[`${rel}#${name}`]) continue;
    assert.ok(guarded(first), `${rel}: ${name} must call requireRole first (found: ${first})`);
  }
  return found.length;
}

test("every server action calls requireRole first", () => {
  const actions = files.filter((f) => /\.tsx?$/.test(f) && /^\s*["']use server["']/.test(readFileSync(f, "utf8")));
  assert.ok(actions.length >= 3, "expected the actions files");
  for (const file of actions) check(file, readFileSync(file, "utf8"));
});

test("every signed-in page and route handler calls requireRole first", () => {
  const targets = files.filter((f) => /\/(page\.tsx|route\.ts)$/.test(f));
  let checked = 0;
  for (const file of targets) checked += check(file, readFileSync(file, "utf8"));
  assert.ok(targets.length >= 12 && checked >= 12, `only ${targets.length} files found`);
});

test("no server action file lives in the public group", () => {
  for (const f of walk(join(src, "(site)")).filter((f) => /\.tsx?$/.test(f)))
    assert.doesNotMatch(readFileSync(f, "utf8"), /^\s*["']use server["']/, relative(root, f));
});

test("the account page lets all three roles in", () => {
  assert.match(readFileSync(join(src, "account/password/page.tsx"), "utf8"), /requireRole\("patient", "staff", "doctor"\)/);
});

test("the guard reader understands arrow and sync handlers", () => {
  const ok = handlers('export const GET = async (req: Request) => {\n  await requireRole("staff");\n}');
  assert.deepEqual(ok.map((h) => [h.name, guarded(h.first)]), [["GET", true]]);
  const bad = handlers("export const POST = (req) => {\n  doThing();\n}");
  assert.deepEqual(bad.map((h) => [h.name, guarded(h.first)]), [["POST", false]]);
  const sync = handlers("export default function Page() {\n  return null;\n}");
  assert.deepEqual(sync.map((h) => [h.name, guarded(h.first)]), [["default", false]]);
});
