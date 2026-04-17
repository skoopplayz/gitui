import { notFound } from "next/navigation";
import Link from "next/link";
import { Box, Heading, Label, Text } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { RepoSidebar } from "@/components/repo-sidebar";
import { MarkdownViewer } from "@/components/markdown-viewer";
import { FileTree } from "@/components/file-tree";
import { StarButton } from "@/components/star-button";
import { ForkButton } from "@/components/fork-button";
import { AiAssistantPanel } from "@/components/ai-assistant-panel";
import { getCurrentUser } from "@/lib/auth";
import { getRepositoryBySlug } from "@/lib/repositories";
import { buildFileTree, timeAgo } from "@/lib/utils";

export default async function RepositoryPage({
  params,
  searchParams
}: {
  params: Promise<{ username: string; repo: string }>;
  searchParams: Promise<{ branch?: string; path?: string }>;
}) {
  const currentUser = await getCurrentUser();
  const { username, repo } = await params;
  const { branch: selectedBranch, path: selectedPath } = await searchParams;
  const repository = await getRepositoryBySlug(username, repo, currentUser?.id);

  if (!repository) {
    notFound();
  }

  const activeBranch = selectedBranch ?? repository.defaultBranch;
  const branchFiles = repository.files.filter((file) => file.branchName === activeBranch);
  const activeFile =
    branchFiles.find((file) => file.path === selectedPath) ??
    branchFiles.find((file) => file.path === "README.md") ??
    branchFiles[0];
  const readme = branchFiles.find((file) => file.path.toLowerCase() === "readme.md");
  const fileTree = buildFileTree(branchFiles.map((file) => ({ path: file.path, isDirectory: file.isDirectory })));

  return (
    <AppShell currentUser={currentUser}>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr", "240px minmax(0, 1fr) 340px"], gap: 4 }}>
        <RepoSidebar owner={username} repo={repo} />
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 3, mb: 3, flexWrap: "wrap" }}>
            <Box>
              <Heading as="h1" sx={{ fontSize: 4 }}>
                {username}/{repo}
              </Heading>
              <Text sx={{ color: "fg.muted" }}>{repository.description}</Text>
            </Box>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
              <Label>{repository.visibility}</Label>
              <StarButton repositoryId={repository.id} starred={repository.viewerHasStarred} />
              <ForkButton repositoryId={repository.id} />
            </Box>
          </Box>
          <Box sx={{ display: "grid", gap: 3 }}>
            <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
                <Text sx={{ fontWeight: 600 }}>Files</Text>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Text sx={{ color: "fg.muted", fontSize: 0 }}>
                    Branch: {activeBranch}
                  </Text>
                </Box>
              </Box>
              <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr", "280px minmax(0, 1fr)"], gap: 3 }}>
                <Box sx={{ borderRight: ["none", "none", "1px solid"], borderColor: "border.default", pr: [0, 0, 3] }}>
                  <FileTree nodes={fileTree} owner={username} repo={repo} branch={activeBranch} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                    <Text sx={{ fontWeight: 600 }}>{activeFile?.path ?? "No file selected"}</Text>
                    <Text sx={{ color: "fg.muted", fontSize: 0 }}>
                      {repository.commits[0] ? `Latest commit ${timeAgo(repository.commits[0].createdAt)}` : "No commits yet"}
                    </Text>
                  </Box>
                  <Box sx={{ border: "1px solid", borderColor: "border.default", borderRadius: 2, overflow: "hidden" }}>
                    <Box sx={{ px: 3, py: 2, backgroundColor: "canvas.subtle", borderBottom: "1px solid", borderColor: "border.default" }}>
                      <Text sx={{ color: "fg.muted" }}>Code view</Text>
                    </Box>
                    <Box as="pre" className="code-block" sx={{ p: 3, m: 0, overflowX: "auto", minHeight: 240 }}>
                      {activeFile?.content ?? "Repository is empty."}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            {readme ? (
              <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
                <Text sx={{ fontWeight: 600, display: "block", mb: 3 }}>README.md</Text>
                <MarkdownViewer content={readme.content} />
              </Box>
            ) : null}
            <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
              <Text sx={{ fontWeight: 600, display: "block", mb: 3 }}>Recent commits</Text>
              <Box sx={{ display: "grid", gap: 2 }}>
                {repository.commits.map((commit) => (
                  <Box key={commit.id} sx={{ display: "flex", justifyContent: "space-between", gap: 3, flexWrap: "wrap" }}>
                    <Text>{commit.message}</Text>
                    <Text sx={{ color: "fg.muted", fontSize: 0 }}>
                      {commit.authorName} • {timeAgo(commit.createdAt)}
                    </Text>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: "grid", gap: 3 }}>
          <AiAssistantPanel
            repositoryContext={{
              name: repository.name,
              readme: readme?.content,
              filePaths: branchFiles.map((file) => file.path)
            }}
          />
          <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
            <Text sx={{ fontWeight: 600, display: "block", mb: 2 }}>Repository health</Text>
            <Text sx={{ color: "fg.muted", display: "block", mb: 2 }}>{repository._count.issues} open collaboration threads</Text>
            <Text sx={{ color: "fg.muted", display: "block", mb: 2 }}>{repository._count.stars} stars and {repository._count.forks} forks</Text>
            <Link href={`/${username}/${repo}/pulls`}>Open pull requests</Link>
          </Box>
        </Box>
      </Box>
    </AppShell>
  );
}
