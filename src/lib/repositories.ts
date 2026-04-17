import { IssueStatus, NotificationType, PullRequestStatus, Visibility } from "@prisma/client";
import { prisma } from "@/lib/db";
import { persistRepositorySnapshot } from "@/lib/storage";

export async function getRepositoryBySlug(owner: string, name: string, viewerId?: string | null) {
  const repository = await prisma.repository.findFirst({
    where: {
      name,
      owner: { username: owner }
    },
    include: {
      owner: true,
      files: true,
      branches: true,
      commits: { orderBy: { createdAt: "desc" }, take: 20 },
      issues: {
        include: {
          author: true,
          labels: { include: { label: true } },
          comments: { include: { author: true } }
        },
        orderBy: { updatedAt: "desc" }
      },
      pullRequests: {
        include: {
          author: true,
          comments: { include: { author: true } }
        },
        orderBy: { updatedAt: "desc" }
      },
      stars: true,
      _count: {
        select: {
          stars: true,
          forks: true,
          issues: true,
          pullRequests: true
        }
      }
    }
  });

  if (!repository) {
    return null;
  }

  const isPrivate = repository.visibility === Visibility.PRIVATE;
  const hasAccess = !isPrivate || repository.ownerId === viewerId;

  if (!hasAccess) {
    return null;
  }

  return {
    ...repository,
    viewerHasStarred: viewerId ? repository.stars.some((star) => star.userId === viewerId) : false
  };
}

export async function createCommitSnapshot(params: {
  repositoryId: string;
  branchName: string;
  authorName: string;
  authorEmail: string;
  message: string;
}) {
  const branch = await prisma.branch.findFirstOrThrow({
    where: {
      repositoryId: params.repositoryId,
      name: params.branchName
    }
  });

  const files = await prisma.repoFile.findMany({
    where: {
      repositoryId: params.repositoryId,
      branchName: params.branchName
    },
    orderBy: { path: "asc" }
  });

  const snapshotJson = JSON.stringify(
    {
      branch: params.branchName,
      files: files.map((file) => ({
        path: file.path,
        content: file.content
      }))
    },
    null,
    2
  );

  const commit = await prisma.commit.create({
    data: {
      repositoryId: params.repositoryId,
      branchId: branch.id,
      message: params.message,
      authorName: params.authorName,
      authorEmail: params.authorEmail,
      snapshotJson
    }
  });

  await prisma.branch.update({
    where: { id: branch.id },
    data: { latestCommit: commit.id }
  });

  await persistRepositorySnapshot(params.repositoryId, params.branchName, snapshotJson);

  return commit;
}

export async function createDefaultRepository(params: {
  ownerId: string;
  name: string;
  description?: string;
  visibility: Visibility;
}) {
  const repository = await prisma.repository.create({
    data: {
      ownerId: params.ownerId,
      name: params.name,
      description: params.description,
      visibility: params.visibility,
      branches: {
        create: [{ name: "main" }]
      },
      files: {
        create: [
          {
            path: "README.md",
            branchName: "main",
            content: `# ${params.name}\n\n${params.description ?? "Built with PrimerHub."}\n`
          }
        ]
      }
    }
  });

  const owner = await prisma.user.findUniqueOrThrow({ where: { id: params.ownerId } });
  await createCommitSnapshot({
    repositoryId: repository.id,
    branchName: "main",
    authorName: owner.name,
    authorEmail: owner.email,
    message: "Initial commit"
  });

  return repository;
}

export async function createIssueNotification(userId: string, title: string, body: string, link: string) {
  await prisma.notification.create({
    data: {
      userId,
      type: NotificationType.ISSUE,
      title,
      body,
      link
    }
  });
}

export async function createPullRequestNotification(userId: string, title: string, body: string, link: string) {
  await prisma.notification.create({
    data: {
      userId,
      type: NotificationType.PULL_REQUEST,
      title,
      body,
      link
    }
  });
}

export { IssueStatus, PullRequestStatus, Visibility };
