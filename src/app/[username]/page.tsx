import { notFound } from "next/navigation";
import { Avatar, Box, Heading, Text } from "@primer/react";
import { AppShell } from "@/components/app-shell";
import { FollowButton } from "@/components/follow-button";
import { LogoutButton } from "@/components/logout-button";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const currentUser = await getCurrentUser();
  const { username } = await params;
  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      repositories: {
        include: {
          _count: { select: { stars: true, forks: true } }
        },
        orderBy: { updatedAt: "desc" }
      },
      followers: true,
      following: true
    }
  });

  if (!user) {
    notFound();
  }

  const isSelf = currentUser?.id === user.id;
  const isFollowing = !!user.followers.find((entry) => entry.followerId === currentUser?.id);

  return (
    <AppShell currentUser={currentUser}>
      <Box sx={{ display: "grid", gridTemplateColumns: ["1fr", "1fr", "320px 1fr"], gap: 4 }}>
        <Box>
          <Box sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
            <Avatar src={user.avatarUrl ?? undefined} alt={user.name} size={96} />
            <Heading as="h1" sx={{ fontSize: 4, mt: 3 }}>
              {user.name}
            </Heading>
            <Text sx={{ display: "block", color: "fg.muted", mb: 2 }}>@{user.username}</Text>
            <Text sx={{ display: "block", mb: 3 }}>{user.bio}</Text>
            <Text sx={{ display: "block", color: "fg.muted", mb: 3 }}>{user.location}</Text>
            {isSelf ? <LogoutButton /> : <FollowButton username={user.username} isFollowing={isFollowing} />}
            <Box sx={{ display: "flex", gap: 3, mt: 3 }}>
              <Text>{user.followers.length} followers</Text>
              <Text>{user.following.length} following</Text>
            </Box>
          </Box>
        </Box>
        <Box>
          <Heading as="h2" sx={{ fontSize: 3, mb: 3 }}>
            Popular repositories
          </Heading>
          <Box sx={{ display: "grid", gap: 3 }}>
            {user.repositories.map((repository) => (
              <Box key={repository.id} sx={{ p: 3, border: "1px solid", borderColor: "border.default", borderRadius: 3 }}>
                <Text sx={{ fontWeight: 600, display: "block", mb: 1 }}>{repository.name}</Text>
                <Text sx={{ color: "fg.muted", display: "block", mb: 2 }}>{repository.description}</Text>
                <Text sx={{ fontSize: 0, color: "fg.muted" }}>
                  {repository._count.stars} stars • {repository._count.forks} forks
                </Text>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </AppShell>
  );
}
