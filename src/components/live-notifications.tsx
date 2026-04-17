"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Button, Text } from "@primer/react";
import { timeAgo } from "@/lib/utils";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  createdAt: string;
  isRead: boolean;
};

export function LiveNotifications({ initial }: { initial: NotificationItem[] }) {
  const [items, setItems] = useState(initial);

  useEffect(() => {
    const events = new EventSource("/api/notifications/stream");
    events.onmessage = (event) => {
      setItems(JSON.parse(event.data) as NotificationItem[]);
    };
    return () => events.close();
  }, []);

  return (
    <Box>
      <Button
        sx={{ mb: 3 }}
        onClick={async () => {
          await fetch("/api/notifications", { method: "PATCH" });
          setItems((current) => current.map((item) => ({ ...item, isRead: true })));
        }}
      >
        Mark all as read
      </Button>
      <Box sx={{ display: "grid", gap: 3 }}>
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{
              p: 3,
              border: "1px solid",
              borderColor: item.isRead ? "border.default" : "accent.emphasis",
              borderRadius: 2,
              backgroundColor: item.isRead ? "canvas.default" : "canvas.subtle"
            }}
          >
            <Text sx={{ fontWeight: 600, display: "block" }}>{item.title}</Text>
            <Text sx={{ color: "fg.muted", display: "block", mb: 2 }}>{item.body}</Text>
            <Text sx={{ fontSize: 0, color: "fg.muted" }}>{timeAgo(item.createdAt)}</Text>
            {item.link ? (
              <Box sx={{ mt: 2 }}>
                <Link href={item.link}>Open thread</Link>
              </Box>
            ) : null}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
