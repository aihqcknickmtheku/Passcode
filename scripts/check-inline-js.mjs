import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const htmlPath = "index.html";
const html = readFileSync(htmlPath, "utf8");
const matches = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)];
const scripts = matches.filter(([, attrs, body]) => {
  if (/\\bsrc\\s*=/i.test(attrs)) return false;
  const type = attrs.match(/\\btype\\s*=\\s*["']?([^"'\\s>]+)/i)?.[1]?.toLowerCase();
  return !type || ["text/javascript", "application/javascript", "module"].includes(type);
});

if (!scripts.length) {
  console.error("No inline JavaScript blocks found in index.html; refusing to report a false pass.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "passcode-js-check-"));
let failed = false;
try {
  scripts.forEach(([, , source], index) => {
    const file = join(dir, `inline-${index + 1}.js`);
    writeFileSync(file, source);
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) {
      failed = true;
      console.error(`JavaScript block ${index + 1} has a syntax error:`);
      process.stderr.write(result.stderr || result.stdout || "node --check failed\\n");
    } else {
      console.log(`JavaScript block ${index + 1}: syntax OK`);
    }
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failed) process.exit(1);
console.log(`Checked ${scripts.length} inline JavaScript block(s) in ${htmlPath}.`);
