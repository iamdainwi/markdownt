import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Markdownt - Markdown Editor",
    short_name: "Markdownt",
    description:
      "A fast Markdown editor with live preview, GitHub-flavored Markdown, syntax highlighting, heading anchors, images, blockquotes, and KaTeX math.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["productivity", "utilities", "developer"],
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
