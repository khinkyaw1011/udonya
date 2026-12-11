"use client";

import { Show, UserButton, useAuth } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { cartActions, useCartCount } from "@/components/cart/cart-store";
import { formatYen, MENU_CATEGORIES, type MenuItem } from "@/lib/menu-types";
import styles from "@/style/oishii-home-page.module.css";

type IconName = "arrow-left" | "arrow-right" | "cart" | "check" | "clock" | "location" | "menu" | "phone" | "plus" | "x";

const craftItems = [
  {
    title: "毎朝の自家製手打ち麺",
    description: "厳選した国産小麦を使い、職人が毎朝打つ、つるりとした喉ごし。",
    image: "/foods/oishii-home/craft-noodles.jpg",
    alt: "職人が生地を切り分ける手打ちうどん",
  },
  {
    title: "秘伝の黄金出汁",
    description: "北海道産昆布と数種の節から、毎日丁寧に引く澄んだ出汁。",
    image: "/foods/oishii-home/craft-dashi.jpg",
    alt: "湯気の立つ鍋の中で丁寧に煮出す出汁",
  },
  {
    title: "揚げたて天ぷら",
    description: "衣をまとわせてから一気に揚げる、サクサクの天ぷら。",
    image: "/foods/oishii-home/craft-tempura.jpg",
    alt: "海老や野菜の揚げたて天ぷらを盛り付けた丼",
  },
];

const reviews = [
  {
    quote: "コシが強く、出汁が本当に美味しい！",
    name: "田中さん",
    initials: "田",
    tone: "rose",
  },
  {
    quote: "揚げたての天ぷらと出汁の組み合わせが最高です。",
    name: "佐藤さん",
    initials: "佐",
    tone: "green",
  },
  {
    quote: "落ち着いた店内で、家族みんな大満足でした。",
    name: "鈴木さん",
    initials: "鈴",
    tone: "gold",
  },
];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    "arrow-left": <path d="m14.5 5-7 7 7 7M8 12h11" />,
    "arrow-right": <path d="m9.5 5 7 7-7 7M16 12H5" />,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    cart: (
      <>
        <path d="M3 4h2l2.2 10.5a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L21 8H6" />
        <circle cx="10" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    location: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    phone: <path d="M7 3h3l1.4 4-2 1.7a15 15 0 0 0 5 5l1.7-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 5 7.2 2 2 0 0 1 7 5V3Z" />,
    plus: <path d="M12 5v14m-7-7h14" />,
    x: <path d="m6 6 12 12M18 6 6 18" />,
  };

  return (
    <svg
      aria-hidden="true"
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

function Brand() {
  return (
    <a className={styles.brand} href="#top" aria-label="おいしい うどん屋 ホーム">
      <svg className={styles.brandMark} viewBox="0 0 64 64" aria-hidden="true">
        <path d="M9 33h46c-2 16-10 23-23 23S12 49 9 33Z" fill="currentColor" />
        <path d="M16 30c10 4 22 4 32 0m-29-6c8 3 18 3 26 0m-20-5c5 2 10 2 15 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M25 14c4-3 8-4 12-4m-10 8c5-3 10-4 14-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={styles.brandCopy}>
        <strong>おいしい うどん屋</strong>
        <span>Oishii Udon-ya</span>
      </span>
    </a>
  );
}

function AuthControls() {
  return (
    <>
      <Show when="signed-out">
        <Link className={styles.loginLink} href="/sign-in">ログイン</Link>
        <Link className={styles.signUpButton} href="/sign-up">新規登録</Link>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  );
}

function ContactLink({ onNavigate }: { onNavigate: () => void }) {
  const { isSignedIn } = useAuth();
  const href = isSignedIn ? "#footer" : "/sign-in";

  return <a href={href} onClick={onNavigate}>お問い合わせ</a>;
}

function SectionHeading({ id, title, english }: { id: string; title: string; english: string }) {
  return (
    <div className={styles.sectionHeading}>
      <h2 id={id}>{title}</h2>
      <p>{english}</p>
    </div>
  );
}

export default function OishiiHomePage({ clerkEnabled, menuItems }: { clerkEnabled: boolean; menuItems: MenuItem[] }) {
  const cartCount = useCartCount();
  const setItems = menuItems.filter((item) => item.category === "set");
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!justAddedId) return;
    const timer = window.setTimeout(() => setJustAddedId(null), 1200);
    return () => window.clearTimeout(timer);
  }, [justAddedId]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [menuOffset, setMenuOffset] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredItems = menuItems.filter(
    (item) => selectedCategory === "all" || item.category === selectedCategory,
  );
  const start = filteredItems.length ? menuOffset % filteredItems.length : 0;
  const rotatedItems = [
    ...filteredItems.slice(start),
    ...filteredItems.slice(0, start),
  ].slice(0, 4);

  const selectCategory = (category: string) => {
    setSelectedCategory(category);
    setMenuOffset(0);
  };

  const shiftMenu = (direction: number) => {
    setMenuOffset((current) => (current + direction + filteredItems.length) % filteredItems.length);
  };

  return (
    <main className={styles.page} id="top">
      <div className={styles.windowChrome} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Brand />
          <nav
            aria-label="メインナビゲーション"
            className={`${styles.navigation} ${mobileMenuOpen ? styles.navigationOpen : ""}`}
            id="site-navigation"
          >
            <a className={styles.activeLink} href="#top" onClick={() => setMobileMenuOpen(false)}>ホーム</a>
            <a href="#menu" onClick={() => setMobileMenuOpen(false)}>メニュー</a>
            <a href="#craft" onClick={() => setMobileMenuOpen(false)}>こだわり</a>
            <a href="#store" onClick={() => setMobileMenuOpen(false)}>店舗案内</a>
            {clerkEnabled ? (
              <ContactLink onNavigate={() => setMobileMenuOpen(false)} />
            ) : (
              <a href="#footer" onClick={() => setMobileMenuOpen(false)}>お問い合わせ</a>
            )}
          </nav>
          <div className={styles.headerActions}>
            <Link className={styles.cartButton} href="/cart" aria-label={`カート ${cartCount} 点`}>
              <Icon name="cart" size={20} />
              <span className={styles.cartCount}>{cartCount}</span>
            </Link>
            {clerkEnabled ? <AuthControls /> : null}
            <a className={styles.reserveButton} href="#reservation">お席のご予約</a>
            <button
              aria-controls="site-navigation"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "メニューを閉じる" : "メニューを開く"}
              className={styles.mobileMenuButton}
              onClick={() => setMobileMenuOpen((open) => !open)}
              type="button"
            >
              <Icon name={mobileMenuOpen ? "x" : "menu"} size={21} />
            </button>
          </div>
        </div>
      </header>

      <section aria-labelledby="hero-title" className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>毎日、心を込めて。</p>
            <h1 id="hero-title">おいしい、<br />心ほどける、<br />うどん体験。</h1>
            <span className={styles.heroStamp} aria-hidden="true">手打</span>
            <p className={styles.heroEnglish}>It’s not just Udon, It’s an Experience.</p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryButton} href="/menu">メニューを見る <Icon name="arrow-right" size={16} /></Link>
              <a className={styles.secondaryButton} href="#reservation">お席の予約</a>
            </div>
            <div className={styles.reviewSummary}>
              <div className={styles.reviewFaces} aria-hidden="true">
                <span>田</span><span>佐</span><span>鈴</span><span>山</span>
              </div>
              <div className={styles.reviewScore}>
                <span>Reviews</span>
                <strong>4.9 <span aria-label="5つ星">★★★★★</span></strong>
                <small>1,200+ の口コミ</small>
              </div>
            </div>
          </div>
          <div className={styles.heroVisual}>
            <Image
              alt="海老天ぷらと半熟卵、薬味を添えたうどんのセット"
              className={styles.heroImage}
              fill
              preload
              sizes="(max-width: 700px) 100vw, 62vw"
              src="/foods/oishii-home/hero-udon-tray.png"
            />
            <div className={styles.offerCard}>
              <strong>15% <span>OFF</span></strong>
              <span>初回ご来店の方限定</span>
              <small>お得なセットをご用意</small>
            </div>
            <span className={`${styles.leaf} ${styles.leafOne}`} aria-hidden="true" />
            <span className={`${styles.leaf} ${styles.leafTwo}`} aria-hidden="true" />
          </div>
        </div>
      </section>

      <section aria-labelledby="menu-title" className={styles.menuSection} id="menu">
        <div className={styles.contentWidth}>
          <SectionHeading id="menu-title" title="おすすめメニュー" english="Signature Dishes" />
          <div aria-label="メニューカテゴリー" className={styles.categoryList}>
            {MENU_CATEGORIES.map((category) => (
              <button
                aria-pressed={selectedCategory === category.value}
                className={`${styles.categoryButton} ${selectedCategory === category.value ? styles.categoryActive : ""}`}
                key={category.value}
                onClick={() => selectCategory(category.value)}
                type="button"
              >
                {category.label}
              </button>
            ))}
          </div>
          <div className={styles.menuCarousel}>
            <button
              aria-label="前のメニュー"
              className={`${styles.carouselButton} ${styles.carouselPrevious}`}
              disabled={filteredItems.length <= 1}
              onClick={() => shiftMenu(-1)}
              type="button"
            >
              <Icon name="arrow-left" />
            </button>
            <div className={styles.menuCards}>
              {rotatedItems.map((item) => {
                const isCutout = item.imageUrl.endsWith(".png");

                return (
                  <article className={styles.menuCard} key={item.id}>
                    <div className={`${styles.menuPhoto} ${isCutout ? styles.menuPhotoCutout : styles.menuPhotoCrop}`}>
                      <Image
                        alt={item.name}
                        className={isCutout ? styles.menuPhotoCutoutImage : undefined}
                        fill
                        sizes="(max-width: 700px) 72vw, 23vw"
                        src={item.imageUrl}
                      />
                    </div>
                    <button
                      aria-label={justAddedId === item.id ? `${item.name}をカートに追加しました` : `${item.name}をカートに追加`}
                      className={styles.addButton}
                      onClick={() => {
                        cartActions.add(item.id);
                        setJustAddedId(item.id);
                      }}
                      title={justAddedId === item.id ? "追加しました" : "カートに追加"}
                      type="button"
                    >
                      <Icon name={justAddedId === item.id ? "check" : "cart"} size={13} />
                    </button>
                    <div className={styles.menuCardCopy}>
                      <h3>{item.name}</h3>
                      <p className={styles.menuEnglish}>{item.englishName}</p>
                      <p className={styles.menuDescription}>{item.description}</p>
                      <strong className={styles.menuPrice}>{formatYen(item.priceYen)}</strong>
                    </div>
                  </article>
                );
              })}
              {rotatedItems.length === 0 && (
                <p className={styles.emptyMenu}>このカテゴリーのメニューは準備中です。</p>
              )}
            </div>
            <button
              aria-label="次のメニュー"
              className={`${styles.carouselButton} ${styles.carouselNext}`}
              disabled={filteredItems.length <= 1}
              onClick={() => shiftMenu(1)}
              type="button"
            >
              <Icon name="arrow-right" />
            </button>
          </div>
          <div className={styles.menuFooter}>
            <Link href="/menu">全メニューを見る <Icon name="arrow-right" size={15} /></Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="craft-title" className={styles.craftSection} id="craft">
        <div className={styles.contentWidth}>
          <SectionHeading id="craft-title" title="三つのこだわり" english="Our Commitment to Craft" />
          <div className={styles.craftCards}>
            {craftItems.map((item) => (
              <article className={styles.craftCard} key={item.title}>
                <div className={styles.craftPhoto}>
                  <Image alt={item.alt} fill sizes="(max-width: 700px) 88vw, 32vw" src={item.image} />
                </div>
                <div className={styles.craftCopy}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {setItems.length > 0 && (
        <section aria-labelledby="seasonal-title" className={styles.seasonalSection} id="seasonal">
          <div className={styles.contentWidth}>
            <SectionHeading id="seasonal-title" title="お薦め御膳" english="Set Menus" />
            <div className={styles.seasonalCards}>
              {setItems.map((set) => (
                <article className={styles.seasonalCard} key={set.id}>
                  <div className={styles.seasonalPhoto}>
                    <Image alt={set.name} fill sizes="(max-width: 700px) 38vw, 18vw" src={set.imageUrl} />
                  </div>
                  <div className={styles.seasonalCopy}>
                    <h3>{set.name}</h3>
                    <p className={styles.menuEnglish}>{set.englishName}</p>
                    <p>{set.description}</p>
                    <div className={styles.seasonalFooter}>
                      <strong>{formatYen(set.priceYen)}</strong>
                      <button
                        aria-label={justAddedId === set.id ? `${set.name}をカートに追加しました` : `${set.name}をカートに追加`}
                        className={`${styles.addButton} ${styles.seasonalAddButton}`}
                        onClick={() => {
                          cartActions.add(set.id);
                          setJustAddedId(set.id);
                        }}
                        title={justAddedId === set.id ? "追加しました" : "カートに追加"}
                        type="button"
                      >
                        <Icon name={justAddedId === set.id ? "check" : "cart"} size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="store-title" className={styles.storeSection} id="store">
        <div className={styles.contentWidth}>
          <SectionHeading id="store-title" title="店舗のご案内" english="Locations & Atmosphere" />
          <div className={styles.storeCard}>
            <div className={styles.storePhoto}>
              <Image
                alt="木の温もりに包まれたおいしい うどん屋の店内"
                fill
                sizes="(max-width: 700px) 92vw, 42vw"
                src="/foods/oishii-home/store-interior.jpg"
              />
            </div>
            <div className={styles.storeDetails}>
              <h3>おいしい うどん屋 本店（大阪梅田店）</h3>
              <ul>
                <li><Icon name="clock" size={15} /><span>営業時間：11:00〜21:30（L.O. 21:00）</span></li>
                <li><Icon name="phone" size={15} /><span>電話番号：06-1234-5678</span></li>
                <li>
                  <Link aria-label="アクセスマップを開く" className={styles.accessLink} href="/map">
                    <Icon name="location" size={15} /><span>アクセス：阪急梅田駅より徒歩5分</span>
                  </Link>
                </li>
                <li><span className={styles.detailBullet} /><span>座席：カウンター12席・テーブル24席</span></li>
              </ul>
              <a className={styles.storeLink} href="tel:06-1234-5678">店舗へお問い合わせ <Icon name="arrow-right" size={14} /></a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="reviews-title" className={styles.reviewsSection}>
        <div className={styles.contentWidth}>
          <SectionHeading id="reviews-title" title="お客様の声" english="Customer Voices" />
          <div className={styles.reviewCards}>
            {reviews.map((review) => (
              <article className={styles.reviewCard} key={review.name}>
                <p className={styles.reviewStars} aria-label="5つ星">★★★★★</p>
                <p className={styles.reviewQuote}>“{review.quote}”</p>
                <div className={styles.reviewer}>
                  <span className={`${styles.reviewerAvatar} ${styles[review.tone]}`}>{review.initials}</span>
                  <span>{review.name}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="ご来店のご案内" className={styles.reservationSection} id="reservation">
        <div className={styles.reservationInner}>
          <p>打ちたて・茹でたての一杯を、今すぐお店で。</p>
          <a href="#store">店舗情報を見る <Icon name="arrow-right" size={15} /></a>
        </div>
      </section>

      <footer className={styles.footer} id="footer">
        <div className={`${styles.contentWidth} ${styles.footerInner}`}>
          <div className={styles.footerBrand}>
            <Brand />
            <p>〒530-0001 大阪府大阪市北区梅田<br />毎日、心を込めた一杯をお届けします。</p>
            <a href="tel:06-1234-5678">06-1234-5678</a>
            <div className={styles.socialLinks} aria-label="ソーシャルメディア">
              <a href="#footer" aria-label="Instagram">ig</a>
              <a href="#footer" aria-label="X">x</a>
              <a href="#footer" aria-label="LINE">L</a>
            </div>
          </div>
          <div className={styles.footerColumn}>
            <h2>メニュー</h2>
            <a href="#menu">うどん</a>
            <a href="#menu">天ぷら</a>
            <a href="#seasonal">定食</a>
            <a href="#reservation">お持ち帰り</a>
          </div>
          <div className={styles.footerColumn}>
            <h2>ブランドについて</h2>
            <a href="#craft">こだわり</a>
            <a href="#craft">会社について</a>
            <a href="#store">採用情報</a>
          </div>
          <div className={styles.footerColumn}>
            <h2>ご利用案内</h2>
            <a href="#store">店舗一覧</a>
            <a href="#store">予約方法</a>
            <a href="#footer">お問い合わせ</a>
          </div>
        </div>
        <div className={`${styles.contentWidth} ${styles.copyright}`}>
          <span>© 2026 おいしい うどん屋. All Rights Reserved.</span>
          <span>心を込めて、毎日一杯。</span>
        </div>
      </footer>
    </main>
  );
}
