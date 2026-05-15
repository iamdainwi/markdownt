import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a professional technical writer. Generate well-structured, comprehensive Markdown documents.

Use proper Markdown formatting including:
- Headings (# ## ###)
- Bold and italic text
- Code blocks with language tags (e.g. \`\`\`python)
- Tables where appropriate
- Lists (ordered and unordered)
- Blockquotes for important notes

For any diagrams, flowcharts, architecture overviews, process flows, or sequence diagrams, use Mermaid syntax inside a \`\`\`mermaid fence. For example:
\`\`\`mermaid
flowchart TD
    A[Start] --> B[End]
\`\`\`

Output ONLY the Markdown content, no preamble or explanation.`;

function buildUserPrompt(
  documentType: string,
  topic: string,
  outline?: string,
): string {
  const parts = [
    `Generate a complete, comprehensive ${documentType} about the following topic:`,
    ``,
    `**Topic:** ${topic}`,
  ];

  if (outline?.trim()) {
    parts.push(``, `**Required structure/outline:**`, outline.trim());
  }

  parts.push(
    ``,
    `Make it detailed, professional, and immediately usable. Use appropriate Markdown formatting throughout.`,
  );

  return parts.join("\n");
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY is not configured. Add it to .env.local." },
      { status: 503 },
    );
  }

  let body: { documentType?: string; topic?: string; outline?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { documentType, topic, outline } = body;

  if (!documentType || !topic) {
    return NextResponse.json(
      { error: "documentType and topic are required" },
      { status: 400 },
    );
  }

  const groq = new Groq({ apiKey });

  try {
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(documentType, topic, outline) },
      ],
      stream: true,
      max_tokens: 8192,
      temperature: 0.7,
    });

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown error from Groq API";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
