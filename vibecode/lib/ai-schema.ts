import { z } from "zod";

export const vibeCoderResponseSchema = z.object({
  title: z.string(),
  summary: z.string(),
  reply: z.string(),
  buildPlan: z.array(z.string()).max(6),
  commands: z.array(z.string()).max(5),
  files: z
    .array(
      z.object({
        path: z.string(),
        language: z.string(),
        description: z.string(),
        content: z.string(),
      }),
    )
    .max(6),
  preview: z.object({
    headline: z.string(),
    subheadline: z.string(),
    bullets: z.array(z.string()).max(4),
  }),
});

export type VibeCoderResponse = z.infer<typeof vibeCoderResponseSchema>;
