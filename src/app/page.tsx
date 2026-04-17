import Link from "next/link";
import { Avatar, Box, Button, Heading, Label, Text } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const currentUser = await getCurrentUser();
  const users = await prisma.user.findMany({ take: 4 });
  const repositories = await prisma.repository.findMany({
    include: {
      owner: true,
      _count: { select: { stars: true, forks: true, issues: true, pullRequests: true } }
    },
    orderBy: { updatedAt: "desc" },
    take: 12
  });

  return (
    <AppShell currentUser={currentUser}>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr", "280px 1fr"], gap: 4 }}>
        <Box sx={{ display: "grid", gap: 3 }}>
          <Box sx={{ p: 4, borderRadius: 3, border: "1px solid", borderColor: "border.default", backgroundColor: "canvas.subtle" }}>
            <Heading as="h1" sx={{ fontSize: [4, 5], mb: 2 }}>
              Build, review, and ship with a GitHub-style workflow.
            </Heading>
            <Text sx={{ fontSize: 2, color: "fg.muted", display: "block", mb: 3 }}>
              PrimerHub pairs repositories, issues, pull requests, notifications, and a local Ollama assistant in one modern workspace.
            </Text>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button as={Link} href={currentUser ? "/new" : "/signup"} variant="primary">
                {currentUser ? "Create repository" : "Get started"}
              </Button>
              <Button as={Link} href="/login">View demo</Button>
            </Box>
          </Box>
          <Box sx={{ display: "grid", gap: 3 }}>
            {repositories.map((repository) => (
              <Box key={repository.id} sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 3 }}>
                  <Box>
                    <Link href={`/${repository.owner.username}/${repository.name}`}>
                      <Text sx={{ fontWeight: 600, fontSize: 2 }}>
                        {repository.owner.username}/{repository.name}
                      </Text>
                    </Link>
                    <Text sx={{ display: "block", color: "fg.muted", mt: 1 }}>
                      {repository.description}
                    </Text>
                  </Box>
                  <Label>{repository.visibility}</Label>
                </Box>
                <Box sx={{ display: "flex", gap: 3, mt: 3, color: "fg.muted", flexWrap: "wrap" }}>
                  <Text>{repository._count.stars} stars</Text>
                  <Text>{repository._count.forks} forks</Text>
                  <Text>{repository._count.issues} issues</Text>
                  <Text>{repository._count.pullRequests} PRs</Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: "grid", gap: 3 }}>
          <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
            <Text sx={{ fontWeight: 600, display: "block", mb: 2 }}>What’s included</Text>
            <Text sx={{ color: "fg.muted", display: "block", mb: 2 }}>Auth, profiles, repos, branches, commits, issues, pull requests, notifications, search, and Ollama-assisted repository chat.</Text>
            <Text sx={{ color: "fg.muted" }}>Seed users: `alice@example.com` and `bob@example.com` with password `password123`.</Text>
          </Box>
          <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
            <Text sx={{ fontWeight: 600, display: "block", mb: 2 }}>Developers</Text>
            {users.map((user) => (
              <Box key={user.id} sx={{ display: "flex", alignItems: "center", gap: 2, py: 2 }}>
                <Avatar src={user.avatarUrl ?? undefined} alt={user.name} />
                <Box>
                  <Link href={`/${user.username}`}>{user.name}</Link>
                  <Text sx={{ display: "block", color: "fg.muted", fontSize: 0 }}>@{user.username}</Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </AppShell>
  );
}
