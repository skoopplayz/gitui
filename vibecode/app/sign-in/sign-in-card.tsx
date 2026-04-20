"use client";

import { signIn } from "next-auth/react";

export function SignInCard() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090a10] px-6 py-16 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(72,104,255,0.65),transparent_26%),radial-gradient(circle_at_70%_72%,rgba(255,41,145,0.82),transparent_30%),linear-gradient(180deg,rgba(9,10,16,0.3),rgba(9,10,16,0.95))]" />
      <div className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-black/35 p-8 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mb-8">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-white/40">VibeCode</p>
          <h1 className="text-4xl font-semibold tracking-tight">Ship from a prompt.</h1>
          <p className="mt-4 text-sm leading-6 text-white/65">
            Sign in with Google to save projects, keep your workspace synced, and build with a Lovable-inspired AI coding surface on Vercel.
          </p>
        </div>

        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="flex w-full items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:scale-[1.01]"
        >
          Continue with Google
        </button>

        <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-sm text-white/60">
          Add `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `GROQ_API_KEY` to run the full stack in development or on Vercel.
        </div>
      </div>
    </main>
  );
}
