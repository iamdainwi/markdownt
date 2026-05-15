import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  SparklesIcon, 
  WorkflowSquare01Icon, 
  Database02Icon, 
  Pdf02Icon, 
  EyeIcon, 
  PaintBrush02Icon 
} from "@hugeicons/core-free-icons";

const features = [
  {
    title: "Live Preview",
    description: "See your Markdown rendered in real-time as you type, complete with synchronized scrolling.",
    icon: EyeIcon,
  },
  {
    title: "AI Document Generation",
    description: "Upload a template and let Llama 3 generate your lab manuals, reports, and specs instantly.",
    icon: SparklesIcon,
  },
  {
    title: "Mermaid Diagrams",
    description: "Embed complex flowcharts, sequence diagrams, and architecture maps natively with Mermaid.",
    icon: WorkflowSquare01Icon,
  },
  {
    title: "Local-First Storage",
    description: "Your drafts are saved directly to your browser's localStorage. No accounts, no databases, complete privacy.",
    icon: Database02Icon,
  },
  {
    title: "Pixel-Perfect PDF Export",
    description: "Download your rendered documents to PDF exactly as they appear on screen.",
    icon: Pdf02Icon,
  },
  {
    title: "Light & Dark Mode",
    description: "Beautifully crafted themes that adapt to your system preferences automatically.",
    icon: PaintBrush02Icon,
  },
];

export function Features() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Everything you need for technical writing
          </h2>
          <p className="text-lg text-muted-foreground">
            Built from the ground up for developers, engineers, and researchers who want to focus on content.
          </p>
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <Card key={i} className="border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:bg-background hover:shadow-md hover:-translate-y-1">
              <CardHeader>
                <div className="mb-4 inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <HugeiconsIcon icon={feature.icon} size={20} strokeWidth={2} />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
