"use client";

import { useState } from "react";
import { ActionList, Box, Button, Spinner, Textarea, Text } from "@primer/react";

const presets = [
  "Explain this repository",
  "Generate a better README",
  "Suggest a commit message",
  "Summarize open pull requests"
];

export function AiAssistantPanel({
  repositoryContext
}: {
  repositoryContext: {
    name: string;
    readme?: string;
    filePaths: string[];
  };
}) {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendPrompt(nextPrompt: string) {
    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${nextPrompt}\n\nRepository: ${repositoryContext.name}\nFiles:\n${repositoryContext.filePaths.join("\n")}\n\nREADME:\n${repositoryContext.readme ?? "No README provided."}`
        })
      });
      const data = await res.json();
      setResponse(data.output ?? data.error ?? "No response received.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ border: "1px solid", borderColor: "border.default", borderRadius: 2, p: 3, backgroundColor: "canvas.subtle" }}>
      <Text sx={{ fontWeight: 600, display: "block", mb: 2 }}>AI assistant</Text>
      <ActionList sx={{ mb: 2 }}>
        {presets.map((item) => (
          <ActionList.Item key={item} onSelect={() => {
            setPrompt(item);
            void sendPrompt(item);
          }}>
            {item}
          </ActionList.Item>
        ))}
      </ActionList>
      <Textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        rows={5}
        placeholder="Ask about the repository, explain code, or generate documentation..."
        sx={{ mb: 2 }}
      />
      <Button onClick={() => void sendPrompt(prompt)} disabled={!prompt.trim() || loading} block>
        {loading ? <Spinner size="small" /> : "Ask Ollama"}
      </Button>
      <Box sx={{ mt: 3, p: 3, borderRadius: 2, backgroundColor: "canvas.default", minHeight: 140, whiteSpace: "pre-wrap" }}>
        {response || "Responses stream through the local Ollama backend and show up here."}
      </Box>
    </Box>
  );
}
