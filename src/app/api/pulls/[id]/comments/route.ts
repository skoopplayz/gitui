import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

const schema = z.object({
  body: z.string().min(1).max(4000),
  filePath: z.string().optional(),
  lineNumber: z.number().int().positive().optional()
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid comment");
  }

  const pullRequest = await prisma.pullRequest.findUnique({
    where: { id },
    include: { repository: { include: { owner: true } } }
  });

  if (!pullRequest) {
    return fail("Pull request not found", 404);
  }

  const comment = await prisma.pullRequestComment.create({
    data: {
      pullRequestId: pullRequest.id,
      authorId: currentUser.id,
      body: parsed.data.body,
      filePath: parsed.data.filePath,
      lineNumber: parsed.data.lineNumber
    }
  });

  await prisma.notification.create({
    data: {
      userId: pullRequest.repository.ownerId,
      type: "COMMENT",
      title: "PR comment added",
      body: `${currentUser.username} commented on ${pullRequest.title}`,
      link: `/${pullRequest.repository.owner.username}/${pullRequest.repository.name}/pulls`
    }
  });

  return ok({ comment }, { status: 201 });
}
