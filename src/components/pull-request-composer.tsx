"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, Select, TextInput, Textarea } from "@primer/react";

export function PullRequestComposer({
  repositoryId,
  branches
}: {
  repositoryId: string;
  branches: string[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [baseBranch, setBaseBranch] = useState("main");
  const [headBranch, setHeadBranch] = useState(branches.find((branch) => branch !== "main") ?? "main");

  return (
    <Box sx={{ border: "1px solid", borderColor: "border.default", borderRadius: 2, p: 3 }}>
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>Title</FormControl.Label>
        <TextInput value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What does this change do?" block />
      </FormControl>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr 1fr"], gap: 2, mb: 2 }}>
        <FormControl>
          <FormControl.Label>Base</FormControl.Label>
          <Select value={baseBranch} onChange={(event) => setBaseBranch(event.target.value)}>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </Select>
        </FormControl>
        <FormControl>
          <FormControl.Label>Compare</FormControl.Label>
          <Select value={headBranch} onChange={(event) => setHeadBranch(event.target.value)}>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} sx={{ mb: 2 }} />
      <Button
        onClick={async () => {
          await fetch(`/api/repositories/${repositoryId}/pulls`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, body, baseBranch, headBranch })
          });
          setTitle("");
          setBody("");
          router.refresh();
        }}
      >
        Open pull request
      </Button>
    </Box>
  );
}
