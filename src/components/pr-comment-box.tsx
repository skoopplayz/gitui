"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, TextInput, Textarea } from "@primer/react";

export function PrCommentBox({ pullRequestId }: { pullRequestId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [filePath, setFilePath] = useState("");
  const [lineNumber, setLineNumber] = useState("");

  return (
    <Box sx={{ mt: 2 }}>
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>Comment</FormControl.Label>
        <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} />
      </FormControl>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr 160px"], gap: 2, mb: 2 }}>
        <TextInput value={filePath} onChange={(event) => setFilePath(event.target.value)} placeholder="Optional file path" />
        <TextInput value={lineNumber} onChange={(event) => setLineNumber(event.target.value)} placeholder="Line" />
      </Box>
      <Button
        onClick={async () => {
          await fetch(`/api/pulls/${pullRequestId}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              body,
              filePath: filePath || undefined,
              lineNumber: lineNumber ? Number(lineNumber) : undefined
            })
          });
          setBody("");
          setFilePath("");
          setLineNumber("");
          router.refresh();
        }}
      >
        Comment
      </Button>
    </Box>
  );
}
