import Link from "next/link";
import { Box, Button, Heading, Text } from "@primer/react";

export default function NotFoundPage() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", px: 3 }}>
      <Box sx={{ textAlign: "center", maxWidth: 520 }}>
        <Heading as="h1" sx={{ fontSize: 6, mb: 3 }}>
          Page not found
        </Heading>
        <Text sx={{ display: "block", color: "fg.muted", mb: 3 }}>
          The resource you requested does not exist yet, or your account does not have access to it.
        </Text>
        <Button as={Link} href="/" variant="primary">
          Return home
        </Button>
      </Box>
    </Box>
  );
}
