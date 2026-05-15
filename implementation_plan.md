# Markdownt — Modular Refactor + Feature Expansion Plan

## Summary

A zero-breaking-behavior restructure of `page.tsx` into a clean, scalable module hierarchy. On top of the refactor, two new features are added:

1. **Theme toggle** (light / dark)
2. **PDF download** (prints the preview exactly as rendered)
3. **AI document generation** (Groq-powered; user gives structure/topic → streams markdown into editor)

---

## Design Decisions

### State Management → **Zustand**

Given the scope (AI streaming state, theme, PDF generation flag, editor content), Zustand is the right choice:
- No context-wrapping boilerplate
- Handles async/streaming states cleanly (AI generation)
- Easy to split into slices as the app grows
- Tiny bundle (~3 KB)

### Theme → **`next-themes`**
- SSR-safe (no flash on load), integrates perfectly with shadcn's `.dark` class strategy
- Zero configuration — just wrap the layout

### PDF → **Browser Print API + print CSS**
- Zero extra dependencies
- Produces output *exactly* matching the preview (same fonts, colors, styles)
- Opens a new window with the rendered preview HTML + all CSS injected, then triggers `window.print()`
- No canvas-based rasterization artifacts

### AI → **Groq SDK + Next.js Route Handler (streaming)**
- Groq API key stays server-side in `.env.local` — never exposed to the client
- The route streams tokens back using the `ReadableStream` / `Response` streaming API
- The client reads the stream and appends tokens incrementally into the editor
- Model: `llama-3.3-70b-versatile` (fast, high quality for document generation)

---

## New Dependencies

| Package | Why |
|---|---|
| `zustand` | State store |
| `next-themes` | SSR-safe theme toggle |
| `groq-sdk` | Groq AI client (server-only) |

No new UI-heavy libraries. PDF is zero-dep.

---

## Target Folder Structure

```
src/
├── app/
│   ├── globals.css              (unchanged)
│   ├── layout.tsx               (add ThemeProvider)
│   ├── page.tsx                 ← slim orchestrator (~50 lines)
│   ├── api/
│   │   └── generate/
│   │       └── route.ts         [NEW] Groq streaming route handler
│   ├── manifest.ts              (unchanged)
│   ├── robots.ts                (unchanged)
│   └── sitemap.ts               (unchanged)
│
├── components/
│   ├── ui/                      (shadcn — existing)
│   │   ├── button.tsx
│   │   ├── resizable.tsx
│   │   ├── tooltip.tsx
│   │   ├── dialog.tsx           [NEW via shadcn add]
│   │   ├── select.tsx           [NEW via shadcn add]
│   │   ├── textarea.tsx         [NEW via shadcn add]
│   │   ├── badge.tsx            [NEW via shadcn add]
│   │   └── label.tsx            [NEW via shadcn add]
│   │
│   └── editor/
│       ├── EditorToolbar.tsx    [NEW] header bar
│       ├── EditorPane.tsx       [NEW] textarea panel
│       ├── PreviewPane.tsx      [NEW] react-markdown panel
│       ├── StatusBar.tsx        [NEW] footer stats
│       ├── ToolbarButton.tsx    [NEW] icon+tooltip atom
│       ├── CopyCodeButton.tsx   [NEW] code block copy button
│       ├── ThemeToggle.tsx      [NEW] sun/moon toggle button
│       ├── AiGenerateDialog.tsx [NEW] AI generation modal
│       └── markdown/
│           ├── mdComponents.tsx [NEW] all ReactMarkdown overrides
│           └── Heading.tsx      [NEW] anchor heading atom
│
├── hooks/
│   ├── useEditorActions.ts      [NEW] all format* callbacks
│   └── useScrollSync.ts         [NEW] scroll sync logic
│
├── store/
│   └── editor.ts                [NEW] Zustand store (markdown, stats, AI state)
│
├── lib/
│   ├── utils.ts                 (unchanged)
│   ├── markdown.ts              [NEW] constants + normalizeLooseHeadings
│   └── pdf.ts                   [NEW] printPreview() utility
│
└── types/
    ├── react-syntax-highlighter.d.ts  (unchanged)
    └── editor.ts                [NEW] shared TS types
```

---

## Detailed File Breakdown

### `src/lib/markdown.ts` [NEW]
Extracts: `STORAGE_KEY`, `DEFAULT_MD`, `normalizeLooseHeadings()`

### `src/lib/pdf.ts` [NEW]
```ts
// Opens a print-ready window with the preview's rendered HTML + all styles injected
export function printPreview(previewRef: React.RefObject<HTMLDivElement>) { ... }
```
Collects all `<style>` and `<link rel="stylesheet">` from the current document, injects them into a new window along with the preview's `innerHTML`, and calls `window.print()`.

### `src/types/editor.ts` [NEW]
```ts
export type EditorStats = { wordCount: number; charCount: number; lineCount: number };
export type AiState = "idle" | "generating" | "error";
```

---

### `src/store/editor.ts` [NEW] — Zustand store
**Slices:**
- **Editor slice**: `markdown`, `setMarkdown`, `hydrated`, `setHydrated` — with localStorage sync via a `persist` middleware
- **Stats slice**: derived `wordCount`, `charCount`, `lineCount`, `previewMarkdown` (computed via `useMemo`-equivalent selectors)
- **AI slice**: `aiState: AiState`, `aiError: string | null`, `setAiState`, `generateDocument(prompt, type)` — streams from `/api/generate`

---

### `src/hooks/useEditorActions.ts` [NEW]
All formatting callbacks extracted from `page.tsx`. Takes `textareaRef` as input, reads/writes `markdown` from the Zustand store.

Returns: `{ formatHeading, formatBold, formatItalic, formatLink, formatImage, formatQuote, formatCode, formatBulletList, formatNumberedList, formatTask, formatMath, handleCopyMd, handleDownload, handleKeyDown, copiedMd }`

### `src/hooks/useScrollSync.ts` [NEW]
Extracts `syncingRef` + `handleEditorScroll`. Takes `{ textareaRef, previewRef }`.

---

### `src/components/editor/ToolbarButton.tsx` [NEW]
Extracted `ToolbarButton` component (icon + shadcn Tooltip).

### `src/components/editor/CopyCodeButton.tsx` [NEW]
Extracted `CopyCodeButton` component.

### `src/components/editor/ThemeToggle.tsx` [NEW]
Uses `useTheme()` from `next-themes`. Renders a `ToolbarButton` with `Sun` / `Moon` HugeIcon toggling between light and dark.

### `src/components/editor/markdown/Heading.tsx` [NEW]
Extracted `Heading` component with anchor link on hover.

### `src/components/editor/markdown/mdComponents.tsx` [NEW]
The full `mdComponents` map extracted from `page.tsx`. Returns `React.ComponentProps<typeof ReactMarkdown>["components"]`.

### `src/components/editor/EditorPane.tsx` [NEW]
Left `ResizablePanel` with `<textarea>`. Receives handlers via props.

### `src/components/editor/PreviewPane.tsx` [NEW]
Right `ResizablePanel` with `ReactMarkdown` + prose wrapper. Accepts `previewRef`.

### `src/components/editor/StatusBar.tsx` [NEW]
`<footer>` bar. Reads stats from Zustand store. Will also show "AI generating…" indicator when `aiState === "generating"`.

### `src/components/editor/EditorToolbar.tsx` [NEW]
`<header>` bar. Renders format buttons group, stats display, and right-side actions (copy, download, PDF, AI, theme toggle, clear).

### `src/components/editor/AiGenerateDialog.tsx` [NEW]
A shadcn `Dialog` with:
- **Document Type** — shadcn `Select`: Lab Manual, Project Report, README, Technical Spec, Essay, Custom
- **Topic / Title** — shadcn `Input`
- **Structure / Outline** — shadcn `Textarea` (optional — "what sections do you want?")
- **Generate** button — calls `store.generateDocument()`, streams tokens into `markdown`
- Loading spinner + disable state while generating
- Error display on failure

### `src/app/api/generate/route.ts` [NEW]
```ts
// POST { documentType, topic, outline? }
// Streams markdown back using Groq's streaming API
export async function POST(req: Request) { ... }
```
Uses `groq-sdk`, reads `GROQ_API_KEY` from env, returns a `ReadableStream` response.

---

### `src/app/layout.tsx` [MODIFY]
Wraps children in `<ThemeProvider attribute="class" defaultTheme="system" enableSystem>` from `next-themes`. One import + one wrapper — nothing else changes.

### `src/app/page.tsx` [MODIFY → ~50 lines]
```tsx
"use client";
import { useRef } from "react";
import { ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable";
import { useEditorActions } from "@/hooks/useEditorActions";
import { useScrollSync } from "@/hooks/useScrollSync";
import { useEditorStore } from "@/store/editor";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { EditorPane } from "@/components/editor/EditorPane";
import { PreviewPane } from "@/components/editor/PreviewPane";
import { StatusBar } from "@/components/editor/StatusBar";

export default function MarkdownEditor() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const { markdown, setMarkdown, hydrated, previewMarkdown, stats } = useEditorStore();
  const actions = useEditorActions({ textareaRef });
  const { handleEditorScroll } = useScrollSync({ textareaRef, previewRef });

  return (
    <main className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      <EditorToolbar actions={actions} stats={stats} hydrated={hydrated} previewRef={previewRef} />
      <div className="flex-1 min-h-0">
        <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
          <EditorPane
            markdown={markdown}
            setMarkdown={setMarkdown}
            textareaRef={textareaRef}
            onKeyDown={actions.handleKeyDown}
            onScroll={handleEditorScroll}
          />
          <ResizableHandle withHandle />
          <PreviewPane previewRef={previewRef} previewMarkdown={previewMarkdown} />
        </ResizablePanelGroup>
      </div>
      <StatusBar />
    </main>
  );
}
```

---

## New Feature UX Flows

### PDF Download
`EditorToolbar` → "Download PDF" button → calls `printPreview(previewRef)` → browser print dialog → user saves as PDF. The preview styles (prose, fonts, colors) are all carried into the print window.

### AI Generate
`EditorToolbar` → "Generate with AI" button (sparkle icon) → `AiGenerateDialog` opens → user fills form → clicks "Generate" → tokens stream into the editor in real time → dialog closes automatically when done (or user can close early).

---

## Verification Plan

### Build
```bash
pnpm run build   # must pass, zero TS errors
pnpm run lint    # must pass
```

### Manual (browser)
- [ ] All 11 toolbar format buttons work
- [ ] Copy markdown + download `.md` work
- [ ] Scroll sync editor ↔ preview
- [ ] localStorage persistence survives refresh
- [ ] Resizable panels drag
- [ ] Code block copy-on-hover + syntax highlighting
- [ ] Math (KaTeX), tables, task lists, images, blockquotes render
- [ ] Theme toggle switches light ↔ dark (respects system pref on first load)
- [ ] PDF download opens print dialog with preview content
- [ ] AI dialog opens, generates document, streams into editor
- [ ] AI error state shows correctly on failure
