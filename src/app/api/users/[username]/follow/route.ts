import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { getCurrentUser } from "@/lib/auth";

export async function POST(_: Request, { params }: { params: Promise<{ username: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { username } = await params;
  const target = await prisma.user.findUnique({ where: { username } });
  if (!target) {
    return fail("User not found", 404);
  }

  if (target.id === currentUser.id) {
    return fail("You cannot follow yourself");
  }

  await prisma.follow.upsert({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: target.id
      }
    },
    update: {},
    create: {
      followerId: currentUser.id,
      followingId: target.id
    }
  });

  await prisma.notification.create({
    data: {
      userId: target.id,
      type: "FOLLOW",
      title: "New follower",
      body: `${currentUser.username} started following you`,
      link: `/${currentUser.username}`
    }
  });

  return ok({ success: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ username: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { username } = await params;
  const target = await prisma.user.findUnique({ where: { username } });
  if (!target) {
    return fail("User not found", 404);
  }

  await prisma.follow.deleteMany({
    where: {
      followerId: currentUser.id,
      followingId: target.id
    }
  });

  return ok({ success: true });
}
