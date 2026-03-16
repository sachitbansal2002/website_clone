# Product Data Model
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** This document defines the complete data model for a product in the tryprivia.com Shopify store. It specifies what each data layer contributes to the product page experience, variant handling assumptions, and how the PDP agent should assemble a complete product view from native Shopify fields + metafields + metaobjects.

---

## 1. Product Data Layer Map

A fully configured product pulls data from four layers:

```
┌─────────────────────────────────────────────────────────┐
│                      PRODUCT PAGE                       │
├──────────────┬──────────────┬──────────────┬────────────┤
│   Shopify    │  Product     │  Metaobject  │  Theme     │
│   Native     │  Metafields  │  References  │  Settings  │
│   Fields     │  (custom.*)  │              │            │
├──────────────┼──────────────┼──────────────┼────────────┤
│ title        │ short_desc   │ faq_item     │ layout     │
│ body_html    │ benefit_list │ trust_badge  │ section    │
│ vendor       │ ingredient_* │ ingredient_* │ visibility │
│ variants     │ guarantee_*  │ comparison_* │ color opts │
│ images       │ badge_list   │ testimonial  │            │
│ price        │ upsell_prods │ upsell_offer │            │
│ compare_at   │ sticky_atc_* │ guarantee_*  │            │
│ tags         │ faq_ref      │              │            │
│ type         │ pixel_*      │              │            │
│ handle       │ seo_*        │              │            │
└──────────────┴──────────────┴──────────────┴────────────┘
```

---

## 2. Native Shopify Product Fields

These fields are populated in **Shopify Admin → Products**.

| Field | Used For | Notes |
|---|---|---|
| `product.title` | Page `<h1>`, browser tab title, OG title | Required |
| `product.body_html` | "Full Description" section (collapsible/tabbed) | Write as rich text; do not use for above-fold copy |
| `product.vendor` | Brand display, filtering | Keep consistent casing |
| `product.product_type` | Facet filtering, conditional template logic | Use a controlled vocabulary (see Section 6) |
| `product.handle` | URL slug, cross-reference by other templates | Do not change after launch |
| `product.tags` | Filtering, conditional display, pixel events | See tagging convention in Section 7 |
| `product.images` | Gallery, OG image, thumbnails | Image 1 is always the "hero" |
| `product.featured_image` | OG image, product card thumbnail | Set explicitly in admin |
| `product.price` | Display price, structured data | Always render from Liquid — never hardcode |
| `product.compare_at_price` | Strike-through "was" price | If set, show savings badge |
| `product.available` | ATC button state | Read `product.available`, not variant-level, for initial state |
| `product.url` | Canonical URL | Use `product.url | append: '?variant=' | append: variant.id` for variant URLs |

---

## 3. Variant Handling

### 3.1 Variant Model Assumptions

- tryprivia.com products are assumed to have **1–3 variants maximum per product** (e.g., 1-pack / 2-pack / 3-pack, or size S/M/L).
- Variant selector UI must be driven by `product.options` — never hardcode option names like "Size" or "Count".
- Default to first available variant on page load.

### 3.2 Variant Data Fields

| Field | Purpose |
|---|---|
| `variant.id` | Required for ATC form `line_item[id]` |
| `variant.title` | Displayed variant label |
| `variant.price` | Variant-specific price |
| `variant.compare_at_price` | Variant strike-through price |
| `variant.available` | Drives ATC button enabled/disabled state |
| `variant.sku` | For order management; optionally shown in admin view |
| `variant.image` | Variant-specific gallery image (if set, switch gallery on selection) |
| `variant.option1` | First option value (e.g., "1-Pack") |
| `variant.option2` | Second option value (if applicable) |
| `variant.metafields.custom.variant_badge` | "Best Value" or similar label |
| `variant.metafields.custom.variant_compare_savings` | e.g. "Save 20%" display string |

### 3.3 Variant Selector Behavior Rules

- Variant selector must use `product.variants` as its data source in a `<script type="application/json">` block — **not** inline Liquid inside event handlers.
- On variant change: update price, compare_at_price, availability, gallery image, ATC button state, and URL (via `history.replaceState`).
- If a variant has a `variant.metafields.custom.variant_badge`, display a badge overlay on the selector option.

---

## 4. Product Images

| Role | Source | Notes |
|---|---|---|
| Hero / Gallery | `product.images` | Image[0] is hero; support at least 4–6 images |
| Variant Image | `variant.image` | Switch gallery to this image on variant select |
| OG / Social | `product.featured_image` | Must be ≥ 1200×630px for optimal Facebook/IG sharing |
| Ingredient Images | `ingredient_block.fields.image` | Accessed via metaobject reference |

**Image CDN:** All images must be output through Shopify's CDN using the `img_url` filter with explicit size parameters:

```liquid
{{ product.featured_image | img_url: '800x800', crop: 'center' }}
```

Never output raw `product.featured_image.src` without a size transform.

---

## 5. Pricing Display Logic

```
IF product.compare_at_price > product.price
  → Show strike-through compare_at_price + current price
  → Show savings badge: ((compare_at_price - price) / compare_at_price * 100)% OFF
ELSE
  → Show price only
END

IF custom.subscription_enabled == true AND custom.subscription_discount_pct > 0
  → Show subscribe price = price * (1 - subscription_discount_pct / 100)
  → Show "Subscribe & Save X%" toggle in ATC area
END
```

All price rendering must use `money` or `money_with_currency` Liquid filters — never raw integers.

---

## 6. Product Type Controlled Vocabulary

Use these exact strings for `product.product_type` to enable conditional template logic:

| Value | Description |
|---|---|
| `Supplement` | Pills, capsules, powders |
| `Topical` | Creams, serums, oils |
| `Bundle` | Multi-product kit |
| `Subscription` | Subscription-only products |
| `Digital` | Digital downloads or access |

---

## 7. Product Tag Conventions

Tags drive conditional display logic, Meta Pixel events, and filtering. Use these conventions:

| Tag Pattern | Purpose | Example |
|---|---|---|
| `badge:*` | Product card badge label | `badge:Best Seller` |
| `goal:*` | Use-case/benefit filtering | `goal:energy`, `goal:focus` |
| `ingredient:*` | Key ingredient searchability | `ingredient:ashwagandha` |
| `pixel:*` | Pixel event category override | `pixel:supplement` |
| `subscription:eligible` | Marks product as sub-eligible | — |
| `bundle:eligible` | Marks product as bundle-eligible | — |
| `new` | "New" badge on product card | — |
| `sale` | "Sale" badge on product card | — |
| `bestseller` | "Best Seller" badge on product card | — |

**Tag parsing in Liquid:**

```liquid
{% assign badge_tag = product.tags | where: "startswith", "badge:" | first %}
{% if badge_tag %}
  {% assign badge_label = badge_tag | remove: "badge:" %}
  <span class="product-badge">{{ badge_label }}</span>
{% endif %}
```

Use `split: ":"` pattern to extract tag values in Liquid.

---

## 8. Complete PDP Data Assembly Checklist

When building a Product Detail Page (PDP), agents must assemble from these sources in order:

| Section | Primary Source | Fallback |
|---|---|---|
| Page `<title>` | `custom.seo_title_override` | `product.title` |
| Meta description | `custom.seo_description_override` | First 155 chars of `product.body_html` stripped |
| Hero H1 | `product.title` | — (required) |
| Hero subheadline | `custom.short_description` | `product.vendor` |
| Gallery | `product.images` | — (required) |
| Price | `variant.price` | `product.price` |
| Strike price | `variant.compare_at_price` | `product.compare_at_price` |
| ATC button label | `custom.sticky_atc_label` | "Add to Cart" |
| ATC subtext | `custom.sticky_atc_subtext` | — (hide if blank) |
| Trust badges | `custom.badge_list` (metaobject list) | — (hide section if blank) |
| Benefits | `custom.benefit_list` | — (hide section if blank) |
| Full description | `product.body_html` | — (required) |
| Ingredients | `custom.ingredient_blocks` (metaobject list) | — (hide section if blank) |
| Guarantee | `custom.guarantee_reference` (metaobject) | `custom.guarantee_headline` + `custom.guarantee_body` |
| FAQs | `custom.faq_reference` (metaobject list) | — (hide section if blank) |
| Comparison | `custom.comparison_reference` (metaobject) | — (hide section if blank) |
| Upsells | `custom.upsell_products` (product list) | — (hide section if blank) |
| Reviews widget | Review app integration | — (see future-integrations-map.md) |

---

## 9. Structured Data (JSON-LD)

Every PDP must output the following schema types:

### Product Schema

```liquid
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": {{ product.title | json }},
  "image": {{ product.featured_image | img_url: '1200x1200' | json }},
  "description": {{ product.description | strip_html | truncate: 500 | json }},
  "sku": {{ product.selected_or_first_available_variant.sku | json }},
  "brand": {
    "@type": "Brand",
    "name": {{ product.vendor | json }}
  },
  "offers": {
    "@type": "Offer",
    "url": {{ shop.url | append: product.url | json }},
    "priceCurrency": {{ cart.currency.iso_code | json }},
    "price": {{ product.selected_or_first_available_variant.price | divided_by: 100.0 | json }},
    "availability": "{% if product.available %}https://schema.org/InStock{% else %}https://schema.org/OutOfStock{% endif %}"
  }
}
</script>
```

### FAQ Schema (when FAQs present)

Output `FAQPage` schema when `custom.faq_reference` is populated. See `/docs/metaobjects-plan.md` Section 5 for Liquid pattern.

---

## 10. Notes for Future Build Agents

- **Never** read `product.description` for above-fold hero copy — use `custom.short_description`.
- `product.body_html` belongs in a collapsible "Full Details" section, not in the hero.
- All variant state changes must be handled client-side via JavaScript reading from the serialized `product` JSON object — not full page reloads.
- The `product.tags` array is the lowest-cost way to drive conditional display without adding metafields — use tags for binary flags (`new`, `bestseller`, `sale`).
- The ATC form `action` must always be `/cart/add` — do not use AJAX-only patterns without a non-JS fallback.
- Test every PDP with a product that has **no metafields set** to validate all fallback logic before launch.
