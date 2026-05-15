"use client";

import { useState } from "react";
import { SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/editor";
import type { DocumentType } from "@/types/editor";
import { ToolbarButton } from "./ToolbarButton";

const DOCUMENT_TYPES: DocumentType[] = [
  "Lab Manual",
  "Project Report",
  "README",
  "Technical Specification",
  "Essay",
  "Research Paper",
  "Meeting Notes",
  "Custom",
];

export function AiGenerateDialog() {
  const aiState = useEditorStore((s) => s.aiState);
  const aiError = useEditorStore((s) => s.aiError);
  const generateDocument = useEditorStore((s) => s.generateDocument);
  const setAiError = useEditorStore((s) => s.setAiError);

  const [open, setOpen] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType>("Project Report");
  const [topic, setTopic] = useState("");
  const [outline, setOutline] = useState("");

  const isGenerating = aiState === "generating";

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setOpen(false);
    await generateDocument({
      documentType,
      topic: topic.trim(),
      outline: outline.trim() || undefined,
    });
  };

  const handleOpenChange = (next: boolean) => {
    if (isGenerating) return; // block closing while streaming
    setOpen(next);
    if (!next) setAiError(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <ToolbarButton
          icon={SparklesIcon}
          label="Generate with AI"
          onClick={() => setOpen(true)}
          active={isGenerating}
        />
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HugeiconsIcon icon={SparklesIcon} size={18} strokeWidth={1.8} />
            Generate document with AI
          </DialogTitle>
          <DialogDescription>
            Describe what you want and the AI will generate a complete, well-structured
            Markdown document for you.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Document type */}
          <div className="grid gap-1.5">
            <Label htmlFor="doc-type">Document type</Label>
            <Select
              value={documentType}
              onValueChange={(v) => setDocumentType(v as DocumentType)}
            >
              <SelectTrigger id="doc-type">
                <SelectValue placeholder="Select type…" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Topic */}
          <div className="grid gap-1.5">
            <Label htmlFor="topic">
              Topic / title{" "}
              <span className="text-destructive">*</span>
            </Label>
            <Input
              id="topic"
              placeholder="e.g. Physics Lab Manual for Optics Experiments"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
            />
          </div>

          {/* Outline */}
          <div className="grid gap-1.5">
            <Label htmlFor="outline">
              Structure / outline{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Textarea
              id="outline"
              placeholder={`e.g.\n1. Introduction\n2. Theory\n3. Apparatus\n4. Procedure\n5. Observations\n6. Results & Discussion\n7. Conclusion`}
              value={outline}
              onChange={(e) => setOutline(e.target.value)}
              rows={6}
              className="resize-none font-mono text-sm"
            />
          </div>

          {aiError && (
            <p className="text-sm text-destructive rounded-md bg-destructive/10 px-3 py-2">
              {aiError}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="gap-2"
          >
            <HugeiconsIcon icon={SparklesIcon} size={14} strokeWidth={2} />
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
