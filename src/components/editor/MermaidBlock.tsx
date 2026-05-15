"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

interface MermaidBlockProps {
  code: string;
}

// Module-level counter — stable, outside React's lifecycle, not a ref
let diagramCounter = 0;

export function MermaidBlock({ code }: MermaidBlockProps) {
  // Each mounted instance gets a unique, stable numeric ID
  const idRef = useRef<string | null>(null);
  if (idRef.current === null) {
    idRef.current = `mermaid-diagram-${++diagramCounter}`;
  }

  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Use resolvedTheme so we always get "light" or "dark", never "system"
  const mermaidTheme = resolvedTheme === "dark" ? "dark" : "default";

  useEffect(() => {
    // Capture a stable copy of the ID for this effect closure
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
        });

        const { svg: rendered } = await mermaid.render(id, code.trim());

        if (!cancelled) {
          setSvg(rendered);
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
      className="my-4 flex justify-center overflow-x-auto rounded-md border border-border bg-card px-4 py-4"
      // mermaid returns a sanitised SVG string — safe to inject
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
