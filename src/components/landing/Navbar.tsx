import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QuillWrite02Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ThemeToggle } from "@/components/editor/ThemeToggle";

export function Navbar() {
  return (
    <header className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/40">
      <div className="container mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="bg-primary/10 p-1.5 rounded-md text-primary">
            <HugeiconsIcon icon={QuillWrite02Icon} size={20} />
          </div>
          Markdownt
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link href="/editor">
            <Button size="sm" className="gap-2 rounded-full px-5">
              Open Editor
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
