"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, Textarea } from "@primer/react";

export function IssueCommentBox({ issueId }: { issueId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");

  return (
    <Box sx={{ mt: 2 }}>
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>Add a comment</FormControl.Label>
        <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} />
      </FormControl>
      <Button
        onClick={async () => {
          await fetch(`/api/issues/${issueId}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ body })
          });
          setBody("");
          router.refresh();
        }}
      >
        Comment
      </Button>
    </Box>
  );
}
