"use client";

import { useRouter } from "next/navigation";
import { Button } from "@primer/react";

export function LogoutButton() {
  const router = useRouter();

  return (
    <Button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
      }}
      variant="default"
    >
      Sign out
    </Button>
  );
}
