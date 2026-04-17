import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createCommitSnapshot } from "@/lib/repositories";
import { fail, ok } from "@/lib/http";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const pullRequest = await prisma.pullRequest.findUnique({
    where: { id },
    include: { repository: true }
  });
  if (!pullRequest) {
    return fail("Pull request not found", 404);
  }

  const sourceFiles = await prisma.repoFile.findMany({
    where: {
      repositoryId: pullRequest.repositoryId,
      branchName: pullRequest.headBranch
    }
  });

  for (const file of sourceFiles) {
    await prisma.repoFile.upsert({
      where: {
        repositoryId_branchName_path: {
          repositoryId: pullRequest.repositoryId,
          branchName: pullRequest.baseBranch,
          path: file.path
        }
      },
      update: { content: file.content, isDirectory: file.isDirectory },
      create: {
        repositoryId: pullRequest.repositoryId,
        branchName: pullRequest.baseBranch,
        path: file.path,
        content: file.content,
        isDirectory: file.isDirectory
      }
    });
  }

  const merged = await prisma.pullRequest.update({
    where: { id: pullRequest.id },
    data: {
      status: "MERGED",
      mergedAt: new Date()
    }
  });

  await createCommitSnapshot({
    repositoryId: pullRequest.repositoryId,
    branchName: pullRequest.baseBranch,
    authorName: currentUser.name,
    authorEmail: currentUser.email,
    message: `Merge pull request: ${pullRequest.title}`
  });

  return ok({ pullRequest: merged });
}
