import { z } from "zod";
import { fail, ok } from "@/lib/http";

const schema = z.object({
  prompt: z.string().min(1),
  model: z.string().optional()
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Prompt is required");
  }

  const ollamaBaseUrl = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
  const model = parsed.data.model ?? process.env.OLLAMA_MODEL ?? "llama3";

  try {
    const response = await fetch(`${ollamaBaseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt: parsed.data.prompt,
        stream: false
      })
    });

    if (!response.ok) {
      return fail("Ollama request failed", response.status);
    }

    const data = await response.json();
    return ok({ output: data.response, model });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Unable to reach Ollama", 502);
  }
}
