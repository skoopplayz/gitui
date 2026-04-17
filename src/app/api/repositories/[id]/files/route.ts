import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createCommitSnapshot } from "@/lib/repositories";
import { fail, ok } from "@/lib/http";

const fileSchema = z.object({
  branchName: z.string().default("main"),
  path: z.string().min(1),
  content: z.string(),
  commitMessage: z.string().min(3).default("Update file")
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const parsed = fileSchema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid file payload");
  }

  const repository = await prisma.repository.findUnique({ where: { id } });
  if (!repository || repository.ownerId !== currentUser.id) {
    return fail("Repository not found or access denied", 404);
  }

  await prisma.repoFile.upsert({
    where: {
      repositoryId_branchName_path: {
        repositoryId: repository.id,
        branchName: parsed.data.branchName,
        path: parsed.data.path
      }
    },
    update: {
      content: parsed.data.content
    },
    create: {
      repositoryId: repository.id,
      branchName: parsed.data.branchName,
      path: parsed.data.path,
      content: parsed.data.content
    }
  });

  const commit = await createCommitSnapshot({
    repositoryId: repository.id,
    branchName: parsed.data.branchName,
    authorName: currentUser.name,
    authorEmail: currentUser.email,
    message: parsed.data.commitMessage
  });

  return ok({ commit });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const body = await request.json();
  const branchName = body.branchName ?? "main";
  const filePath = body.path;
  const commitMessage = body.commitMessage ?? `Delete ${filePath}`;

  const repository = await prisma.repository.findUnique({ where: { id } });
  if (!repository || repository.ownerId !== currentUser.id) {
    return fail("Repository not found or access denied", 404);
  }

  await prisma.repoFile.deleteMany({
    where: {
      repositoryId: id,
      branchName,
      path: filePath
    }
  });

  const commit = await createCommitSnapshot({
    repositoryId: id,
    branchName,
    authorName: currentUser.name,
    authorEmail: currentUser.email,
    message: commitMessage
  });

  return ok({ commit });
}
