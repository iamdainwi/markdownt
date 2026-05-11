# Markdownt

A fast, local-first Markdown editor with a live preview, GitHub-flavored Markdown, syntax highlighting, heading anchors, task lists, image rendering, blockquotes, and KaTeX math support.

Markdownt is built for people who write technical documentation, engineering notes, READMEs, specs, tutorials, and long-form Markdown every day. The interface is intentionally compact: write on the left, preview on the right, use the toolbar when Markdown syntax is not top of mind, and keep moving.

## Product Overview

Markdownt focuses on the core writing loop:

- Draft Markdown quickly in a focused editor.
- Preview rendered output in real time.
- Use formatting controls for common Markdown actions.
- Persist drafts locally in the browser.
- Export or copy Markdown when ready.

The application does not require a backend, account system, database, or external content service. Drafts are stored in `localStorage` on the user's device.

## Key Features

| Area | Capability |
| --- | --- |
| Markdown rendering | GitHub-flavored Markdown, tables, strikethrough, task lists, soft line breaks |
| Writing workflow | Split-pane editor and preview, scroll sync, auto-save, copy Markdown, download Markdown |
| Formatting toolbar | Heading, bold, italic, link, image, blockquote, inline or fenced code, bullet list, numbered list, task item, math |
| Code | Prism-based syntax highlighting, line numbers, copy button for fenced code blocks |
| Technical docs | Inline and block math with KaTeX |
| Navigation | Heading IDs and hover anchor links for `h1` through `h6` |
| Media | Styled image rendering for Markdown images |
| SEO | Metadata, canonical URL, Open Graph, Twitter card, robots, sitemap, and web manifest |
| Privacy | Local-first draft persistence; no server-side document storage |

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI runtime | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, shadcn-compatible primitives |
| Markdown | `react-markdown`, `remark-gfm`, `remark-breaks`, `rehype-raw`, `rehype-slug` |
| Math | `remark-math`, `rehype-katex`, `katex` |
| Code highlighting | `react-syntax-highlighter` |
| Layout | `react-resizable-panels` |
| Icons | Hugeicons |
| Quality | ESLint, TypeScript, Next production build |

## Repository Structure

```txt
.
|-- public/
|   `-- *.svg
|-- src/
|   |-- app/
|   |   |-- globals.css
|   |   |-- layout.tsx
|   |   |-- manifest.ts
|   |   |-- page.tsx
|   |   |-- robots.ts
|   |   `-- sitemap.ts
|   |-- components/
|   |   `-- ui/
|   |       |-- button.tsx
|   |       `-- resizable.tsx
|   |-- lib/
|   |   `-- utils.ts
|   `-- types/
|       `-- react-syntax-highlighter.d.ts
|-- next.config.ts
|-- package.json
|-- pnpm-lock.yaml
`-- tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer

This project uses `pnpm` and includes a committed lockfile. Prefer `pnpm` for reproducible installs.

### Install Dependencies

```bash
pnpm install
```

### Run Locally

```bash
pnpm dev
```

Open the local URL printed by Next.js, usually:

```txt
http://localhost:3000
```

If port `3000` is already in use, Next.js may select another available port.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the local development server |
| `pnpm build` | Create a production build and run TypeScript checks |
| `pnpm start` | Start the production server after a build |
| `pnpm lint` | Run ESLint |

## Environment Variables

Markdownt works without environment variables in local development.

For production deployments, set:

```bash
NEXT_PUBLIC_SITE_URL=https://markdownt.vercel.app
```

This value is used for:

- Canonical metadata
- Sitemap URLs
- `robots.txt` sitemap reference
- Open Graph metadata base

If the variable is not set, the application falls back to:

```txt
https://markdownt.vercel.app
```

## Markdown Support

Markdownt supports the Markdown features most technical writers expect:

````md
# Heading
## Section

- [x] Completed task
- [ ] Open task

> Blockquote for callouts or references.

Inline math: $E = mc^2$

$$
\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
$$

| Feature | Status |
| --- | --- |
| Tables | Supported |
| Math | Supported |

```ts
export function hello(name: string) {
  return `Hello, ${name}`;
}
```
````

For convenience, Markdownt also normalizes loose heading input in the preview. For example, `#Title` and `##Title` render as headings without changing the raw text in the editor.

## SEO and Web Metadata

SEO is configured through the Next.js App Router metadata APIs.

Implemented assets and routes:

- `src/app/layout.tsx`: site title, description, keywords, canonical URL, Open Graph, Twitter card, robots policy, app metadata, theme color
- `src/app/manifest.ts`: generated web manifest at `/manifest.webmanifest`
- `src/app/robots.ts`: generated `robots.txt`
- `src/app/sitemap.ts`: generated `sitemap.xml`
- `src/app/favicon.ico`: app favicon

The production build generates:

```txt
/
/_not-found
/manifest.webmanifest
/robots.txt
/sitemap.xml
```

## Privacy Model

Markdownt is local-first by default.

- Draft content is saved in browser `localStorage`.
- No document content is sent to an application server.
- No authentication or account data is required.
- No database is required for the current application.

Important note: because drafts live in `localStorage`, clearing browser data may remove saved drafts.

## Accessibility and UX Notes

The interface is designed around predictable, keyboard-friendly workflows:

- The editor preserves focus after toolbar actions.
- Toolbar controls include accessible labels and browser tooltips.
- The Tab key inserts two spaces in the editor.
- Preview and editor scrolling stay synchronized.
- Heading anchors improve in-document navigation and linkability.
- Resizable panels let users tune the writing and preview balance.

## Development Notes

This repository uses a newer Next.js version. Before changing routing, metadata, layout, or App Router behavior, review the local docs in:

```txt
node_modules/next/dist/docs/
```

The app is primarily implemented in `src/app/page.tsx` because the current product surface is a single-page editor. Shared primitives live under `src/components/ui`.

## Quality Gates

Run these before opening a pull request or deploying:

```bash
pnpm lint
pnpm build
```

Expected result:

- ESLint exits cleanly.
- TypeScript checks complete.
- Next.js production build succeeds.
- Static SEO routes are generated.

## Deployment

The app can be deployed to any platform that supports Next.js.

Recommended production checklist:

1. Set `NEXT_PUBLIC_SITE_URL` to the final public domain.
2. Run `pnpm build`.
3. Confirm `/robots.txt`, `/sitemap.xml`, and `/manifest.webmanifest` resolve correctly.
4. Confirm Open Graph metadata using the deployment URL.
5. Confirm draft persistence in a real browser session.

## Roadmap

Near-term improvements:

- Import and export multiple files.
- Keyboard shortcuts for toolbar actions.
- Split view mode preferences.
- Dark mode toggle.
- Print and PDF-friendly preview styles.
- Search within document.
- Optional persisted workspace history.

Later improvements:

- Multi-document library.
- Cloud sync as an optional layer.
- Collaborative editing.
- Custom Markdown themes.
- Mermaid diagram support.
- Command palette.

## Contributing

Contributions should preserve the product's core values:

- Keep the writing loop fast.
- Avoid unnecessary dependencies.
- Prefer accessible, predictable UI patterns.
- Keep Markdown behavior explicit and testable.
- Do not introduce server storage without a clear privacy model.

Before submitting changes:

```bash
pnpm lint
pnpm build
```

## License

This project is currently private. Add a license before distributing, publishing, or accepting external contributions.
