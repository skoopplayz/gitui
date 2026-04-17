import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail } from "@/lib/http";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return fail("Unauthorized", 401);
  }
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = async () => {
        const notifications = await prisma.notification.findMany({
          where: { userId: currentUser.id },
          orderBy: { createdAt: "desc" },
          take: 10
        });
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(notifications)}\n\n`));
      };

      await send();
      const interval = setInterval(() => {
        void send();
      }, 4000);

      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": heartbeat\n\n"));
      }, 15000);
      void interval;
      void heartbeat;
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
