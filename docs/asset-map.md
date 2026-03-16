# Asset Map — tryprivia.com Storefront Rebuild

**Last updated:** 2026-03-16  
**Status:** INITIAL SCAFFOLD — No visual assets have been committed to this repository yet.  
**Purpose:** Provide a reference framework for organizing, naming, and mapping all visual assets once screenshots and brand files are collected.

---

## Current Asset Inventory

> **Note:** As of this writing, the `/workspace` repository contains **zero image or visual assets**. All sections below represent the expected asset structure that must be populated before the rebuild can begin. Every item is currently MISSING and should be treated as a gap. See `/docs/missing-assets-checklist.md` for the full gap list.

---

## Recommended Folder Structure

```
/assets/
├── screenshots/
│   ├── homepage/
│   ├── pdp/                  # Product Detail Page
│   ├── collection/
│   ├── cart/
│   ├── checkout/
│   ├── account/
│   └── misc/                 # 404, about, FAQs, etc.
├── brand/
│   ├── logos/
│   ├── icons/
│   ├── fonts/
│   └── color-palette/
├── images/
│   ├── hero/
│   ├── products/
│   ├── testimonials/
│   ├── team/
│   └── lifestyle/
└── ui/
    ├── buttons/
    ├── badges/
    ├── dividers/
    └── backgrounds/
```

---

## Recommended File Naming Convention

| Pattern | Example | Use Case |
|---|---|---|
| `[page]-[section]-[descriptor].[ext]` | `homepage-hero-banner.jpg` | Primary screenshots |
| `[page]-[section]-[state].[ext]` | `pdp-gallery-hover.png` | Interactive state captures |
| `brand-[type]-[variant].[ext]` | `brand-logo-dark.svg` | Brand assets |
| `icon-[name]-[size].[ext]` | `icon-star-24px.svg` | Icons |
| `ui-[component]-[state].[ext]` | `ui-button-primary-hover.png` | UI component reference |

**Rules:**
- All lowercase, hyphens as separators — no spaces or underscores
- Include descriptors: `-light`, `-dark`, `-mobile`, `-desktop` where applicable
- Sequential screenshots: append `-01`, `-02`, etc. (e.g., `homepage-hero-desktop-01.png`)
- Never use generic names like `image1.png` or `screenshot.jpg`

---

## Asset Map by Page and Section

### 1. Homepage

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| HP-01 | `homepage-hero-desktop.png` | Hero / Above the Fold | Screenshot | No | MISSING |
| HP-02 | `homepage-hero-mobile.png` | Hero / Above the Fold | Screenshot (mobile) | No | MISSING |
| HP-03 | `homepage-hero-background.jpg` | Hero background image | Image asset | Maybe | MISSING |
| HP-04 | `homepage-trust-bar-desktop.png` | Trust Bar / Social Proof | Screenshot | No | MISSING |
| HP-05 | `homepage-benefits-section.png` | Benefits / Features | Screenshot | No | MISSING |
| HP-06 | `homepage-benefits-icon-[n].svg` | Benefits icons | Icon assets | Yes | MISSING |
| HP-07 | `homepage-how-it-works.png` | How It Works / Steps | Screenshot | No | MISSING |
| HP-08 | `homepage-product-featured.png` | Featured Product / CTA | Screenshot | No | MISSING |
| HP-09 | `homepage-testimonials.png` | Testimonials / Reviews | Screenshot | Yes | MISSING |
| HP-10 | `homepage-testimonial-avatar-[n].jpg` | Testimonial avatars | Image assets | Yes | MISSING |
| HP-11 | `homepage-faq-section.png` | FAQ Accordion | Screenshot | No | MISSING |
| HP-12 | `homepage-footer-desktop.png` | Footer | Screenshot | Yes | MISSING |
| HP-13 | `homepage-full-page-desktop.png` | Full-page scroll capture | Screenshot | No | MISSING |
| HP-14 | `homepage-full-page-mobile.png` | Full-page scroll capture (mobile) | Screenshot | No | MISSING |

---

### 2. Product Detail Page (PDP)

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| PDP-01 | `pdp-hero-desktop.png` | Product hero / main image | Screenshot | No | MISSING |
| PDP-02 | `pdp-hero-mobile.png` | Product hero (mobile) | Screenshot | No | MISSING |
| PDP-03 | `pdp-gallery-images-full.png` | Product image gallery | Screenshot | No | MISSING |
| PDP-04 | `pdp-product-image-[n].jpg` | Individual product photos | Image assets | No | MISSING |
| PDP-05 | `pdp-variant-selector.png` | Variant / option selector | Screenshot | No | MISSING |
| PDP-06 | `pdp-add-to-cart-section.png` | Add to cart / buy buttons | Screenshot | No | MISSING |
| PDP-07 | `pdp-product-description.png` | Product description text block | Screenshot | No | MISSING |
| PDP-08 | `pdp-trust-badges.png` | Trust badges / guarantees | Screenshot | Yes | MISSING |
| PDP-09 | `pdp-trust-badge-icon-[n].svg` | Trust badge icons | Icon assets | Yes | MISSING |
| PDP-10 | `pdp-reviews-section.png` | Product reviews / stars | Screenshot | No | MISSING |
| PDP-11 | `pdp-upsell-crosssell.png` | Upsell / Cross-sell block | Screenshot | No | MISSING |
| PDP-12 | `pdp-sticky-bar-desktop.png` | Sticky add-to-cart bar (desktop) | Screenshot | No | MISSING |
| PDP-13 | `pdp-breadcrumb.png` | Breadcrumb navigation | Screenshot | No | MISSING |

---

### 3. Collection / Category Page

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| COL-01 | `collection-hero-desktop.png` | Collection header / hero | Screenshot | No | MISSING |
| COL-02 | `collection-grid-desktop.png` | Product grid layout | Screenshot | No | MISSING |
| COL-03 | `collection-grid-mobile.png` | Product grid (mobile) | Screenshot | No | MISSING |
| COL-04 | `collection-filters-sidebar.png` | Filter / sort sidebar | Screenshot | No | MISSING |
| COL-05 | `collection-product-card.png` | Product card component | Screenshot | Yes | MISSING |

---

### 4. Cart Page

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| CART-01 | `cart-full-desktop.png` | Populated cart view | Screenshot | No | MISSING |
| CART-02 | `cart-empty-state.png` | Empty cart state | Screenshot | No | MISSING |
| CART-03 | `cart-upsell-block.png` | In-cart upsell / recommendations | Screenshot | No | MISSING |
| CART-04 | `cart-order-summary.png` | Order summary / pricing block | Screenshot | No | MISSING |

---

### 5. Header & Navigation

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| NAV-01 | `nav-header-desktop.png` | Desktop header | Screenshot | Yes | MISSING |
| NAV-02 | `nav-header-mobile.png` | Mobile header / hamburger | Screenshot | Yes | MISSING |
| NAV-03 | `nav-dropdown-open.png` | Open dropdown / mega menu | Screenshot | Yes | MISSING |
| NAV-04 | `nav-mobile-menu-open.png` | Open mobile drawer | Screenshot | Yes | MISSING |

---

### 6. Footer

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| FTR-01 | `footer-desktop.png` | Full footer (desktop) | Screenshot | Yes | MISSING |
| FTR-02 | `footer-mobile.png` | Footer (mobile) | Screenshot | Yes | MISSING |
| FTR-03 | `footer-logo.svg` | Footer logo variant | Brand asset | Yes | MISSING |
| FTR-04 | `footer-social-icons.png` | Social media icons in footer | Screenshot | Yes | MISSING |

---

### 7. Brand Assets

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| BRD-01 | `brand-logo-primary.svg` | Primary logo (color) | Brand | Yes | MISSING |
| BRD-02 | `brand-logo-dark.svg` | Logo on dark background | Brand | Yes | MISSING |
| BRD-03 | `brand-logo-light.svg` | Logo on light background | Brand | Yes | MISSING |
| BRD-04 | `brand-logo-favicon.png` | Favicon / 32×32 | Brand | Yes | MISSING |
| BRD-05 | `brand-color-palette.png` | Color swatches / hex reference | Reference | Yes | MISSING |
| BRD-06 | `brand-typography-specimen.png` | Font specimens / hierarchy | Reference | Yes | MISSING |
| BRD-07 | `brand-style-guide.pdf` | Full brand/style guide (if exists) | Reference | Yes | MISSING |

---

### 8. Iconography

| Asset ID | Expected File Name | Section | Type | Reusable? | Status |
|---|---|---|---|---|---|
| ICN-01 | `icon-star-rating.svg` | Star / review rating icon | Icon | Yes | MISSING |
| ICN-02 | `icon-shield-guarantee.svg` | Guarantee / security icon | Icon | Yes | MISSING |
| ICN-03 | `icon-truck-shipping.svg` | Shipping / delivery icon | Icon | Yes | MISSING |
| ICN-04 | `icon-return-refund.svg` | Return / refund icon | Icon | Yes | MISSING |
| ICN-05 | `icon-checkmark.svg` | Checkmark / confirmed icon | Icon | Yes | MISSING |
| ICN-06 | `icon-arrow-right.svg` | CTA arrows / navigation | Icon | Yes | MISSING |
| ICN-07 | `icon-play-video.svg` | Video play button | Icon | Maybe | MISSING |
| ICN-08 | `icon-close.svg` | Modal / drawer close | Icon | Yes | MISSING |

---

## Cross-Page Reusable Assets

The following sections are expected to appear across multiple pages and their assets should be treated as global components:

| Asset | Used On |
|---|---|
| Header / Navigation | All pages |
| Footer | All pages |
| Trust badges / icons | Homepage, PDP, Cart |
| Product card component | Collection, Homepage featured, PDP upsell |
| Review / star rating display | PDP, Homepage testimonials |
| Brand logo (all variants) | Header, Footer, Emails, OG images |
| CTA button styles | Homepage, PDP, Cart, Collection |

---

## Assets Flagged as Context-Unknown

> No assets have been submitted yet. This section will be used to flag any images received without clear page/section context. Each flagged item should be reviewed by the design or product team before being assigned to a section.

| Flag ID | File Name | Reason Flagged | Suggested Review Action |
|---|---|---|---|
| — | — | No assets received yet | Provide screenshots |

---

## Notes for Future Agents

1. When screenshots arrive, use the Asset IDs above (HP-01, PDP-01, etc.) to cross-reference this map.
2. Prioritize the "Minimum Reference Set" listed in `/docs/missing-assets-checklist.md` before beginning any Liquid/HTML templating.
3. Desktop and mobile captures are both required for every key section — never assume layouts translate 1:1.
4. If an image could belong to multiple sections, add it to the map under its primary section and note alternate uses in the "Reusable?" column.
5. SVG format is strongly preferred for logos, icons, and all non-photographic assets.
