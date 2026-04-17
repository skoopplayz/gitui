import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { hashPassword, setAuthCookie, signAuthToken } from "@/lib/auth";

const schema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9-]+$/),
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return fail("Invalid signup payload");
  }

  const { username, name, email, password } = parsed.data;

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }]
    }
  });

  if (existing) {
    return fail("A user with that email or username already exists", 409);
  }

  const user = await prisma.user.create({
    data: {
      username,
      name,
      email,
      passwordHash: await hashPassword(password),
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0d1117&color=fff`
    }
  });

  const token = await signAuthToken(user.id);
  await setAuthCookie(token);

  return ok({ user: { id: user.id, username: user.username, name: user.name } }, { status: 201 });
}
