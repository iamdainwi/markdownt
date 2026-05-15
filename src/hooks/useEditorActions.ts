"use client";

import { useCallback, useState } from "react";
import { useEditorStore } from "@/store/editor";

interface UseEditorActionsOptions {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

const MERMAID_TEMPLATE = `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E`;

export function useEditorActions({ textareaRef }: UseEditorActionsOptions) {
  const markdown = useEditorStore((s) => s.markdown);
  const setMarkdown = useEditorStore((s) => s.setMarkdown);
  const [copiedMd, setCopiedMd] = useState(false);

  // ─── Core selection helper ───────────────────────────────────────────────

  const replaceSelection = useCallback(
    (
      transform: (selected: string) => {
        text: string;
        selectionStart: number;
        selectionEnd: number;
      },
    ) => {
      const textarea = textareaRef.current;
      const start = textarea?.selectionStart ?? markdown.length;
      const end = textarea?.selectionEnd ?? markdown.length;
      const selected = markdown.slice(start, end);
      const next = transform(selected);
      setMarkdown(markdown.slice(0, start) + next.text + markdown.slice(end));
      requestAnimationFrame(() => {
        textarea?.focus();
        textarea?.setSelectionRange(
          start + next.selectionStart,
          start + next.selectionEnd,
        );
      });
    },
    [markdown, setMarkdown, textareaRef],
  );

  const wrapSelection = useCallback(
    (before: string, after = before, fallback = "text") => {
      replaceSelection((selected) => {
        const body = selected || fallback;
        return {
          text: `${before}${body}${after}`,
          selectionStart: before.length,
          selectionEnd: before.length + body.length,
        };
      });
    },
    [replaceSelection],
  );

  const prefixLines = useCallback(
    (prefixForLine: (index: number) => string, fallback = "item") => {
      replaceSelection((selected) => {
        const body = selected || fallback;
        const text = body
          .split("\n")
          .map((line, index) => `${prefixForLine(index)}${line}`)
          .join("\n");
        return { text, selectionStart: 0, selectionEnd: text.length };
      });
    },
    [replaceSelection],
  );

  // ─── Format actions ──────────────────────────────────────────────────────

  const formatHeading = useCallback(
    () => prefixLines(() => "## ", "Heading"),
    [prefixLines],
  );

  const formatBold = useCallback(
    () => wrapSelection("**", "**", "bold text"),
    [wrapSelection],
  );

  const formatItalic = useCallback(
    () => wrapSelection("_", "_", "italic text"),
    [wrapSelection],
  );

  const formatLink = useCallback(() => {
    replaceSelection((selected) => {
      const body = selected || "link text";
      return {
        text: `[${body}](https://example.com)`,
        selectionStart: body.length + 3,
        selectionEnd: body.length + 22,
      };
    });
  }, [replaceSelection]);

  const formatImage = useCallback(() => {
    replaceSelection((selected) => {
      const alt = selected || "image description";
      return {
        text: `![${alt}](https://example.com/image.png)`,
        selectionStart: alt.length + 4,
        selectionEnd: alt.length + 33,
      };
    });
  }, [replaceSelection]);

  const formatQuote = useCallback(
    () => prefixLines(() => "> ", "Quote"),
    [prefixLines],
  );

  const formatCode = useCallback(() => {
    replaceSelection((selected) => {
      const body = selected || "code";
      const fenced = body.includes("\n");
      const text = fenced ? `\`\`\`\n${body}\n\`\`\`` : `\`${body}\``;
      return {
        text,
        selectionStart: fenced ? 4 : 1,
        selectionEnd: (fenced ? 4 : 1) + body.length,
      };
    });
  }, [replaceSelection]);

  const formatBulletList = useCallback(
    () => prefixLines(() => "- ", "List item"),
    [prefixLines],
  );

  const formatNumberedList = useCallback(
    () => prefixLines((index) => `${index + 1}. `, "List item"),
    [prefixLines],
  );

  const formatTask = useCallback(
    () => prefixLines(() => "- [ ] ", "Task item"),
    [prefixLines],
  );

  const formatMath = useCallback(() => {
    replaceSelection((selected) => {
      const body = selected || "x^2";
      const block = body.includes("\n");
      const text = block ? `$$\n${body}\n$$` : `$${body}$`;
      return {
        text,
        selectionStart: block ? 3 : 1,
        selectionEnd: (block ? 3 : 1) + body.length,
      };
    });
  }, [replaceSelection]);

  const formatMermaid = useCallback(() => {
    replaceSelection((selected) => {
      const body = selected.trim() || MERMAID_TEMPLATE;
      const text = `\`\`\`mermaid\n${body}\n\`\`\``;
      return {
        text,
        selectionStart: 10,
        selectionEnd: 10 + body.length,
      };
    });
  }, [replaceSelection]);

  // ─── Clipboard & file actions ────────────────────────────────────────────

  const handleCopyMd = useCallback(async () => {
    await navigator.clipboard.writeText(markdown);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  }, [markdown]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.md";
    a.click();
    URL.revokeObjectURL(url);
  }, [markdown]);

  // ─── Keyboard handler ────────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart, selectionEnd } = ta;
      const updated =
        markdown.slice(0, selectionStart) + "  " + markdown.slice(selectionEnd);
      setMarkdown(updated);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = selectionStart + 2;
      });
    },
    [markdown, setMarkdown],
  );

  return {
    formatHeading,
    formatBold,
    formatItalic,
    formatLink,
    formatImage,
    formatQuote,
    formatCode,
    formatBulletList,
    formatNumberedList,
    formatTask,
    formatMath,
    formatMermaid,
    handleCopyMd,
    handleDownload,
    handleKeyDown,
    copiedMd,
  };
}
