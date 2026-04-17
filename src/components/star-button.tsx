"use client";

import { useRouter } from "next/navigation";
import { Button } from "@primer/react";
import { StarIcon } from "@primer/octicons-react";

export function StarButton({ repositoryId, starred }: { repositoryId: string; starred: boolean }) {
  const router = useRouter();

  return (
    <Button
      leadingVisual={StarIcon}
      onClick={async () => {
        await fetch(`/api/repositories/${repositoryId}/star`, {
          method: starred ? "DELETE" : "POST"
        });
        router.refresh();
      }}
    >
      {starred ? "Unstar" : "Star"}
    </Button>
  );
}
