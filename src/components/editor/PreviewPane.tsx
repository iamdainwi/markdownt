"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import { ResizablePanel } from "@/components/ui/resizable";
import { mdComponents } from "./markdown/mdComponents";

interface PreviewPaneProps {
  previewRef: React.RefObject<HTMLDivElement | null>;
  previewMarkdown: string;
}

// Defined outside component to avoid new array references on every render
const remarkPlugins = [remarkGfm, remarkBreaks, remarkMath];
const rehypePlugins = [rehypeRaw, rehypeSlug, rehypeKatex];

export function PreviewPane({ previewRef, previewMarkdown }: PreviewPaneProps) {
  return (
    <ResizablePanel defaultSize={50} minSize={20}>
      <div ref={previewRef} className="h-full overflow-auto px-6 py-4 bg-muted/10">
        <div
          className="
            prose dark:prose-invert max-w-none

            prose-headings:font-semibold prose-headings:tracking-tight
            prose-h1:text-2xl prose-h1:font-bold prose-h1:border-b prose-h1:border-border prose-h1:pb-2 prose-h1:mb-4
            prose-h2:text-lg prose-h2:font-semibold prose-h2:mt-8 prose-h2:mb-3
            prose-h3:text-base prose-h3:font-medium prose-h3:mt-6 prose-h3:mb-2
            prose-h4:text-sm prose-h4:font-medium prose-h4:uppercase prose-h4:tracking-wider prose-h4:text-muted-foreground

            prose-p:leading-7 prose-p:text-sm
            prose-strong:text-foreground prose-strong:font-semibold
            prose-em:text-muted-foreground

            prose-hr:border-border prose-hr:my-6

            prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground

            prose-li:text-sm prose-li:leading-6
            prose-ul:my-3 prose-ol:my-3

            prose-a:text-primary prose-a:no-underline hover:prose-a:underline

            prose-pre:p-0 prose-pre:bg-transparent prose-pre:m-0
            prose-code:before:content-none prose-code:after:content-none
            prose-code:text-[0.8em] prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded
          "
        >
          <ReactMarkdown
            remarkPlugins={remarkPlugins}
            rehypePlugins={rehypePlugins}
            components={mdComponents}
          >
            {previewMarkdown}
          </ReactMarkdown>
        </div>
      </div>
    </ResizablePanel>
  );
}
