"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { signIn, signOut } from "next-auth/react";
import type { Session } from "next-auth";
import type { VibeCoderResponse } from "@/lib/ai-schema";
import { starterProjects, type ProjectFile, type WorkspaceProject } from "@/lib/default-project";

const STORAGE_KEY = "vibecode-projects";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const quickPrompts = [
  "Build a Stripe-enabled SaaS starter with onboarding and dashboard analytics.",
  "Create a Lovable-style landing page for an AI hiring copilot.",
  "Generate a Replit-like coding workspace with files, preview, and deploy checklist.",
  "Turn this into a social scheduling app with auth, calendar views, and team workspaces.",
];

function loadProjects() {
  if (typeof window === "undefined") {
    return starterProjects;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return starterProjects;
  }

  try {
    const parsed = JSON.parse(raw) as WorkspaceProject[];
    return parsed.length > 0 ? parsed : starterProjects;
  } catch {
    return starterProjects;
  }
}

function mergeFiles(existing: ProjectFile[], incoming: ProjectFile[]) {
  const map = new Map(existing.map((file) => [file.path, file]));
  for (const file of incoming) {
    map.set(file.path, file);
  }
  return Array.from(map.values());
}

export function AppShell({ session }: { session: Session | null }) {
  const [projects, setProjects] = useState<WorkspaceProject[]>(starterProjects);
  const [activeProjectId, setActiveProjectId] = useState(starterProjects[0]?.id ?? "");
  const [activeFilePath, setActiveFilePath] = useState(starterProjects[0]?.files[0]?.path ?? "");
  const [prompt, setPrompt] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Describe the app you want, and I’ll turn it into a Vercel-friendly plan with UI direction, generated files, and implementation steps.",
    },
  ]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const nextProjects = loadProjects();
    setProjects(nextProjects);
    setActiveProjectId(nextProjects[0]?.id ?? "");
    setActiveFilePath(nextProjects[0]?.files[0]?.path ?? "");
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? projects[0],
    [activeProjectId, projects],
  );

  const activeFile =
    activeProject?.files.find((file) => file.path === activeFilePath) ?? activeProject?.files[0];

  const generatedPreview = activeProject?.lastResult?.preview;

  async function runPrompt(nextPrompt: string) {
    if (!nextPrompt.trim() || !activeProject) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: nextPrompt,
    };

    setChat((current) => [...current, userMessage]);
    setPrompt("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: nextPrompt,
            context: {
              projectName: activeProject.name,
              activeFile: activeFile?.path,
              existingFiles: activeProject.files.map((file) => file.path),
            },
          }),
        });

        if (!response.ok) {
          const error = (await response.json().catch(() => null)) as { error?: string } | null;
          setChat((current) => [
            ...current,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content:
                error?.error ?? "The Groq request failed. Add your env vars and try again.",
            },
          ]);
          return;
        }

        const result = (await response.json()) as VibeCoderResponse;

        setChat((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: result.reply,
          },
        ]);

        setProjects((current) =>
          current.map((project) => {
            if (project.id !== activeProject.id) {
              return project;
            }

            return {
              ...project,
              description: result.summary,
              prompt: nextPrompt,
              updatedAt: "Just now",
              files: mergeFiles(project.files, result.files),
              activity: [result.title, ...result.buildPlan],
              lastResult: result,
            };
          }),
        );

        if (result.files[0]?.path) {
          setActiveFilePath(result.files[0].path);
        }
      } catch (error) {
        setChat((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              error instanceof Error
                ? error.message
                : "A network error interrupted the Groq request.",
          },
        ]);
      }
    });
  }

  function createProject() {
    const project: WorkspaceProject = {
      id: crypto.randomUUID(),
      name: `New Build ${projects.length + 1}`,
      description: "Fresh workspace for a new AI-generated product idea.",
      updatedAt: "Just now",
      prompt: "Design something bold and production-minded.",
      tags: ["New", "AI"],
      activity: ["Workspace created", "Waiting for first prompt"],
      files: [
        {
          path: "app/page.tsx",
          language: "tsx",
          description: "Initial page",
          content: `export default function Page() {\n  return <main>Start building</main>;\n}`,
        },
      ],
    };

    setProjects((current) => [project, ...current]);
    setActiveProjectId(project.id);
    setActiveFilePath(project.files[0].path);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-white/8 bg-black/50 px-4 py-5 lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-blue-500 text-sm font-bold">
              V
            </div>
            <div>
              <p className="text-sm text-white/50">AI vibe builder</p>
              <h1 className="text-lg font-semibold">VibeCode</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={createProject}
            className="mb-6 w-full rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-left text-sm transition hover:bg-white/10"
          >
            + New project
          </button>

          <div className="space-y-2">
            <p className="px-2 text-xs uppercase tracking-[0.3em] text-white/35">Projects</p>
            {projects.map((project) => {
              const active = project.id === activeProject?.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id);
                    setActiveFilePath(project.files[0]?.path ?? "");
                  }}
                  className={`w-full rounded-2xl px-3 py-3 text-left transition ${
                    active ? "bg-white text-black" : "bg-white/4 text-white hover:bg-white/8"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{project.name}</p>
                      <p className={`mt-1 text-xs ${active ? "text-black/60" : "text-white/45"}`}>
                        {project.updatedAt}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex-1">
          <section className="relative overflow-hidden border-b border-white/8 px-5 pb-10 pt-5 md:px-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(97,122,255,0.75),transparent_28%),radial-gradient(circle_at_68%_70%,rgba(255,45,146,0.9),transparent_32%),radial-gradient(circle_at_48%_44%,rgba(255,255,255,0.12),transparent_22%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,15,0.18),rgba(10,10,15,0.55),rgba(10,10,15,0.95))]" />

            <div className="relative mx-auto max-w-7xl">
              <header className="mb-16 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="mb-3 inline-flex rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs text-white/70 backdrop-blur">
                    Vercel-ready AI workspace powered by Groq
                  </p>
                  <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">
                    Build the next thing from a single prompt.
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {session?.user ? (
                    <>
                      <div className="rounded-full border border-white/10 bg-black/35 px-4 py-2 text-sm text-white/75">
                        {session.user.name ?? session.user.email}
                      </div>
                      <button
                        type="button"
                        onClick={() => signOut()}
                        className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black"
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => signIn("google")}
                      className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black"
                    >
                      Continue with Google
                    </button>
                  )}
                </div>
              </header>

              <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-[#19181d]/85 p-4 shadow-[0_20px_90px_rgba(0,0,0,0.45)] backdrop-blur-xl">
                <div className="min-h-28 rounded-[1.5rem] bg-black/20 p-4">
                  <textarea
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="Ask VibeCode to create a product, redesign a page, scaffold a feature, or generate implementation files..."
                    className="h-24 w-full resize-none border-0 bg-transparent text-base text-white outline-none placeholder:text-white/30"
                  />
                </div>
                <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-wrap gap-2">
                    {quickPrompts.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setPrompt(item);
                        }}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70 transition hover:bg-white/10"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => runPrompt(prompt)}
                    disabled={isPending}
                    className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isPending ? "Generating..." : "Build"}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 md:px-8 xl:grid-cols-[1.1fr_1.2fr_0.95fr]">
            <div className="space-y-5">
              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/35">Workspace</p>
                    <h3 className="mt-2 text-2xl font-semibold">{activeProject?.name}</h3>
                  </div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
                    Ready for Vercel
                  </span>
                </div>

                <p className="text-sm leading-6 text-white/60">{activeProject?.description}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {activeProject?.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs text-white/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  <Metric label="Files" value={String(activeProject?.files.length ?? 0)} />
                  <Metric label="Tasks" value={String(activeProject?.activity.length ?? 0)} />
                  <Metric label="Auth" value="Google" />
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/35">Files</p>
                    <h3 className="mt-2 text-xl font-semibold">Generated workspace</h3>
                  </div>
                </div>

                <div className="space-y-2">
                  {activeProject?.files.map((file) => {
                    const active = file.path === activeFile?.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setActiveFilePath(file.path)}
                        className={`w-full rounded-2xl border px-3 py-3 text-left transition ${
                          active
                            ? "border-white/25 bg-white/10"
                            : "border-white/5 bg-black/25 hover:border-white/12 hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-medium">{file.path}</p>
                          <span className="text-xs uppercase text-white/35">{file.language}</span>
                        </div>
                        <p className="mt-1 text-sm text-white/45">{file.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-[#0d0f14]">
                <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/35">Editor</p>
                    <h3 className="mt-2 text-lg font-semibold">{activeFile?.path ?? "No file selected"}</h3>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50">
                    {activeFile?.language ?? "txt"}
                  </span>
                </div>
                <pre className="max-h-[36rem] overflow-auto p-5 text-sm leading-7 text-[#d5dcff]">
                  <code>{activeFile?.content ?? "Select or generate a file to inspect code here."}</code>
                </pre>
              </div>

              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Plan</p>
                <h3 className="mt-2 text-xl font-semibold">Build flow</h3>
                <div className="mt-4 space-y-3">
                  {(activeProject?.lastResult?.buildPlan ?? activeProject?.activity ?? []).map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm text-white/70"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Preview</p>
                <h3 className="mt-2 text-xl font-semibold">
                  {generatedPreview?.headline ?? "Deployable concept preview"}
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/60">
                  {generatedPreview?.subheadline ??
                    "This pane gives the generated concept a product-facing summary, similar to what users expect from AI builder tools."}
                </p>
                <div className="mt-5 rounded-[1.75rem] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(95,125,255,0.45),transparent_45%),radial-gradient(circle_at_bottom,rgba(255,42,132,0.55),transparent_40%),#0a0b13] p-5">
                  <div className="rounded-[1.5rem] border border-white/10 bg-black/35 p-5">
                    <p className="text-sm text-white/70">
                      {activeProject?.lastResult?.summary ??
                        "Generate a new build to see a tailored launch summary, UX hooks, and suggested next steps."}
                    </p>
                    <div className="mt-4 space-y-2">
                      {(generatedPreview?.bullets ?? [
                        "Prompt-first product creation",
                        "Code and preview in one workspace",
                        "Vercel-friendly deployment workflow",
                      ]).map((bullet) => (
                        <div
                          key={bullet}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/75"
                        >
                          {bullet}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Assistant</p>
                <h3 className="mt-2 text-xl font-semibold">Build conversation</h3>
                <div className="mt-4 space-y-3">
                  {chat.map((message) => (
                    <div
                      key={message.id}
                      className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                        message.role === "assistant"
                          ? "bg-white/6 text-white/78"
                          : "bg-white text-black"
                      }`}
                    >
                      {message.content}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/8 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Runbook</p>
                <h3 className="mt-2 text-xl font-semibold">Commands</h3>
                <div className="mt-4 space-y-2">
                  {(activeProject?.lastResult?.commands ?? [
                    "npm install",
                    "npm run dev",
                    "vercel",
                  ]).map((command) => (
                    <code
                      key={command}
                      className="block rounded-2xl border border-white/8 bg-black/30 px-4 py-3 text-sm text-white/70"
                    >
                      {command}
                    </code>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/8 bg-black/20 p-4">
      <p className="text-xs uppercase tracking-[0.3em] text-white/35">{label}</p>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
    </div>
  );
}
