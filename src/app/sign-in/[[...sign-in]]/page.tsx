import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import AuthPageShell from "@/components/auth-page-shell";

export const metadata: Metadata = {
  title: "ログイン | おいしい うどん屋",
};

export default function SignInPage() {
  return (
    <AuthPageShell title="ログイン" english="Sign in">
      <SignIn />
    </AuthPageShell>
  );
}
