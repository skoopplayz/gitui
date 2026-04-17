"use client";

import { useRouter } from "next/navigation";
import { Button } from "@primer/react";

export function FollowButton({ username, isFollowing }: { username: string; isFollowing: boolean }) {
  const router = useRouter();

  return (
    <Button
      onClick={async () => {
        await fetch(`/api/users/${username}/follow`, {
          method: isFollowing ? "DELETE" : "POST"
        });
        router.refresh();
      }}
    >
      {isFollowing ? "Unfollow" : "Follow"}
    </Button>
  );
}
