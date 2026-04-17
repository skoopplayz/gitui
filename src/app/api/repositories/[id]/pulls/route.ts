import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createPullRequestNotification } from "@/lib/repositories";
import { fail, ok } from "@/lib/http";

const schema = z.object({
  title: z.string().min(3).max(120),
  body: z.string().max(5000).optional(),
  baseBranch: z.string().default("main"),
  headBranch: z.string().min(1)
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid pull request payload");
  }

  const repository = await prisma.repository.findUnique({
    where: { id },
    include: { owner: true }
  });
  if (!repository) {
    return fail("Repository not found", 404);
  }

  const pullRequest = await prisma.pullRequest.create({
    data: {
      repositoryId: repository.id,
      authorId: currentUser.id,
      title: parsed.data.title,
      body: parsed.data.body,
      baseBranch: parsed.data.baseBranch,
      headBranch: parsed.data.headBranch
    }
  });

  await createPullRequestNotification(
    repository.ownerId,
    "New pull request",
    `${currentUser.username} opened "${pullRequest.title}"`,
    `/${repository.owner.username}/${repository.name}/pulls`
  );

  return ok({ pullRequest }, { status: 201 });
}
