import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";

export default async function Page() {
  const session = await auth();

  return <AppShell session={session} />;
}
