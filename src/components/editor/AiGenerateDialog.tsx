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
  const [documentType, setDocumentType] =
    useState<DocumentType>("Project Report");
  const [topic, setTopic] = useState("");
  const [outline, setOutline] = useState("");
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const isGenerating = aiState === "generating" || isParsing;

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    let parsedTemplate = "";

    if (templateFile) {
      setIsParsing(true);
      setAiError(null);
      try {
        const formData = new FormData();
        formData.append("file", templateFile);

        const res = await fetch("/api/parse-template", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to parse template");
        }

        parsedTemplate = data.text;
      } catch (err) {
        setAiError(
          err instanceof Error ? err.message : "Failed to parse template",
        );
        setIsParsing(false);
        return; // Stop generation
      }
      setIsParsing(false);
    }

    setOpen(false);
    await generateDocument({
      documentType,
      topic: topic.trim(),
      outline: outline.trim() || undefined,
      templateText: parsedTemplate || undefined,
    });
  };

  const handleOpenChange = (next: boolean) => {
    if (isGenerating) return; // block closing while streaming
    setOpen(next);
    if (!next) {
      setAiError(null);
      setTemplateFile(null);
    }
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
            Describe what you want and the AI will generate a complete,
            well-structured Markdown document for you.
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
              Topic / title <span className="text-destructive">*</span>
            </Label>
            <Textarea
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
              className="text-sm"
              rows={4}
            />
          </div>

          {/* Outline */}
          {/* <div className="grid gap-1.5">
            <Label htmlFor="outline">
              Structure / outline{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Textarea
              id="outline"
              placeholder={`e.g.\n1. Introduction\n2. Theory\n3. Apparatus\n4. Procedure\n5. Observations\n6. Results & Discussion\n7. Conclusion`}
              value={outline}
              onChange={(e) => setOutline(e.target.value)}
              rows={4}
              className="resize-none font-mono text-sm"
            />
          </div> */}

          {/* Template */}
          <div className="grid gap-1.5">
            <Label htmlFor="template">
              Reference format{" "}
              <span className="text-muted-foreground text-xs">(DOCX/PDF)</span>
            </Label>
            <Input
              id="template"
              type="file"
              accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setTemplateFile(e.target.files?.[0] || null)}
              className="text-xs file:text-xs file:font-medium"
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
            {isParsing ? "Parsing template..." : "Generate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
