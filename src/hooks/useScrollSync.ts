"use client";

import { useCallback, useRef } from "react";

interface UseScrollSyncOptions {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  previewRef: React.RefObject<HTMLDivElement | null>;
}

export function useScrollSync({ textareaRef, previewRef }: UseScrollSyncOptions) {
  const syncingRef = useRef(false);

  const handleEditorScroll = useCallback(() => {
    if (syncingRef.current) return;
    const ta = textareaRef.current;
    const preview = previewRef.current;
    if (!ta || !preview) return;

    const pct = ta.scrollTop / (ta.scrollHeight - ta.clientHeight || 1);
    syncingRef.current = true;
    preview.scrollTop = pct * (preview.scrollHeight - preview.clientHeight);
    requestAnimationFrame(() => {
      syncingRef.current = false;
    });
  }, [textareaRef, previewRef]);

  return { handleEditorScroll };
}
