# Theme Settings vs. Metafields
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** This document defines the boundary between what belongs in `settings_schema.json` (theme settings / section settings), what belongs in product/collection metafields, and what belongs in metaobjects. Getting this boundary right is the difference between a manageable store and a support nightmare.

---

## 1. The Decision Framework

Use this decision tree for any piece of content or configuration:

```
Is this content specific to one product or collection?
  YES → Is it structured (multiple sub-fields)?
          YES → Metaobject reference on that product/collection
          NO  → Product or collection metafield
  NO  → Is it global to the entire site?
          YES → Theme settings (settings_schema.json)
          NO  → Is it per-section/per-page placement?
                  YES → Section settings (in the section schema block)
                  NO  → Metaobject (reusable structured content)
```

---

## 2. Theme Settings — `settings_schema.json`

Theme settings are sitewide defaults. They should be set once and rarely changed. Do not use them for per-product content.

### 2.1 Brand & Identity

| Setting Key | Type | Purpose |
|---|---|---|
| `brand_name` | `text` | Displayed in logo fallback, footer, emails |
| `logo` | `image_picker` | Header logo |
| `logo_max_width` | `range` | Logo width in px |
| `favicon` | `image_picker` | Browser favicon |
| `brand_primary_color` | `color` | Primary CTA button, links |
| `brand_secondary_color` | `color` | Secondary buttons, accents |
| `brand_background_color` | `color` | Default page background |
| `brand_text_color` | `color` | Default body text |

### 2.2 Typography

| Setting Key | Type | Purpose |
|---|---|---|
| `heading_font` | `font_picker` | All H1–H4 headings |
| `body_font` | `font_picker` | Body text |
| `base_font_size` | `range` | Base font size in px |

### 2.3 Global Commerce Defaults

| Setting Key | Type | Purpose |
|---|---|---|
| `currency_display` | `select` | "symbol", "iso_code", "name" |
| `show_vendor_on_cards` | `checkbox` | Show brand name on product cards |
| `show_compare_at_price` | `checkbox` | Global toggle for strike-through pricing |
| `enable_quick_add` | `checkbox` | Show quick-add button on product cards |
| `inventory_threshold` | `number` | Show "Low stock" warning below this count |
| `free_shipping_threshold` | `number` | Threshold in cents for free shipping message |

### 2.4 Global UX Defaults

| Setting Key | Type | Purpose |
|---|---|---|
| `enable_announcement_bar` | `checkbox` | Toggle announcement bar globally |
| `enable_sticky_header` | `checkbox` | Sticky header on scroll |
| `cart_type` | `select` | "drawer", "page", "modal" |
| `products_per_page` | `range` | Default grid page size (6–24) |
| `enable_predictive_search` | `checkbox` | Storefront predictive search |

### 2.5 Footer Content

| Setting Key | Type | Purpose |
|---|---|---|
| `footer_tagline` | `text` | Tagline below logo in footer |
| `footer_copyright_text` | `text` | Copyright line |
| `social_instagram_url` | `url` | Instagram link |
| `social_facebook_url` | `url` | Facebook link |
| `social_tiktok_url` | `url` | TikTok link |
| `social_youtube_url` | `url` | YouTube link |

---

## 3. Section Settings

Section settings live inside individual section `{% schema %}` blocks. They are per-placement, not per-product.

### 3.1 When to Use Section Settings (vs. Metafields)

Use **section settings** for:
- Layout/display choices (number of columns, section visibility)
- Section-level headlines that are the same regardless of which product is showing
- Background color, padding, or visual treatment of a section
- Enabling/disabling entire sections
- Picking which collection or metaobject list to feature (as a reference picker)

Use **metafields** for:
- Copy that changes product-by-product
- Content that should be editable by a merchant in the product editor, not the theme editor

### 3.2 Common PDP Section Settings

| Setting | Type | Notes |
|---|---|---|
| `show_badges` | `checkbox` | Toggle trust badge strip section |
| `show_benefits` | `checkbox` | Toggle benefits section |
| `show_ingredients` | `checkbox` | Toggle ingredients section |
| `show_comparison` | `checkbox` | Toggle comparison table section |
| `show_faqs` | `checkbox` | Toggle FAQ accordion section |
| `show_upsells` | `checkbox` | Toggle upsell section |
| `sticky_atc_enabled` | `checkbox` | Enable sticky ATC bar on PDP |
| `reviews_widget_enabled` | `checkbox` | Enable review app widget section |
| `section_heading` | `text` | Section headline (fallback if metafield is blank) |

### 3.3 Common Homepage Section Settings

| Setting | Type | Notes |
|---|---|---|
| `featured_collection` | `collection` | Which collection to pull featured products from |
| `featured_products_count` | `range` | Number of products to show (2–8) |
| `hero_video_url` | `url` | Optional hero background video |
| `testimonials_list` | `metaobject_list` | List of testimonial metaobject references |
| `announcement_items` | `metaobject_list` | List of announcement bar metaobject references |

---

## 4. Content Boundary Table

This table is the definitive reference for where every content type lives.

| Content | Lives In | Reason |
|---|---|---|
| Site logo | Theme settings | Sitewide, never per-product |
| Brand colors | Theme settings | Sitewide |
| Footer links | Menu (Shopify nav) + theme settings | Sitewide |
| Social URLs | Theme settings | Sitewide |
| Product title | Native product field | Always product-specific |
| Product description (full) | Native product field (`body_html`) | Core product content |
| Product subtitle/tagline | `custom.short_description` metafield | Product-specific marketing copy |
| Benefit bullets | `custom.benefit_list` metafield | Product-specific |
| ATC button label | `custom.sticky_atc_label` metafield | Product-specific override |
| Guarantee headline | `custom.guarantee_reference` metaobject | Reusable across products |
| FAQ items | `faq_item` metaobject | Reusable; referenced by products and pages |
| Trust badges | `trust_badge` metaobject | Reusable across products and collections |
| Ingredient blocks | `ingredient_block` metaobject | Reusable; may appear on multiple products |
| Testimonials | `testimonial` metaobject | Reusable across homepage and PDP |
| Comparison table | `comparison_table` + `comparison_row` metaobjects | Product-specific but structured |
| Upsell offer details | `upsell_offer` metaobject | Reusable; referenced in cart section settings |
| Announcement bar messages | `announcement_bar_item` metaobject | Sitewide but multiple; managed via section settings |
| Products per page | Theme settings | Sitewide default |
| Section visibility toggles | Section settings | Per-placement, not per-product |
| Collection hero image | Native collection field | Core collection content |
| Collection intro paragraph | `custom.collection_intro` metafield | Collection-specific marketing copy |
| SEO bottom text | `custom.seo_bottom_content` metafield | Collection-specific; varies by category |
| Meta Pixel ID | Theme settings | Sitewide integration config |
| Review app API key | Theme settings or app block | Sitewide integration config |
| Email signup form action URL | Theme settings | Sitewide |
| Free shipping threshold | Theme settings | Sitewide commerce config |

---

## 5. Fields That Must Not Live in Theme Settings

The following are commonly misplaced in theme settings but should live elsewhere:

| Wrongly Placed In Settings | Correct Location | Reason |
|---|---|---|
| Product-specific guarantee copy | Product metafield or metaobject | Changes per product |
| FAQ questions/answers | `faq_item` metaobject | Product-specific and structured |
| Individual testimonial quotes | `testimonial` metaobject | Reusable and structured |
| ATC button label | Product metafield | Product-specific override |
| Ingredient names and descriptions | `ingredient_block` metaobject | Structured, reusable |
| Specific product handles | Section settings (collection picker) | Handles change; use collection reference |
| Hardcoded sale percentages | Variant `compare_at_price` | Should derive from actual pricing |

---

## 6. Fields That Must Not Be Hardcoded in Liquid Templates

This is the non-negotiable list. Future agents must read these from data — never write them as string literals:

| Value | Read From |
|---|---|
| All button label text | `custom.sticky_atc_label` metafield or section settings `.button_label` |
| All pricing | `variant.price`, `variant.compare_at_price` via Liquid filters |
| All product titles | `product.title` |
| All URLs (product, collection, page) | Liquid `url` properties — never `/products/some-handle` strings |
| All image URLs | Shopify CDN via `img_url` filter — never raw asset paths |
| Guarantee copy | Metaobject or metafield |
| Benefit bullets | `custom.benefit_list` metafield |
| FAQ content | `faq_item` metaobjects |
| Trust badge labels | `trust_badge` metaobjects |
| Testimonial quotes | `testimonial` metaobjects |
| Review counts / ratings | Review app data or override metafields |
| Pixel IDs and tracking codes | Theme settings or app block settings |
| Discount codes | `upsell_offer` metaobject — not string literals |
| Free shipping threshold | `settings.free_shipping_threshold` |
| Currency symbols | `cart.currency.symbol` or `money` filter |

---

## 7. Decision Checklist for New Content

Before adding any new content to the theme, answer these questions:

1. **Does this change per product?** → Metafield or metaobject reference
2. **Does this have internal structure (multiple sub-fields)?** → Metaobject
3. **Will a merchant need to update this without developer help?** → Metafield or theme settings
4. **Is this the same across the entire store?** → Theme settings
5. **Is this per-section on a specific page?** → Section settings
6. **Could this be reused by multiple products/collections?** → Metaobject

---

## 8. Notes for Future Build Agents

- When in doubt about where content lives, default to **metafield over hardcoding** and **metaobject over metafield** for structured content.
- Section settings are for **layout and visibility** — not for product copy.
- Theme settings are for **sitewide configuration** — not for per-product or per-collection content.
- Any value that a merchant might want to A/B test, update for a campaign, or change seasonally must not be hardcoded.
- Before adding a new theme setting, ask: "Would this be different for different products?" If yes, it is a metafield.
