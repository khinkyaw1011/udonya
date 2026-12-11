import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { CheckoutError } from "@/lib/checkout";

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export type SignedInCustomer = {
  clerkUserId: string;
  name: string | null;
  email: string | null;
};

/** Returns the signed-in Clerk user, or null when signed out. */
export async function getSignedInCustomer(): Promise<SignedInCustomer | null> {
  // Without Clerk keys clerkMiddleware is off and auth() would throw: treat as signed out.
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) return null;

  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) return null;

  const user = await currentUser();
  const name = [user?.lastName, user?.firstName].filter(Boolean).join(" ") || user?.username || null;
  return {
    clerkUserId: userId,
    name,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new CheckoutError("リクエストの形式が正しくありません。", 400);
  }
}

export function getSiteUrl(request: Request): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? new URL(request.url).origin;
}

/** Maps known errors to responses; logs and hides everything else. */
export function handleRouteError(scope: string, error: unknown): NextResponse {
  if (error instanceof CheckoutError) return jsonError(error.message, error.status);
  console.error(`[${scope}]`, error instanceof Error ? error.message : error);
  return jsonError("決済の準備中にエラーが発生しました。時間をおいて再度お試しください。", 502);
}
