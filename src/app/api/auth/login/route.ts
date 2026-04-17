import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { setAuthCookie, signAuthToken, verifyPassword } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid credentials");
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email }
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return fail("Email or password is incorrect", 401);
  }

  const token = await signAuthToken(user.id);
  await setAuthCookie(token);

  return ok({ user: { id: user.id, username: user.username, name: user.name } });
}
