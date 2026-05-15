# Markdownt

A fast, local-first Markdown editor with a live split-pane preview, AI document generation, Mermaid diagram support, PDF export, and a light/dark theme toggle.

Markdownt is built for people who write technical documentation, lab manuals, project reports, READMEs, and long-form Markdown every day. Write on the left, preview on the right. Use the toolbar when Markdown syntax is not top of mind. Let the AI draft the structure and content when you need to move fast.

---

## Features

### Editor
- Split-pane layout with a resizable divider
- Real-time preview with scroll sync
- Auto-save to `localStorage` — drafts survive page refreshes
- Tab key inserts two spaces (no focus-jump)
- Heading anchors with hover `#` links on `h1` – `h6`

### Toolbar
| Button | Action |
|---|---|
| H2 | Insert a heading prefix |
| **B** | Wrap selection in bold |
| *I* | Wrap selection in italic |
| Link | Insert `[text](url)` |
| Image | Insert `![alt](url)` |
| Blockquote | Prefix lines with `> ` |
| Code | Inline or fenced code |
| Bullet list | Prefix lines with `- ` |
| Numbered list | Prefix lines with `1. ` |
| Task | Prefix lines with `- [ ] ` |
| Math | Inline `$…$` or block `$$…$$` |
| Diagram | Insert a Mermaid flowchart template |
| ✦ AI | Open the AI document generator |
| Copy MD | Copy raw Markdown to clipboard |
| Download MD | Save as `.md` file |
| Download PDF | Print-to-PDF via browser (matches preview exactly) |
| Clear | Empty the editor |
| ☀ / ☾ | Toggle light / dark mode |

### Markdown Rendering
- GitHub-flavored Markdown (tables, strikethrough, task lists)
- Soft line breaks (`remark-breaks`)
- Inline and block math via KaTeX
- Syntax-highlighted fenced code blocks (Prism, line numbers, inline copy button)
- Mermaid diagrams rendered live from ` ```mermaid ` fences
- Styled blockquotes, images, and tables
- Loose heading normalization (`#Title` → `# Title`)

### AI Document Generation
Powered by [Groq](https://console.groq.com) (`llama-3.3-70b-versatile`). Click the ✦ button and fill in:

- **Document type** — Lab Manual, Project Report, README, Technical Specification, Essay, Research Paper, Meeting Notes, or Custom
- **Topic / title** — what the document is about
- **Structure / outline** *(optional)* — list the sections you want

The AI streams tokens directly into the editor. Mermaid diagrams are included automatically for any document type that benefits from flowcharts or architecture diagrams.

### PDF Export
Click **Download PDF** to open a browser print dialog. The output matches the live preview exactly — same fonts, colors, KaTeX math, and code highlighting.

### Theming
Light and dark mode with full CSS variable theming via shadcn. The toggle respects the user's system preference on first load.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| UI Runtime | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui |
| State | Zustand 5 (with `persist` middleware) |
| Theme | `next-themes` |
| Markdown | `react-markdown`, `remark-gfm`, `remark-breaks`, `rehype-raw`, `rehype-slug` |
| Math | `remark-math`, `rehype-katex`, KaTeX |
| Code highlighting | `react-syntax-highlighter` (Prism) |
| Diagrams | Mermaid 11 (dynamic import, client-only) |
| Layout | `react-resizable-panels` |
| Icons | Hugeicons |
| AI | Groq SDK (`llama-3.3-70b-versatile`) |
| Quality | ESLint, TypeScript strict, Next.js production build |

---

## Repository Structure

```
src/
├── app/
│   ├── api/generate/route.ts   Groq streaming API route
│   ├── globals.css
│   ├── layout.tsx              ThemeProvider + TooltipProvider + SEO metadata
│   ├── page.tsx                Slim orchestrator (~55 lines)
│   ├── manifest.ts
│   ├── robots.ts
│   └── sitemap.ts
│
├── components/
│   ├── ThemeProvider.tsx       next-themes client wrapper
│   ├── ui/                     shadcn primitives
│   │   ├── button.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── resizable.tsx
│   │   ├── select.tsx
│   │   ├── textarea.tsx
│   │   └── tooltip.tsx
│   └── editor/
│       ├── AiGenerateDialog.tsx
│       ├── CopyCodeButton.tsx
│       ├── EditorPane.tsx
│       ├── EditorToolbar.tsx
│       ├── MermaidBlock.tsx
│       ├── PreviewPane.tsx
│       ├── StatusBar.tsx
│       ├── ThemeToggle.tsx
│       ├── ToolbarButton.tsx
│       └── markdown/
│           ├── Heading.tsx
│           └── mdComponents.tsx
│
├── hooks/
│   ├── useEditorActions.ts     All 12 format callbacks + clipboard/download
│   └── useScrollSync.ts        Editor ↔ preview scroll sync
│
├── lib/
│   ├── markdown.ts             STORAGE_KEY, DEFAULT_MD, normalizeLooseHeadings
│   ├── pdf.ts                  printPreview() — browser print-to-PDF
│   └── utils.ts
│
├── store/
│   └── editor.ts               Zustand store (markdown, AI state, persistence)
│
└── types/
    ├── editor.ts               EditorStats, AiState, DocumentType, etc.
    └── react-syntax-highlighter.d.ts
```

---

## Getting Started

### Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer

### Install

```bash
pnpm install
```

### Environment Variables

Copy the example below into `.env.local`:

```bash
# Required for AI document generation — get a free key at https://console.groq.com
GROQ_API_KEY=your_groq_api_key_here

# Required for production SEO (canonical URLs, sitemap, Open Graph)
NEXT_PUBLIC_SITE_URL=https://markdownt.vercel.app
```

> **Note:** `GROQ_API_KEY` is only read server-side and is never exposed to the browser. The rest of the app works without it — the AI generate button will return a `503` if the key is missing.

### Run Locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the local development server |
| `pnpm build` | Production build + TypeScript check |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

---

## Markdown Cheatsheet

````md
# Heading 1
## Heading 2

**bold** and *italic*

- [x] Done
- [ ] To do

> Blockquote

Inline math: $E = mc^2$

$$
\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
$$

| Column A | Column B |
|---|---|
| Cell 1   | Cell 2   |

```python
def hello(name: str) -> str:
    return f"Hello, {name}"
```

```mermaid
flowchart TD
    A[Write] --> B{Review}
    B -->|Good| C[Publish]
    B -->|Revise| A
```
````

---

## SEO

Implemented via the Next.js App Router metadata API:

| Asset | Route |
|---|---|
| Metadata + Open Graph + Twitter | `src/app/layout.tsx` |
| Web manifest | `/manifest.webmanifest` |
| robots.txt | `/robots.txt` |
| sitemap.xml | `/sitemap.xml` |

Set `NEXT_PUBLIC_SITE_URL` in production for correct canonical URLs and sitemap references.

---

## Privacy

Markdownt is local-first:

- Draft content lives in browser `localStorage` only.
- No document content is sent to any server (AI prompts are the only network calls, and only when you explicitly click **Generate**).
- No account, authentication, or database is required.

> Clearing browser storage will remove saved drafts.

---

## Accessibility

- All toolbar buttons have `aria-label` and visible tooltips.
- Editor preserves focus after every toolbar action.
- Tab key inserts two spaces without jumping focus.
- Resizable panels adapt to any screen width.
- Heading anchors support in-document navigation and deep linking.

---

## Quality Gates

Run before every PR or deployment:

```bash
pnpm lint    # zero errors
pnpm build   # zero TypeScript errors, clean production bundle
```

---

## Deployment

Deploy to any platform that supports Next.js (Vercel, Railway, Fly.io, etc.).

Production checklist:

1. Set `NEXT_PUBLIC_SITE_URL` to your public domain.
2. Set `GROQ_API_KEY` if AI generation is needed.
3. Run `pnpm build` and confirm it passes.
4. Verify `/robots.txt`, `/sitemap.xml`, and `/manifest.webmanifest` resolve.
5. Test AI generation and PDF export in the deployed environment.

---

## Roadmap

- [ ] Keyboard shortcuts for all toolbar actions
- [ ] Command palette (`⌘K`)
- [ ] Multiple open documents / tabs
- [ ] Search within document
- [ ] Document history / version snapshots
- [ ] Custom syntax highlight themes
- [ ] Cloud sync (optional layer, privacy-preserving)

---

## Contributing

Contributions should preserve the core values:

- Keep the writing loop fast and distraction-free.
- Prefer accessible, predictable UI patterns.
- Keep Markdown behavior explicit and testable.
- Do not introduce server storage without a clear privacy model.
- Run `pnpm lint && pnpm build` before submitting.

---

## License

MIT — see [LICENSE](./LICENSE) for details.
