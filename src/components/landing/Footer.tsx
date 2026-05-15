import { QuillWrite02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 py-12 bg-background">
      <div className="container mx-auto max-w-6xl px-4 flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-2 font-semibold">
          <HugeiconsIcon icon={QuillWrite02Icon} size={20} />
          Markdownt
        </div>
        <p className="text-sm text-muted-foreground">
          Built for technical writers. Local-first privacy.
        </p>
      </div>
    </footer>
  );
}
