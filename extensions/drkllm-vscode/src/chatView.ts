import { randomBytes } from "node:crypto";
import * as vscode from "vscode";
import type { AuthManager } from "./auth";
import { DEFAULT_MODEL_ID, DrkllmApiError } from "./client";
import type { DrkllmClient } from "./client";
import { getPersonaById, SPECIALIST_PERSONAS } from "./personas";
import type { ChatMessage } from "./types";

interface StoredTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  model?: string;
  error?: { message: string; actionHint?: "topup" | "signin" | "switch_model" };
}

interface EditorContextSnapshot {
  fileName: string;
  languageId: string;
  startLine: number;
  endLine: number;
  isSelection: boolean;
  code: string;
}

export class DrkllmChatViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "drkllm.chatView";

  private view: vscode.WebviewView | undefined;
  private turns: StoredTurn[] = [];
  private activeAbort: AbortController | undefined;
  private isStreaming = false;
  private attachContext = true;

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly auth: AuthManager,
    private readonly client: DrkllmClient,
    private readonly onOpenTopUp: () => void,
    private readonly onConfigureExternal: () => void
  ) {
    this.auth.onDidChange(() => {
      this.pushState();
    });
  }

  public resolveWebviewView(webviewView: vscode.WebviewView): void {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.context.extensionUri]
    };
    webviewView.webview.html = this.buildHtml(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async message => {
      await this.handleWebviewMessage(message);
    });

    webviewView.onDidChangeVisibility(() => {
      if (webviewView.visible) {
        this.pushState();
      }
    });

    this.pushState();
  }

  public async sendPromptFromCommand(prompt: string, autoAttachSelection = true): Promise<void> {
    await vscode.commands.executeCommand("drkllm.chatView.focus");
    if (autoAttachSelection) {
      this.attachContext = true;
    }
    this.pushState();
    await this.handleUserPrompt(prompt);
  }

  public notifyConfigChanged(): void {
    this.pushState();
  }

  public getExportableTurns(): Array<{ id: string; role: "user" | "assistant"; content: string; thinking?: string; modelSlug?: string }> {
    return this.turns.map(t => ({
      id: t.id,
      role: t.role,
      content: t.content,
      ...(t.reasoning ? { thinking: t.reasoning } : {}),
      ...(t.model ? { modelSlug: t.model } : {})
    }));
  }

  public restoreTurns(turns: Array<{ id?: string; role: "user" | "assistant"; content: string; thinking?: string; modelSlug?: string }>): void {
    this.turns = turns.map((t, idx) => ({
      id: t.id || `restored-${idx}`,
      role: t.role,
      content: t.content,
      ...(t.thinking ? { reasoning: t.thinking } : {}),
      ...(t.modelSlug ? { model: t.modelSlug } : {})
    }));
    this.pushState();
  }

  private getActiveEditorSnapshot(): EditorContextSnapshot | undefined {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return undefined;
    const doc = editor.document;
    const sel = editor.selection;
    const fileName = doc.fileName.split(/[\\/]/).pop() || "untitled";

    if (!sel.isEmpty) {
      const text = doc.getText(sel).slice(0, 12_000);
      return {
        fileName,
        languageId: doc.languageId,
        startLine: sel.start.line + 1,
        endLine: sel.end.line + 1,
        isSelection: true,
        code: text
      };
    }

    const totalLines = Math.min(doc.lineCount, 120);
    if (totalLines === 0) return undefined;
    const range = new vscode.Range(0, 0, totalLines - 1, doc.lineAt(totalLines - 1).text.length);
    const text = doc.getText(range).slice(0, 10_000);
    if (!text.trim()) return undefined;
    return {
      fileName,
      languageId: doc.languageId,
      startLine: 1,
      endLine: totalLines,
      isSelection: false,
      code: text
    };
  }

  private pushState(): void {
    if (!this.view) return;
    const cfg = vscode.workspace.getConfiguration("drkllm");
    const snapshot = this.getActiveEditorSnapshot();
    const models = this.auth.getModels();
    const configuredModel = cfg.get<string>("defaultModel", DEFAULT_MODEL_ID);
    const selectedModel =
      models.some(m => m.id === configuredModel) || models.length === 0
        ? configuredModel
        : models[0].id;

    void this.view.webview.postMessage({
      type: "state",
      authenticated: this.auth.isAuthenticated(),
      isCatalogPreview: this.auth.isUsingCatalogPreview(),
      account: this.auth.getAccountMeta() ?? null,
      models: models.map(m => ({
        id: m.id,
        displayName: m.display_name || m.id,
        category: m.category,
        requiredTier: m.required_tier,
        inputPrice: m.input_usd_per_1m,
        outputPrice: m.output_usd_per_1m,
        thinking: Boolean(m.thinking)
      })),
      selectedModel,
      specialistMode: cfg.get<string>("specialistMode", "uncensored-raw"),
      personas: SPECIALIST_PERSONAS.map(p => ({
        id: p.id,
        label: p.label,
        shortLabel: p.shortLabel,
        description: p.description
      })),
      attachContext: this.attachContext,
      editorContext: snapshot
        ? {
            fileName: snapshot.fileName,
            languageId: snapshot.languageId,
            startLine: snapshot.startLine,
            endLine: snapshot.endLine,
            isSelection: snapshot.isSelection
          }
        : null,
      isStreaming: this.isStreaming,
      turns: this.turns
    });
  }

  private async handleWebviewMessage(message: {
    type: string;
    text?: string;
    model?: string;
    mode?: string;
    code?: string;
    enabled?: boolean;
  }): Promise<void> {
    const cfg = vscode.workspace.getConfiguration("drkllm");

    switch (message.type) {
      case "ready":
        this.pushState();
        break;
      case "signIn":
        await this.auth.signInWithBrowser();
        break;
      case "pasteApiKey":
        await this.auth.connectApiKeyManual();
        break;
      case "signOut":
        await this.auth.signOut();
        break;
      case "refresh":
        await this.auth.refreshStateSilently();
        break;
      case "openTopUp":
        this.onOpenTopUp();
        break;
      case "configureExternal":
        this.onConfigureExternal();
        break;
      case "openAgentTerminal":
        await vscode.commands.executeCommand("drkllm.openAgentTerminal");
        break;
      case "selectModel":
        if (message.model) {
          await cfg.update("defaultModel", message.model, vscode.ConfigurationTarget.Global);
          this.pushState();
        }
        break;
      case "selectPersona":
        if (message.mode) {
          await cfg.update("specialistMode", message.mode, vscode.ConfigurationTarget.Global);
          this.pushState();
        }
        break;
      case "toggleContext":
        this.attachContext = Boolean(message.enabled);
        this.pushState();
        break;
      case "clearChat":
        this.activeAbort?.abort();
        this.isStreaming = false;
        this.turns = [];
        this.pushState();
        break;
      case "stopStream":
        this.activeAbort?.abort();
        break;
      case "sendPrompt":
        if (typeof message.text === "string" && message.text.trim()) {
          await this.handleUserPrompt(message.text.trim());
        }
        break;
      case "copyCode":
        if (typeof message.code === "string") {
          await vscode.env.clipboard.writeText(message.code);
          vscode.window.setStatusBarMessage("DRKLLM: Code copied", 2000);
        }
        break;
      case "insertCode":
        if (typeof message.code === "string") {
          const editor = vscode.window.activeTextEditor;
          if (!editor) {
            vscode.window.showWarningMessage("Open a file in the editor to insert code.");
            return;
          }
          await editor.edit(edit => edit.insert(editor.selection.active, message.code!));
        }
        break;
      case "applyCode":
        if (typeof message.code === "string") {
          const editor = vscode.window.activeTextEditor;
          if (!editor) {
            vscode.window.showWarningMessage("Open a file in the editor to apply code.");
            return;
          }
          await editor.edit(edit => {
            if (!editor.selection.isEmpty) {
              edit.replace(editor.selection, message.code!);
            } else {
              edit.insert(editor.selection.active, message.code!);
            }
          });
        }
        break;
      default:
        break;
    }
  }

  private async handleUserPrompt(prompt: string): Promise<void> {
    if (this.isStreaming) {
      this.activeAbort?.abort();
    }

    const apiKey = this.auth.getApiKey();
    if (!apiKey) {
      const choice = await vscode.window.showInformationMessage(
        "Sign in with drkllm.com (1-click) to start chatting with uncensored models.",
        "1-Click Sign In",
        "Paste API Key"
      );
      if (choice === "1-Click Sign In") await this.auth.signInWithBrowser();
      else if (choice === "Paste API Key") await this.auth.connectApiKeyManual();
      return;
    }

    const cfg = vscode.workspace.getConfiguration("drkllm");
    const persona = getPersonaById(cfg.get<string>("specialistMode", "uncensored-raw"));
    const models = this.auth.getModels();
    let model = cfg.get<string>("defaultModel", DEFAULT_MODEL_ID);
    if (models.length > 0 && !models.some(m => m.id === model)) {
      model = models[0].id;
    }
    const temperature = cfg.get<number>("temperature", persona.temperature);

    const snapshot = this.attachContext ? this.getActiveEditorSnapshot() : undefined;
    const contextBlock = snapshot
      ? `\n\nActive Editor ${snapshot.isSelection ? "Selection" : "File"} (${snapshot.fileName}:${snapshot.startLine}-${snapshot.endLine}):\n\`\`\`${snapshot.languageId}\n${snapshot.code}\n\`\`\``
      : "";

    const userTurnId = `u_${Date.now()}`;
    const assistantTurnId = `a_${Date.now() + 1}`;
    this.turns.push({ id: userTurnId, role: "user", content: prompt });
    const assistantTurn: StoredTurn = {
      id: assistantTurnId,
      role: "assistant",
      content: "",
      reasoning: "",
      model
    };
    this.turns.push(assistantTurn);

    const historyMessages: ChatMessage[] = [{ role: "system", content: persona.systemPrompt }];
    const recentTurns = this.turns.slice(0, -1).slice(-12);
    for (let i = 0; i < recentTurns.length; i++) {
      const t = recentTurns[i];
      if (!t.content || t.error) continue;
      const isLastUser = i === recentTurns.length - 1 && t.role === "user";
      historyMessages.push({
        role: t.role,
        content: isLastUser ? `${t.content}${contextBlock}` : t.content
      });
    }

    this.isStreaming = true;
    const abort = new AbortController();
    this.activeAbort = abort;
    this.pushState();

    try {
      const headers = await this.client.streamChatCompletion(
        apiKey,
        {
          model,
          messages: historyMessages,
          temperature,
          signal: abort.signal
        },
        {
          onHeaders: h => {
            void this.auth.applyQuotaHeaders(h);
          },
          onReasoning: chunk => {
            assistantTurn.reasoning = (assistantTurn.reasoning || "") + chunk;
            this.pushStreamChunk(assistantTurnId, assistantTurn.content, assistantTurn.reasoning);
          },
          onDelta: chunk => {
            assistantTurn.content += chunk;
            this.pushStreamChunk(assistantTurnId, assistantTurn.content, assistantTurn.reasoning);
          }
        }
      );
      await this.auth.applyQuotaHeaders(headers);
    } catch (err) {
      if (abort.signal.aborted) {
        if (!assistantTurn.content) assistantTurn.content = "_Generation stopped._";
      } else if (err instanceof DrkllmApiError) {
        assistantTurn.error = { message: err.message, actionHint: err.actionHint };
      } else {
        assistantTurn.error = {
          message: err instanceof Error ? err.message : "Network error while contacting api.drkllm.com"
        };
      }
    } finally {
      if (this.activeAbort === abort) {
        this.activeAbort = undefined;
      }
      this.isStreaming = false;
      this.pushState();
    }
  }

  private pushStreamChunk(turnId: string, content: string, reasoning?: string): void {
    if (!this.view) return;
    void this.view.webview.postMessage({
      type: "streamChunk",
      turnId,
      content,
      reasoning: reasoning || ""
    });
  }

  private buildHtml(webview: vscode.Webview): string {
    const nonce = randomBytes(16).toString("base64");
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src ${webview.cspSource} data: https:;" />
  <title>DRKLLM Uncensored AI</title>
  <style>
    :root {
      --bg: #07080c;
      --surface: #10131c;
      --surface-2: #161b28;
      --border: #232a3d;
      --cyan: #00f0ff;
      --violet: #8b5cf6;
      --text: #e8ecf5;
      --muted: #8c96ad;
      --danger: #ff5b6e;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0; height: 100%; width: 100%;
      background: var(--bg); color: var(--text);
      font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 12.5px; line-height: 1.5;
    }
    #app { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    .topbar {
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, #0d1018, #07080c);
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .brand { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 12px; letter-spacing: 0.4px; }
    .brand-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--cyan); box-shadow: 0 0 10px var(--cyan);
    }
    .pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 7px; border-radius: 999px; font-size: 10.5px;
      background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.25);
      color: var(--cyan); font-weight: 600;
    }
    .pill.violet {
      background: rgba(139, 92, 246, 0.12); border-color: rgba(139, 92, 246, 0.35); color: #c4b5fd;
    }
    .icon-btn {
      background: var(--surface); color: var(--muted); border: 1px solid var(--border);
      border-radius: 6px; padding: 3px 6px; font-size: 11px; cursor: pointer;
    }
    .icon-btn:hover { color: var(--text); border-color: var(--cyan); }
    .controls {
      padding: 8px 10px; border-bottom: 1px solid var(--border); background: #0a0d14;
      display: flex; flex-direction: column; gap: 7px;
    }
    select.model-select {
      width: 100%; background: var(--surface); color: var(--text);
      border: 1px solid var(--border); border-radius: 7px; padding: 6px 8px;
      font-size: 11.5px; outline: none;
    }
    select.model-select:focus { border-color: var(--cyan); }
    .persona-bar { display: flex; gap: 4px; overflow-x: auto; padding-bottom: 2px; }
    .persona-btn {
      white-space: nowrap; background: var(--surface); color: var(--muted);
      border: 1px solid var(--border); border-radius: 999px;
      padding: 3px 8px; font-size: 10.5px; cursor: pointer;
    }
    .persona-btn.active {
      background: linear-gradient(135deg, rgba(0, 240, 255, 0.18), rgba(139, 92, 246, 0.22));
      color: var(--text); border-color: var(--cyan);
    }
    .feed {
      flex: 1; overflow-y: auto; padding: 10px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .hero {
      margin: auto 0; background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px;
    }
    .hero h2 { margin: 0; font-size: 14px; color: #fff; }
    .hero p { margin: 0; color: var(--muted); font-size: 11.8px; }
    .btn-primary {
      width: 100%; border: none; border-radius: 8px; padding: 9px 12px; cursor: pointer;
      font-weight: 700; font-size: 12px; color: #05070a;
      background: linear-gradient(90deg, var(--cyan), #7c9eff);
    }
    .btn-primary:hover { filter: brightness(1.08); }
    .btn-secondary {
      width: 100%; border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px;
      cursor: pointer; font-weight: 600; font-size: 11.5px;
      background: var(--surface-2); color: var(--text);
    }
    .btn-secondary:hover { border-color: var(--violet); }
    .preview-list { display: flex; flex-direction: column; gap: 4px; max-height: 180px; overflow-y: auto; }
    .preview-item {
      display: flex; justify-content: space-between; font-size: 10.8px;
      padding: 4px 7px; border-radius: 6px; background: #0a0d14; border: 1px solid #1b2233;
      color: var(--muted);
    }
    .msg {
      padding: 9px 10px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--surface); word-wrap: break-word; overflow-wrap: anywhere;
    }
    .msg.user {
      background: rgba(139, 92, 246, 0.1); border-color: rgba(139, 92, 246, 0.3);
      align-self: flex-end; max-width: 94%;
    }
    .msg-head {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 10px; color: var(--muted); margin-bottom: 5px;
    }
    .reasoning {
      margin-bottom: 7px; padding: 6px 8px; border-radius: 6px;
      background: #0a0d14; border: 1px solid #1f273b; font-size: 11px; color: var(--muted);
    }
    .reasoning summary { cursor: pointer; color: #a78bfa; font-weight: 600; }
    .reasoning pre { white-space: pre-wrap; margin: 5px 0 0; font-family: var(--vscode-editor-font-family, monospace); }
    .code-card {
      margin: 8px 0; border-radius: 8px; overflow: hidden;
      border: 1px solid #263148; background: #06080d;
    }
    .code-head {
      display: flex; justify-content: space-between; align-items: center; gap: 4px;
      padding: 4px 8px; background: #0e1320; border-bottom: 1px solid #1e2638;
      font-size: 10px; color: var(--muted);
    }
    .code-actions { display: flex; gap: 4px; }
    .code-btn {
      background: #171e30; color: #cfd8eb; border: 1px solid #2c3854;
      border-radius: 5px; padding: 2px 6px; font-size: 9.8px; cursor: pointer;
    }
    .code-btn:hover { border-color: var(--cyan); color: var(--cyan); }
    .code-card pre {
      margin: 0; padding: 8px; overflow-x: auto;
      font-family: var(--vscode-editor-font-family, monospace); font-size: 11.2px;
      color: #dce6ff;
    }
    .inline-code {
      background: #182033; color: #7ce8ff; padding: 1px 4px; border-radius: 4px;
      font-family: var(--vscode-editor-font-family, monospace); font-size: 11px;
    }
    .err-box {
      margin-top: 6px; padding: 7px 9px; border-radius: 7px;
      border: 1px solid rgba(255, 91, 110, 0.45); background: rgba(255, 91, 110, 0.1);
      color: #ffc5cb; font-size: 11.2px; display: flex; flex-direction: column; gap: 6px;
    }
    .composer {
      border-top: 1px solid var(--border); padding: 8px 10px; background: #0a0d14;
      display: flex; flex-direction: column; gap: 6px;
    }
    .ctx-row {
      display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; color: var(--muted);
    }
    .ctx-row label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
    textarea {
      width: 100%; min-height: 58px; max-height: 150px; resize: vertical;
      background: var(--surface); color: var(--text); border: 1px solid var(--border);
      border-radius: 8px; padding: 8px; font-family: inherit; font-size: 12px; outline: none;
    }
    textarea:focus { border-color: var(--cyan); }
    .send-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .send-btn {
      border: none; border-radius: 7px; padding: 6px 14px; font-weight: 700; font-size: 11.5px;
      cursor: pointer; background: linear-gradient(90deg, var(--cyan), var(--violet)); color: #05070a;
    }
    .stop-btn {
      border: 1px solid rgba(255, 91, 110, 0.55); border-radius: 7px; padding: 6px 12px;
      font-weight: 700; font-size: 11.5px; cursor: pointer; background: rgba(255, 91, 110, 0.18); color: #ffd4d8;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div id="app">
    <div class="topbar">
      <div class="brand">
        <span class="brand-dot"></span>
        <span>DRKLLM</span>
        <span id="tier-pill" class="pill violet hidden">FREE</span>
      </div>
      <div style="display:flex;align-items:center;gap:4px;">
        <span id="balance-pill" class="pill hidden">$0.00</span>
        <button id="btn-agent" class="icon-btn" title="Open Autonomous drk Agent Terminal (Cmd/Ctrl+Esc)">&gt;_ drk</button>
        <button id="btn-refresh" class="icon-btn" title="Refresh balance & models">↻</button>
        <button id="btn-clear" class="icon-btn hidden" title="Clear chat">⌫</button>
        <button id="btn-signout" class="icon-btn hidden" title="Sign out">⏻</button>
      </div>
    </div>

    <div id="auth-controls" class="controls hidden">
      <select id="model-select" class="model-select"></select>
      <div id="persona-bar" class="persona-bar"></div>
    </div>

    <div id="feed" class="feed"></div>

    <div id="composer" class="composer hidden">
      <div class="ctx-row">
        <label>
          <input type="checkbox" id="ctx-toggle" checked />
          <span id="ctx-label">No active file</span>
        </label>
        <button id="btn-sync" class="icon-btn" title="Sync Continue / Cline / Roo">Sync</button>
      </div>
      <textarea id="prompt-input" placeholder="Ask DRKLLM anything or instruct an edit (Enter to send, Shift+Enter newline)..."></textarea>
      <div class="send-row">
        <button id="btn-topup" class="icon-btn">Top Up / Plans</button>
        <div style="display:flex;gap:6px;">
          <button id="btn-stop" class="stop-btn hidden">Stop</button>
          <button id="btn-send" class="send-btn">Send</button>
        </div>
      </div>
    </div>
  </div>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    let appState = null;

    const $ = id => document.getElementById(id);

    function escHtml(s) {
      return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    }

    function renderMarkdown(raw) {
      const text = String(raw || "");
      const blocks = [];
      const regex = /\`\`\`([\\w+-]*)\\n([\\s\\S]*?)\`\`\`/g;
      let last = 0;
      let m;
      while ((m = regex.exec(text)) !== null) {
        if (m.index > last) blocks.push({ type: "text", val: text.slice(last, m.index) });
        blocks.push({ type: "code", lang: m[1] || "code", val: m[2] });
        last = regex.lastIndex;
      }
      if (last < text.length) blocks.push({ type: "text", val: text.slice(last) });

      return blocks.map((b, idx) => {
        if (b.type === "code") {
          const encoded = escHtml(encodeURIComponent(b.val));
          return '<div class="code-card">' +
            '<div class="code-head"><span>' + escHtml(b.lang) + '</span>' +
            '<div class="code-actions">' +
            '<button class="code-btn" data-action="copyCode" data-code="' + encoded + '">Copy</button>' +
            '<button class="code-btn" data-action="insertCode" data-code="' + encoded + '">Insert</button>' +
            '<button class="code-btn" data-action="applyCode" data-code="' + encoded + '">Apply</button>' +
            '</div></div>' +
            '<pre><code>' + escHtml(b.val) + '</code></pre></div>';
        }
        let html = escHtml(b.val)
          .replace(/\`([^\`]+)\`/g, '<span class="inline-code">$1</span>')
          .replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>')
          .replace(/\\n/g, '<br/>');
        return '<div>' + html + '</div>';
      }).join("");
    }

    function renderHero() {
      const models = (appState && appState.models) || [];
      const previewHtml = models.slice(0, 12).map(m =>
        '<div class="preview-item"><span>' + escHtml(m.displayName || m.id) + '</span><span>' + escHtml(m.requiredTier) + '</span></div>'
      ).join("");
      return '<div class="hero">' +
        '<h2>Uncensored AI Models &amp; Coding Agent</h2>' +
        '<p>Sign in once with your <strong>drkllm.com</strong> account to connect <strong>' + (models.length || "69+") + '</strong> uncensored &amp; abliterated models automatically — zero manual API setup.</p>' +
        '<button id="hero-signin" class="btn-primary">1-Click Sign In with drkllm.com</button>' +
        '<button id="hero-apikey" class="btn-secondary">Paste Existing API Key</button>' +
        (previewHtml ? '<div style="font-size:10.5px;color:var(--muted);margin-top:4px;">Live Model Catalog Preview</div><div class="preview-list">' + previewHtml + '</div>' : '') +
        '</div>';
    }

    function renderTurn(t) {
      const cls = t.role === "user" ? "msg user" : "msg";
      const label = t.role === "user" ? "You" : (t.model || "DRKLLM");
      const reasoningHtml = t.reasoning
        ? '<details class="reasoning"><summary>Thinking trace</summary><pre>' + escHtml(t.reasoning) + '</pre></details>'
        : '';
      const errHtml = t.error
        ? '<div class="err-box"><div>' + escHtml(t.error.message) + '</div>' +
          (t.error.actionHint === "topup"
            ? '<button class="btn-primary" data-action="openTopUp">Top Up / Upgrade Plan</button>'
            : t.error.actionHint === "signin"
              ? '<button class="btn-primary" data-action="signIn">Reconnect Account</button>'
              : '') +
          '</div>'
        : '';
      return '<div class="' + cls + '" id="turn-' + escHtml(t.id) + '">' +
        '<div class="msg-head"><span>' + escHtml(label) + '</span></div>' +
        reasoningHtml +
        '<div class="msg-body">' + (t.content ? renderMarkdown(t.content) : (t.error ? '' : '<span style="color:var(--muted);">Streaming…</span>')) + '</div>' +
        errHtml +
        '</div>';
    }

    function render() {
      if (!appState) return;
      const authed = appState.authenticated;
      $("auth-controls").classList.toggle("hidden", !authed);
      $("composer").classList.toggle("hidden", !authed);
      $("tier-pill").classList.toggle("hidden", !authed);
      $("balance-pill").classList.toggle("hidden", !authed);
      $("btn-clear").classList.toggle("hidden", !authed);
      $("btn-signout").classList.toggle("hidden", !authed);
      $("btn-stop").classList.toggle("hidden", !appState.isStreaming);
      $("btn-send").classList.toggle("hidden", Boolean(appState.isStreaming));

      if (authed && appState.account) {
        $("tier-pill").textContent = appState.account.tier || "FREE";
        const bal = appState.account.balanceUsd || "0.00";
        const freeRem = appState.account.freeRemaining;
        const freeLim = appState.account.freeLimit;
        $("balance-pill").textContent = Number(bal) > 0 || !freeLim ? ("$" + bal) : (freeRem + "/" + freeLim + " Free");
      }

      if (authed) {
        const sel = $("model-select");
        const models = appState.models || [];
        sel.innerHTML = models.map(m =>
          '<option value="' + escHtml(m.id) + '"' + (m.id === appState.selectedModel ? ' selected' : '') + '>' +
          escHtml((m.displayName || m.id) + ' [' + m.requiredTier + '] · $' + m.inputPrice + '/$' + m.outputPrice) +
          '</option>'
        ).join("") || '<option value="' + escHtml(appState.selectedModel) + '">' + escHtml(appState.selectedModel) + '</option>';

        $("persona-bar").innerHTML = (appState.personas || []).map(p =>
          '<button class="persona-btn' + (p.id === appState.specialistMode ? ' active' : '') + '" data-mode="' + escHtml(p.id) + '" title="' + escHtml(p.description) + '">' + escHtml(p.shortLabel) + '</button>'
        ).join("");

        $("ctx-toggle").checked = Boolean(appState.attachContext);
        $("ctx-label").textContent = appState.editorContext
          ? (appState.editorContext.isSelection ? "Sel: " : "File: ") + appState.editorContext.fileName + ":" + appState.editorContext.startLine + "-" + appState.editorContext.endLine
          : "No active file";
      }

      const feed = $("feed");
      if (!authed) {
        feed.innerHTML = renderHero();
        $("hero-signin")?.addEventListener("click", () => vscode.postMessage({ type: "signIn" }));
        $("hero-apikey")?.addEventListener("click", () => vscode.postMessage({ type: "pasteApiKey" }));
      } else if (!appState.turns.length) {
        feed.innerHTML = '<div class="hero"><h2>Ready.</h2><p>Connected to <strong>drkllm.com</strong>. Select any uncensored model above, pick a specialist cartridge, or highlight code and press <code>Cmd/Ctrl+Shift+L</code>.</p></div>';
      } else {
        feed.innerHTML = appState.turns.map(renderTurn).join("");
        feed.scrollTop = feed.scrollHeight;
      }
    }

    $("btn-agent").addEventListener("click", () => vscode.postMessage({ type: "openAgentTerminal" }));
    $("btn-refresh").addEventListener("click", () => vscode.postMessage({ type: "refresh" }));
    $("btn-clear").addEventListener("click", () => vscode.postMessage({ type: "clearChat" }));
    $("btn-signout").addEventListener("click", () => vscode.postMessage({ type: "signOut" }));
    $("btn-topup").addEventListener("click", () => vscode.postMessage({ type: "openTopUp" }));
    $("btn-sync").addEventListener("click", () => vscode.postMessage({ type: "configureExternal" }));
    $("btn-stop").addEventListener("click", () => vscode.postMessage({ type: "stopStream" }));
    $("model-select").addEventListener("change", e => vscode.postMessage({ type: "selectModel", model: e.target.value }));
    $("ctx-toggle").addEventListener("change", e => vscode.postMessage({ type: "toggleContext", enabled: e.target.checked }));

    $("persona-bar").addEventListener("click", e => {
      const btn = e.target.closest("[data-mode]");
      if (btn) vscode.postMessage({ type: "selectPersona", mode: btn.getAttribute("data-mode") });
    });

    $("feed").addEventListener("click", e => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const rawCode = btn.getAttribute("data-code");
      if (action === "openTopUp") vscode.postMessage({ type: "openTopUp" });
      else if (action === "signIn") vscode.postMessage({ type: "signIn" });
      else if (rawCode) vscode.postMessage({ type: action, code: decodeURIComponent(rawCode) });
    });

    function send() {
      const input = $("prompt-input");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      vscode.postMessage({ type: "sendPrompt", text });
    }
    $("btn-send").addEventListener("click", send);
    $("prompt-input").addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });

    window.addEventListener("message", event => {
      const msg = event.data;
      if (msg.type === "state") {
        appState = msg;
        render();
      } else if (msg.type === "streamChunk") {
        const turnEl = document.getElementById("turn-" + msg.turnId);
        if (!turnEl) return;
        const bodyEl = turnEl.querySelector(".msg-body");
        if (bodyEl) bodyEl.innerHTML = renderMarkdown(msg.content);
        if (msg.reasoning) {
          let r = turnEl.querySelector(".reasoning");
          if (!r) {
            r = document.createElement("details");
            r.className = "reasoning";
            r.innerHTML = '<summary>Thinking trace</summary><pre></pre>';
            turnEl.insertBefore(r, bodyEl);
          }
          r.querySelector("pre").textContent = msg.reasoning;
        }
        const feed = $("feed");
        feed.scrollTop = feed.scrollHeight;
      }
    });

    vscode.postMessage({ type: "ready" });
  </script>
</body>
</html>`;
  }
}
