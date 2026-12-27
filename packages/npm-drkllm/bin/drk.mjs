#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir, platform } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const exe = platform() === "win32" ? "drk.exe" : "drk";
const candidates = [
  join(__dirname, "..", ".native", exe),
  join(homedir(), ".drkllm", "bin", exe)
];

const target = candidates.find(p => existsSync(p));
if (!target) {
  console.error("drk binary not found. Re-run `npm install -g drkllm` or visit https://drkllm.com/indir");
  process.exit(1);
}

const result = spawnSync(target, process.argv.slice(2), { stdio: "inherit" });
process.exit(result.status ?? 1);
