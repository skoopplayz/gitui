"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, Select, TextInput, Textarea, Text } from "@primer/react";

export function NewRepoForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [error, setError] = useState("");

  async function createRepository() {
    const response = await fetch("/api/repositories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, visibility })
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Unable to create repository");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <Box sx={{ maxWidth: 640, mx: "auto", p: 4, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
      <Text as="h1" sx={{ display: "block", fontSize: 4, fontWeight: 600, mb: 3 }}>
        Create a new repository
      </Text>
      <FormControl sx={{ mb: 3 }}>
        <FormControl.Label>Name</FormControl.Label>
        <TextInput value={name} onChange={(event) => setName(event.target.value)} block />
      </FormControl>
      <FormControl sx={{ mb: 3 }}>
        <FormControl.Label>Description</FormControl.Label>
        <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
      </FormControl>
      <FormControl sx={{ mb: 3 }}>
        <FormControl.Label>Visibility</FormControl.Label>
        <Select value={visibility} onChange={(event) => setVisibility(event.target.value)}>
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
        </Select>
      </FormControl>
      {error ? <Text sx={{ color: "danger.fg", display: "block", mb: 2 }}>{error}</Text> : null}
      <Button variant="primary" onClick={() => void createRepository()}>
        Create repository
      </Button>
    </Box>
  );
}
