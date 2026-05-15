"use client";

import { useRef, useEffect } from "react";
import {
  ResizableHandle,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  useEditorStore,
  rehydrateEditor,
  usePreviewMarkdown,
} from "@/store/editor";
import { useEditorActions } from "@/hooks/useEditorActions";
import { useScrollSync } from "@/hooks/useScrollSync";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { EditorPane } from "@/components/editor/EditorPane";
import { PreviewPane } from "@/components/editor/PreviewPane";
import { StatusBar } from "@/components/editor/StatusBar";

export default function MarkdownEditor() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Trigger localStorage rehydration after mount (SSR-safe)
  useEffect(() => {
    rehydrateEditor();
  }, []);

  const markdown = useEditorStore((s) => s.markdown);
  const setMarkdown = useEditorStore((s) => s.setMarkdown);
  const previewMarkdown = usePreviewMarkdown();

  const actions = useEditorActions({ textareaRef });
  const { handleEditorScroll } = useScrollSync({ textareaRef, previewRef });

  return (
    <main className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      <EditorToolbar actions={actions} previewRef={previewRef} />

      <div className="flex-1 min-h-0">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
          <EditorPane
            markdown={markdown}
            setMarkdown={setMarkdown}
            textareaRef={textareaRef}
            onKeyDown={actions.handleKeyDown}
            onScroll={handleEditorScroll}
          />
          <ResizableHandle withHandle />
          <PreviewPane previewRef={previewRef} previewMarkdown={previewMarkdown} />
        </ResizablePanelGroup>
      </div>

      <StatusBar />
    </main>
  );
}
