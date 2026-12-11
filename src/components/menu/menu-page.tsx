"use client";

import Image from "next/image";
import { useState } from "react";
import AddToCartButton from "@/components/cart/add-to-cart-button";
import { formatYen, MENU_CATEGORIES, type MenuCategoryFilter, type MenuItem } from "@/lib/menu-types";
import styles from "@/style/shop.module.css";

export default function MenuPage({ items }: { items: MenuItem[] }) {
  const [category, setCategory] = useState<MenuCategoryFilter>("all");
  const visible = items.filter((item) => category === "all" || item.category === category);

  return (
    <>
      <div className={styles.categoryList} role="group" aria-label="メニューカテゴリー">
        {MENU_CATEGORIES.map((option) => (
          <button
            aria-pressed={category === option.value}
            className={`${styles.categoryButton} ${category === option.value ? styles.categoryActive : ""}`}
            key={option.value}
            onClick={() => setCategory(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className={styles.emptyState}>メニューを読み込めませんでした。時間をおいて再度お試しください。</p>
      ) : visible.length === 0 ? (
        <p className={styles.emptyState}>このカテゴリーのメニューは準備中です。</p>
      ) : (
        <div className={styles.menuGrid}>
          {visible.map((item) => (
            <article className={styles.dishCard} key={item.id}>
              <div className={styles.dishPhoto}>
                <Image
                  alt={item.name}
                  fill
                  sizes="(max-width: 480px) 92vw, (max-width: 820px) 46vw, (max-width: 1000px) 31vw, 270px"
                  src={item.imageUrl}
                />
              </div>
              <div className={styles.dishBody}>
                <h2>{item.name}</h2>
                <p className={styles.dishEnglish}>{item.englishName}</p>
                <p className={styles.dishDescription}>{item.description}</p>
                <div className={styles.dishFooter}>
                  <strong className={styles.dishPrice}>{formatYen(item.priceYen)}</strong>
                  <AddToCartButton
                    addedClassName={styles.addedButton}
                    className={styles.primaryButton}
                    menuItemId={item.id}
                    name={item.name}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
