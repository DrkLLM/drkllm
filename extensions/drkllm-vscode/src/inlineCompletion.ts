import * as vscode from "vscode";
import type { AuthManager } from "./auth";
import { DEFAULT_MODEL_ID, type DrkllmClient } from "./client";

const DEBOUNCE_MS = 450;

export class DrkllmInlineCompletionProvider implements vscode.InlineCompletionItemProvider {
  private lastTimer: NodeJS.Timeout | undefined;

  constructor(
    private readonly auth: AuthManager,
    private readonly client: DrkllmClient
  ) {}

  public async provideInlineCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    _context: vscode.InlineCompletionContext,
    token: vscode.CancellationToken
  ): Promise<vscode.InlineCompletionItem[] | undefined> {
    const cfg = vscode.workspace.getConfiguration("drkllm");
    if (!cfg.get<boolean>("inlineCompletions.enabled", true)) return undefined;

    const apiKey = this.auth.getApiKey();
    if (!apiKey) return undefined;

    if (document.uri.scheme !== "file" && document.uri.scheme !== "untitled") return undefined;

    const linePrefix = document.lineAt(position.line).text.slice(0, position.character);
    if (linePrefix.trim().length < 2) return undefined;

    // Debounce rapid typing before calling the gateway.
    if (this.lastTimer) {
      clearTimeout(this.lastTimer);
      this.lastTimer = undefined;
    }
    const waited = await new Promise<boolean>(resolve => {
      const sub = token.onCancellationRequested(() => {
        if (this.lastTimer) clearTimeout(this.lastTimer);
        sub.dispose();
        resolve(false);
      });
      this.lastTimer = setTimeout(() => {
        sub.dispose();
        resolve(true);
      }, DEBOUNCE_MS);
    });
    if (!waited || token.isCancellationRequested) return undefined;

    const startLine = Math.max(0, position.line - 45);
    const endLine = Math.min(document.lineCount - 1, position.line + 18);
    const prefix = document.getText(new vscode.Range(new vscode.Position(startLine, 0), position));
    const suffix = document.getText(
      new vscode.Range(position, new vscode.Position(endLine, document.lineAt(endLine).text.length))
    );

    const model =
      cfg.get<string>("inlineCompletions.model") ||
      cfg.get<string>("defaultModel") ||
      DEFAULT_MODEL_ID;

    const controller = new AbortController();
    const cancelSub = token.onCancellationRequested(() => controller.abort());

    try {
      const result = await this.client.completeOnce(apiKey, {
        model,
        temperature: 0.15,
        maxTokens: 160,
        stop: ["\n\n\n", "```", "<CURSOR>"],
        signal: controller.signal,
        messages: [
          {
            role: "system",
            content:
              "You are a fast inline code completion engine. Return ONLY the raw code continuation to insert at <CURSOR>. No markdown fences, no commentary."
          },
          {
            role: "user",
            content: `Language: ${document.languageId}\nFile: ${document.fileName.split(/[\\/]/).pop()}\n\n${prefix}<CURSOR>${suffix}`
          }
        ]
      });

      if (token.isCancellationRequested) return undefined;
      await this.auth.applyQuotaHeaders(result.headers);

      let suggestion = result.content.replace(/^```[\w-]*\n?/, "").replace(/\n?```$/, "");
      if (!suggestion || !suggestion.trim()) return undefined;
      if (suggestion.length > 800) suggestion = suggestion.slice(0, 800);

      return [new vscode.InlineCompletionItem(suggestion, new vscode.Range(position, position))];
    } catch {
      return undefined;
    } finally {
      cancelSub.dispose();
    }
  }
}
