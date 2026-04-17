import { notFound } from "next/navigation";
import { Box, Heading, Label, Text } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { RepoSidebar } from "@/components/repo-sidebar";
import { IssueComposer } from "@/components/issue-composer";
import { IssueCommentBox } from "@/components/issue-comment-box";
import { getCurrentUser } from "@/lib/auth";
import { getRepositoryBySlug } from "@/lib/repositories";
import { timeAgo } from "@/lib/utils";

export default async function RepositoryIssuesPage({ params }: { params: Promise<{ username: string; repo: string }> }) {
  const currentUser = await getCurrentUser();
  const { username, repo } = await params;
  const repository = await getRepositoryBySlug(username, repo, currentUser?.id);

  if (!repository) {
    notFound();
  }

  return (
    <AppShell currentUser={currentUser}>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr", "240px 1fr"], gap: 4 }}>
        <RepoSidebar owner={username} repo={repo} />
        <Box sx={{ display: "grid", gap: 3 }}>
          <Heading as="h1">Issues</Heading>
          <IssueComposer repositoryId={repository.id} />
          {repository.issues.map((issue) => (
            <Box key={issue.id} sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 3, mb: 2, flexWrap: "wrap" }}>
                <Box>
                  <Text sx={{ fontWeight: 600, display: "block" }}>{issue.title}</Text>
                  <Text sx={{ color: "fg.muted", fontSize: 0 }}>
                    Opened by {issue.author.username} {timeAgo(issue.createdAt)}
                  </Text>
                </Box>
                <Label variant={issue.status === "OPEN" ? "success" : "secondary"}>{issue.status}</Label>
              </Box>
              <Text sx={{ display: "block", mb: 2 }}>{issue.body}</Text>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
                {issue.labels.map((entry) => (
                  <Label key={entry.labelId} sx={{ backgroundColor: entry.label.color, color: "#fff" }}>
                    {entry.label.name}
                  </Label>
                ))}
              </Box>
              <Box sx={{ display: "grid", gap: 2 }}>
                {issue.comments.map((comment) => (
                  <Box key={comment.id} sx={{ p: 2, borderRadius: 2, backgroundColor: "canvas.subtle" }}>
                    <Text sx={{ fontWeight: 600 }}>{comment.author.username}</Text>
                    <Text sx={{ display: "block" }}>{comment.body}</Text>
                  </Box>
                ))}
              </Box>
              <IssueCommentBox issueId={issue.id} />
            </Box>
          ))}
        </Box>
      </Box>
    </AppShell>
  );
}
