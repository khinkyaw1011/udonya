import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import styles from "@/style/auth-page.module.css";

type AuthPageShellProps = {
  title: string;
  english: string;
  children: ReactNode;
};

export function isClerkConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

export default function AuthPageShell({ title, english, children }: AuthPageShellProps) {
  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <Link className={styles.brand} href="/" aria-label="おいしい うどん屋 ホームへ戻る">
          <svg className={styles.brandMark} viewBox="0 0 64 64" aria-hidden="true">
            <path d="M9 33h46c-2 16-10 23-23 23S12 49 9 33Z" fill="currentColor" />
            <path d="M16 30c10 4 22 4 32 0m-29-6c8 3 18 3 26 0m-20-5c5 2 10 2 15 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M25 14c4-3 8-4 12-4m-10 8c5-3 10-4 14-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className={styles.brandCopy}>
            <strong>おいしい うどん屋</strong>
            <span>Oishii Udon-ya</span>
          </span>
        </Link>

        <div className={styles.heading}>
          <h1>{title}</h1>
          <p>{english}</p>
        </div>

        {isClerkConfigured() ? (
          <Suspense fallback={<div className={styles.loading}>読み込み中…</div>}>{children}</Suspense>
        ) : (
          <p className={styles.notice}>ログイン機能は準備中です。しばらくしてから再度お試しください。</p>
        )}

        <Link className={styles.backLink} href="/">← ホームへ戻る</Link>
      </div>
    </main>
  );
}
