import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const repository = await prisma.repository.findUnique({ where: { id }, include: { owner: true } });
  if (!repository) {
    return fail("Repository not found", 404);
  }

  await prisma.repositoryStar.upsert({
    where: {
      userId_repositoryId: {
        userId: currentUser.id,
        repositoryId: repository.id
      }
    },
    update: {},
    create: {
      userId: currentUser.id,
      repositoryId: repository.id
    }
  });

  await prisma.notification.create({
    data: {
      userId: repository.ownerId,
      type: "STAR",
      title: "Repository starred",
      body: `${currentUser.username} starred ${repository.name}`,
      link: `/${repository.owner.username}/${repository.name}`
    }
  });

  return ok({ success: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  await prisma.repositoryStar.deleteMany({
    where: {
      userId: currentUser.id,
      repositoryId: id
    }
  });
  return ok({ success: true });
}
