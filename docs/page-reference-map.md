# Page Reference Map — tryprivia.com Storefront Rebuild

**Last updated:** 2026-03-16  
**Status:** INITIAL SCAFFOLD — No screenshots have been committed yet.  
**Purpose:** Define the pages that exist on tryprivia.com, map each page to its expected sections, and track which reference screenshots have been captured for each.

---

## How to Use This Document

- Each page has a section-by-section breakdown.
- **Reference Status** indicates whether a usable screenshot exists in the repo.
- When a screenshot is added, update the `File` column with its path and change `Status` to `READY`.
- Sections marked `CONTEXT NEEDED` require additional information from the client/product team before they can be rebuilt.

---

## Page Index

| Page | Route | Priority | Screenshot Status |
|---|---|---|---|
| Homepage | `/` | P0 — Critical | NO SCREENSHOTS |
| Product Detail Page (PDP) | `/products/[handle]` | P0 — Critical | NO SCREENSHOTS |
| Collection Page | `/collections/[handle]` | P1 — High | NO SCREENSHOTS |
| Cart | `/cart` | P1 — High | NO SCREENSHOTS |
| About / Story | `/pages/about` | P2 — Medium | NO SCREENSHOTS |
| FAQ | `/pages/faq` | P2 — Medium | NO SCREENSHOTS |
| Contact | `/pages/contact` | P2 — Medium | NO SCREENSHOTS |
| Account Login / Register | `/account/login` | P2 — Medium | NO SCREENSHOTS |
| Order Confirmation | `/orders/[id]` | P2 — Medium | NO SCREENSHOTS |
| 404 Error | `/404` | P3 — Low | NO SCREENSHOTS |
| Blog / Articles | `/blogs/news` | P3 — Low | NO SCREENSHOTS |

---

## Page-by-Page Section Map

---

### PAGE: Homepage (`/`)

**Priority:** P0 — Required before any build begins.  
**Description:** The primary marketing and conversion page. Expected to contain multiple full-width sections.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Announcement Bar | Top-of-page promotional strip | NAV-01 | — | MISSING |
| 2 | Header / Navigation | Logo + nav links + cart icon | NAV-01, BRD-01 | — | MISSING |
| 3 | Hero | Primary headline, subheading, hero image/video, CTA button(s) | HP-01, HP-02, HP-03 | — | MISSING |
| 4 | Trust Bar | Social proof strip — star counts, media logos, or customer counts | HP-04 | — | MISSING |
| 5 | Benefits / Features | 3–4 column icon + text benefit blocks | HP-05, HP-06, ICN-01–08 | — | MISSING |
| 6 | How It Works | Numbered step section explaining the product/process | HP-07 | — | MISSING |
| 7 | Featured Product / CTA | Highlighted product card or inline purchase block | HP-08, PDP-06 | — | MISSING |
| 8 | Testimonials / Reviews | Customer quote cards, star ratings, avatars | HP-09, HP-10, ICN-01 | — | MISSING |
| 9 | FAQ Accordion | Collapsible frequently asked questions | HP-11 | — | MISSING |
| 10 | Footer CTA / Newsletter | Email signup or final conversion CTA before footer | HP-12 | — | MISSING |
| 11 | Footer | Links, legal, social icons, logo | FTR-01, FTR-02, FTR-03 | — | MISSING |

**Interaction States Needed:**
- [ ] Hero CTA button hover state
- [ ] FAQ accordion open vs. closed states
- [ ] Announcement bar (if dismissable, capture dismissed state)
- [ ] Mobile hamburger menu open

**Open Questions:**
- Does the hero use a static image, video, or slideshow?
- Are there any animated sections (scroll-triggered, lottie, etc.)?
- Is there a sticky header on scroll?

---

### PAGE: Product Detail Page (PDP) (`/products/[handle]`)

**Priority:** P0 — Required before any build begins.  
**Description:** The product purchase page. This is typically the highest-converting page and requires the most detailed reference capture.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Same as global header | NAV-01, BRD-01 | — | MISSING |
| 2 | Breadcrumb | Navigation path | PDP-13 | — | MISSING |
| 3 | Product Gallery | Main image + thumbnail carousel or image grid | PDP-01, PDP-02, PDP-03, PDP-04 | — | MISSING |
| 4 | Product Title & Price | Name, price, review summary stars | PDP-01, PDP-06 | — | MISSING |
| 5 | Variant Selector | Options (size, color, quantity, etc.) | PDP-05 | — | MISSING |
| 6 | Add to Cart / Buy Now | Primary CTA buttons | PDP-06 | — | MISSING |
| 7 | Trust Badges | Guarantee, shipping, return icons | PDP-08, PDP-09 | — | MISSING |
| 8 | Product Description | Long-form text, bullet benefits, embedded media | PDP-07 | — | MISSING |
| 9 | Reviews / UGC | Star-rated reviews, customer photos | PDP-10 | — | MISSING |
| 10 | Upsell / Related Products | "You may also like" or "Frequently bought together" | PDP-11 | — | MISSING |
| 11 | Sticky ATC Bar | Persistent bottom/top bar on scroll | PDP-12 | — | MISSING |
| 12 | Footer | Same as global footer | FTR-01, FTR-02 | — | MISSING |

**Interaction States Needed:**
- [ ] Gallery image zoom / lightbox
- [ ] Variant selected vs. unselected states
- [ ] Out-of-stock state for variants
- [ ] "Add to Cart" button loading / success state
- [ ] Sticky ATC bar visible vs. hidden (scroll trigger point)
- [ ] Review expansion / "Read more" state

**Open Questions:**
- Does the PDP use tabs (Description / Ingredients / Reviews) or a single scroll layout?
- Is there a video section embedded in the product description?
- What review platform is used (Judgeme, Okendo, Loox, Yotpo, Stamped)?
- Is there a subscription / one-time purchase toggle?

---

### PAGE: Collection Page (`/collections/[handle]`)

**Priority:** P1 — High priority.  
**Description:** Grid of product cards. Used for browsing the full catalog or specific category.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Same as global header | NAV-01 | — | MISSING |
| 2 | Collection Hero | Banner image + collection title | COL-01 | — | MISSING |
| 3 | Filter & Sort Bar | Filter sidebar or top bar, sort dropdown | COL-04 | — | MISSING |
| 4 | Product Grid | Cards showing image, name, price, quick-add | COL-02, COL-03, COL-05 | — | MISSING |
| 5 | Pagination / Load More | Bottom-of-grid pagination or infinite scroll trigger | COL-02 | — | MISSING |
| 6 | Footer | Same as global footer | FTR-01 | — | MISSING |

---

### PAGE: Cart (`/cart`)

**Priority:** P1 — High priority.  
**Description:** Review and proceed to checkout. Includes line items, pricing, and upsells.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Same as global header | NAV-01 | — | MISSING |
| 2 | Cart Line Items | Product image, name, variant, price, quantity | CART-01 | — | MISSING |
| 3 | Cart Upsell | Recommended or threshold-based upsell block | CART-03 | — | MISSING |
| 4 | Order Summary | Subtotal, shipping estimate, discount code field | CART-04 | — | MISSING |
| 5 | Checkout CTA | Proceed to checkout button | CART-01 | — | MISSING |
| 6 | Empty Cart State | UI shown when cart has no items | CART-02 | — | MISSING |
| 7 | Footer | Same as global footer | FTR-01 | — | MISSING |

---

### PAGE: About / Our Story (`/pages/about`)

**Priority:** P2 — Medium.  
**Description:** Brand story, mission, team.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Global header | NAV-01 | — | MISSING |
| 2 | Page Hero | About page banner / headline | — | — | MISSING |
| 3 | Brand Story | Long-form narrative + imagery | — | — | MISSING |
| 4 | Team Section | Team photos + names/roles (if applicable) | — | — | MISSING |
| 5 | Mission / Values | Icon or image blocks for brand values | — | — | MISSING |
| 6 | Footer | Global footer | FTR-01 | — | MISSING |

---

### PAGE: FAQ (`/pages/faq`)

**Priority:** P2 — Medium.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Global header | NAV-01 | — | MISSING |
| 2 | FAQ Hero | Page heading | — | — | MISSING |
| 3 | FAQ Accordion | Q&A list, collapsible | HP-11 | — | MISSING |
| 4 | Contact CTA | Link to contact page | — | — | MISSING |
| 5 | Footer | Global footer | FTR-01 | — | MISSING |

---

### PAGE: Contact (`/pages/contact`)

**Priority:** P2 — Medium.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Global header | NAV-01 | — | MISSING |
| 2 | Contact Form | Name, email, message fields + submit | — | — | MISSING |
| 3 | Contact Info | Email, phone, social links | — | — | MISSING |
| 4 | Footer | Global footer | FTR-01 | — | MISSING |

---

### PAGE: Account Login / Register (`/account/login`)

**Priority:** P2 — Medium.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Global header | NAV-01 | — | MISSING |
| 2 | Login Form | Email + password, forgot password link | — | — | MISSING |
| 3 | Register Form | Create account form | — | — | MISSING |
| 4 | Footer | Global footer | FTR-01 | — | MISSING |

---

### PAGE: 404 Error

**Priority:** P3 — Low.

| # | Section Name | Description | Expected Asset IDs | File | Status |
|---|---|---|---|---|---|
| 1 | Header | Global header | NAV-01 | — | MISSING |
| 2 | 404 Message | Error message + CTA to return home | — | — | MISSING |
| 3 | Footer | Global footer | FTR-01 | — | MISSING |

---

## Global Components (Appear on All or Most Pages)

These components should be captured once and reused across all page references:

| Component | Asset IDs | Priority | Status |
|---|---|---|---|
| Header — desktop (default state) | NAV-01, BRD-01 | P0 | MISSING |
| Header — desktop (scrolled / sticky state) | NAV-01 | P0 | MISSING |
| Header — mobile (collapsed) | NAV-02 | P0 | MISSING |
| Header — mobile (menu open) | NAV-04 | P0 | MISSING |
| Footer — desktop | FTR-01, FTR-03 | P0 | MISSING |
| Footer — mobile | FTR-02 | P1 | MISSING |
| Announcement bar | — | P1 | MISSING |
| Product card | COL-05 | P1 | MISSING |

---

## Breakpoints to Capture

All key pages should be captured at the following viewport widths:

| Breakpoint | Width | Label |
|---|---|---|
| Mobile | 375px | iPhone SE / standard mobile |
| Mobile large | 430px | iPhone 15 Pro Max |
| Tablet | 768px | iPad portrait |
| Desktop small | 1280px | Standard laptop |
| Desktop large | 1440px | Standard monitor |
| Wide | 1920px | Large monitor (if layout has max-width container, skip this) |

---

## Notes for Future Agents

1. All `Status: MISSING` rows indicate gaps that block accurate reconstruction.
2. The P0 pages (Homepage and PDP) must be fully captured before templating begins.
3. Interaction states (hover, open, active) are as important as default states — do not skip them.
4. Cross-reference Asset IDs with `/docs/asset-map.md` to locate the corresponding file once uploaded.
5. If a page section cannot be found via screenshot, flag it in `/docs/missing-assets-checklist.md`.
