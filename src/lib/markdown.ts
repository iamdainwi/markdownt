export const STORAGE_KEY = "md-editor-draft";

export const DEFAULT_MD = `# GitHub Markdown Test

Here is a task list:
- [x] Install react-markdown
- [x] Install remark-gfm
- [ ] Build the next big thing

You can also use ~~strikethrough~~ and tables:

| Feature | Supported |
|---------|-----------|
| Tables  | ✅        |
| Tasks   | ✅        |
| Mermaid | ✅        |

> Good documents let structure do the heavy lifting.

Inline math works: $E = mc^2$

$$
\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}
$$

## Diagrams with Mermaid

\`\`\`mermaid
flowchart TD
    A[📝 Write Markdown] --> B{Need a diagram?}
    B -->|Yes| C[Add a mermaid fence]
    B -->|No| D[Keep writing]
    C --> E[✅ Renders live in preview]
    D --> E
\`\`\`

![Markdown mark](https://upload.wikimedia.org/wikipedia/commons/4/48/Markdown-mark.svg)

\`\`\`rust
fn main() {
    println!("Hello, world!");
}
\`\`\`
`;

/**
 * Ensures ATX headings always have a space after the `#` characters.
 * Skips lines inside fenced code blocks to avoid mangling code.
 */
export function normalizeLooseHeadings(source: string): string {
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
