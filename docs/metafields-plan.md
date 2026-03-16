# Metafields Plan
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** This document defines every recommended metafield namespace, key, type, and usage context for the tryprivia.com Shopify store. All metafields listed here must be created in Shopify Admin → Settings → Custom data before any Liquid template attempts to read them.

---

## 1. Guiding Principles

- **Namespace convention:** Use `custom.*` for bespoke fields. Use `descriptors.*` for content fragments that could be reused across multiple resource types.
- **No hardcoding:** Any field listed here must never be hardcoded in Liquid. Always read from the metafield and provide a sensible fallback.
- **Single source of truth:** If a value appears on both a Product and a Collection page, define it on the Product and reference it from the Collection page template — do not duplicate the schema.
- **App-safe namespacing:** Reserve the `reviews.*`, `loyalty.*`, `subscription.*`, and `pixel.*` namespaces so installed apps can write to them without collision.

---

## 2. Product Metafields

### 2.1 Core Content Fields

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `short_description` | `single_line_text_field` | One-line hero tagline shown below product title on PDP |
| `custom` | `benefit_headline` | `single_line_text_field` | Section headline for the benefits block |
| `custom` | `benefit_list` | `list.single_line_text_field` | Bullet benefit items (up to 6 recommended) |
| `custom` | `ingredient_intro` | `multi_line_text_field` | Short paragraph intro for ingredient section |
| `custom` | `how_it_works_steps` | `list.single_line_text_field` | Ordered steps for "How It Works" section |
| `custom` | `guarantee_headline` | `single_line_text_field` | e.g. "30-Day Money Back Guarantee" |
| `custom` | `guarantee_body` | `multi_line_text_field` | Expanded guarantee copy |
| `custom` | `faq_reference` | `list.metaobject_reference` | References to FAQ metaobject entries |
| `custom` | `comparison_reference` | `metaobject_reference` | Reference to a ComparisonTable metaobject |
| `custom` | `badge_list` | `list.metaobject_reference` | References to TrustBadge metaobjects |

### 2.2 Sticky Add-to-Cart Fields

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `sticky_atc_label` | `single_line_text_field` | Override text for sticky ATC button (default: "Add to Cart") |
| `custom` | `sticky_atc_subtext` | `single_line_text_field` | Small copy below sticky button, e.g. "Free shipping on orders $50+" |
| `custom` | `atc_urgency_text` | `single_line_text_field` | Scarcity/urgency line, e.g. "Only 3 left!" — leave blank to hide |

### 2.3 Social Proof & Reviews Placeholders

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `review_count_override` | `number_integer` | Manual review count until app-populated (remove once app is live) |
| `custom` | `star_rating_override` | `number_decimal` | Manual star rating until app-populated |
| `custom` | `featured_review_text` | `multi_line_text_field` | Hand-picked quote to display in hero area |
| `custom` | `featured_review_author` | `single_line_text_field` | Author name for featured review |

### 2.4 Subscription & Bundle Placeholders

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `subscription_enabled` | `boolean` | Flag: is subscribe-and-save available for this product? |
| `custom` | `subscription_discount_pct` | `number_integer` | Default subscribe discount percentage |
| `custom` | `bundle_enabled` | `boolean` | Flag: is this product bundle-eligible? |
| `custom` | `bundle_reference` | `list.product_reference` | Products included in or suggested with this bundle |

### 2.5 SEO & Tracking

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `seo_title_override` | `single_line_text_field` | Overrides `<title>` tag if provided |
| `custom` | `seo_description_override` | `multi_line_text_field` | Overrides meta description if provided |
| `custom` | `pixel_category` | `single_line_text_field` | Meta Pixel product category string for `ViewContent` event |
| `custom` | `pixel_content_type` | `single_line_text_field` | "product" or "product_group" for Meta Pixel |

### 2.6 Upsell & Cross-sell

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `upsell_products` | `list.product_reference` | Products shown in post-add / cart upsell slots |
| `custom` | `cross_sell_products` | `list.product_reference` | "Pairs well with" block on PDP |
| `custom` | `upsell_headline` | `single_line_text_field` | Section headline for upsell block |

---

## 3. Collection Metafields

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `hero_subheadline` | `single_line_text_field` | Secondary line under collection title in hero |
| `custom` | `collection_intro` | `multi_line_text_field` | Introductory paragraph for collection landing page |
| `custom` | `filter_badge_label` | `single_line_text_field` | Override label for collection badge/pill in nav |
| `custom` | `seo_bottom_content` | `multi_line_text_field` | SEO text block rendered at bottom of collection page (hidden above fold) |
| `custom` | `badge_list` | `list.metaobject_reference` | Trust badges specific to this collection |
| `custom` | `featured_products` | `list.product_reference` | Manually pinned/featured products within the collection |
| `custom` | `empty_collection_message` | `single_line_text_field` | Message shown when collection has no products |

---

## 4. Page Metafields

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `page_hero_image` | `file_reference` | Hero background image for static pages |
| `custom` | `page_hero_subheadline` | `single_line_text_field` | Supporting headline in static page hero |
| `custom` | `schema_faq_reference` | `list.metaobject_reference` | FAQ items to render as FAQ schema on page |
| `custom` | `noindex` | `boolean` | Set true to add `<meta name="robots" content="noindex">` |

---

## 5. Variant Metafields

| Namespace | Key | Type | Purpose |
|---|---|---|---|
| `custom` | `variant_badge` | `single_line_text_field` | Badge label for a specific variant, e.g. "Best Value" |
| `custom` | `variant_compare_savings` | `single_line_text_field` | Display string for savings, e.g. "Save 20%" |
| `custom` | `variant_subscription_price` | `money` | Override subscription price for this specific variant |

---

## 6. Admin Setup Checklist

- [ ] Go to **Shopify Admin → Settings → Custom data → Products**
- [ ] Create each namespace/key pair from Section 2 above
- [ ] Go to **Custom data → Collections** and create Section 3 fields
- [ ] Go to **Custom data → Pages** and create Section 4 fields
- [ ] Go to **Custom data → Variants** and create Section 5 fields
- [ ] Create all Metaobject definitions (see `/docs/metaobjects-plan.md`) before creating metaobject_reference fields
- [ ] Populate at least one product fully before building Liquid templates — use it as the canonical test product
- [ ] Document the test product handle in `/docs/product-data-model.md`

---

## 7. Reserved Namespaces (Do Not Use)

These namespaces are reserved for future third-party app writes. Do not create custom fields under them:

| Namespace | Reserved For |
|---|---|
| `reviews` | Review app (e.g. Judge.me, Okendo, Yotpo) |
| `loyalty` | Loyalty app (e.g. Smile.io, LoyaltyLion) |
| `subscription` | Subscription app (e.g. Recharge, Loop) |
| `klaviyo` | Klaviyo app integrations |
| `aftership` | AfterShip tracking app |
| `global` | Shopify native globals |
| `descriptors` | Shopify native content descriptors |

---

## 8. Fields That Must Never Be Hardcoded in Liquid

- Benefit bullet text
- Guarantee copy
- Urgency/scarcity text
- ATC button label overrides
- Subscription discount percentages
- Review counts and star ratings (until app is live — use override fields)
- SEO title and meta description
- Pixel category strings
- Upsell product references

---

## 9. Notes for Future Build Agents

- **PDP Agent:** Read `custom.short_description`, `custom.benefit_list`, `custom.faq_reference`, `custom.badge_list`, `custom.sticky_atc_label`, and `custom.sticky_atc_subtext` as primary content sources. Never write these values as string literals in Liquid.
- **Cart Agent:** Read `custom.upsell_products` from `cart.items[0].product` (or the highest-value item) to drive in-cart upsell. Fall back gracefully if the field is empty.
- **Homepage Agent:** Do not pull product-level metafields onto the homepage directly. Use `collection.metafields.custom.featured_products` as the source for featured product grids.
- **SEO Agent:** Check `custom.seo_title_override` before falling back to `product.title`. Check `custom.seo_description_override` before falling back to `product.description`.
