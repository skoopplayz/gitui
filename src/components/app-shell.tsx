import Link from "next/link";
import { Avatar, Box, Button, Header, IconButton, TextInput } from "@primer/react";
import { BellIcon, MarkGithubIcon, PlusIcon, SearchIcon } from "@primer/octicons-react";
import type { ReactNode } from "react";

type AppShellProps = {
  currentUser: {
    username: string;
    name: string;
    avatarUrl: string | null;
  } | null;
  children: ReactNode;
};

export function AppShell({ currentUser, children }: AppShellProps) {
  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "canvas.default", color: "fg.default" }}>
      <Header sx={{ borderBottom: "1px solid", borderColor: "border.default", position: "sticky", top: 0, zIndex: 20 }}>
        <Header.Item>
          <Header.Link as={Link} href="/" sx={{ fontWeight: 700 }}>
            <MarkGithubIcon size={24} />
          </Header.Link>
        </Header.Item>
        <Header.Item full>
          <TextInput
            leadingVisual={SearchIcon}
            placeholder="Search users, repos, issues"
            sx={{ width: ["100%", "100%", 320], backgroundColor: "canvas.inset" }}
          />
        </Header.Item>
        <Header.Item>
          <Button as={Link} href="/new" leadingVisual={PlusIcon} variant="invisible">
            New
          </Button>
        </Header.Item>
        <Header.Item>
          <IconButton as={Link} href="/notifications" icon={BellIcon} aria-label="Notifications" variant="invisible" />
        </Header.Item>
        <Header.Item>
          {currentUser ? (
            <Header.Link as={Link} href={`/${currentUser.username}`}>
              <Avatar src={currentUser.avatarUrl ?? undefined} alt={currentUser.name} size={20} />
            </Header.Link>
          ) : (
            <Button as={Link} href="/login" variant="primary">
              Sign in
            </Button>
          )}
        </Header.Item>
      </Header>
      <Box sx={{ maxWidth: 1440, mx: "auto", px: [2, 3, 4], py: 4 }}>{children}</Box>
    </Box>
  );
}
