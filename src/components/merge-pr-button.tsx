"use client";

import { useRouter } from "next/navigation";
import { Button } from "@primer/react";

export function MergePrButton({ pullRequestId, disabled }: { pullRequestId: string; disabled: boolean }) {
  const router = useRouter();

  return (
    <Button
      variant="primary"
      disabled={disabled}
      onClick={async () => {
        await fetch(`/api/pulls/${pullRequestId}/merge`, { method: "POST" });
        router.refresh();
      }}
    >
      Merge pull request
    </Button>
  );
}
