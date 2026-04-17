import "@primer/css/dist/primer.css";
import "@/app/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "PrimerHub",
  description: "A GitHub-inspired collaboration platform with Ollama-powered AI workflows."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-color-mode="dark" data-dark-theme="dark_dimmed" data-light-theme="light">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
