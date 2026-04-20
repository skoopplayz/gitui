import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SignInCard } from "./sign-in-card";

export default async function SignInPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/");
  }

  return <SignInCard />;
}
