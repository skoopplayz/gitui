"use client";

import { useRouter } from "next/navigation";
import { Button } from "@primer/react";
import { RepoForkedIcon } from "@primer/octicons-react";

export function ForkButton({ repositoryId }: { repositoryId: string }) {
  const router = useRouter();

  return (
    <Button
      leadingVisual={RepoForkedIcon}
      onClick={async () => {
        await fetch(`/api/repositories/${repositoryId}/fork`, { method: "POST" });
        router.refresh();
      }}
    >
      Fork
    </Button>
  );
}
