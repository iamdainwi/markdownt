declare module "react-syntax-highlighter" {
  import type { ComponentType, ReactNode } from "react";

  type SyntaxHighlighterProps = {
    children?: ReactNode;
    language?: string;
    PreTag?: string;
    showLineNumbers?: boolean;
    style?: Record<string, unknown>;
    customStyle?: Record<string, unknown>;
  };

  export const Prism: ComponentType<SyntaxHighlighterProps>;
}

declare module "react-syntax-highlighter/dist/esm/styles/prism" {
  export const vscDarkPlus: Record<string, unknown>;
}
