"use client";

import Image from "next/image";
import { Suspense, useState } from "react";
import AuthActions from "@/components/auth-actions";

export type IconName =
  | "arrow-right"
  | "bag"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "menu"
  | "plus"
  | "search"
  | "star";

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    "chevron-left": <path d="m14 18-6-6 6-6" />,
    "chevron-right": <path d="m10 18 6-6-6-6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    plus: <path d="M12 5v14m-7-7h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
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

export type ButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "text";
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({
  children,
  variant = "primary",
  className = "",
  disabled = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      className={`button button--${variant} ${className}`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  className = "",
  disabled = false,
  onClick,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      className={`icon-button ${className}`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  variant = "neutral",
}: {
  children: React.ReactNode;
  variant?: "neutral" | "accent" | "success";
}) {
  return <span className={`badge badge--${variant}`}>{children}</span>;
}

function TextField({
  id,
  label,
  placeholder,
  state = "default",
  value,
}: {
  id: string;
  label: string;
  placeholder?: string;
  state?: "default" | "focus" | "error" | "disabled";
  value?: string;
}) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field__label">{label}</span>
      <input
        aria-invalid={state === "error" ? true : undefined}
        className={[
          "field__input",
          state === "focus" ? "field__input--focus" : "",
          state === "error" ? "field__input--error" : "",
        ].filter(Boolean).join(" ")}
        disabled={state === "disabled"}
        id={id}
        placeholder={placeholder}
        readOnly={value !== undefined}
        value={value}
      />
      {state === "error" && (
        <span className="field__message">Please enter a valid value.</span>
      )}
    </label>
  );
}

export type Food = {
  name: string;
  description: string;
  price: string;
  image: string;
  alt: string;
};

const menuItems: Food[] = [
  {
    name: "Margherita Pizza",
    description: "Classic Italian Pizza",
    price: "$18.00",
    image: "/foods/margherita.jpg",
    alt: "Fresh margherita pizza topped with basil",
  },
  {
    name: "Creamy Pasta",
    description: "With Mushroom",
    price: "$16.00",
    image: "/foods/pasta.jpg",
    alt: "Creamy pasta with fresh herbs",
  },
  {
    name: "Classic Burger",
    description: "Beef & Cheese",
    price: "$14.00",
    image: "/foods/burger.jpg",
    alt: "Classic burger with lettuce and tomato",
  },
  {
    name: "Fresh Salad",
    description: "Healthy & Tasty",
    price: "$12.00",
    image: "/foods/salad.jpg",
    alt: "Colorful fresh salad bowl",
  },
];

export function FoodCard({
  food,
  onAdd,
  className = "",
}: {
  food: Food;
  onAdd: () => void;
  className?: string;
}) {
  return (
    <article className={`food-card ${className}`}>
      <div className="food-card__photo">
        <Image
          alt={food.alt}
          className="food-card__image"
          height={480}
          unoptimized
          src={food.image}
          width={640}
        />
        <IconButton
          className="food-card__add"
          label={`Add ${food.name} to cart`}
          onClick={onAdd}
        >
          <Icon name="bag" size={17} />
        </IconButton>
      </div>
      <div className="food-card__details">
        <h3>{food.name}</h3>
        <p>{food.description}</p>
        <strong>{food.price}</strong>
      </div>
    </article>
  );
}

export function Rating() {
  return (
    <div className="rating" aria-label="Rated 4.8 out of 5">
      <div className="rating__people" aria-hidden="true">
        <span className="avatar avatar--one">M</span>
        <span className="avatar avatar--two">J</span>
        <span className="avatar avatar--three">A</span>
        <span className="rating__score">4.8+</span>
      </div>
      <div className="rating__stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Icon key={index} name="star" size={14} />
        ))}
      </div>
    </div>
  );
}

export function FoodieLogo() {
  return <a className="wordmark" href="#top">Foody<span>.</span></a>;
}

function ColorSwatch({
  name,
  value,
  className,
}: {
  name: string;
  value: string;
  className: string;
}) {
  return (
    <div className="swatch">
      <div className={`swatch__color ${className}`} />
      <div className="swatch__meta">
        <strong>{name}</strong>
        <code>{value}</code>
      </div>
    </div>
  );
}

const colors = [
  { name: "Canvas", value: "#F6F2F0", className: "color-canvas" },
  { name: "Surface", value: "#FFFEFD", className: "color-surface" },
  { name: "Ink", value: "#171514", className: "color-ink" },
  { name: "Muted", value: "#706B67", className: "color-muted" },
  { name: "Tomato", value: "#AD292E", className: "color-tomato" },
  { name: "Tomato / hover", value: "#922126", className: "color-tomato-dark" },
  { name: "Tomato wash", value: "#F9E9E7", className: "color-tomato-soft" },
  { name: "Border", value: "#E7E1DE", className: "color-border" },
  { name: "Star", value: "#E2B33E", className: "color-star" },
  { name: "Success", value: "#39785B", className: "color-success" },
  { name: "Success wash", value: "#E9F2EC", className: "color-success-soft" },
  { name: "Herb", value: "#8FB955", className: "color-herb" },
  { name: "Disabled", value: "#B7B0AD", className: "color-disabled" },
];

const typeStyles = [
  { name: "Display", size: "56px", className: "type-display", sample: "A little taste of joy." },
  { name: "Heading 1", size: "40px", className: "type-h1", sample: "Made with feeling." },
  { name: "Heading 2", size: "30px", className: "type-h2", sample: "The good things." },
  { name: "Heading 3", size: "22px", className: "type-h3", sample: "Fresh from our kitchen." },
  { name: "Body / lead", size: "18px", className: "type-lead", sample: "Good food brings everyone a little closer." },
  { name: "Body", size: "15px", className: "type-body", sample: "Seasonal ingredients, thoughtfully prepared every day." },
  { name: "Small", size: "13px", className: "type-small", sample: "A little note about what’s inside." },
  { name: "Caption", size: "11px", className: "type-caption", sample: "MADE FRESH · EVERY DAY" },
];

export default function DesignSystemPage() {
  const [previewMode, setPreviewMode] = useState<"desktop" | "phone">("desktop");
  const [cartCount, setCartCount] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [foodOffset, setFoodOffset] = useState(0);
  const foods = menuItems.map(
    (_, index) => menuItems[(index + foodOffset + menuItems.length) % menuItems.length],
  );

  const addToCart = () => setCartCount((count) => count + 1);
  const shiftFoods = (direction: number) => {
    setFoodOffset((offset) => (offset + direction + menuItems.length) % menuItems.length);
  };

  return (
    <main className="design-page" id="top">
      <div className="page-topline">
        <a className="topline-brand" href="#top"><span className="topline-dot" /> FOODY / DESIGN SYSTEM</a>
        <a className="topline-version" href="#foundations">FOUNDATIONS <span>·</span> COMPONENTS <span>·</span> 01.0</a>
      </div>

      <section aria-labelledby="preview-title" className="preview-section">
        <div className="section-intro preview-intro">
          <div>
            <p className="eyebrow">THE FOODY DESIGN SYSTEM</p>
            <h1 id="preview-title">A feast for the eyes.</h1>
          </div>
          <p className="intro-copy">
            A closer look at the colors, type, and tiny details behind a warmer kind of dining.
          </p>
        </div>

        <div className="preview-toolbar">
          <span className="preview-toolbar__label"><span className="live-dot" /> RESPONSIVE PREVIEW</span>
          <div aria-label="Preview size" className="device-switcher" role="group">
            <button
              aria-pressed={previewMode === "desktop"}
              className={previewMode === "desktop" ? "is-selected" : ""}
              onClick={() => setPreviewMode("desktop")}
              type="button"
            >
              Desktop
            </button>
            <button
              aria-pressed={previewMode === "phone"}
              className={previewMode === "phone" ? "is-selected" : ""}
              onClick={() => setPreviewMode("phone")}
              type="button"
            >
              Phone
            </button>
          </div>
        </div>

        <div className={`preview-device ${previewMode === "phone" ? "preview-device--phone" : ""}`}>
          <div className="browser-bar">
            <div className="browser-dots" aria-hidden="true">
              <span /><span /><span />
            </div>
            <span className="browser-address">foody.kitchen</span>
            <span className="browser-actions" aria-hidden="true">···</span>
          </div>
          <div className="restaurant-preview">
            <header className="restaurant-header">
              <FoodieLogo />
              <nav className={`restaurant-nav ${mobileMenuOpen ? "restaurant-nav--open" : ""}`} aria-label="Main navigation">
                <a className="restaurant-nav__active" href="#top">Home</a>
                <a href="#menu">Menu</a>
                <a href="#story">About Us</a>
                <a href="#contact">Contact</a>
              </nav>
              <div className="header-actions">
                <IconButton className="cart-button" label={`Shopping bag, ${cartCount} items`}>
                  <Icon name="bag" size={20} />
                  <span className="cart-count">{cartCount}</span>
                </IconButton>
                <Suspense fallback={<Button className="sign-up-button" disabled>Loading</Button>}>
                  <AuthActions />
                </Suspense>
                <IconButton
                  className="mobile-menu-button"
                  label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  onClick={() => setMobileMenuOpen((open) => !open)}
                >
                  <Icon name="menu" size={22} />
                </IconButton>
              </div>
            </header>

            <div className="restaurant-content">
              <section className="hero" id="story">
                <div className="hero-copy">
                  <p className="hero-kicker">GOOD FOOD, GOOD MOOD</p>
                  <h2>it’s not just<br />Food, it’s an<br />Experience.</h2>
                  <p className="hero-description">A little more flavor. A lot more feeling.</p>
                  <div className="hero-actions">
                    <Button className="hero-primary" onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}>
                      View Menu <Icon name="arrow-right" size={16} />
                    </Button>
                    <Button className="hero-secondary" variant="secondary" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>
                      Book A Table
                    </Button>
                  </div>
                  <div className="review-block">
                    <strong>Reviews</strong>
                    <Rating />
                  </div>
                </div>
                <div className="hero-art">
                  <Image
                    alt="A beautifully plated steak with golden potatoes and fresh herbs"
                    className="hero-image"
                    fill
                    priority
                    sizes="(max-width: 700px) 100vw, 58vw"
                    src="/foods/hero-steak.jpg"
                    unoptimized
                  />
                  <div className="deal-card">
                    <span className="deal-card__percent">15% <span>OFF</span></span>
                    <span className="deal-card__detail">Discount for 2 Orders</span>
                    <span className="deal-card__seal">%</span>
                  </div>
                  <span aria-hidden="true" className="leaf leaf--one" />
                  <span aria-hidden="true" className="leaf leaf--two" />
                </div>
              </section>

              <section aria-label="Popular menu items" className="menu-strip" id="menu">
                <div className="menu-cards">
                  {foods.map((food) => (
                    <FoodCard key={food.name} food={food} onAdd={addToCart} />
                  ))}
                </div>
                <IconButton className="carousel-arrow carousel-arrow--left" label="Previous menu items" onClick={() => shiftFoods(-1)}>
                  <Icon name="chevron-left" size={19} />
                </IconButton>
                <IconButton className="carousel-arrow carousel-arrow--right" label="Next menu items" onClick={() => shiftFoods(1)}>
                  <Icon name="chevron-right" size={19} />
                </IconButton>
              </section>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="foundations-title" className="system-catalog" id="foundations">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">01 — FOUNDATIONS</p>
            <h2 id="foundations-title">The ingredients.</h2>
          </div>
          <p className="catalog-heading__copy">Every value is a token. Every detail has a place.</p>
        </div>

        <section aria-labelledby="color-title" className="catalog-section">
          <div className="catalog-section__heading">
            <span className="section-index">01.1</span>
            <div>
              <h3 id="color-title">Color palette</h3>
              <p>Warm neutrals, a little tomato, and just enough contrast.</p>
            </div>
          </div>
          <div className="swatch-grid">
            {colors.map((color) => (
              <ColorSwatch key={color.name} {...color} />
            ))}
          </div>
        </section>

        <section aria-labelledby="type-title" className="catalog-section">
          <div className="catalog-section__heading">
            <span className="section-index">01.2</span>
            <div>
              <h3 id="type-title">Type scale</h3>
              <p>Expressive serif headlines pair with friendly, crisp sans-serif UI.</p>
            </div>
          </div>
          <div className="type-specimens">
            {typeStyles.map((style) => (
              <div className="type-specimen" key={style.name}>
                <div className={`type-specimen__sample ${style.className}`}>{style.sample}</div>
                <div className="type-specimen__meta"><span>{style.name}</span><code>{style.size}</code></div>
              </div>
            ))}
            <div className="font-note">
              <span>DISPLAY</span><strong>Georgia, “Times New Roman”, serif</strong>
              <span>INTERFACE</span><strong>Arial, Helvetica, sans-serif</strong>
              <span>UTILITY</span><strong className="font-mono">ui-monospace, SFMono-Regular, monospace</strong>
            </div>
          </div>
        </section>

        <section aria-labelledby="layout-title" className="catalog-section">
          <div className="catalog-section__heading">
            <span className="section-index">01.3</span>
            <div>
              <h3 id="layout-title">Spacing & shape</h3>
              <p>A four-pixel rhythm keeps the details feeling considered.</p>
            </div>
          </div>
          <div className="layout-tokens">
            <div className="spacing-list">
              {[4, 8, 12, 16, 24, 32, 40, 56, 64].map((space) => (
                <div className="space-token" key={space}>
                  <span>{space}px</span><div style={{ width: `${space * 2}px` }} /><code>space-{space}</code>
                </div>
              ))}
            </div>
            <div className="shape-list">
              <div><span className="shape-sample radius-small" /><span>8px <code>small</code></span></div>
              <div><span className="shape-sample radius-card" /><span>16px <code>card</code></span></div>
              <div><span className="shape-sample radius-pill" /><span>999px <code>pill</code></span></div>
              <div><span className="shadow-sample" /><span>Soft <code>elevation</code></span></div>
            </div>
          </div>
        </section>

        <section aria-labelledby="component-title" className="catalog-section catalog-section--components">
          <div className="catalog-section__heading">
            <span className="section-index">02</span>
            <div>
              <h3 id="component-title">Components & states</h3>
              <p>Reusable pieces, shown at rest, in motion, and when unavailable.</p>
            </div>
          </div>

          <div className="component-grid">
            <article className="component-card">
              <div className="component-card__heading"><h4>Buttons</h4><span>48px / pill</span></div>
              <div className="state-row">
                <div><Button>Primary</Button><small>Default</small></div>
                <div><Button className="force-hover">Primary</Button><small>Hover</small></div>
                <div><Button className="force-focus">Primary</Button><small>Focus</small></div>
                <div><Button disabled>Primary</Button><small>Disabled</small></div>
              </div>
              <div className="state-row state-row--secondary">
                <div><Button variant="secondary">Secondary</Button><small>Default</small></div>
                <div><Button className="force-hover" variant="secondary">Secondary</Button><small>Hover</small></div>
                <div><Button className="force-focus" variant="secondary">Secondary</Button><small>Focus</small></div>
              </div>
            </article>

            <article className="component-card">
              <div className="component-card__heading"><h4>Icon buttons</h4><span>44px / round</span></div>
              <div className="state-row icon-state-row">
                <div><IconButton label="Add item"><Icon name="plus" /></IconButton><small>Default</small></div>
                <div><IconButton className="force-hover" label="Add item"><Icon name="plus" /></IconButton><small>Hover</small></div>
                <div><IconButton className="force-focus" label="Add item"><Icon name="plus" /></IconButton><small>Focus</small></div>
                <div><IconButton disabled label="Add item"><Icon name="plus" /></IconButton><small>Disabled</small></div>
              </div>
            </article>

            <article className="component-card">
              <div className="component-card__heading"><h4>Badges</h4><span>12px / soft corner</span></div>
              <div className="badge-showcase">
                <div><Badge variant="accent">15% off</Badge><small>Offer</small></div>
                <div><Badge>Popular</Badge><small>Neutral</small></div>
                <div><Badge variant="success"><Icon name="check" size={13} /> Available</Badge><small>Success</small></div>
              </div>
            </article>

            <article className="component-card">
              <div className="component-card__heading"><h4>Text fields</h4><span>48px / 8px corner</span></div>
              <div className="field-grid">
                <TextField id="field-default" label="Default" placeholder="Search the menu" />
                <TextField id="field-focus" label="Focus" value="Margherita pizza" state="focus" />
                <TextField id="field-error" label="Error" value="Not a valid email" state="error" />
                <TextField id="field-disabled" label="Disabled" value="Not available" state="disabled" />
              </div>
            </article>

            <article className="component-card component-card--food">
              <div className="component-card__heading"><h4>Menu card</h4><span>Image / action / price</span></div>
              <div className="food-card-states">
                <div><FoodCard className="food-card--catalog" food={menuItems[0]} onAdd={addToCart} /><small>Default · Add to cart</small></div>
                <div><FoodCard className="food-card--catalog force-card-hover" food={menuItems[2]} onAdd={addToCart} /><small>Hover</small></div>
              </div>
            </article>

            <article className="component-card component-card--depth">
              <div className="component-card__heading"><h4>Ratings & elevation</h4><span>Small accents, soft depth</span></div>
              <div className="depth-showcase">
                <div className="rating-demo"><Rating /><small>Social proof</small></div>
                <div className="surface-demo"><span>Menu card</span><small>Resting shadow</small></div>
                <div className="surface-demo surface-demo--raised"><span>Offer card</span><small>Elevated shadow</small></div>
              </div>
            </article>
          </div>
        </section>
      </section>

      <footer className="page-footer" id="contact">
        <FoodieLogo />
        <span>Made with care, served with joy.</span>
        <a href="#top">Back to top <Icon name="arrow-right" size={14} /></a>
      </footer>
    </main>
  );
}
