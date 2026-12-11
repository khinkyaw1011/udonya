import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { jaJP } from "@clerk/localizations";
import "@/style/globals.css";

export const metadata: Metadata = {
  title: "Foody Design System",
  description: "A responsive restaurant design system for Foody.",
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#ba2620",
    colorForeground: "#1a1a1a",
    colorMutedForeground: "#666666",
    colorBackground: "#ffffff",
    colorInput: "#ffffff",
    borderRadius: "8px",
    fontFamily: '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );

  return (
    <html lang="ja">
      <body>
        {clerkConfigured ? (
          <ClerkProvider
            appearance={clerkAppearance}
            localization={jaJP}
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
          >
            {children}
          </ClerkProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
