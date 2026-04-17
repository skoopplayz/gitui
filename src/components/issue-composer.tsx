"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, TextInput, Textarea } from "@primer/react";

export function IssueComposer({ repositoryId }: { repositoryId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  return (
    <Box sx={{ border: "1px solid", borderColor: "border.default", borderRadius: 2, p: 3 }}>
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>New issue</FormControl.Label>
        <TextInput value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Describe the issue" block />
      </FormControl>
      <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} sx={{ mb: 2 }} />
      <Button
        onClick={async () => {
          await fetch(`/api/repositories/${repositoryId}/issues`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, body })
          });
          setTitle("");
          setBody("");
          router.refresh();
        }}
      >
        Open issue
      </Button>
    </Box>
  );
}
