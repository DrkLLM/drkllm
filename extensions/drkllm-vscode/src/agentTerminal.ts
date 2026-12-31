import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as vscode from "vscode";
import type { AuthManager } from "./auth";

const TERMINAL_NAME = "DRKLLM Agent";

function isExecutable(filePath: string): boolean {
  try {
    fs.accessSync(filePath, process.platform === "win32" ? fs.constants.F_OK : fs.constants.X_OK);
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

export function resolveDrkBinary(): string | null {
  const envBin = process.env.DRKLLM_BIN?.trim();
  if (envBin && isExecutable(envBin)) return envBin;

  const home = os.homedir();
  const exeName = process.platform === "win32" ? "drk.exe" : "drk";
  const candidates = [
    path.join(home, ".drkllm", "bin", exeName),
    ...(process.platform === "darwin"
      ? [
          path.join(home, "Applications", "DRKLLM Studio.app", "Contents", "Resources", "drk-cli"),
          "/Applications/DRKLLM Studio.app/Contents/Resources/drk-cli"
        ]
      : [])
  ];

  for (const candidate of candidates) {
    if (isExecutable(candidate)) return candidate;
  }

  const pathEnv = process.env.PATH ?? "";
  const names = process.platform === "win32" ? ["drk.exe", "drkcode.cmd", "drk.cmd"] : ["drk", "drkcode"];
  for (const dir of pathEnv.split(path.delimiter)) {
    if (!dir) continue;
    for (const name of names) {
      const full = path.join(dir, name);
      if (isExecutable(full)) return full;
    }
  }

  return null;
}

function buildTerminalEnv(auth: AuthManager): Record<string, string> {
  const env: Record<string, string> = {
    DRKLLM_CALLER: "vscode"
  };
  const apiKey = auth.getApiKey();
  if (apiKey) {
    env.DRKLLM_API_KEY = apiKey;
  }
  return env;
}

function shellQuote(filePath: string): string {
  if (process.platform === "win32") {
    return `& "${filePath.replace(/"/g, '`"')}"`;
  }
  return `'${filePath.replace(/'/g, "'\\''")}'`;
}

export async function openDrkAgentTerminal(
  context: vscode.ExtensionContext,
  auth: AuthManager,
  forceNew = false
): Promise<vscode.Terminal | undefined> {
  if (!forceNew) {
    const existing = vscode.window.terminals.find(t => t.name === TERMINAL_NAME);
    if (existing) {
      existing.show();
      return existing;
    }
  }

  const binary = resolveDrkBinary();
  if (!binary) {
    const choice = await vscode.window.showInformationMessage(
      "DRKLLM Code (drk) CLI is not installed on this machine yet.",
      "Install DRKLLM Code (drk) Now",
      "Open Downloads Page"
    );
    if (choice === "Open Downloads Page") {
      await vscode.env.openExternal(vscode.Uri.parse("https://drkllm.com/indir"));
      return undefined;
    }
    if (choice !== "Install DRKLLM Code (drk) Now") {
      return undefined;
    }
    const terminal = vscode.window.createTerminal({
      name: TERMINAL_NAME,
      iconPath: vscode.Uri.joinPath(context.extensionUri, "media", "sidebar-icon.svg"),
      location: { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false },
      env: buildTerminalEnv(auth)
    });
    terminal.show();
    if (process.platform === "win32") {
      terminal.sendText("irm https://drkllm.com/install.ps1 | iex; drk");
    } else {
      terminal.sendText("curl -fsSL https://drkllm.com/install.sh | bash && \"$HOME/.drkllm/bin/drk\"");
    }
    return terminal;
  }

  const terminal = vscode.window.createTerminal({
    name: TERMINAL_NAME,
    iconPath: vscode.Uri.joinPath(context.extensionUri, "media", "sidebar-icon.svg"),
    location: { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false },
    env: buildTerminalEnv(auth)
  });
  terminal.show();
  terminal.sendText(shellQuote(binary));
  return terminal;
}

export function getActiveMention(): string | null {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return null;

  const doc = editor.document;
  const workspaceFolder = vscode.workspace.getWorkspaceFolder(doc.uri);
  const relPath = workspaceFolder ? vscode.workspace.asRelativePath(doc.uri) : path.basename(doc.fileName);
  let ref = `@${relPath}`;

  const sel = editor.selection;
  if (!sel.isEmpty) {
    const startLine = sel.start.line + 1;
    const endLine = sel.end.character === 0 && sel.end.line > sel.start.line ? sel.end.line : sel.end.line + 1;
    ref += startLine === endLine ? `#${startLine}` : `#${startLine}-${endLine}`;
  }
  return ref;
}

export async function sendActiveFileOrSelectionToDrk(
  context: vscode.ExtensionContext,
  auth: AuthManager
): Promise<void> {
  const ref = getActiveMention();
  if (!ref) {
    vscode.window.showWarningMessage("Open a file or select lines in the editor to send to drk.");
    return;
  }
  const existing = vscode.window.terminals.find(t => t.name === TERMINAL_NAME);
  const terminal = existing ?? (await openDrkAgentTerminal(context, auth, false));
  if (!terminal) return;

  terminal.show();
  if (existing) {
    terminal.sendText(`${ref} `, false);
  } else {
    setTimeout(() => {
      terminal.sendText(`${ref} `, false);
    }, 900);
  }
}
