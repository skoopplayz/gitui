import { redirect } from "next/navigation";
import { Box, Heading } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { LiveNotifications } from "@/components/live-notifications";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function NotificationsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: currentUser.id },
    orderBy: { createdAt: "desc" },
    take: 30
  });

  return (
    <AppShell currentUser={currentUser}>
      <Box sx={{ maxWidth: 960, mx: "auto" }}>
        <Heading as="h1" sx={{ mb: 3 }}>
          Notifications
        </Heading>
        <LiveNotifications initial={notifications.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() }))} />
      </Box>
    </AppShell>
  );
}
