# Section & Component Inventory

## Shopify Storefront Rebuild — tryprivia.com

This document catalogs every section and snippet (reusable component) in the theme, their purpose, which templates use them, and their settings/blocks schema.

---

## 1. Sections

Sections are self-contained Liquid files in `/sections/`. Each has its own `{% schema %}` and can be added to JSON templates by merchants.

### 1.1 Global Sections (Rendered in theme.liquid)

These sections are part of the layout, not individual page templates. They appear on every page.

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-header.liquid` | Site header: logo, navigation, cart icon, search icon, mobile menu | Header/Footer Agent | Sticky header option. Mobile hamburger menu. Uses `snippet-navigation.liquid`. |
| `section-footer.liquid` | Site footer: link columns, newsletter, social, payment icons, copyright | Header/Footer Agent | Multi-column layout. Links from Shopify Navigation menus. |
| `section-announcement-bar.liquid` | Top-of-page announcement bar | Header/Footer Agent | Dismissible. Text + optional link. Controlled by theme settings. |
| `section-cart-drawer.liquid` | Slide-out cart drawer | Cart Agent | Always in DOM, hidden by default. Updated via AJAX. Contains upsell slot. |

### 1.2 Homepage Sections

| Section File | Purpose | Owner Agent | Blocks |
|---|---|---|---|
| `section-hero-banner.liquid` | Full-width hero with heading, subheading, CTA button, background image/video | Homepage Agent | Blocks: `heading`, `subheading`, `button`, `image` |
| `section-featured-collection.liquid` | Grid of products from a selected collection | Homepage Agent | Settings: collection picker, number of products, columns. Renders `snippet-product-card.liquid`. |
| `section-value-propositions.liquid` | Icon grid showing brand values (e.g., "Free Shipping", "Lab Tested") | Homepage Agent | Blocks: repeatable `value_item` (icon, heading, text) |
| `section-testimonials.liquid` | Customer testimonial carousel or grid | Homepage Agent | Blocks: repeatable `testimonial` (quote, author, rating, image) |
| `section-image-with-text.liquid` | Split layout: image on one side, text + CTA on the other | Homepage Agent | Settings: image, heading, text, button, layout direction |
| `section-newsletter.liquid` | Email signup form | Homepage Agent | Integrates with Shopify Customer or Klaviyo. |
| `section-rich-text.liquid` | Generic rich text block | Static Pages Agent | Reusable across homepage and static pages. |
| `section-video.liquid` | Embedded or hosted video section | Homepage Agent | Settings: video URL, autoplay, poster image |
| `section-collection-list.liquid` | Grid of collection cards linking to collection pages | Homepage Agent | Settings: collection picker (multiple), columns |
| `section-logo-bar.liquid` | Row of partner/press/certification logos | Homepage Agent | Blocks: repeatable `logo` (image, link, alt text) |

### 1.3 Product Page Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-product-main.liquid` | Core product section: media gallery + product form (title, price, variants, quantity, add-to-cart) | Product Agent | This is the most complex section. Renders multiple snippets. |
| `section-product-description.liquid` | Tabbed or collapsible product description, ingredients, usage | Product Agent | Blocks: repeatable `tab` (title, content). Can pull from metafields. |
| `section-product-reviews.liquid` | Product reviews display and form | Product Agent | May integrate with Judge.me or Shopify Reviews app. Uses app block pattern. |
| `section-related-products.liquid` | "You May Also Like" product grid | Product Agent | Uses Shopify product recommendations API. Renders `snippet-product-card.liquid`. |
| `section-recently-viewed.liquid` | Recently viewed products (JS-driven) | Product Agent | Stores product handles in localStorage. Renders via AJAX or preloaded. |

### 1.4 Collection Page Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-collection-header.liquid` | Collection title, description, banner image | Collection Agent | Image from `collection.image` or metafield. |
| `section-collection-toolbar.liquid` | Sort dropdown, filter toggle, grid/list view toggle, product count | Collection Agent | Works with `collection-filters.js`. |
| `section-collection-grid.liquid` | Product grid with pagination | Collection Agent | Renders `snippet-product-card.liquid`. Handles `paginate` tag. |
| `section-collection-filters.liquid` | Sidebar or drawer-based faceted filters | Collection Agent | Uses Shopify Storefront Filtering API. |

### 1.5 Cart Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-cart-content.liquid` | Full cart page: line items table, quantity controls, remove, subtotal | Cart Agent | Uses `snippet-cart-line-item.liquid`. |
| `section-cart-upsell.liquid` | Upsell product suggestions in cart | Cart Agent | Can appear in both cart drawer and cart page. |
| `section-cart-summary.liquid` | Order summary: subtotal, discount codes, shipping estimate, checkout button | Cart Agent | — |

### 1.6 Static / Informational Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-rich-text.liquid` | Generic rich text content block | Static Pages Agent | Used on about, generic pages. Settings: heading, body HTML, alignment. |
| `section-faq-accordion.liquid` | Accordion-style FAQ | Static Pages Agent | Blocks: repeatable `faq_item` (question, answer). Uses `accordion.js`. |
| `section-contact-form.liquid` | Contact form with info sidebar | Static Pages Agent | Uses Shopify's built-in contact form action. |
| `section-image-banner.liquid` | Full-width image with text overlay | Static Pages Agent | Used as page headers or CTA banners. |
| `section-multi-column.liquid` | 2-4 column layout with icons, headings, text | Static Pages Agent | Blocks: repeatable `column` (icon, heading, text, link) |
| `section-policy-content.liquid` | Policy page content display | Static Pages Agent | Renders `policy.body`. |

### 1.7 Blog Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-blog-grid.liquid` | Grid of article cards | Static Pages Agent | Renders `snippet-article-card.liquid`. |
| `section-article-content.liquid` | Single article: author, date, content, share, tags | Static Pages Agent | — |

### 1.8 System Sections

| Section File | Purpose | Owner Agent | Notes |
|---|---|---|---|
| `section-404.liquid` | 404 error content | Scaffold Agent | Heading, message, search bar, link to homepage. |
| `section-password-content.liquid` | Password page content | Scaffold Agent | Logo, message, password form, newsletter. |
| `section-search-results.liquid` | Search results grid + search bar | Collection Agent | Shares `snippet-product-card.liquid` with collection grid. |

---

## 2. Snippets (Reusable Components)

Snippets live in `/snippets/`. They are included by sections via `{% render 'snippet-name' %}`. They never have `{% schema %}` blocks.

### 2.1 Product-Related Snippets

| Snippet File | Purpose | Used By | Parameters |
|---|---|---|---|
| `snippet-product-card.liquid` | Product card: image, title, price, badge, quick-add | Featured collection, collection grid, related products, search results, cart upsells | `product` (product object), `show_quick_add` (boolean) |
| `snippet-product-media.liquid` | Single product media item (image, video, 3D model) | Product main section media gallery | `media` (media object), `index` (number) |
| `snippet-price.liquid` | Price display: compare-at price, sale price, unit price | Product card, product main, cart line item | `product` or `variant` or explicit `price`/`compare_at_price` |
| `snippet-product-badge.liquid` | Sale/sold-out/new badge | Product card, product main | `product` (product object) |
| `snippet-variant-picker.liquid` | Variant option selectors (dropdowns or swatches) | Product main section | `product` (product object), `type` ('dropdown' or 'swatch') |
| `snippet-quantity-selector.liquid` | +/- quantity input | Product form, cart line items | `value` (number), `name` (string), `min` (number) |

### 2.2 Cart Snippets

| Snippet File | Purpose | Used By | Parameters |
|---|---|---|---|
| `snippet-cart-line-item.liquid` | Single cart line item row: image, title, variant, quantity, price, remove | Cart drawer, cart page | `item` (line_item object) |
| `snippet-cart-totals.liquid` | Subtotal, discounts, shipping note, total | Cart drawer, cart page summary | (uses `cart` global) |
| `snippet-free-shipping-bar.liquid` | Progress bar toward free shipping threshold | Cart drawer, cart page | (uses `cart` global + theme setting for threshold) |

### 2.3 Global / UI Snippets

| Snippet File | Purpose | Used By | Parameters |
|---|---|---|---|
| `snippet-button.liquid` | Standardized button component | Everywhere | `label`, `url`, `style` ('primary', 'secondary', 'outline'), `size`, `type` |
| `snippet-icon.liquid` | SVG icon renderer | Header, footer, sections | `icon` (icon name string) |
| `snippet-image.liquid` | Responsive image with lazy loading and srcset | Everywhere | `image` (image object), `sizes`, `class`, `loading` |
| `snippet-navigation.liquid` | Recursive navigation menu renderer | Header, footer, mobile menu | `menu` (linklist object), `depth` (number) |
| `snippet-pagination.liquid` | Pagination controls (prev, page numbers, next) | Collection grid, blog grid, search | `paginate` (paginate object) |
| `snippet-breadcrumb.liquid` | Breadcrumb navigation | Product, collection, article, static pages | (uses `template`, `product`, `collection`, `page` objects) |
| `snippet-social-icons.liquid` | Social media icon links | Footer, about page | (uses theme settings for URLs) |
| `snippet-share-buttons.liquid` | Social share buttons | Article, product | `url`, `title`, `image` |
| `snippet-modal.liquid` | Generic modal wrapper | Various | `id`, `content` (block content) |
| `snippet-loading-spinner.liquid` | Loading state indicator | Cart, product form, search | (no parameters) |

### 2.4 Tracking / Integration Snippets

| Snippet File | Purpose | Used By | Parameters |
|---|---|---|---|
| `snippet-meta-pixel.liquid` | Meta (Facebook) Pixel base code | `theme.liquid` `<head>` | (uses theme setting `tracking.meta_pixel_id`) |
| `snippet-ga4.liquid` | Google Analytics 4 gtag base code | `theme.liquid` `<head>` | (uses theme setting `tracking.ga4_id`) |
| `snippet-klaviyo.liquid` | Klaviyo tracking snippet | `theme.liquid` `<head>` | (uses theme setting `tracking.klaviyo_key`) |
| `snippet-structured-data.liquid` | JSON-LD structured data (Product, Organization, BreadcrumbList) | `theme.liquid`, product section | `type` ('product', 'organization', 'breadcrumb') |

### 2.5 Form Snippets

| Snippet File | Purpose | Used By | Parameters |
|---|---|---|---|
| `snippet-input.liquid` | Styled text input with label and error state | Contact form, account forms, newsletter | `name`, `label`, `type`, `required`, `value`, `error` |
| `snippet-select.liquid` | Styled select dropdown | Variant picker, filters, sort | `name`, `label`, `options` (array), `selected` |

---

## 3. Section-to-Snippet Dependency Map

This shows which snippets each section depends on, critical for understanding blast radius of changes.

```
section-header.liquid
├── snippet-icon.liquid
├── snippet-navigation.liquid
├── snippet-image.liquid (logo)
└── snippet-cart-totals.liquid (cart icon count)

section-footer.liquid
├── snippet-icon.liquid
├── snippet-navigation.liquid
├── snippet-social-icons.liquid
├── snippet-input.liquid (newsletter)
└── snippet-image.liquid (payment icons)

section-product-main.liquid
├── snippet-product-media.liquid
├── snippet-price.liquid
├── snippet-product-badge.liquid
├── snippet-variant-picker.liquid
├── snippet-quantity-selector.liquid
├── snippet-button.liquid
├── snippet-icon.liquid
└── snippet-image.liquid

section-featured-collection.liquid
├── snippet-product-card.liquid
│   ├── snippet-price.liquid
│   ├── snippet-product-badge.liquid
│   ├── snippet-image.liquid
│   └── snippet-button.liquid (quick add)
└── snippet-button.liquid (view all)

section-collection-grid.liquid
├── snippet-product-card.liquid
└── snippet-pagination.liquid

section-cart-drawer.liquid
├── snippet-cart-line-item.liquid
│   ├── snippet-image.liquid
│   ├── snippet-price.liquid
│   └── snippet-quantity-selector.liquid
├── snippet-cart-totals.liquid
├── snippet-free-shipping-bar.liquid
├── snippet-button.liquid
└── snippet-icon.liquid

section-cart-content.liquid
├── snippet-cart-line-item.liquid
├── snippet-cart-totals.liquid
├── snippet-free-shipping-bar.liquid
└── snippet-button.liquid
```

---

## 4. Shared vs. Exclusive Components

### Shared (Used by 3+ sections — HIGH change-risk)
- `snippet-product-card.liquid` — Used by featured collection, collection grid, related products, search results, cart upsells
- `snippet-price.liquid` — Used by product card, product main, cart line items
- `snippet-icon.liquid` — Used everywhere
- `snippet-image.liquid` — Used everywhere
- `snippet-button.liquid` — Used everywhere

**Rule:** Changes to shared snippets require review by all dependent section owners.

### Exclusive (Used by 1 section)
- `snippet-variant-picker.liquid` — Product main only
- `snippet-product-media.liquid` — Product main only
- `snippet-free-shipping-bar.liquid` — Cart drawer + cart page (same owner)
- `snippet-navigation.liquid` — Header + footer (same owner)

**Rule:** Exclusive snippets can be changed freely by their owner agent.

---

## 5. Section Settings Naming Conventions

To maintain consistency across sections, all settings must follow these naming patterns:

| Setting Purpose | Name Pattern | Type | Example |
|---|---|---|---|
| Section heading | `heading` | `text` | "Featured Products" |
| Section subheading | `subheading` | `text` | "Shop our bestsellers" |
| Background color | `color_scheme` | `select` | "primary", "secondary", "light", "dark" |
| Number of columns (desktop) | `columns_desktop` | `range` | 2-6, default 4 |
| Number of items to show | `items_to_show` | `range` | 2-12 |
| Collection picker | `collection` | `collection` | — |
| Product picker | `product` | `product` | — |
| Image | `image` | `image_picker` | — |
| Button text | `button_label` | `text` | "Shop Now" |
| Button URL | `button_link` | `url` | — |
| Enable/disable toggle | `enable_[feature]` | `checkbox` | `enable_quick_add` |
| Spacing (top/bottom) | `padding_top` / `padding_bottom` | `range` | 0-100, step 4 |
