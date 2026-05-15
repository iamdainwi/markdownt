"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

interface MermaidBlockProps {
  code: string;
}

let diagramCounter = 0;

export function MermaidBlock({ code }: MermaidBlockProps) {
  const idRef = useRef<string | null>(null);
  if (idRef.current === null) {
    idRef.current = `mermaid-diagram-${++diagramCounter}`;
  }

  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mermaidTheme = resolvedTheme === "dark" ? "dark" : "default";

  useEffect(() => {
    const id = idRef.current!;
    let cancelled = false;

    (async () => {
      try {
        const { default: mermaid } = await import("mermaid");

        mermaid.initialize({
          startOnLoad: false,
          theme: mermaidTheme as "dark" | "default",
          securityLevel: "loose",
          fontFamily: "inherit",
          sequence: { showSequenceNumbers: false },
          flowchart: {
            htmlLabels: true,
            useMaxWidth: true,
          },
        });

        // Mermaid caches renders by ID — bust the cache on re-render
        // by removing any existing element with this ID from the DOM
        document.getElementById(id)?.remove();

        const { svg: rendered } = await mermaid.render(id, code.trim());

        if (!cancelled) {
          // Strip fixed width/height so CSS controls sizing
          const scaled = rendered
            .replace(/(<svg[^>]*)\swidth="[^"]*"/, "$1")
            .replace(/(<svg[^>]*)\sheight="[^"]*"/, "$1")
            // Ensure viewBox is present for proper scaling
            .replace(
              /<svg(?![^>]*viewBox)/,
              '<svg style="max-width:100%;height:auto;"',
            );

          setSvg(scaled);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg(null);
          setError(
            err instanceof Error
              ? err.message.replace(/^Error:\s*/i, "")
              : "Failed to render diagram",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code, mermaidTheme]);

  if (error) {
    return (
      <div className="my-4 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
        <p className="font-semibold text-destructive mb-1">Diagram error</p>
        <pre className="whitespace-pre-wrap font-mono text-xs text-destructive/80 overflow-x-auto">
          {error}
        </pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-4 flex h-16 items-center justify-center rounded-md border border-border bg-muted/30 text-xs text-muted-foreground font-mono animate-pulse">
        Rendering diagram…
      </div>
    );
  }

  return (
    <div
      className="my-4 overflow-x-auto rounded-md border border-border bg-card px-4 py-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}