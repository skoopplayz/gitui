import { PrismaClient, Visibility, NotificationType, PullRequestStatus, IssueStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.issueLabel.deleteMany();
  await prisma.label.deleteMany();
  await prisma.issueComment.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.pullRequestComment.deleteMany();
  await prisma.pullRequest.deleteMany();
  await prisma.commit.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.repoFile.deleteMany();
  await prisma.repositoryStar.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.repository.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const [alice, bob] = await Promise.all([
    prisma.user.create({
      data: {
        username: "alice",
        name: "Alice Johnson",
        email: "alice@example.com",
        passwordHash,
        bio: "Full-stack engineer shipping thoughtful developer tools.",
        avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
        location: "New York, USA"
      }
    }),
    prisma.user.create({
      data: {
        username: "bob",
        name: "Bob Rivera",
        email: "bob@example.com",
        passwordHash,
        bio: "Platform tinkerer. PR reviewer. Coffee-first builder.",
        avatarUrl: "https://avatars.githubusercontent.com/u/2?v=4",
        location: "Austin, USA"
      }
    })
  ]);

  await prisma.follow.create({
    data: {
      followerId: bob.id,
      followingId: alice.id
    }
  });

  const repo = await prisma.repository.create({
    data: {
      name: "primerhub",
      description: "A GitHub-inspired collaboration platform built with Next.js and Prisma.",
      visibility: Visibility.PUBLIC,
      ownerId: alice.id,
      files: {
        create: [
          {
            branchName: "main",
            path: "README.md",
            content: "# PrimerHub\n\nA GitHub-inspired collaboration platform with issues, pull requests, notifications, and Ollama-powered AI help."
          },
          {
            branchName: "main",
            path: "src/app/page.tsx",
            content: "export default function HomePage() {\n  return <div>Hello PrimerHub</div>;\n}\n"
          }
        ]
      },
      branches: {
        create: [
          { name: "main" },
          { name: "feature/landing-refresh" }
        ]
      },
      labels: {
        create: [
          { name: "bug", color: "#d73a4a" },
          { name: "enhancement", color: "#a2eeef" }
        ]
      }
    }
  });

  const mainBranch = await prisma.branch.findFirstOrThrow({
    where: { repositoryId: repo.id, name: "main" }
  });

  await prisma.commit.create({
    data: {
      repositoryId: repo.id,
      branchId: mainBranch.id,
      message: "Initial project scaffold",
      authorName: alice.name,
      authorEmail: alice.email,
      snapshotJson: JSON.stringify({
        files: [
          "README.md",
          "src/app/page.tsx"
        ]
      })
    }
  });

  const issue = await prisma.issue.create({
    data: {
      repositoryId: repo.id,
      authorId: bob.id,
      title: "Improve mobile navigation",
      body: "The current nav stack is too cramped on phones.",
      status: IssueStatus.OPEN
    }
  });

  const bugLabel = await prisma.label.findFirstOrThrow({
    where: { repositoryId: repo.id, name: "enhancement" }
  });

  await prisma.issueLabel.create({
    data: {
      issueId: issue.id,
      labelId: bugLabel.id
    }
  });

  await prisma.issueComment.create({
    data: {
      issueId: issue.id,
      authorId: alice.id,
      body: "I can take this one and tighten the responsive layout."
    }
  });

  const pr = await prisma.pullRequest.create({
    data: {
      repositoryId: repo.id,
      authorId: alice.id,
      title: "Refresh landing layout",
      body: "This PR updates the home layout and improves small-screen spacing.",
      baseBranch: "main",
      headBranch: "feature/landing-refresh",
      status: PullRequestStatus.OPEN
    }
  });

  await prisma.pullRequestComment.create({
    data: {
      pullRequestId: pr.id,
      authorId: bob.id,
      body: "Looks good overall. Could we tighten the hero padding on 375px widths?",
      filePath: "src/app/page.tsx",
      lineNumber: 1
    }
  });

  await prisma.repositoryStar.create({
    data: {
      userId: bob.id,
      repositoryId: repo.id
    }
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: alice.id,
        type: NotificationType.ISSUE,
        title: "New issue opened",
        body: `${bob.username} opened issue #${issue.id.slice(-4)}`,
        link: `/${alice.username}/${repo.name}/issues`
      },
      {
        userId: alice.id,
        type: NotificationType.PULL_REQUEST,
        title: "PR comment received",
        body: `${bob.username} commented on ${pr.title}`,
        link: `/${alice.username}/${repo.name}/pulls`
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
