import { chmodSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir, platform, arch } from "node:os";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const VERSION = "2.7.2";
const BASE_URL = process.env.DRKLLM_DOWNLOAD_BASE || "https://drkllm.com/downloads/releases";
const __dirname = dirname(fileURLToPath(import.meta.url));
const BIN_DIR = join(__dirname, ".native");

const TARGETS = {
  "darwin-arm64": {
    file: "drkllm-code-darwin-arm64.tar.gz",
    sha256: "f2a3fd2ea5735d3812133a0923e78795b5df56fe37762e9ab47b90fa73ba7697",
    ext: "tar.gz",
    exe: "drk"
  },
  "darwin-x64": {
    file: "drkllm-code-darwin-x64.tar.gz",
    sha256: "a333a45cbebcffed8425974bdb5150aa8f2506d4e784c2ea1f4f81de357b3afc",
    ext: "tar.gz",
    exe: "drk"
  },
  "linux-x64": {
    file: "drkllm-code-linux-x64.tar.gz",
    sha256: "fdebf20e4124948ecd7a121daa5f6edb16899ac25cc59c7684afd6da5ce38abd",
    ext: "tar.gz",
    exe: "drk"
  },
  "win32-x64": {
    file: "drkllm-code-win32-x64.zip",
    sha256: "b280c4303ec687d1fe1632f206b81963f9ccbfcbae75417ea40402ec3054957c",
    ext: "zip",
    exe: "drk.exe"
  }
};

function resolveTarget() {
  const key = `${platform()}-${arch()}`;
  const target = TARGETS[key];
  if (!target) {
    console.warn(`[drkllm] Unsupported platform ${key}. Download manually from https://drkllm.com/indir`);
    return null;
  }
  return { key, ...target };
}

async function downloadFile(url, dest) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status} downloading ${url}`);
  await pipeline(res.body, createWriteStream(dest));
}

function sha256File(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

async function main() {
  const target = resolveTarget();
  if (!target) return;

  mkdirSync(BIN_DIR, { recursive: true });
  const finalBin = join(BIN_DIR, target.exe);
  if (existsSync(finalBin) && process.env.DRKLLM_FORCE_DOWNLOAD !== "1") return;

  const archivePath = join(BIN_DIR, target.file);
  const url = `${BASE_URL}/${target.file}`;
  console.log(`[drkllm] Downloading v${VERSION} (${target.key}) from ${url}...`);
  await downloadFile(url, archivePath);

  const actualHash = sha256File(archivePath);
  if (actualHash !== target.sha256) {
    rmSync(archivePath, { force: true });
    throw new Error(`SHA-256 mismatch! expected ${target.sha256}, got ${actualHash}`);
  }

  if (target.ext === "tar.gz") {
    execFileSync("tar", ["-xzf", archivePath, "-C", BIN_DIR]);
  } else {
    execFileSync("powershell", ["-NoProfile", "-Command", `Expand-Archive -Force '${archivePath}' '${BIN_DIR}'`]);
  }
  rmSync(archivePath, { force: true });

  // Locate extracted drk binary
  const candidate = [
    join(BIN_DIR, target.exe),
    join(BIN_DIR, "bin", target.exe),
    join(BIN_DIR, `cli-${target.key}`, "bin", target.exe)
  ].find(p => existsSync(p));

  if (candidate && candidate !== finalBin) {
    const dest = join(BIN_DIR, target.exe);
    if (platform() !== "win32") {
      execFileSync("cp", [candidate, dest]);
    } else {
      execFileSync("cmd", ["/c", "copy", "/Y", candidate, dest]);
    }
  }
  if (platform() !== "win32" && existsSync(finalBin)) {
    chmodSync(finalBin, 0o755);
  }
  // Also hint user if ~/.drkllm/bin exists
  const homeBin = join(homedir(), ".drkllm", "bin");
  console.log(`[drkllm] Installed drk v${VERSION} (SHA-256 verified). Run 'drk login' to connect (or check ${homeBin}).`);
}

main().catch(err => {
  console.error(`[drkllm] Install failed: ${err.message}`);
  process.exit(1);
});
