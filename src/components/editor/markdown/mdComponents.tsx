"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { cn } from "@/lib/utils";
import { Heading } from "./Heading";
import { CopyCodeButton } from "../CopyCodeButton";
import { MermaidBlock } from "../MermaidBlock";


// ─── Code block ──────────────────────────────────────────────────────────────

function CodeBlock({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  const match = /language-(\w+)/.exec(className || "");
  const raw = String(children).replace(/\n$/, "");

  // Render mermaid fences as diagrams
  if (match?.[1] === "mermaid") {
    return <MermaidBlock code={raw} />;
  }

  if (match) {
    return (
      <div className="relative group my-4">
        <CopyCodeButton code={raw} />
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match[1]}
          PreTag="div"
          showLineNumbers
          customStyle={{ margin: 0, borderRadius: "0.375rem" }}
        >
          {raw}
        </SyntaxHighlighter>
      </div>
    );
  }

  return (
    <code className="px-1 py-0.5 rounded text-sm bg-muted font-mono" {...props}>
      {children}
    </code>
  );
}

// ─── Component map ────────────────────────────────────────────────────────────

export const mdComponents: React.ComponentProps<typeof ReactMarkdown>["components"] = {
  code: CodeBlock,

  h1: (props) => <Heading level={1} {...props} />,
  h2: (props) => <Heading level={2} {...props} />,
  h3: (props) => <Heading level={3} {...props} />,
  h4: (props) => <Heading level={4} {...props} />,
  h5: (props) => <Heading level={5} {...props} />,
  h6: (props) => <Heading level={6} {...props} />,

  input: ({ className, type, ...props }: React.InputHTMLAttributes<HTMLInputElement>) =>
    type === "checkbox" ? (
      <input
        type="checkbox"
        className={cn("mr-2 size-4 rounded border-border accent-primary", className)}
        readOnly
        {...props}
      />
    ) : (
      <input type={type} className={className} {...props} />
    ),

  li: ({ className, children, ...props }: React.LiHTMLAttributes<HTMLLIElement>) => (
    <li
      className={cn(className?.includes("task-list-item") && "list-none", className)}
      {...props}
    >
      {children}
    </li>
  ),

  blockquote: ({ children }: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
    <blockquote className="my-5 rounded-md border-l-4 border-primary bg-muted/50 px-4 py-3 text-sm leading-7 text-muted-foreground [&>p]:my-0">
      {children}
    </blockquote>
  ),

  img: ({ alt, className, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt ?? ""}
      className={cn(
        "my-5 max-h-[460px] max-w-full rounded-md border border-border bg-card object-contain shadow-sm",
        className,
      )}
      loading="lazy"
      {...props}
    />
  ),

  table: ({ children }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-4 w-full overflow-x-auto rounded-md border border-border">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-muted/60">{children}</thead>
  ),
  tbody: ({ children }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <tbody className="divide-y divide-border">{children}</tbody>
  ),
  tr: ({ children }: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr className="transition-colors hover:bg-muted/30">{children}</tr>
  ),
  th: ({ children }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-border">
      {children}
    </th>
  ),
  td: ({ children }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td className="px-4 py-2 text-sm text-foreground">{children}</td>
  ),
};
