import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { NewRepoForm } from "@/components/new-repo-form";
import { getCurrentUser } from "@/lib/auth";

export default async function NewRepositoryPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  return (
    <AppShell currentUser={currentUser}>
      <NewRepoForm />
    </AppShell>
  );
}
