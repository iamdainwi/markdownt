# Markdownt

> A fast, local-first Markdown editor with a live split-pane preview, AI document generation, Mermaid diagram support, PDF export, and a light/dark theme toggle.

Markdownt is built for people who write technical documentation, lab manuals, project reports, READMEs, and long-form Markdown every day. Write on the left, preview on the right. Use the toolbar when Markdown syntax is not top of mind. Let the AI draft the structure and content when you need to move fast.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Usage](#usage)
  - [Markdown Cheatsheet](#markdown-cheatsheet)
  - [AI Document Generation](#ai-document-generation)
- [Project Structure](#project-structure)
- [Accessibility](#accessibility)
- [Privacy](#privacy)
- [Contributing](#contributing)
- [License](#license)
- [Disclaimer](#disclaimer)

---

## Features

### Editor & Live Preview
- **Split-Pane Layout:** Resizable divider between editor and real-time preview with scroll synchronization.
- **Local-First Auto-Save:** Drafts are automatically saved to `localStorage`, ensuring work survives page refreshes.
- **Enhanced Typing:** Tab key inserts two spaces without focus jumping.
- **Rich Markdown Support:** Renders GitHub-flavored Markdown (tables, strikethrough, task lists), KaTeX for math ($$ equations $$), and Prism.js for syntax-highlighted code blocks.
- **Mermaid Diagrams:** Live rendering from ` ```mermaid ` code blocks.

### Interactive Toolbar
A rich toolbar providing quick access to common Markdown actions, including headers, bold/italic, links, images, blockquotes, code fences, lists, math environments, diagram templates, and AI generation. Additional actions include copying raw Markdown, downloading `.md` files, and exporting exactly-matched PDFs.

### Theming
Fully supported Light and Dark modes via CSS variables (shadcn), respecting the user's system preference on first load.

---

## Architecture

Markdownt is built with a modern web stack optimized for performance, type safety, and maintainability.

| Component             | Technology |
| --------------------- | ---------- |
| **Framework**         | [Next.js 16](https://nextjs.org/) (App Router) |
| **UI Runtime**        | [React 19](https://react.dev/) |
| **Language**          | TypeScript |
| **Styling**           | [Tailwind CSS 4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/) |
| **State Management**  | [Zustand 5](https://github.com/pmndrs/zustand) (with `persist` middleware) |
| **Markdown Parsing**  | `react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-katex` |
| **Code Highlighting** | `react-syntax-highlighter` (Prism) |
| **Diagrams**          | [Mermaid 11](https://mermaid.js.org/) (Client-only dynamic import) |
| **AI Integration**    | [Groq SDK](https://console.groq.com/docs/quickstart) (`llama-3.3-70b-versatile`) |

---

## Getting Started

### Prerequisites

Ensure you have the following installed:
- Node.js (v20 or newer)
- pnpm (v10 or newer)

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-org/markdownt.git
cd markdownt
pnpm install
```

### Environment Variables

Copy the example configuration to create your local environment file:

```bash
cp .env.local.example .env.local
```

Populate `.env.local` with your configuration:
```env
# Required for AI document generation (Get a free key at https://console.groq.com)
GROQ_API_KEY=your_groq_api_key_here

# Required for production SEO (canonical URLs, sitemap, Open Graph)
NEXT_PUBLIC_SITE_URL=https://markdownt.vercel.app
```
*Note: `GROQ_API_KEY` is strictly used server-side and is never exposed to the browser. The application will function gracefully without it (AI features will return 503).*

### Running Locally

Start the local development server:

```bash
pnpm dev
```

Navigate to `http://localhost:3000` in your web browser.

---

## Usage

### Markdown Cheatsheet

Markdownt supports extended Markdown syntax. Here are a few examples:

````markdown
# Heading 1
## Heading 2

**bold** and *italic*

- [x] Completed task
- [ ] Pending task

> Blockquote text

Inline math: $E = mc^2$

$$
\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}
$$

| Header A | Header B |
| -------- | -------- |
| Cell 1   | Cell 2   |

```python
def hello(name: str) -> str:
    return f"Hello, {name}"
```

```mermaid
flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Retry]
```
````

### AI Document Generation

Powered by Groq's `llama-3.3-70b-versatile` model. Click the **✦ AI** button in the toolbar and configure:
1. **Document Type:** (e.g., Lab Manual, Project Report, Technical Specification).
2. **Topic:** The subject matter of your document.
3. **Structure (Optional):** Specific sections to include.

The generated content streams directly into the editor. Mermaid diagrams are automatically integrated when appropriate.

---

## Project Structure

```text
markdownt/
├── src/
│   ├── app/                  # Next.js App Router pages, API routes, layout, SEO metadata
│   ├── components/           # UI components (shadcn primitives, editor components)
│   ├── hooks/                # Custom React hooks (e.g., scroll sync, editor actions)
│   ├── lib/                  # Utility functions (markdown parsers, PDF export)
│   ├── store/                # Zustand global state management
│   └── types/                # TypeScript type definitions
├── public/                   # Static assets
└── package.json              # Project metadata and dependencies
```

---

## Accessibility

Markdownt is designed with accessibility in mind:
- Comprehensive `aria-label` tags and visible tooltips on all interactive elements.
- Predictable focus management (focus remains in the editor after toolbar actions).
- Accessible keyboard shortcuts (e.g., Tab key inserts spaces).
- Responsive UI that adapts to diverse screen sizes and input methods.
- Anchor links on headings for deep linking and document navigation.

---

## Privacy

**Markdownt is a local-first application:**
- Draft content is stored strictly within your browser's `localStorage`.
- No user content is transmitted to external servers, with the sole exception of AI prompts (which only occur upon explicit user interaction).
- No user accounts, authentication, or central databases are utilized.

*Warning: Clearing your browser's site data will permanently remove unsaved local drafts.*

---

## Contributing

We welcome contributions! Please adhere to the following guidelines:
1. Maintain the fast, distraction-free writing experience.
2. Utilize accessible and predictable UI patterns.
3. Ensure Markdown parsing behavior remains explicit and thoroughly testable.
4. Avoid introducing server-side storage requirements; maintain the privacy-first model.
5. Run quality checks before submitting a Pull Request:
   ```bash
   pnpm lint
   pnpm build
   ```

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Disclaimer

This is not an officially supported Google product.
