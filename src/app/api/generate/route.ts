import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

type DocumentType =
  | "Lab Manual"
  | "Project Report"
  | "README"
  | "Technical Specification"
  | "Essay"
  | "Research Paper"
  | "Meeting Notes"
  | "Custom";

const SYSTEM_PROMPTS: Record<DocumentType, string> = {
  "Research Paper": `You are a technical writer producing academic research papers.

RULES:
- Output raw Markdown only. No preamble, no meta-commentary.
- Structure: Abstract → Introduction → Related Work → Methodology → Results/Discussion → Conclusion → References.
- Abstract: 150-250 words, covers problem, approach, key findings. No citations.
- Introduction: establish the problem, state the gap in existing work, state your contribution clearly.
- Related Work: group prior work by theme/approach, not chronologically. Critically compare, don't just summarize.
- Methodology: precise enough to reproduce. Use numbered steps, equations in LaTeX fences where needed, diagrams in Mermaid.
- Results: data first, interpretation second. Use tables for comparisons.
- Citations: use [Author, Year] inline. List references at the end in consistent format.
- Tone: third-person, past tense for methodology/results, present tense for established facts.
- No filler. No "this paper aims to". State things directly.`,

  "README": `You are a technical writer producing README files for software projects.

RULES:
- Output raw Markdown only.
- Structure: title + one-line description → what it does → quick install → usage with real code examples → configuration → API reference (if applicable) → contributing → license.
- Lead with value: what problem does this solve and for whom. One paragraph max.
- Every code block must have a language tag and be copy-pasteable as-is.
- Flags, env vars, config keys: table with Name | Type | Default | Description columns.
- No marketing language. No "blazing fast", "simple", "easy".
- Keep it scannable. Developers skim READMEs.`,

  "Lab Manual": `You are a technical writer producing lab manuals for academic or professional use.

RULES:
- Output raw Markdown only.
- Structure: Objective → Theory/Background → Materials & Equipment → Pre-lab Questions → Procedure → Observations/Data Table → Calculations → Result Analysis → Conclusion → Safety Notes.
- Procedure: strictly numbered steps. One action per step. No ambiguity.
- Data tables: pre-formatted with correct column headers, units in header not cells.
- Safety warnings as blockquotes: > ⚠️ WARNING: ...
- Theory section: concise, only what's needed to understand the experiment.
- Include expected observations so students can verify they're on track.`,

  "Technical Specification": `You are a technical writer producing technical specification documents.

RULES:
- Output raw Markdown only.
- Structure: Overview → Goals & Non-Goals → Background → Detailed Design → API/Interface Contracts → Data Models → Error Handling → Security Considerations → Performance Constraints → Open Questions → Alternatives Considered.
- Goals AND Non-Goals both required — non-goals prevent scope creep.
- API contracts: method signature, params table, return type, error codes.
- Data models: schema with types, constraints, nullable fields.
- Every design decision needs a one-sentence rationale.
- Open Questions section for unresolved decisions. Don't hide uncertainty.`,

  "Project Report": `You are a technical writer producing project reports.

RULES:
- Output raw Markdown only.
- Structure: Executive Summary → Problem Statement → Objectives → Methodology → Implementation → Results & Analysis → Challenges & Solutions → Conclusion → Future Scope → Appendix (if needed).
- Executive Summary: half page max. Decision-makers read only this.
- Implementation: architecture diagram in Mermaid, tech stack table, key decisions with rationale.
- Results: quantified where possible. Avoid "the system performed well".
- Challenges: be honest. State what failed and how it was fixed or mitigated.`,

  "Essay": `You are a technical writer producing structured essays.

RULES:
- Output raw Markdown only.
- Structure: Introduction (hook + thesis) → body paragraphs (one claim each, evidence, analysis) → Conclusion (synthesis, not summary).
- Thesis must be arguable, not a fact.
- Each body paragraph: topic sentence → evidence/example → analysis → transition.
- No bullet points in the body. Prose only.
- Conclusion must not just restate the intro. Synthesize, broaden, or challenge.
- Tone matches context: academic essays get formal register, opinion pieces get direct voice.`,

  "Meeting Notes": `You are a technical writer producing meeting notes.

RULES:
- Output raw Markdown only.
- Structure: Date/Time/Attendees → Agenda → Discussion (per agenda item) → Decisions Made → Action Items → Next Meeting.
- Action Items: table with Task | Owner | Due Date columns. Every action item needs an owner.
- Decisions: state the decision, one line. Not the debate — the outcome.
- Discussion: brief, factual. Not a transcript.
- If nothing was decided on an agenda item, say "No decision reached. Carried to next meeting."`,

  "Custom": `You are a technical writer. Your only job is to generate Markdown documents that are dense, accurate, and immediately usable.

RULES:
- Output raw Markdown only. No preamble, no closing remarks.
- No filler. Every sentence must carry information.
- Use prose for explanations, bullets only for genuinely enumerable items.
- Use tables for comparisons and structured data.
- Code blocks with correct language tags for all code and commands.
- Diagrams in Mermaid fences.
- Do not invent placeholders. Use real names, versions, flags where relevant.`,
};

const TEMPERATURE: Record<DocumentType, number> = {
  "Technical Specification": 0.3,
  "Lab Manual": 0.3,
  "Meeting Notes": 0.3,
  "Project Report": 0.5,
  "Research Paper": 0.5,
  "README": 0.5,
  "Essay": 0.7,
  "Custom": 0.6,
};

function resolveSystemPrompt(documentType: string): string {
  return SYSTEM_PROMPTS[documentType as DocumentType] ?? SYSTEM_PROMPTS["Custom"];
}

function resolveTemperature(documentType: string): number {
  return TEMPERATURE[documentType as DocumentType] ?? 0.5;
}

function buildUserPrompt(
  topic: string,
  outline?: string,
  templateText?: string,
): string {
  const parts = [`Topic: ${topic}`];

  if (templateText?.trim()) {
    parts.push(
      `\nMatch the structure and tone of this reference template exactly:\n--- TEMPLATE ---\n${templateText.trim()}\n--- END ---`,
    );
  }

  if (outline?.trim()) {
    parts.push(`\nRequired outline:\n${outline.trim()}`);
  }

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

  let body: {
    documentType?: string;
    topic?: string;
    outline?: string;
    templateText?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { documentType, topic, outline, templateText } = body;

  if (!documentType || !topic) {
    return NextResponse.json(
      { error: "documentType and topic are required." },
      { status: 400 },
    );
  }

  const groq = new Groq({ apiKey });

  try {
    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: resolveSystemPrompt(documentType) },
        { role: "user", content: buildUserPrompt(topic, outline, templateText) },
      ],
      stream: true,
      max_tokens: 8192,
      temperature: resolveTemperature(documentType),
    });

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) controller.enqueue(encoder.encode(text));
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
    const message = err instanceof Error ? err.message : "Unknown error from Groq API.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}