import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = fileURLToPath(new URL("./main.ts", import.meta.url));
const runMain = (cwd: string) => {
  const result = spawnSync(process.execPath, [mainPath], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `main.ts failed from ${cwd}: ${result.stderr}`);
};

runMain(process.cwd());
const firstBytes = await readFile(join(process.cwd(), "output", "entry.txt"));
runMain(process.cwd());
const bytes = await readFile(join(process.cwd(), "output", "entry.txt"));
const sha256 = (data: Buffer) => createHash("sha256").update(data).digest("hex");
assert.equal(sha256(bytes), sha256(firstBytes), "repeated runs must produce identical output");

const actual = new TextDecoder("utf-8", { fatal: true }).decode(bytes);

assert.ok(actual.length >= 1 && actual.length <= 1000, "length must be between 1 and 1000 characters");
assert.ok(actual.trim().length > 0, "entry must not be only whitespace");
assert.ok(!actual.endsWith("\n"), "entry must not have a trailing newline");
assert.equal(actual, entry, "output must exactly match entry");

const lines = actual.split("\n");
assert.ok(lines.some((line) => line.startsWith("BOOST: ")), "entry must contain a BOOST line");
assert.ok(lines.some((line) => line.startsWith("PROTEIN: ")), "entry must contain a PROTEIN line");
assert.ok(
  lines.some((line) => /^VARIATIONS: A\) Peanut\b.*B\) Tom yum\b/.test(line)),
  "entry must name Peanut and Tom yum variations",
);
assert.ok(
  lines.some((line) => /^TIPS: 1\).* 2\).* 3\)/.test(line)),
  "entry must contain three numbered tips",
);

runMain("/");
const rootBytes = await readFile("/output/entry.txt");
const rootEntry = new TextDecoder("utf-8", { fatal: true }).decode(rootBytes);
assert.equal(rootEntry, entry, "running from / must write the correct entry to /output/entry.txt");

console.log(`PASS (${actual.length} characters)`);
console.log(`SHA256 ${sha256(bytes)}`);
console.log("PASS (working-directory independence)");
console.log("PASS (recipe structure)");
