import os from "node:os";
import * as vscode from "vscode";
import { openDrkAgentTerminal, sendActiveFileOrSelectionToDrk } from "./agentTerminal";
import { AuthManager } from "./auth";
import { DrkllmChatViewProvider } from "./chatView";
import { DEFAULT_MODEL_ID, DrkllmClient } from "./client";
import { configureExternalAgents } from "./externalSync";
import { DrkllmInlineCompletionProvider } from "./inlineCompletion";
import { SPECIALIST_PERSONAS } from "./personas";

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const client = new DrkllmClient(() =>
    vscode.workspace.getConfiguration("drkllm").get<string>("apiBaseUrl", "https://api.drkllm.com")
  );
  const auth = new AuthManager(context, client);
  context.subscriptions.push(auth);

  const openTopUp = () => {
    void vscode.env.openExternal(vscode.Uri.parse("https://drkllm.com/panel"));
  };
  const runExternalSync = () => {
    void configureExternalAgents(auth);
  };

  const chatProvider = new DrkllmChatViewProvider(context, auth, client, openTopUp, runExternalSync);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(DrkllmChatViewProvider.viewType, chatProvider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );

  const inlineProvider = new DrkllmInlineCompletionProvider(auth, client);
  context.subscriptions.push(
    vscode.languages.registerInlineCompletionItemProvider({ pattern: "**" }, inlineProvider)
  );

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 95);
  statusBar.command = "drkllm.selectModel";
  context.subscriptions.push(statusBar);

  const updateStatusBar = () => {
    const cfg = vscode.workspace.getConfiguration("drkllm");
    const model = cfg.get<string>("defaultModel", DEFAULT_MODEL_ID);
    const inlineOn = cfg.get<boolean>("inlineCompletions.enabled", true);
    if (!auth.isAuthenticated()) {
      statusBar.text = "$(sign-in) DRKLLM: Sign In";
      statusBar.tooltip = "Click to connect 69+ Uncensored AI models via drkllm.com";
      statusBar.command = "drkllm.signIn";
    } else {
      const meta = auth.getAccountMeta();
      const shortModel = model.length > 26 ? `${model.slice(0, 24)}…` : model;
      const quota =
        meta && Number(meta.balanceUsd) > 0
          ? `$${meta.balanceUsd}`
          : meta && meta.freeLimit > 0
            ? `${meta.freeRemaining}/${meta.freeLimit} Free`
            : "Connected";
      statusBar.text = `$(sparkle) DRKLLM: ${shortModel} · ${quota}`;
      statusBar.tooltip = `Tier: ${meta?.tier ?? "FREE"} | Inline ghost-text: ${inlineOn ? "ON" : "OFF"} | Click to switch model`;
      statusBar.command = "drkllm.selectModel";
    }
    statusBar.show();
  };

  auth.onDidChange(updateStatusBar);
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration("drkllm")) {
        updateStatusBar();
        chatProvider.notifyConfigChanged();
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("drkllm.signIn", async () => {
      await auth.signInWithBrowser();
      await vscode.commands.executeCommand("drkllm.chatView.focus");
    }),
    vscode.commands.registerCommand("drkllm.pasteApiKey", async () => {
      await auth.connectApiKeyManual();
      await vscode.commands.executeCommand("drkllm.chatView.focus");
    }),
    vscode.commands.registerCommand("drkllm.signOut", async () => {
      await auth.signOut();
    }),
    vscode.commands.registerCommand("drkllm.openTopUp", openTopUp),
    vscode.commands.registerCommand("drkllm.configureExternalAgents", runExternalSync),
    vscode.commands.registerCommand("drkllm.backupToCloud", async () => {
      const apiKey = auth.getApiKey();
      if (!apiKey) {
        vscode.window.showWarningMessage("Sign in to DRKLLM first to back up your chat logs and config.");
        return;
      }
      const cfg = vscode.workspace.getConfiguration("drkllm");
      const safeConfig: Record<string, unknown> = {
        defaultModel: cfg.get<string>("defaultModel", DEFAULT_MODEL_ID),
        specialistMode: cfg.get<string>("specialistMode", "default"),
        inlineCompletionsEnabled: cfg.get<boolean>("inlineCompletions.enabled", true),
        apiBaseUrl: cfg.get<string>("apiBaseUrl", "https://api.drkllm.com")
      };
      const turns = chatProvider.getExportableTurns();
      try {
        const res = await client.pushCloudBackup(apiKey, {
          backup_key: `vscode:${os.hostname()}`.slice(0, 128),
          app_kind: "DRKLLM_VSCODE",
          app_label: "VS Code",
          app_version: "1.2.0",
          device_label: `${os.hostname()} (${process.platform}/${process.arch})`,
          config: safeConfig,
          sessions: turns.length
            ? [
                {
                  external_session_id: `vscode-chat-${os.hostname()}`,
                  title: turns.find(t => t.role === "user")?.content.slice(0, 64) || "VS Code Chat",
                  model_slug: cfg.get<string>("defaultModel", DEFAULT_MODEL_ID),
                  source_client: "DRKLLM_VSCODE",
                  source_label: "VS Code",
                  messages: turns
                }
              ]
            : []
        });
        vscode.window.showInformationMessage(
          `DRKLLM encrypted backup saved (${res.backup.session_count} chat(s), ${res.backup.message_count} messages + safe config).`
        );
      } catch (err) {
        vscode.window.showErrorMessage(`Backup failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }),
    vscode.commands.registerCommand("drkllm.restoreFromCloud", async () => {
      const apiKey = auth.getApiKey();
      if (!apiKey) {
        vscode.window.showWarningMessage("Sign in to DRKLLM first to restore a cloud backup.");
        return;
      }
      try {
        const { backups } = await client.listCloudBackups(apiKey);
        if (!backups.length) {
          vscode.window.showInformationMessage("No encrypted backups found on your drkllm.com account.");
          return;
        }
        const picked = await vscode.window.showQuickPick(
          backups.map(b => ({
            label: `${b.app_label} · v${b.app_version}`,
            description: `${b.session_count} chats · ${b.message_count} msgs · ${b.updated_at.slice(0, 16)}`,
            id: b.id
          })),
          { title: "DRKLLM — Select Encrypted Backup to Restore" }
        );
        if (!picked) return;
        const detail = await client.pullCloudBackup(apiKey, picked.id);
        const cfg = vscode.workspace.getConfiguration("drkllm");
        if (typeof detail.config.defaultModel === "string") {
          await cfg.update("defaultModel", detail.config.defaultModel, vscode.ConfigurationTarget.Global);
        }
        if (typeof detail.config.specialistMode === "string") {
          await cfg.update("specialistMode", detail.config.specialistMode, vscode.ConfigurationTarget.Global);
        }
        if (typeof detail.config.inlineCompletionsEnabled === "boolean") {
          await cfg.update("inlineCompletions.enabled", detail.config.inlineCompletionsEnabled, vscode.ConfigurationTarget.Global);
        }
        const firstSession = detail.sessions[0];
        if (firstSession?.messages.length) {
          chatProvider.restoreTurns(firstSession.messages);
          await vscode.commands.executeCommand("drkllm.chatView.focus");
        }
        vscode.window.showInformationMessage(`Restored backup from ${detail.backup.app_label}.`);
      } catch (err) {
        vscode.window.showErrorMessage(`Restore failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    }),
    vscode.commands.registerCommand("drkllm.openAgentTerminal", async () => {
      await openDrkAgentTerminal(context, auth, false);
    }),
    vscode.commands.registerCommand("drkllm.openNewAgentTerminal", async () => {
      await openDrkAgentTerminal(context, auth, true);
    }),
    vscode.commands.registerCommand("drkllm.sendSelectionToAgent", async () => {
      await sendActiveFileOrSelectionToDrk(context, auth);
    }),
    vscode.commands.registerCommand("drkllm.selectModel", async () => {
      const models = auth.getModels();
      if (!models.length) {
        await auth.refreshStateSilently();
      }
      const items = auth.getModels().map(m => ({
        label: m.display_name || m.id,
        description: `${m.required_tier} · $${m.input_usd_per_1m}/$${m.output_usd_per_1m} per 1M`,
        detail: `${m.id}${m.thinking ? " · reasoning" : ""}`,
        modelId: m.id
      }));
      if (!items.length) {
        vscode.window.showWarningMessage("No DRKLLM models loaded yet. Check your connection or sign in.");
        return;
      }
      const picked = await vscode.window.showQuickPick(items, {
        title: "DRKLLM — Switch Uncensored Model",
        placeHolder: "Search models (deepseek, qwen, glm, abliterated, uncensored...)",
        matchOnDescription: true,
        matchOnDetail: true
      });
      if (picked) {
        await vscode.workspace
          .getConfiguration("drkllm")
          .update("defaultModel", picked.modelId, vscode.ConfigurationTarget.Global);
        vscode.window.setStatusBarMessage(`DRKLLM model set to ${picked.modelId}`, 2500);
      }
    }),
    vscode.commands.registerCommand("drkllm.selectSpecialistMode", async () => {
      const picked = await vscode.window.showQuickPick(
        SPECIALIST_PERSONAS.map(p => ({
          label: p.label,
          description: p.description,
          id: p.id
        })),
        { title: "DRKLLM — Switch Specialist Cartridge" }
      );
      if (picked) {
        await vscode.workspace
          .getConfiguration("drkllm")
          .update("specialistMode", picked.id, vscode.ConfigurationTarget.Global);
      }
    }),
    vscode.commands.registerCommand("drkllm.toggleInlineCompletion", async () => {
      const cfg = vscode.workspace.getConfiguration("drkllm");
      const next = !cfg.get<boolean>("inlineCompletions.enabled", true);
      await cfg.update("inlineCompletions.enabled", next, vscode.ConfigurationTarget.Global);
      vscode.window.showInformationMessage(`DRKLLM inline ghost-text autocomplete: ${next ? "ON" : "OFF"}`);
    }),
    vscode.commands.registerCommand("drkllm.focusChat", async () => {
      await vscode.commands.executeCommand("drkllm.chatView.focus");
      chatProvider.notifyConfigChanged();
    }),
    vscode.commands.registerCommand("drkllm.explainSelection", async () => {
      await chatProvider.sendPromptFromCommand(
        "Explain the attached code concisely: architecture, control flow, and subtle edge cases."
      );
    }),
    vscode.commands.registerCommand("drkllm.refactorSelection", async () => {
      await chatProvider.sendPromptFromCommand(
        "Refactor and fix any bugs in the attached code. Return the clean drop-in replacement code block first."
      );
    }),
    vscode.commands.registerCommand("drkllm.auditSelection", async () => {
      await vscode.workspace
        .getConfiguration("drkllm")
        .update("specialistMode", "cybersec-audit", vscode.ConfigurationTarget.Global);
      await chatProvider.sendPromptFromCommand(
        "Perform a thorough security & logic audit on the attached code. List concrete issues, impact, and hardened code."
      );
    })
  );

  updateStatusBar();
  void auth.initialize();
}

export function deactivate(): void {
  // Disposables are cleaned up automatically by VS Code.
}
