"use client";

import { ResizablePanel } from "@/components/ui/resizable";

interface EditorPaneProps {
  markdown: string;
  setMarkdown: (value: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onScroll: () => void;
}

export function EditorPane({
  markdown,
  setMarkdown,
  textareaRef,
  onKeyDown,
  onScroll,
}: EditorPaneProps) {
  return (
    <ResizablePanel defaultSize={50} minSize={20}>
      <div className="relative h-full">
        <textarea
          ref={textareaRef}
          className="
            h-full w-full resize-none
            bg-transparent
            px-5 py-4
            text-sm leading-relaxed font-mono
            text-foreground
            outline-none
            caret-primary
            placeholder:text-muted-foreground/40
          "
          placeholder="Write markdown here…"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          onKeyDown={onKeyDown}
          onScroll={onScroll}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
        />
      </div>
    </ResizablePanel>
  );
}
