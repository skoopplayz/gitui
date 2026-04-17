import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";
import { createCommitSnapshot } from "@/lib/repositories";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const source = await prisma.repository.findUnique({
    where: { id },
    include: { files: true, branches: true }
  });
  if (!source) {
    return fail("Repository not found", 404);
  }

  const existing = await prisma.repository.findFirst({
    where: {
      ownerId: currentUser.id,
      name: source.name
    }
  });

  if (existing) {
    return fail("You already own a fork with this name", 409);
  }

  const fork = await prisma.repository.create({
    data: {
      ownerId: currentUser.id,
      name: source.name,
      description: source.description,
      visibility: source.visibility,
      isFork: true,
      forkedFromId: source.id,
      defaultBranch: source.defaultBranch,
      branches: {
        create: source.branches.map((branch) => ({ name: branch.name }))
      },
      files: {
        create: source.files.map((file) => ({
          branchName: file.branchName,
          path: file.path,
          content: file.content,
          isDirectory: file.isDirectory
        }))
      }
    }
  });

  await createCommitSnapshot({
    repositoryId: fork.id,
    branchName: fork.defaultBranch,
    authorName: currentUser.name,
    authorEmail: currentUser.email,
    message: `Forked from ${source.name}`
  });

  return ok({ repository: fork }, { status: 201 });
}
