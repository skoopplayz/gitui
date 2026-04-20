import type { VibeCoderResponse } from "@/lib/ai-schema";

export type ProjectFile = {
  path: string;
  language: string;
  description: string;
  content: string;
};

export type WorkspaceProject = {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  prompt: string;
  tags: string[];
  files: ProjectFile[];
  activity: string[];
  lastResult?: VibeCoderResponse;
};

export const starterProjects: WorkspaceProject[] = [
  {
    id: "launchpad",
    name: "Launchpad OS",
    description: "A product studio dashboard with onboarding, AI copilots, and growth analytics.",
    updatedAt: "2 mins ago",
    prompt: "Build a SaaS control center for launching AI products fast.",
    tags: ["SaaS", "Dashboard", "Growth"],
    activity: [
      "Provisioned Vercel-ready Next.js scaffold",
      "Created dashboard hero and pricing flows",
      "Prepared deploy checklist and environment notes",
    ],
    files: [
      {
        path: "app/page.tsx",
        language: "tsx",
        description: "Main landing page",
        content: `export default function Page() {
  return (
    <main className="min-h-screen bg-black text-white">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <h1 className="text-6xl font-semibold">Launch products with unfair speed.</h1>
        <p className="mt-6 max-w-2xl text-lg text-white/70">
          A cinematic starter for founders building AI-native software on Vercel.
        </p>
      </section>
    </main>
  );
}`,
      },
      {
        path: "components/hero.tsx",
        language: "tsx",
        description: "Marketing hero section",
        content: `export function Hero() {
  return <div>Hero section placeholder</div>;
}`,
      },
    ],
  },
  {
    id: "studio-flow",
    name: "Studio Flow",
    description: "An internal design engineering workspace with reusable sections and prompts.",
    updatedAt: "14 mins ago",
    prompt: "Generate a collaborative builder that feels cinematic and premium.",
    tags: ["Workspace", "AI", "Collab"],
    activity: [
      "Designed Lovable-inspired prompt composer",
      "Added editor, preview, and task rail",
      "Saved project snapshot locally",
    ],
    files: [
      {
        path: "app/dashboard/page.tsx",
        language: "tsx",
        description: "Workspace dashboard",
        content: `export default function DashboardPage() {
  return <div>Workspace dashboard</div>;
}`,
      },
    ],
  },
];
