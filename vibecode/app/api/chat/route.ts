import { groq } from "@ai-sdk/groq";
import { generateText, Output } from "ai";
import { vibeCoderResponseSchema } from "@/lib/ai-schema";

export const maxDuration = 30;

const systemPrompt = `You are VibeCode, an elite AI product engineer that helps users design and ship polished full-stack apps.

You are generating responses for a browser-based "AI vibe coding" workspace inspired by Lovable and Replit.
Always think like a senior product engineer:
- be concrete
- propose UI and UX decisions
- generate implementation-ready files
- prefer Vercel-compatible architecture
- keep outputs compact but useful
- focus on modern Next.js App Router patterns

Return concise, high-signal output.`;

export async function POST(request: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return Response.json(
        { error: "Missing GROQ_API_KEY. Add it to your local or Vercel environment." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as {
      prompt?: string;
      context?: {
        projectName?: string;
        activeFile?: string;
        existingFiles?: string[];
      };
    };

    if (!body.prompt) {
      return Response.json({ error: "Prompt is required." }, { status: 400 });
    }

    const result = await generateText({
      model: groq(process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile"),
      system: systemPrompt,
      prompt: [
        `Project: ${body.context?.projectName ?? "Untitled workspace"}`,
        `Active file: ${body.context?.activeFile ?? "app/page.tsx"}`,
        `Existing files: ${(body.context?.existingFiles ?? []).join(", ") || "None"}`,
        "",
        "User request:",
        body.prompt,
        "",
        "Return implementation guidance plus a small generated file set.",
      ].join("\n"),
      output: Output.object({
        schema: vibeCoderResponseSchema,
      }),
    });

    return Response.json(result.output);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Groq error";
    return Response.json({ error: message }, { status: 500 });
  }
}
