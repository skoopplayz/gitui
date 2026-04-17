import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createDefaultRepository, Visibility } from "@/lib/repositories";
import { fail, ok } from "@/lib/http";

const createSchema = z.object({
  name: z.string().min(2).max(80).regex(/^[a-zA-Z0-9-_.]+$/),
  description: z.string().max(280).optional(),
  visibility: z.nativeEnum(Visibility).default(Visibility.PUBLIC)
});

export async function GET() {
  const repositories = await prisma.repository.findMany({
    include: {
      owner: true,
      _count: { select: { stars: true, forks: true, issues: true, pullRequests: true } }
    },
    orderBy: { updatedAt: "desc" },
    take: 24
  });
  return ok({ repositories });
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid repository payload");
  }

  const existing = await prisma.repository.findFirst({
    where: {
      ownerId: currentUser.id,
      name: parsed.data.name
    }
  });

  if (existing) {
    return fail("You already have a repository with this name", 409);
  }

  const repository = await createDefaultRepository({
    ownerId: currentUser.id,
    name: parsed.data.name,
    description: parsed.data.description,
    visibility: parsed.data.visibility
  });

  return ok({ repository }, { status: 201 });
}
