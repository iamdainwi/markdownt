export type AiState = "idle" | "generating" | "error";

export interface EditorStats {
  wordCount: number;
  charCount: number;
  lineCount: number;
}

export type DocumentType =
  | "Lab Manual"
  | "Project Report"
  | "README"
  | "Technical Specification"
  | "Essay"
  | "Research Paper"
  | "Meeting Notes"
  | "Custom";

export interface GenerateDocumentParams {
  documentType: DocumentType;
  topic: string;
  outline?: string;
  templateText?: string;
}
