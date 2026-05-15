/**
 * Prints the markdown preview in a new window so the user can save it as PDF.
 * The print window inherits all stylesheets from the current page, so the
 * output matches the live preview exactly (fonts, colors, prose styles, KaTeX).
 */
export function printPreview(previewEl: HTMLElement | null): void {
  if (!previewEl) return;

  // Collect all stylesheets from the current document
  const styleLinks = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  )
    .map((link) => `<link rel="stylesheet" href="${link.href}" />`)
    .join("\n");

  const styleBlocks = Array.from(document.querySelectorAll("style"))
    .map((style) => `<style>${style.textContent}</style>`)
    .join("\n");

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;

  printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Markdownt — Print Preview</title>
  ${styleLinks}
  ${styleBlocks}
  <style>
    /* Reset for clean print output */
    @media print {
      body { margin: 0; }
      @page { margin: 1.5cm; }
    }
    body {
      font-family: var(--font-sans, system-ui, sans-serif);
      background: #fff;
      color: #111;
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    /* Ensure code blocks look right in print */
    pre { page-break-inside: avoid; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  ${previewEl.innerHTML}
</body>
</html>`);

  printWindow.document.close();

  // Wait for resources (fonts, images) to load before printing
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
  };

  // Fallback if onload fires before we assign the handler
  setTimeout(() => {
    if (!printWindow.closed) {
      printWindow.focus();
      printWindow.print();
    }
  }, 800);
}
