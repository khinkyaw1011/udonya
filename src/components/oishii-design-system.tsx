"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "@/style/oishii-design-system.module.css";

type IconName =
  | "bowl"
  | "calendar"
  | "cart"
  | "chopsticks"
  | "clock"
  | "heart"
  | "info"
  | "location"
  | "phone"
  | "search"
  | "share"
  | "sliders"
  | "user"
  | "bottle"
  | "shrimp";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    bowl: (
      <>
        <path d="M4 13h16c-.7 4.1-3.7 6.5-8 6.5S4.7 17.1 4 13Z" />
        <path d="M7 10c2 1.2 8 1.2 10 0M6 8.5c2.5 1.2 9.5 1.2 12 0" />
        <path d="M12 3v3m3-4-1 3M8 4l1.5 2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" />
      </>
    ),
    cart: (
      <>
        <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L22 8H6" />
        <circle cx="10" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </>
    ),
    chopsticks: (
      <>
        <path d="m5 20 13-16M8 21 21 5" />
        <path d="m17 4 3 2M4 18l3 2" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    heart: <path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.4 4.4 0 0 1 12 6.5a4.4 4.4 0 0 1 8.8 2.2Z" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5m0-8h.01" />
      </>
    ),
    location: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    phone: <path d="M7 3h3l1.4 4-2 1.7a15 15 0 0 0 5 5l1.7-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 5 7.2 2 2 0 0 1 7 5V3Z" />,
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4 4" />
      </>
    ),
    share: (
      <>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="m8.2 10.8 7.6-4.5m-7.6 7 7.6 4.5" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
        <circle cx="9" cy="6" r="2" />
        <circle cx="15" cy="12" r="2" />
        <circle cx="10" cy="18" r="2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </>
    ),
    bottle: (
      <>
        <path d="M9 3h6v3l2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8l2-2V3Z" />
        <path d="M7 10h10m-8-4h6" />
      </>
    ),
    shrimp: (
      <>
        <path d="M4 15c2-6 10-9 15-6 2 1 2 4 0 6-3 3-10 3-14 1" />
        <path d="m8 11 2 3m2-5 2 4m2-5 1 4M4 15l-2 2m4 0-1 3m4-2-1 3m-1-12L6 7" />
        <circle cx="17.5" cy="10" r=".6" fill="currentColor" stroke="none" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Logo() {
  return (
    <div className={styles.brandLockup}>
      <svg className={styles.brandMark} viewBox="0 0 80 80" role="img" aria-label="Oishii Udon-ya bowl logo">
        <path d="M14 42h51c-2 18-11 27-25 27S17 60 14 42Z" fill="var(--oishii-primary)" />
        <path d="M21 39c12 5 26 5 38 0M22 33c11 4 25 4 36 0M26 27c9 3 19 3 28 0" fill="none" stroke="var(--oishii-primary)" strokeWidth="3" strokeLinecap="round" />
        <path d="M47 24c8-4 9-9 6-14m5 15c9-4 12-10 9-16" fill="none" stroke="var(--oishii-indigo)" strokeWidth="3" strokeLinecap="round" />
        <path d="M25 51h31M30 59h20" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        <path d="M18 45c2 9 7 15 14 18" fill="none" stroke="#fff" strokeWidth="2" opacity=".65" />
        <path d="M24 18c5-4 10-5 15-5m-13 9c6-4 13-5 18-5" fill="none" stroke="var(--oishii-primary)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div className={styles.brandCopy}>
        <strong className={styles.brandName}>おいしい うどん屋</strong>
        <span className={styles.brandRoman}>Oishii Udon-ya</span>
      </div>
    </div>
  );
}

const colors = [
  { name: "Primary red", value: "#BA2620", className: styles.primaryRed },
  { name: "Deep indigo", value: "#1B2536", className: styles.deepIndigo },
  { name: "Accent gold", value: "#D4A359", className: styles.accentGold },
  { name: "Success green", value: "#398E3C", className: styles.successGreen },
  { name: "Alert orange", value: "#E65100", className: styles.alertOrange },
  { name: "Surface cream", value: "#FBF9F5", className: styles.surfaceCream },
  { name: "Text primary", value: "#1A1A1A", className: styles.textPrimary },
  { name: "Text secondary", value: "#666666", className: styles.textSecondary },
  { name: "Border", value: "#E5E2DB", className: styles.borderColor },
  { name: "Divider", value: "#EDEDED", className: styles.dividerColor },
];

const typeRows = [
  ["H1", "手打ち・茹でたて", "32px", "Bold", "1.3", "h1"],
  ["H2", "おすすめメニュー", "24px", "SemiBold", "1.3", "h2"],
  ["H3", "海老天ぷらうどん", "20px", "Bold", "1.3", "h3"],
  ["H4", "こだわり出汁", "16px", "Medium", "1.4", "h4"],
  ["Body Large", "Important content", "16px", "Regular", "1.6", "bodyLarge"],
  ["Body Medium", "Body text", "14px", "Regular", "1.6", "bodyMedium"],
  ["Body Small", "Supporting text", "13px", "Regular", "1.6", "bodySmall"],
  ["Caption", "アレルギー表示 · 小麦、卵", "11px", "Regular", "1.4", "caption"],
] as const;

const iconNames: IconName[] = [
  "bowl",
  "chopsticks",
  "bottle",
  "shrimp",
  "cart",
  "calendar",
  "location",
  "clock",
  "search",
  "heart",
  "phone",
  "info",
  "share",
  "sliders",
  "user",
];

function Panel({
  title,
  children,
  className = "",
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`${styles.panel} ${className}`}>
      <h2 className={styles.panelTitle}>{title}</h2>
      {children}
    </section>
  );
}

function ButtonSample({
  children,
  variant,
  state,
  onClick,
}: {
  children: React.ReactNode;
  variant: "primary" | "secondary" | "text";
  state: "default" | "hover" | "outline" | "disabled";
  onClick?: () => void;
}) {
  return (
    <button
      className={`${styles.button} ${styles[`button${variant}`]} ${state === "hover" ? styles.hoverPreview : ""} ${state === "outline" ? styles.outlinePreview : ""}`}
      disabled={state === "disabled"}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function ColorPanel() {
  return (
    <Panel title="COLORS" className={styles.colorsPanel}>
      <p className={styles.paletteLabel}>PRIMARY</p>
      <div className={styles.colorGrid}>
        {colors.slice(0, 3).map((color) => (
          <div className={styles.colorToken} key={color.name}>
            <div className={`${styles.swatch} ${color.className}`} />
            <strong>{color.name}</strong>
            <code>{color.value}</code>
          </div>
        ))}
      </div>
      <p className={styles.paletteLabel}>SEMANTIC</p>
      <div className={styles.colorGrid}>
        {colors.slice(3, 6).map((color) => (
          <div className={styles.colorToken} key={color.name}>
            <div className={`${styles.swatch} ${color.className}`} />
            <strong>{color.name}</strong>
            <code>{color.value}</code>
          </div>
        ))}
      </div>
      <p className={styles.paletteLabel}>NEUTRALS</p>
      <div className={styles.colorGrid}>
        {colors.slice(6).map((color) => (
          <div className={styles.colorToken} key={color.name}>
            <div className={`${styles.swatch} ${color.className}`} />
            <strong>{color.name}</strong>
            <code>{color.value}</code>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function TypographyPanel() {
  return (
    <Panel title="TYPOGRAPHY" className={styles.typographyPanel}>
      <div className={styles.typeIntro}>
        <div>
          <span className={styles.miniLabel}>FONT FAMILY</span>
          <strong className={styles.fontPair}>Noto Sans JP /<br />Hiragino Mincho</strong>
          <p>A harmonious combination of traditional Japanese script and modern sans-serif.</p>
        </div>
        <div className={styles.typeTable}>
          <div className={styles.typeTableHead}>
            <span>STYLE</span><span>SIZE</span><span>WEIGHT</span><span>LINE HEIGHT</span>
          </div>
          {typeRows.map(([name, sample, size, weight, lineHeight, className]) => (
            <div className={styles.typeRow} key={name}>
              <span className={styles.typeName}>{name}</span>
              <span className={`${styles.typeSample} ${styles[className]}`}>{sample}</span>
              <span>{size}</span>
              <span>{weight}</span>
              <span>{lineHeight}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function ElementsPanel() {
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const chips = ["温うどん", "冷うどん", "天ぷら", "トッピング", "ご飯もの", "お持ち帰り"];

  const toggleChip = (chip: string) => {
    setSelectedChips((selected) =>
      selected.includes(chip)
        ? selected.filter((item) => item !== chip)
        : [...selected, chip],
    );
  };

  return (
    <Panel title="UI ELEMENTS" className={styles.elementsPanel}>
      <h3 className={styles.subheading}>BUTTONS</h3>
      <div className={styles.buttonMatrix}>
        <span className={styles.matrixLabel} />
        <span className={styles.matrixHead}>Default</span>
        <span className={styles.matrixHead}>Hover</span>
        <span className={styles.matrixHead}>Outline</span>
        <span className={styles.matrixHead}>Disabled</span>
        <span className={styles.matrixLabel}>Primary</span>
        <ButtonSample variant="primary" state="default">お席のご予約</ButtonSample>
        <ButtonSample variant="primary" state="hover">注文する</ButtonSample>
        <ButtonSample variant="primary" state="outline">メニュー</ButtonSample>
        <ButtonSample variant="primary" state="disabled">無効</ButtonSample>
        <span className={styles.matrixLabel}>Secondary</span>
        <ButtonSample variant="secondary" state="default">詳細を見る</ButtonSample>
        <ButtonSample variant="secondary" state="hover">カートに入れる</ButtonSample>
        <ButtonSample variant="secondary" state="outline">店舗一覧</ButtonSample>
        <ButtonSample variant="secondary" state="disabled">キャンセル</ButtonSample>
        <span className={styles.matrixLabel}>Text</span>
        <ButtonSample variant="text" state="default">詳細</ButtonSample>
        <ButtonSample variant="text" state="hover">店舗を見る</ButtonSample>
        <span />
        <span />
      </div>
      <h3 className={styles.subheading}>CHIP / CATEGORY</h3>
      <div className={styles.chipList}>
        {chips.map((chip) => (
          <button
            aria-pressed={selectedChips.includes(chip)}
            className={`${styles.chip} ${selectedChips.includes(chip) ? styles.chipSelected : ""}`}
            key={chip}
            onClick={() => toggleChip(chip)}
            type="button"
          >
            {chip}<span>{selectedChips.includes(chip) ? "✓" : "+"}</span>
          </button>
        ))}
      </div>
      <h3 className={styles.subheading}>BADGES &amp; TAGS</h3>
      <div className={styles.badgeList}>
        <span className={`${styles.badge} ${styles.badgeRed}`}>空席あり</span>
        <span className={`${styles.badge} ${styles.badgeGold}`}>期間限定</span>
        <span className={`${styles.badge} ${styles.badgeGold}`}>揚げたて</span>
        <span className={`${styles.badge} ${styles.badgeGray}`}>おすすめ</span>
      </div>
    </Panel>
  );
}

function CardPanel({ cartCount, onAdd }: { cartCount: number; onAdd: () => void }) {
  return (
    <Panel title="CARD EXAMPLE" className={styles.cardPanel}>
      <article className={styles.menuCard}>
        <div className={styles.dishPhoto}>
          <Image
            alt="海老天ぷらと半熟卵がのった、あたたかい日本の麺料理"
            className={styles.dishImage}
            height={520}
            loading="eager"
            src="/foods/udon-tempura.jpg"
            unoptimized
            width={600}
          />
        </div>
        <div className={styles.dishDetails}>
          <div className={styles.dishBadges}>
            <span className={`${styles.badge} ${styles.badgeGold}`}>当店名物</span>
            <span className={`${styles.badge} ${styles.badgeGold}`}>揚げたて</span>
          </div>
          <h3>海老天ぷらうどん</h3>
          <div className={styles.dishRating}><span>★</span> 4.9 <span>(1,200+)</span></div>
          <p className={styles.dishDescription}>打ちたての自家製麺と秘伝の黄金出汁に、大ぶりのサクサク海老天2本を添えて。</p>
          <div className={styles.dishActions}>
            <strong>¥1,100 <span>(税込)</span></strong>
            <button className={styles.cartAction} onClick={onAdd} type="button">
              <Icon name="cart" size={15} />
              {cartCount > 0 ? `カートに追加 · ${cartCount}` : "カートに追加"}
            </button>
            <button className={styles.detailAction} type="button">詳細を見る</button>
          </div>
          <div className={styles.dishAvailability}>
            <span><Icon name="bowl" size={13} /> テイクアウト可</span>
            <span><Icon name="location" size={13} /> 店内でのお食事</span>
          </div>
        </div>
      </article>
    </Panel>
  );
}

function IconsPanel() {
  return (
    <Panel title="ICONS" className={styles.iconsPanel}>
      <div className={styles.iconGrid}>
        {iconNames.map((name) => (
          <div className={styles.iconSample} key={name} title={name}>
            <Icon name={name} size={22} />
          </div>
        ))}
      </div>
      <p className={styles.panelNote}>Line style · 2px stroke · Rounded caps</p>
    </Panel>
  );
}

function SpacingPanel() {
  const spaces = [
    { value: 4, token: "--oishii-space-1" },
    { value: 8, token: "--oishii-space-2" },
    { value: 12, token: "--oishii-space-3" },
    { value: 16, token: "--oishii-space-4" },
    { value: 24, token: "--oishii-space-6" },
    { value: 32, token: "--oishii-space-8" },
    { value: 48, token: "--oishii-space-12" },
    { value: 64, token: "--oishii-space-16" },
  ];

  return (
    <Panel title={<>SPACING SYSTEM <span>(4px BASE UNIT)</span></>} className={styles.spacingPanel}>
      <div className={styles.spacingSamples}>
        {spaces.map((space) => (
          <div className={styles.spacingToken} key={space.value}>
            <span className={styles.spacingBar} style={{ height: `calc(var(${space.token}) * 0.75)` }} />
            <code>{space.value}px</code>
          </div>
        ))}
      </div>
      <p className={styles.panelNote}>Consistent spacing scale based on 4px base unit</p>
    </Panel>
  );
}

function GridPanel() {
  return (
    <Panel title="GRID SYSTEM" className={styles.gridPanel}>
      <div className={styles.gridDemo}>
        <div className={styles.gridColumns} aria-label="12-column grid">
          {Array.from({ length: 12 }, (_, index) => <span key={index} />)}
        </div>
        <dl className={styles.gridSpecs}>
          <div><dt>Container</dt><dd>1280px</dd></div>
          <div><dt>Columns</dt><dd>12</dd></div>
          <div><dt>Gutter</dt><dd>24px</dd></div>
          <div><dt>Margin</dt><dd>24px</dd></div>
        </dl>
      </div>
    </Panel>
  );
}

function ShadowsPanel() {
  const shadows = [
    { name: "SMALL", detail: "0px 1px 2px rgba(0,0,0,0.05)", className: styles.shadowSmall },
    { name: "MEDIUM", detail: "0px 4px 12px rgba(0,0,0,0.08)", className: styles.shadowMedium },
    { name: "LARGE", detail: "0px 12px 24px rgba(0,0,0,0.12)", className: styles.shadowLarge },
  ];

  return (
    <Panel title="SHADOWS" className={styles.shadowsPanel}>
      <div className={styles.shadowList}>
        {shadows.map((shadow) => (
          <div className={styles.shadowToken} key={shadow.name}>
            <span className={`${styles.shadowSample} ${shadow.className}`} />
            <span><strong>{shadow.name}</strong><code>{shadow.detail}</code></span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function RadiusPanel() {
  const radii = [
    { name: "SMALL", value: "4px", className: styles.radiusSmall },
    { name: "MEDIUM", value: "8px", className: styles.radiusMedium },
    { name: "LARGE", value: "12px", className: styles.radiusLarge },
    { name: "FULL", value: "9999px", className: styles.radiusFull },
  ];

  return (
    <Panel title="BORDER RADIUS" className={styles.radiusPanel}>
      <div className={styles.radiusList}>
        {radii.map((radius) => (
          <div className={styles.radiusToken} key={radius.name}>
            <span className={`${styles.radiusSample} ${radius.className}`} />
            <strong>{radius.name}</strong>
            <code>{radius.value}</code>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function OishiiDesignSystem() {
  const [cartCount, setCartCount] = useState(0);

  return (
    <main className={styles.sheet}>
      <div className={styles.board}>
        <Panel title="BRAND" className={styles.brandPanel}>
          <Logo />
          <p className={styles.brandTagline}>手打ち讃岐うどん専門店 | Handmade Sanuki Udon</p>
          <p className={styles.brandDescription}>Freshly kneaded, cut, and boiled daily. Authentic dashi flavor.</p>
        </Panel>
        <ColorPanel />
        <TypographyPanel />
        <ElementsPanel />
        <IconsPanel />
        <CardPanel cartCount={cartCount} onAdd={() => setCartCount((count) => count + 1)} />
        <SpacingPanel />
        <GridPanel />
        <ShadowsPanel />
        <RadiusPanel />
      </div>
    </main>
  );
}
