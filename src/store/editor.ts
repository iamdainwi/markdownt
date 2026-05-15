"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useMemo } from "react";
import { DEFAULT_MD, STORAGE_KEY, normalizeLooseHeadings } from "@/lib/markdown";
import type { AiState, EditorStats, GenerateDocumentParams } from "@/types/editor";

// ─── Store shape ────────────────────────────────────────────────────────────

interface EditorStore {
  // State
  markdown: string;
  hydrated: boolean;
  aiState: AiState;
  aiError: string | null;

  // Actions
  setMarkdown: (markdown: string) => void;
  markHydrated: () => void;
  setAiState: (state: AiState) => void;
  setAiError: (error: string | null) => void;
  generateDocument: (params: GenerateDocumentParams) => Promise<void>;
}

// ─── Store ──────────────────────────────────────────────────────────────────

export const useEditorStore = create<EditorStore>()(
  persist(
    (set) => ({
      // Initial state — DEFAULT_MD ensures SSR and first client render match.
      // The real localStorage value is loaded after hydration.
      markdown: DEFAULT_MD,
      hydrated: false,
      aiState: "idle",
      aiError: null,

      setMarkdown: (markdown) => set({ markdown }),
      markHydrated: () => set({ hydrated: true }),
      setAiState: (aiState) => set({ aiState }),
      setAiError: (aiError) => set({ aiError }),

      generateDocument: async ({ documentType, topic, outline, templateText }) => {
        set({ aiState: "generating", aiError: null, markdown: "" });

        try {
          const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ documentType, topic, outline, templateText }),
          });

          if (!res.ok || !res.body) {
            const msg = await res.text().catch(() => "Generation failed");
            throw new Error(msg || "Generation failed");
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let accumulated = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            accumulated += decoder.decode(value, { stream: true });
            set({ markdown: accumulated });
          }

          set({ aiState: "idle" });
        } catch (err) {
          set({
            aiState: "error",
            aiError:
              err instanceof Error
                ? err.message
                : "Generation failed. Please try again.",
          });
        }
      },
    }),
    {
      name: STORAGE_KEY,
      // Only persist the markdown content; all other state is ephemeral.
      partialize: (state) => ({ markdown: state.markdown }),
      // Skip auto-hydration on mount — we trigger it manually via useHydration
      // to control exactly when the hydrated flag flips (avoiding SSR mismatch).
      skipHydration: true,
    },
  ),
);

// ─── Hydration hook (call once at the top of the app) ───────────────────────

/**
 * Triggers localStorage rehydration and marks the store as hydrated.
 * Must be called inside a `useEffect` in a Client Component.
 */
export function rehydrateEditor() {
  useEditorStore.persist.rehydrate();
  // onFinishHydration fires after the state is merged from storage
  useEditorStore.persist.onFinishHydration(() => {
    useEditorStore.getState().markHydrated();
  });
}

// ─── Derived selectors (stable references, safe to call in renders) ──────────

/** Returns live word/char/line counts. Memoised inside the hook. */
export function useEditorStats(): EditorStats {
  const markdown = useEditorStore((s) => s.markdown);
  return useMemo(
    () => ({
      wordCount: markdown.trim() ? markdown.trim().split(/\s+/).length : 0,
      charCount: markdown.length,
      lineCount: markdown.split("\n").length,
    }),
    [markdown],
  );
}

/** Returns the heading-normalised markdown ready for ReactMarkdown. */
export function usePreviewMarkdown(): string {
  const markdown = useEditorStore((s) => s.markdown);
  return useMemo(() => normalizeLooseHeadings(markdown), [markdown]);
}
