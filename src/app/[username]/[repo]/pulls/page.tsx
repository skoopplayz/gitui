import { notFound } from "next/navigation";
import { Box, Heading, Label, Text } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { RepoSidebar } from "@/components/repo-sidebar";
import { PullRequestComposer } from "@/components/pull-request-composer";
import { PrCommentBox } from "@/components/pr-comment-box";
import { MergePrButton } from "@/components/merge-pr-button";
import { getCurrentUser } from "@/lib/auth";
import { getRepositoryBySlug } from "@/lib/repositories";
import { timeAgo } from "@/lib/utils";

export default async function RepositoryPullsPage({ params }: { params: Promise<{ username: string; repo: string }> }) {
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
          <Heading as="h1">Pull requests</Heading>
          <PullRequestComposer repositoryId={repository.id} branches={repository.branches.map((branch) => branch.name)} />
          {repository.pullRequests.map((pullRequest) => (
            <Box key={pullRequest.id} sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 3, mb: 2, flexWrap: "wrap" }}>
                <Box>
                  <Text sx={{ fontWeight: 600, display: "block" }}>{pullRequest.title}</Text>
                  <Text sx={{ color: "fg.muted", fontSize: 0 }}>
                    {pullRequest.author.username} wants to merge {pullRequest.headBranch} into {pullRequest.baseBranch}
                  </Text>
                </Box>
                <Label variant={pullRequest.status === "MERGED" ? "done" : "accent"}>{pullRequest.status}</Label>
              </Box>
              <Text sx={{ display: "block", mb: 2 }}>{pullRequest.body}</Text>
              <Text sx={{ color: "fg.muted", fontSize: 0, display: "block", mb: 2 }}>
                Updated {timeAgo(pullRequest.updatedAt)}
              </Text>
              <Box sx={{ display: "grid", gap: 2 }}>
                {pullRequest.comments.map((comment) => (
                  <Box key={comment.id} sx={{ p: 2, borderRadius: 2, backgroundColor: "canvas.subtle" }}>
                    <Text sx={{ fontWeight: 600 }}>
                      {comment.author.username}
                      {comment.filePath ? ` on ${comment.filePath}${comment.lineNumber ? `:${comment.lineNumber}` : ""}` : ""}
                    </Text>
                    <Text sx={{ display: "block" }}>{comment.body}</Text>
                  </Box>
                ))}
              </Box>
              <PrCommentBox pullRequestId={pullRequest.id} />
              <Box sx={{ mt: 3 }}>
                <MergePrButton pullRequestId={pullRequest.id} disabled={pullRequest.status !== "OPEN"} />
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </AppShell>
  );
}
