import { chmodSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir, platform, arch } from "node:os";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const VERSION = "2.6.7";
const BASE_URL = process.env.DRKLLM_DOWNLOAD_BASE || "https://drkllm.com/downloads/releases";
const __dirname = dirname(fileURLToPath(import.meta.url));
const BIN_DIR = join(__dirname, ".native");

const TARGETS = {
  "darwin-arm64": {
    file: "drkllm-code-darwin-arm64.tar.gz",
    sha256: "72da91efedf9ba5b33aa73cf1e9b27d5a4e04e4d09e0c35f053bca9e75af6d2d",
    ext: "tar.gz",
    exe: "drk"
  },
  "darwin-x64": {
    file: "drkllm-code-darwin-x64.tar.gz",
    sha256: "3ae75677b8c5b6d820c48676ea9b0853255df211ae4b76c0010efb973f739893",
    ext: "tar.gz",
    exe: "drk"
  },
  "linux-x64": {
    file: "drkllm-code-linux-x64.tar.gz",
    sha256: "ebd6a528788d87526192d72e7170c9657215cf8776ea86697aa103e30026d12f",
    ext: "tar.gz",
    exe: "drk"
  },
  "win32-x64": {
    file: "drkllm-code-win32-x64.zip",
    sha256: "6fae62d663df8babb264695452d41306cc05156dd517d547c51dd8b33caec341",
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
