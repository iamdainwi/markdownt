"use client";
import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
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
} from "@hugeicons/core-free-icons";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const STORAGE_KEY = "md-editor-draft";

function normalizeLooseHeadings(source: string) {
  let inFence = false;

  return source
    .split("\n")
    .map((line) => {
      if (/^\s{0,3}(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;

      return line.replace(/^(\s{0,3})(#{1,6})(?=\S)(?!#)(.*)$/, "$1$2 $3");
    })
    .join("\n");
}

const DEFAULT_MD = `# GitHub Markdown Test

Here is a task list:
- [x] Install react-markdown
- [x] Install remark-gfm
- [ ] Build the next big thing

You can also use ~~strikethrough~~ and tables:

| Feature | Supported |
|---------|-----------|
| Tables  | ✅        |
| Tasks   | ✅        |

> Good documents let structure do the heavy lifting.

Inline math works: $E = mc^2$

$$
\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}
$$

![Markdown mark](https://upload.wikimedia.org/wikipedia/commons/4/48/Markdown-mark.svg)

\`\`\`rust
fn main() {
    println!("Hello, world!");
}
\`\`\`
`;

/** Inline copy button shown on code block hover */
function CopyCodeButton({ code }: { code: string }) {
  const [label, setLabel] = useState("copy");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setLabel("copied!");
    setTimeout(() => setLabel("copy"), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="
        absolute top-2 right-2 z-10
        opacity-0 group-hover:opacity-100
        transition-opacity duration-150
        text-[10px] px-2 py-0.5
        bg-white/10 hover:bg-white/20
        text-white/70 hover:text-white
        rounded font-mono
      "
    >
      {label}
    </button>
  );
}

function ToolbarButton({
  icon,
  label,
  onClick,
}: {
  icon: IconSvgElement;
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          title={label}
          aria-label={label}
          onClick={onClick}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border/70 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <HugeiconsIcon icon={icon} size={15} strokeWidth={1.8} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}

function Heading({
  level,
  children,
  className,
  id,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & {
  level: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  const Tag = `h${level}` as const;
  const headingStyles = {
    1: "mb-4 border-b border-border pb-2 text-2xl font-bold tracking-tight text-foreground",
    2: "mb-3 mt-8 text-xl font-semibold tracking-tight text-foreground",
    3: "mb-2 mt-6 text-lg font-semibold tracking-tight text-foreground",
    4: "mb-2 mt-5 text-sm font-semibold uppercase text-muted-foreground",
    5: "mb-2 mt-4 text-sm font-semibold text-foreground",
    6: "mb-2 mt-4 text-xs font-semibold uppercase text-muted-foreground",
  } satisfies Record<typeof level, string>;

  return React.createElement(
    Tag,
    {
      ...props,
      id,
      className: cn("group scroll-mt-5", headingStyles[level], className),
    },
    <>
      {children}
      {id ? (
        <a
          href={`#${id}`}
          aria-label="Copy heading link"
          className="ml-2 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground hover:text-foreground"
        >
          #
        </a>
      ) : null}
    </>,
  );
}

export default function MarkdownEditor() {
  // Server and first client render must produce identical HTML.
  // Init with DEFAULT_MD always; hydrate from localStorage after mount.
  const [markdown, setMarkdown] = useState<string>(DEFAULT_MD);
  const [hydrated, setHydrated] = useState(false);

  const [copiedMd, setCopiedMd] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const syncingRef = useRef(false);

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
    [markdown],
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
        return {
          text,
          selectionStart: 0,
          selectionEnd: text.length,
        };
      });
    },
    [replaceSelection],
  );

  // Hydrate from localStorage on mount, then enable auto-save
  useEffect(() => {
    queueMicrotask(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMarkdown(saved);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, markdown);
  }, [markdown, hydrated]);

  // — Stats
  const wordCount = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;
  const charCount = markdown.length;
  const lineCount = markdown.split("\n").length;
  const previewMarkdown = useMemo(
    () => normalizeLooseHeadings(markdown),
    [markdown],
  );

  // — Tab key: insert 2 spaces instead of focus-jumping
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
    [markdown],
  );

  // — Scroll sync: editor → preview (percentage-based)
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
  }, []);

  // — Copy full markdown to clipboard
  const handleCopyMd = useCallback(async () => {
    await navigator.clipboard.writeText(markdown);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  }, [markdown]);

  // — Download as .md file
  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.md";
    a.click();
    URL.revokeObjectURL(url);
  }, [markdown]);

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

  const CodeBlock = useCallback(
    ({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) => {
      const match = /language-(\w+)/.exec(className || "");
      const raw = String(children).replace(/\n$/, "");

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
        <code
          className="px-1 py-0.5 rounded text-sm bg-muted font-mono"
          {...props}
        >
          {children}
        </code>
      );
    },
    [],
  );

  const mdComponents = {
    code: CodeBlock,
    h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={1} {...props} />
    ),
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={2} {...props} />
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={3} {...props} />
    ),
    h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={4} {...props} />
    ),
    h5: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={5} {...props} />
    ),
    h6: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <Heading level={6} {...props} />
    ),
    input: ({
      className,
      type,
      ...props
    }: React.InputHTMLAttributes<HTMLInputElement>) =>
      type === "checkbox" ? (
        <input
          type="checkbox"
          className={cn(
            "mr-2 size-4 rounded border-border accent-primary",
            className,
          )}
          readOnly
          {...props}
        />
      ) : (
        <input type={type} className={className} {...props} />
      ),
    li: ({
      className,
      children,
      ...props
    }: React.LiHTMLAttributes<HTMLLIElement>) => (
      <li
        className={cn(
          className?.includes("task-list-item") && "list-none",
          className,
        )}
        {...props}
      >
        {children}
      </li>
    ),
    blockquote: ({
      children,
    }: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
      <blockquote className="my-5 rounded-md border-l-4 border-primary bg-muted/50 px-4 py-3 text-sm leading-7 text-muted-foreground [&>p]:my-0">
        {children}
      </blockquote>
    ),
    img: ({
      alt,
      className,
      ...props
    }: React.ImgHTMLAttributes<HTMLImageElement>) => (
      // Markdown image dimensions are user-authored and unknown at render time.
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
  } as React.ComponentProps<typeof ReactMarkdown>["components"];

  return (
    <main className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      {/* Toolbar */}
      <header className="shrink-0 flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border bg-card/70 text-[11px] font-mono text-muted-foreground select-none">
        <span className="mr-1 text-foreground font-semibold tracking-tight">
          md://editor
        </span>

        <div className="flex items-center gap-1 rounded-md border border-border/70 bg-muted/20 p-1">
          <ToolbarButton
            icon={Heading02Icon}
            label="Heading"
            onClick={formatHeading}
          />
          <ToolbarButton
            icon={TextBoldIcon}
            label="Bold"
            onClick={formatBold}
          />
          <ToolbarButton
            icon={TextItalicIcon}
            label="Italic"
            onClick={formatItalic}
          />
          <ToolbarButton icon={Link02Icon} label="Link" onClick={formatLink} />
          <ToolbarButton
            icon={Image02Icon}
            label="Image"
            onClick={formatImage}
          />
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
          <ToolbarButton
            icon={CheckListIcon}
            label="Task"
            onClick={formatTask}
          />
          <ToolbarButton icon={MathIcon} label="Math" onClick={formatMath} />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span
            className="hidden tabular-nums sm:inline"
            suppressHydrationWarning
          >
            {hydrated ? `${lineCount}L · ${wordCount}W · ${charCount}C` : ""}
          </span>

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
            icon={TextClearIcon}
            label="Clear"
            onClick={() => setMarkdown("")}
          />
        </div>
      </header>

      {/* Editor + Preview */}
      <div className="flex-1 min-h-0">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
          {/* Editor */}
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
                placeholder="Write markdown here..."
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                onKeyDown={handleKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Preview */}
          <ResizablePanel defaultSize={50} minSize={20}>
            <div
              ref={previewRef}
              className="h-full overflow-auto px-6 py-4 bg-muted/10"
            >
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
                  remarkPlugins={[remarkGfm, remarkBreaks, remarkMath]}
                  rehypePlugins={[rehypeRaw, rehypeSlug, rehypeKatex]}
                  components={mdComponents}
                >
                  {previewMarkdown}
                </ReactMarkdown>
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Status bar */}
      <footer className="shrink-0 flex items-center px-4 h-6 border-t border-border bg-card/40 text-[10px] font-mono text-muted-foreground/60 select-none">
        <span>auto-saved · tab = 2 spaces · scroll synced · math enabled</span>
      </footer>
    </main>
  );
}
