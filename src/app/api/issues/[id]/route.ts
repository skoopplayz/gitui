import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/http";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const { id } = await params;
  const body = await request.json();
  const status = body.status === "CLOSED" ? "CLOSED" : "OPEN";

  const issue = await prisma.issue.update({
    where: { id },
    data: { status }
  });

  return ok({ issue });
}
