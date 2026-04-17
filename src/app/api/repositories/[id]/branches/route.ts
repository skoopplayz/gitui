import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

const schema = z.object({
  name: z.string().min(1),
  sourceBranch: z.string().min(1).default("main")
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid branch payload");
  }

  const repository = await prisma.repository.findUnique({
    where: { id },
    include: { files: true }
  });

  if (!repository || repository.ownerId !== currentUser.id) {
    return fail("Repository not found or access denied", 404);
  }

  const branch = await prisma.branch.create({
    data: {
      repositoryId: repository.id,
      name: parsed.data.name
    }
  });

  const sourceFiles = repository.files.filter((file) => file.branchName === parsed.data.sourceBranch);
  if (sourceFiles.length) {
    await prisma.repoFile.createMany({
      data: sourceFiles.map((file) => ({
        repositoryId: repository.id,
        branchName: branch.name,
        path: file.path,
        content: file.content,
        isDirectory: file.isDirectory
      }))
    });
  }

  return ok({ branch }, { status: 201 });
}
