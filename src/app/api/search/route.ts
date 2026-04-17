import { prisma } from "@/lib/db";
import { ok } from "@/lib/http";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return ok({ users: [], repositories: [] });
  }

  const [users, repositories] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } }
        ]
      },
      take: 8
    }),
    prisma.repository.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } }
        ]
      },
      include: { owner: true },
      take: 8
    })
  ]);

  return ok({ users, repositories });
}
