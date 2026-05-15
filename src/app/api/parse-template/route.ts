import { NextRequest, NextResponse } from "next/server";
import * as mammoth from "mammoth";
// @ts-expect-error - pdf-parse types don't declare a default export properly
import pdfParse from "pdf-parse";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    let text = "";

    if (file.name.toLowerCase().endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (file.name.toLowerCase().endsWith(".pdf")) {
      const data = await pdfParse(buffer);
      text = data.text;
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Only .docx and .pdf are supported." },
        { status: 400 }
      );
    }

    // Clean up excessive whitespace
    text = text.replace(/\\n{3,}/g, "\\n\\n").trim();

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Template parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse template file." },
      { status: 500 }
    );
  }
}
