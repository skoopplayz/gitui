"use client";

import { ThemeProvider, BaseStyles } from "@primer/react";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider colorMode="dark" dayScheme="light" nightScheme="dark_dimmed">
      <BaseStyles>{children}</BaseStyles>
    </ThemeProvider>
  );
}
