"use client";

import { useEditorStore, useEditorStats } from "@/store/editor";

export function StatusBar() {
  const aiState = useEditorStore((s) => s.aiState);
  const aiError = useEditorStore((s) => s.aiError);
  const stats = useEditorStats();
  const hydrated = useEditorStore((s) => s.hydrated);

  return (
    <footer className="shrink-0 flex items-center justify-between px-4 h-6 border-t border-border bg-card/40 text-[10px] font-mono text-muted-foreground/60 select-none">
      <span>auto-saved · tab = 2 spaces · scroll synced · math enabled</span>

      {aiState === "generating" && (
        <span className="text-primary/80 animate-pulse">
          ✦ AI generating…
        </span>
      )}

      {aiState === "error" && aiError && (
        <span className="text-destructive/80 truncate max-w-[320px]" title={aiError}>
          ✕ {aiError}
        </span>
      )}

      {aiState === "idle" && hydrated && (
        <span className="tabular-nums" suppressHydrationWarning>
          {stats.lineCount}L · {stats.wordCount}W · {stats.charCount}C
        </span>
      )}
    </footer>
  );
}
