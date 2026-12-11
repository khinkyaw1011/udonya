import type { Metadata } from "next";
import Link from "next/link";
import StoreMap from "@/components/store-map";
import styles from "@/style/map-page.module.css";

export const metadata: Metadata = {
  title: "アクセスマップ | おいしい うどん屋",
  description: "おいしい うどん屋 本店（大阪梅田店）へのアクセスマップ。阪急梅田駅より徒歩5分。",
};

const iconProps = {
  width: 15,
  height: 15,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export default function MapPage() {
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
          <h1>アクセスマップ</h1>
          <p>Access Map</p>
        </div>

        <section className={styles.info} aria-label="店舗情報">
          <h2>おいしい うどん屋 本店（大阪梅田店）</h2>
          <ul>
            <li>
              <svg {...iconProps}>
                <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>〒530-0001 大阪府大阪市北区梅田</span>
            </li>
            <li>
              <svg {...iconProps}>
                <path d="M4 17h16M6 17l2-10h8l2 10M9 21l1-4M15 21l-1-4" />
              </svg>
              <span>阪急梅田駅より徒歩5分</span>
            </li>
            <li>
              <svg {...iconProps}>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span>営業時間：11:00〜21:30（L.O. 21:00）</span>
            </li>
          </ul>
        </section>

        <StoreMap className={styles.map} />

        <Link className={styles.backLink} href="/">← ホームへ戻る</Link>
      </div>
    </main>
  );
}
