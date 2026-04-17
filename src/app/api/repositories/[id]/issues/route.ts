import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createIssueNotification } from "@/lib/repositories";
import { fail, ok } from "@/lib/http";

const createSchema = z.object({
  title: z.string().min(3).max(120),
  body: z.string().max(5000).optional(),
  labelIds: z.array(z.string()).optional()
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid issue payload");
  }

  const repository = await prisma.repository.findUnique({
    where: { id },
    include: { owner: true }
  });
  if (!repository) {
    return fail("Repository not found", 404);
  }

  const issue = await prisma.issue.create({
    data: {
      repositoryId: repository.id,
      authorId: currentUser.id,
      title: parsed.data.title,
      body: parsed.data.body,
      labels: parsed.data.labelIds?.length
        ? {
            create: parsed.data.labelIds.map((labelId) => ({
              labelId
            }))
          }
        : undefined
    }
  });

  await createIssueNotification(
    repository.ownerId,
    "New issue opened",
    `${currentUser.username} opened "${issue.title}"`,
    `/${repository.owner.username}/${repository.name}/issues`
  );

  return ok({ issue }, { status: 201 });
}
