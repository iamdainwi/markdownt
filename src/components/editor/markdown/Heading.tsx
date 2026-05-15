"use client";

import React from "react";
import { cn } from "@/lib/utils";

const headingStyles = {
  1: "mb-4 border-b border-border pb-2 text-2xl font-bold tracking-tight text-foreground",
  2: "mb-3 mt-8 text-xl font-semibold tracking-tight text-foreground",
  3: "mb-2 mt-6 text-lg font-semibold tracking-tight text-foreground",
  4: "mb-2 mt-5 text-sm font-semibold uppercase text-muted-foreground",
  5: "mb-2 mt-4 text-sm font-semibold text-foreground",
  6: "mb-2 mt-4 text-xs font-semibold uppercase text-muted-foreground",
} satisfies Record<1 | 2 | 3 | 4 | 5 | 6, string>;

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

export function Heading({ level, children, className, id, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;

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
