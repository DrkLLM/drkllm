import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as vscode from "vscode";
import type { AuthManager } from "./auth";
import { DEFAULT_MODEL_ID, normalizeBaseUrl } from "./client";

interface ContinueModelEntry {
  title: string;
  provider: string;
  model: string;
  apiBase: string;
  apiKey: string;
}

export async function configureExternalAgents(auth: AuthManager): Promise<void> {
  const apiKey = auth.getApiKey();
  if (!apiKey) {
    const pick = await vscode.window.showWarningMessage(
      "Sign in to DRKLLM first to sync your models with Continue / Cline / Roo Code.",
      "Sign In Now"
    );
    if (pick === "Sign In Now") {
      await auth.signInWithBrowser();
    }
    return;
  }

  const baseRoot = normalizeBaseUrl(
    vscode.workspace.getConfiguration("drkllm").get<string>("apiBaseUrl")
  );
  const apiBase = `${baseRoot}/v1`;
  const models = auth.getModels().slice(0, 8);
  const primaryModel = models[0]?.id ?? DEFAULT_MODEL_ID;

  const choice = await vscode.window.showInformationMessage(
    `Choose how to connect your DRKLLM models (${apiBase}) to external VS Code agents:`,
    { modal: true },
    "Auto-Write ~/.continue/config.json",
    "Copy Cline / Roo / Cursor Settings"
  );

  if (choice === "Copy Cline / Roo / Cursor Settings") {
    const snippet = [
      `Provider: OpenAI Compatible`,
      `Base URL: ${apiBase}`,
      `API Key: ${apiKey}`,
      `Model ID: ${primaryModel}`
    ].join("\n");
    await vscode.env.clipboard.writeText(snippet);
    vscode.window.showInformationMessage(
      "Copied OpenAI-Compatible config (Base URL + API Key + Model ID) to clipboard for Cline / Roo Code / Cursor."
    );
    return;
  }

  if (choice === "Auto-Write ~/.continue/config.json") {
    const continueDir = path.join(os.homedir(), ".continue");
    const configPath = path.join(continueDir, "config.json");
    let existing: Record<string, unknown> = {};
    if (fs.existsSync(configPath)) {
      try {
        existing = JSON.parse(fs.readFileSync(configPath, "utf8")) as Record<string, unknown>;
      } catch {
        existing = {};
      }
    } else {
      fs.mkdirSync(continueDir, { recursive: true });
    }

    const oldModels = Array.isArray(existing.models) ? (existing.models as ContinueModelEntry[]) : [];
    const filtered = oldModels.filter(m => !(m && typeof m === "object" && m.apiBase?.includes("drkllm.com")));
    const drkModels: ContinueModelEntry[] = (models.length > 0 ? models : [{ id: primaryModel, display_name: primaryModel }]).map(
      m => ({
        title: `DRKLLM · ${m.display_name || m.id}`,
        provider: "openai",
        model: m.id,
        apiBase,
        apiKey
      })
    );

    const nextConfig = {
      ...existing,
      models: [...drkModels, ...filtered]
    };
    fs.writeFileSync(configPath, JSON.stringify(nextConfig, null, 2), "utf8");
    vscode.window.showInformationMessage(
      `Synced ${drkModels.length} DRKLLM models into ~/.continue/config.json.`
    );
  }
}
