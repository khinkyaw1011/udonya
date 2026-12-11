import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import AuthPageShell from "@/components/auth-page-shell";

export const metadata: Metadata = {
  title: "新規登録 | おいしい うどん屋",
};

export default function SignUpPage() {
  return (
    <AuthPageShell title="新規登録" english="Create an account">
      <SignUp />
    </AuthPageShell>
  );
}
