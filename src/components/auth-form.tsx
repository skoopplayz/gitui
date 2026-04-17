"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, FormControl, TextInput, Text } from "@primer/react";

type AuthMode = "login" | "signup";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setLoading(true);
    setError("");

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <Box sx={{ maxWidth: 420, mx: "auto", mt: 6, p: 4, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
      <Text as="h1" sx={{ fontSize: 4, fontWeight: 600, mb: 3, display: "block" }}>
        {mode === "login" ? "Sign in to PrimerHub" : "Create your PrimerHub account"}
      </Text>
      {mode === "signup" ? (
        <>
          <FormControl sx={{ mb: 2 }}>
            <FormControl.Label>Name</FormControl.Label>
            <TextInput value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} block />
          </FormControl>
          <FormControl sx={{ mb: 2 }}>
            <FormControl.Label>Username</FormControl.Label>
            <TextInput value={form.username} onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))} block />
          </FormControl>
        </>
      ) : null}
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>Email</FormControl.Label>
        <TextInput value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} type="email" block />
      </FormControl>
      <FormControl sx={{ mb: 2 }}>
        <FormControl.Label>Password</FormControl.Label>
        <TextInput value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} type="password" block />
      </FormControl>
      {error ? <Text sx={{ color: "danger.fg", display: "block", mb: 2 }}>{error}</Text> : null}
      <Button onClick={() => void onSubmit()} disabled={loading} variant="primary" block>
        {mode === "login" ? "Sign in" : "Create account"}
      </Button>
    </Box>
  );
}
