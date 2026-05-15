"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
      {/* Background gradients */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]" />
      
      <div className="container mx-auto max-w-6xl px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl space-y-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-sm font-medium">
            <HugeiconsIcon icon={Rocket01Icon} size={16} className="text-primary" />
            <span>Markdownt v1.0 is now live</span>
          </div>
          
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            The minimal, fast <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
              Markdown Editor
            </span>
          </h1>
          
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Write on the left. Preview on the right. AI when you need it. 
            Local-first, privacy-focused, and incredibly fast.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/editor">
              <Button size="lg" className="rounded-full gap-2 h-12 px-8 text-base">
                Start Writing Now
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mx-auto mt-16 max-w-5xl"
        >
          <div className="rounded-xl border border-border/50 bg-card/50 p-2 shadow-2xl backdrop-blur-sm">
            <div className="rounded-lg overflow-hidden border border-border/50 bg-background flex aspect-[16/9]">
              {/* Fake editor window */}
              <div className="w-1/2 border-r border-border/50 p-6 font-mono text-sm text-muted-foreground text-left space-y-2">
                <p><span className="text-primary">#</span> Project Overview</p>
                <p>Welcome to the new **Markdownt** editor.</p>
                <br />
                <p><span className="text-primary">-</span> [x] Super fast</p>
                <p><span className="text-primary">-</span> [x] Live preview</p>
                <p><span className="text-primary">-</span> [x] AI generation</p>
                <p><span className="text-primary">-</span> [x] Mermaid diagrams</p>
              </div>
              <div className="w-1/2 p-6 text-left space-y-4 bg-muted/20 text-foreground">
                <h1 className="text-3xl font-bold">Project Overview</h1>
                <p>Welcome to the new <strong>Markdownt</strong> editor.</p>
                <ul className="list-none space-y-2 pt-2 text-sm">
                  <li className="flex items-center gap-2"><input type="checkbox" readOnly checked className="rounded-sm text-primary" /> Super fast</li>
                  <li className="flex items-center gap-2"><input type="checkbox" readOnly checked className="rounded-sm text-primary" /> Live preview</li>
                  <li className="flex items-center gap-2"><input type="checkbox" readOnly checked className="rounded-sm text-primary" /> AI generation</li>
                  <li className="flex items-center gap-2"><input type="checkbox" readOnly checked className="rounded-sm text-primary" /> Mermaid diagrams</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
