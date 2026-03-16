# Master Architecture Document

## Shopify Storefront Rebuild — tryprivia.com

**Version:** 1.0
**Date:** 2026-03-16
**Role:** Architecture-only. No implementation in this phase.

---

## 1. Project Overview

This project rebuilds the storefront experience of tryprivia.com as a custom Shopify Online Store 2.0 theme. The theme will be built from scratch using Liquid, JSON templates, CSS, and minimal JavaScript. It is designed to be populated later with real product data, brand assets, and backend integrations (Shopify Admin, Meta Pixel, Klaviyo, etc.).

The site is a DTC (direct-to-consumer) brand storefront. It follows the standard Shopify storefront flow: homepage hero/product showcase, collection browsing, individual product pages with variants, a cart (drawer and/or page), informational/policy pages, and account pages.

---

## 2. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Template Engine | Liquid (Shopify) | All rendering is server-side via Liquid |
| Templates | JSON templates (OS 2.0) | Section-based, merchant-customizable |
| Styling | CSS (vanilla or with a lightweight preprocessor) | One primary stylesheet + section-scoped styles |
| JavaScript | Vanilla JS (ES6+) | No frameworks. Minimal, progressive enhancement |
| Icons | SVG snippets | Inline SVG via Liquid snippets |
| Fonts | Loaded via `<link>` or `@font-face` | Defined in theme settings |
| Tracking | Meta Pixel, GA4, Klaviyo | Injected via snippets, controlled by theme settings |
| Cart | AJAX Cart API | Drawer-based primary, full page fallback |

---

## 3. Shopify OS 2.0 Architecture Principles

### 3.1 JSON Templates
Every page type uses a `.json` template file in `/templates/`. These JSON files define which sections appear on the page and in what order. Sections are self-contained Liquid files in `/sections/`.

### 3.2 Sections Everywhere
OS 2.0 allows sections on every page, not just the homepage. Every major content block is a section with its own schema, settings, and blocks.

### 3.3 Snippets for Reuse
Shared UI patterns (buttons, cards, badges, icons, form inputs) live in `/snippets/`. Sections render snippets. Snippets never render sections.

### 3.4 Settings Architecture
- **Theme settings** (`config/settings_schema.json`): Global values — colors, typography, social links, tracking IDs, feature flags.
- **Section settings** (inside each section's `{% schema %}`): Per-instance values — headings, images, layout options.
- **Block settings** (inside schema blocks): Repeatable sub-elements within a section.
- **Metafields**: Product/collection-specific structured data that doesn't fit in theme settings (e.g., ingredient lists, certifications, FAQ entries per product).

### 3.5 No Hardcoded Content
All visible text, images, and links must be configurable via section settings, theme settings, or Shopify content (products, collections, pages, blogs). Hardcoded defaults are acceptable only as fallback values inside `{% schema %}` definitions.

---

## 4. Global Architecture Layers

```
┌─────────────────────────────────────────────────┐
│                   theme.liquid                    │
│  (HTML shell, <head>, global CSS/JS, header,     │
│   footer, cart drawer, tracking snippets)         │
├─────────────────────────────────────────────────┤
│              JSON Template Layer                  │
│  (templates/*.json — defines section order)       │
├─────────────────────────────────────────────────┤
│              Section Layer                        │
│  (sections/*.liquid — self-contained blocks)      │
├─────────────────────────────────────────────────┤
│              Snippet Layer                        │
│  (snippets/*.liquid — reusable partials)          │
├─────────────────────────────────────────────────┤
│              Asset Layer                          │
│  (assets/*.css, *.js, *.svg, images)              │
└─────────────────────────────────────────────────┘
```

---

## 5. Layout Files

| File | Purpose |
|---|---|
| `layout/theme.liquid` | Primary layout. Wraps all pages. Contains `<head>`, header section, footer section, cart drawer, announcement bar, and all global includes. |
| `layout/password.liquid` | Password/coming-soon page layout (stripped down, no header/footer). |

`theme.liquid` is the single most critical file. It must be owned by one agent and treated as a shared dependency. Changes require coordination.

---

## 6. Template Strategy

All templates are JSON-based (OS 2.0). Each template file declares an ordered list of sections.

| Template File | Page Type | Key Sections |
|---|---|---|
| `templates/index.json` | Homepage | Hero, featured collection, value props, testimonials, CTA |
| `templates/product.json` | Product detail | Product media, product form, description, reviews, related products |
| `templates/collection.json` | Collection listing | Collection header, product grid, filters |
| `templates/cart.json` | Cart page | Cart contents, upsells, order summary |
| `templates/page.json` | Generic static page | Rich text, FAQ accordion, custom HTML |
| `templates/page.faq.json` | FAQ page | FAQ accordion section |
| `templates/page.contact.json` | Contact page | Contact form, info blocks |
| `templates/blog.json` | Blog listing | Blog grid, sidebar/filters |
| `templates/article.json` | Blog article | Article content, author, related |
| `templates/search.json` | Search results | Search bar, results grid |
| `templates/404.json` | 404 page | Error message, navigation help |
| `templates/customers/login.liquid` | Login | Login form |
| `templates/customers/register.liquid` | Register | Registration form |
| `templates/customers/account.liquid` | Account dashboard | Order history, details |
| `templates/customers/order.liquid` | Order detail | Single order view |
| `templates/customers/addresses.liquid` | Addresses | Address management |
| `templates/customers/reset_password.liquid` | Password reset | Reset form |
| `templates/gift_card.liquid` | Gift card | Gift card display |

**Note:** Customer templates remain `.liquid` (not JSON) as Shopify requires for account pages.

---

## 7. CSS Strategy

### 7.1 File Organization
```
assets/
├── base.css              # Reset, typography, variables, utility classes
├── component.css         # Shared component styles (buttons, cards, forms, badges)
├── layout.css            # Header, footer, grid system, page containers
├── sections/
│   (section-specific CSS inlined or loaded per-section)
└── custom.css            # Final overrides (empty by default)
```

### 7.2 CSS Variable System
All colors, fonts, spacing, and border radii are defined as CSS custom properties in `base.css`, derived from theme settings. Sections reference variables, never hardcoded values.

```css
:root {
  --color-primary: {{ settings.color_primary }};
  --color-secondary: {{ settings.color_secondary }};
  --color-background: {{ settings.color_background }};
  --color-text: {{ settings.color_text }};
  --font-heading: {{ settings.font_heading.family }};
  --font-body: {{ settings.font_body.family }};
  --spacing-unit: 8px;
  --border-radius: {{ settings.border_radius }}px;
}
```

### 7.3 Collision Prevention Rules
- Each section's unique styles use a scoped class: `.section-[section-name] { ... }`
- Snippets use a consistent prefix: `.snippet-[snippet-name] { ... }`
- No bare element selectors outside of `base.css`
- Utility classes are defined once in `base.css` and never redefined

---

## 8. JavaScript Strategy

### 8.1 Principles
- No build tools, no bundlers, no frameworks.
- Vanilla ES6+ JavaScript only.
- Progressive enhancement: the page works without JS; JS adds interactivity.
- Each script file corresponds to a feature, not a page.

### 8.2 File Organization
```
assets/
├── global.js             # Theme-wide utilities (pubsub, fetch helpers, a11y)
├── cart.js               # Cart drawer logic, AJAX add-to-cart, line item updates
├── product-form.js       # Variant picker, price update, add-to-cart button
├── collection-filters.js # Filter/sort UI for collection pages
├── accordion.js          # FAQ/collapsible content
├── media-gallery.js      # Product image gallery/slider
├── quantity-selector.js  # +/- quantity inputs
├── announcement-bar.js   # Dismissible announcement bar
├── search.js             # Predictive search
└── tracking.js           # Pixel/analytics event dispatch
```

### 8.3 Loading Strategy
- `global.js` loads in `theme.liquid` (deferred).
- Feature scripts load conditionally via `{% if %}` blocks in sections that need them, using `<script src="{{ 'cart.js' | asset_url }}" defer></script>`.
- No inline `<script>` blocks except for critical Liquid-to-JS data bridges (e.g., passing product JSON to variant picker).

---

## 9. Theme Settings Architecture

### 9.1 `settings_schema.json` Top-Level Groups

| Group | Contents |
|---|---|
| Brand & Colors | Primary, secondary, accent, background, text, error, success colors |
| Typography | Heading font, body font, base size, scale |
| Layout | Max content width, section spacing, grid gap |
| Header | Logo, navigation style, announcement bar toggle/text |
| Footer | Column count, payment icons toggle, social links |
| Cart | Cart type (drawer vs page), free shipping threshold |
| Social Media | Instagram, Facebook, TikTok, Twitter URLs |
| Tracking & Analytics | Meta Pixel ID, GA4 measurement ID, Klaviyo public key |
| Feature Flags | Enable reviews, enable wishlists, enable quick-add |

### 9.2 When to Use What

| Data Type | Storage |
|---|---|
| Global brand values | Theme settings |
| Section-specific content | Section settings + blocks |
| Product-specific structured data | Metafields (e.g., `product.metafields.custom.ingredients`) |
| Collection-specific data | Metafields (e.g., `collection.metafields.custom.banner_image`) |
| Merchant-editable page content | Shopify Pages (rich text) |
| Blog content | Shopify Blog/Articles |
| Navigation menus | Shopify Navigation (Linked Lists) |

---

## 10. Cart Architecture

The cart is a high-collision component. It must be owned by a single agent.

### 10.1 Cart Drawer (Primary)
- Rendered as a section inside `theme.liquid` (always present in DOM).
- Opened/closed via JS (toggles a class/attribute).
- Uses Shopify AJAX Cart API (`/cart.js`, `/cart/add.js`, `/cart/change.js`).
- Updates line items, shows upsells, displays totals.
- Emits custom events that other components can listen to (e.g., `cart:updated`).

### 10.2 Cart Page (Fallback)
- Full page at `/cart` via `templates/cart.json`.
- Server-rendered Liquid. Works without JS.
- Submits to `/cart` via standard form POST.

### 10.3 Add-to-Cart Flow
1. Product form submits via `fetch()` to `/cart/add.js`.
2. On success, a `cart:item-added` event fires.
3. Cart drawer listens, fetches updated cart via `/cart.js`, re-renders.
4. If JS fails, form falls back to standard POST to `/cart/add`.

---

## 11. Tracking & Analytics Architecture

### 11.1 Placement
- **Base pixel/gtag snippets** load in `theme.liquid` `<head>` (via snippets).
- **Event-specific tracking** fires from `tracking.js`, listening to custom events.
- **Consent management** (if needed) wraps pixel loading in a consent check.

### 11.2 Event Map

| Event | Trigger | Source |
|---|---|---|
| `PageView` | Every page load | `theme.liquid` head snippet |
| `ViewContent` | Product page load | Product section or `tracking.js` |
| `AddToCart` | Successful cart add | `cart.js` fires event, `tracking.js` listens |
| `InitiateCheckout` | Checkout button click | Cart section/drawer |
| `Purchase` | Order confirmation | Shopify checkout (Additional Scripts or Web Pixels) |
| `Search` | Search performed | Search section |
| `ViewCollection` | Collection page load | Collection section or `tracking.js` |

### 11.3 Implementation Rule
Tracking code is NEVER scattered across sections. All event dispatching goes through `tracking.js`. Sections only fire generic custom DOM events. `tracking.js` maps those events to pixel-specific calls.

---

## 12. Risk Register

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | `theme.liquid` conflicts when multiple agents edit | Build-breaking | Single owner. All changes via PR review. |
| R2 | CSS class name collisions across sections | Visual bugs | Enforced `.section-*` and `.snippet-*` prefixes. |
| R3 | Cart logic duplicated in drawer and page | State bugs, double events | Single `cart.js` module. Both cart UIs share it. |
| R4 | Tracking pixels inserted in multiple places | Double-counted events, slow loads | All tracking through `tracking.js` + dedicated snippets. |
| R5 | Snippet duplication (two agents create similar partials) | Maintenance hell | Section-map.md is the source of truth. No new snippet without checking it. |
| R6 | Product components reused on homepage without guards | Liquid errors when `product` object is nil | All product snippets must check `{% if product %}` or accept explicit params. |
| R7 | Inconsistent settings schema across sections | Merchant confusion | Shared naming conventions documented. Schema review in PRs. |
| R8 | JavaScript loading order issues | Features break intermittently | No script dependencies between files. Use events for communication. |
| R9 | Aggressive caching of CSS/JS | Stale assets served | Use Shopify's `| asset_url` filter (auto-cache-busting). |
| R10 | Account templates accidentally converted to JSON | Build errors | Customer templates stay `.liquid`. Enforced in ownership doc. |

---

## 13. Naming Conventions

### Files
- Sections: `section-[name].liquid` (e.g., `section-hero-banner.liquid`)
- Snippets: `snippet-[name].liquid` (e.g., `snippet-product-card.liquid`)
- Templates: `[type].json` or `[type].[alternate].json`
- CSS: `[scope].css` (e.g., `base.css`, `component.css`)
- JS: `[feature].js` (e.g., `cart.js`, `product-form.js`)

### CSS Classes
- Sections: `.section-hero-banner`, `.section-featured-collection`
- Snippets: `.snippet-product-card`, `.snippet-price`
- Utilities: `.u-visually-hidden`, `.u-text-center`
- States: `.is-active`, `.is-open`, `.is-loading`, `.has-error`

### JavaScript
- Custom events: `cart:item-added`, `cart:updated`, `product:variant-changed`
- Data attributes for JS hooks: `data-cart-drawer`, `data-product-form`, `data-accordion`
- No class-based JS targeting. Always use `data-*` attributes.

---

## 14. Integration Points (Future Phases)

These are not in scope for architecture but must be accounted for in the structure:

| Integration | Where it Hooks In | Notes |
|---|---|---|
| Meta Pixel | `snippets/snippet-meta-pixel.liquid` + `tracking.js` | Controlled by theme setting `tracking.meta_pixel_id` |
| Google Analytics 4 | `snippets/snippet-ga4.liquid` + `tracking.js` | Controlled by theme setting `tracking.ga4_id` |
| Klaviyo | `snippets/snippet-klaviyo.liquid` | Email capture forms, back-in-stock |
| Shopify Reviews / Judge.me | Product section, `snippets/snippet-reviews.liquid` | Loaded conditionally |
| Shopify Search & Discovery | Collection filters, search | App block integration |
| Recharge (Subscriptions) | Product form section | Subscription widget via app block or snippet |

---

## 15. Quality Gates

Before any section or feature is considered complete, it must pass:

1. **Liquid syntax valid** — No Liquid errors in Theme Check (`shopify theme check`).
2. **Schema complete** — All configurable values exposed in `{% schema %}`.
3. **Responsive** — Works on 320px through 1440px+.
4. **Accessible** — Proper ARIA labels, keyboard navigation, focus management.
5. **No hardcoded text** — All copy comes from settings or Shopify content objects.
6. **Scoped CSS** — No unscoped selectors that bleed outside the section/snippet.
7. **JS progressive** — Feature works (at basic level) without JavaScript.
8. **Performance** — No render-blocking JS. Images use `loading="lazy"`. CSS is minimal.

---

## 16. Next Agents to Launch

See `/docs/build-order.md` for the full sequenced plan. The recommended first wave:

| Priority | Agent | Scope |
|---|---|---|
| 1 | **Scaffold Agent** | Create folder structure, empty files, `theme.liquid`, `settings_schema.json` |
| 2 | **Global Styles Agent** | `base.css`, `component.css`, `layout.css`, CSS variable system |
| 3 | **Header/Footer Agent** | Header section, footer section, announcement bar, navigation |
| 4 | **Product Agent** | Product template, product section, variant picker, media gallery |
| 5 | **Collection Agent** | Collection template, collection section, product grid, filters |
| 6 | **Cart Agent** | Cart drawer, cart page, AJAX cart logic, upsell section |
| 7 | **Homepage Agent** | Homepage template, hero, featured collection, testimonials, CTA sections |
| 8 | **Static Pages Agent** | FAQ, contact, about, policy page templates and sections |
| 9 | **Tracking Agent** | Meta Pixel, GA4, Klaviyo snippets, `tracking.js` |
| 10 | **Account Agent** | Customer templates (login, register, account, order, addresses) |

Agents 1-3 run sequentially (each depends on the prior). Agents 4-8 can run in parallel after Agent 3 completes. Agents 9-10 can run any time after Agent 1.
