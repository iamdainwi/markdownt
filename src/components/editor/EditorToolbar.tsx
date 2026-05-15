"use client";

import {
  CheckListIcon,
  CodeIcon,
  Copy01Icon,
  Download01Icon,
  Heading02Icon,
  Image02Icon,
  LeftToRightBlockQuoteIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link02Icon,
  MathIcon,
  TextBoldIcon,
  TextClearIcon,
  TextItalicIcon,
  FileDownloadIcon,
  ChartBubble01Icon,
} from "@hugeicons/core-free-icons";
import { ToolbarButton } from "./ToolbarButton";
import { ThemeToggle } from "./ThemeToggle";
import { AiGenerateDialog } from "./AiGenerateDialog";
import { printPreview } from "@/lib/pdf";
import { useEditorStore } from "@/store/editor";
import type { useEditorActions } from "@/hooks/useEditorActions";

interface EditorToolbarProps {
  actions: ReturnType<typeof useEditorActions>;
  previewRef: React.RefObject<HTMLDivElement | null>;
}

export function EditorToolbar({ actions, previewRef }: EditorToolbarProps) {
  const setMarkdown = useEditorStore((s) => s.setMarkdown);

  const {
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
    copiedMd,
  } = actions;

  return (
    <header className="shrink-0 flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border bg-card/70 text-[11px] font-mono text-muted-foreground select-none">
      {/* Brand */}
      <span className="mr-1 text-foreground font-semibold tracking-tight">
        md://editor
      </span>

      {/* Format actions */}
      <div className="flex items-center gap-1 rounded-md border border-border/70 bg-muted/20 p-1">
        <ToolbarButton icon={Heading02Icon} label="Heading" onClick={formatHeading} />
        <ToolbarButton icon={TextBoldIcon} label="Bold" onClick={formatBold} />
        <ToolbarButton icon={TextItalicIcon} label="Italic" onClick={formatItalic} />
        <ToolbarButton icon={Link02Icon} label="Link" onClick={formatLink} />
        <ToolbarButton icon={Image02Icon} label="Image" onClick={formatImage} />
        <ToolbarButton
          icon={LeftToRightBlockQuoteIcon}
          label="Blockquote"
          onClick={formatQuote}
        />
        <ToolbarButton icon={CodeIcon} label="Code" onClick={formatCode} />
        <ToolbarButton
          icon={LeftToRightListBulletIcon}
          label="Bulleted list"
          onClick={formatBulletList}
        />
        <ToolbarButton
          icon={LeftToRightListNumberIcon}
          label="Numbered list"
          onClick={formatNumberedList}
        />
        <ToolbarButton icon={CheckListIcon} label="Task" onClick={formatTask} />
        <ToolbarButton icon={MathIcon} label="Math" onClick={formatMath} />
        <ToolbarButton
          icon={ChartBubble01Icon}
          label="Mermaid diagram"
          onClick={formatMermaid}
        />
      </div>

      {/* Right-side actions */}
      <div className="ml-auto flex items-center gap-2">
        {/* AI generate */}
        <AiGenerateDialog />

        <span className="hidden h-4 w-px bg-border sm:block" />

        <ToolbarButton
          icon={Copy01Icon}
          label={copiedMd ? "Copied markdown" : "Copy markdown"}
          onClick={handleCopyMd}
        />
        <ToolbarButton
          icon={Download01Icon}
          label="Download markdown"
          onClick={handleDownload}
        />
        <ToolbarButton
          icon={FileDownloadIcon}
          label="Download PDF"
          onClick={() => {
            const proseDiv = previewRef.current?.querySelector<HTMLElement>(".prose");
            printPreview(proseDiv ?? previewRef.current);
          }}
        />
        <ToolbarButton
          icon={TextClearIcon}
          label="Clear"
          onClick={() => setMarkdown("")}
        />

        <span className="hidden h-4 w-px bg-border sm:block" />

        <ThemeToggle />
      </div>
    </header>
  );
}
