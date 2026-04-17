import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

const schema = z.object({
  body: z.string().min(1).max(4000)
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

  const issue = await prisma.issue.findUnique({
    where: { id },
    include: { repository: { include: { owner: true } } }
  });

  if (!issue) {
    return fail("Issue not found", 404);
  }

  const comment = await prisma.issueComment.create({
    data: {
      issueId: issue.id,
      authorId: currentUser.id,
      body: parsed.data.body
    }
  });

  await prisma.notification.create({
    data: {
      userId: issue.repository.ownerId,
      type: "COMMENT",
      title: "Issue comment added",
      body: `${currentUser.username} commented on ${issue.title}`,
      link: `/${issue.repository.owner.username}/${issue.repository.name}/issues`
    }
  });

  return ok({ comment }, { status: 201 });
}
