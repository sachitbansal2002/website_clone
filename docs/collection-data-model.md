# Collection Data Model
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** This document defines the data model for Shopify collections on tryprivia.com — including collection types, native fields, metafields, sorting rules, and how the collection page template should assemble its content.

---

## 1. Collection Architecture Overview

Collections serve three distinct roles on tryprivia.com:

| Role | Type | Example Handle | Visible in Nav? |
|---|---|---|---|
| **Primary Shop** | Manual or Smart | `all-products`, `shop-all` | Yes |
| **Product Category** | Smart (tag-based) | `supplements`, `topicals` | Yes |
| **Marketing / Campaign** | Manual | `best-sellers`, `new-arrivals`, `bundles` | Conditional |
| **Internal / System** | Manual (hidden) | `upsell-products`, `homepage-featured` | No |

---

## 2. Collection Types

### 2.1 Smart Collections (Automated)

Use automated conditions to populate products. Prefer tag-based rules for flexibility:

| Collection | Rule |
|---|---|
| Best Sellers | Tag `bestseller` |
| New Arrivals | Tag `new` |
| Sale | Tag `sale` |
| Supplements | Product Type = `Supplement` |
| Topicals | Product Type = `Topical` |
| Bundles | Product Type = `Bundle` |
| Subscription Products | Tag `subscription:eligible` |

### 2.2 Manual Collections

These must be curated by a merchant and cannot be automated:

| Collection | Purpose |
|---|---|
| `homepage-featured` | Drives the featured products section on homepage |
| `upsell-products` | Products available as in-cart upsells (fallback pool) |
| `bundle-components` | Component products that can be part of bundles |

**Do not expose internal collections (those without a nav link) in any sitemap or navigation.**

---

## 3. Native Shopify Collection Fields

| Field | Used For | Notes |
|---|---|---|
| `collection.title` | Page `<h1>`, browser tab, OG title | Keep short (< 40 chars) |
| `collection.description` | Above-product intro paragraph | Write as plain text; HTML is supported |
| `collection.image` | Collection hero background or thumbnail | Min 1200×600px |
| `collection.handle` | URL slug, reference by other templates | Do not change after launch |
| `collection.products_count` | "Showing X products" label | Live count |
| `collection.url` | Canonical URL | Use `| within: collection` on product URLs |

---

## 4. Collection Metafields

All defined in `/docs/metafields-plan.md` Section 3. Summary:

| Key | Type | Purpose |
|---|---|---|
| `custom.hero_subheadline` | `single_line_text_field` | Secondary hero line |
| `custom.collection_intro` | `multi_line_text_field` | Introductory paragraph (replaces `collection.description` for styled copy) |
| `custom.filter_badge_label` | `single_line_text_field` | Badge/pill text for this collection in nav |
| `custom.seo_bottom_content` | `multi_line_text_field` | SEO text block at page bottom |
| `custom.badge_list` | `list.metaobject_reference` | Collection-level trust badge strip |
| `custom.featured_products` | `list.product_reference` | Manually pinned products (shown first in grid) |
| `custom.empty_collection_message` | `single_line_text_field` | Message when collection has 0 products |

---

## 5. Product Grid Assembly

### 5.1 Sort Order

Default sort order for each collection type:

| Collection Type | Default Sort |
|---|---|
| Best Sellers | Manual (merchant-curated order) |
| New Arrivals | Date added, newest first |
| Sale | Price, ascending |
| Category collections | Manual |
| Search results | Relevance |

### 5.2 Featured Products Pinning

When `custom.featured_products` is populated:
1. Render featured products first in the grid (in the order they appear in the metafield list)
2. Follow with the remaining collection products
3. De-duplicate — if a featured product also appears in the natural collection list, it should only appear once

```liquid
{% assign featured = collection.metafields.custom.featured_products.value %}
{% assign shown_ids = "" %}

{% if featured != blank %}
  {% for product in featured %}
    {% render 'product-card', product: product %}
    {% assign shown_ids = shown_ids | append: product.id | append: "," %}
  {% endfor %}
{% endif %}

{% for product in collection.products %}
  {% unless shown_ids contains product.id %}
    {% render 'product-card', product: product %}
  {% endunless %}
{% endfor %}
```

### 5.3 Product Card Required Fields

Every product card in a collection grid must render:

| Element | Source | Notes |
|---|---|---|
| Product image | `product.featured_image` | Crop: center, size: 600×600 |
| Product title | `product.title` | Truncate at 60 chars |
| Price | `product.price` | Use `money` filter |
| Compare-at price | `product.compare_at_price` | Show strike-through if > price |
| Badge label | `product.tags` (parse `badge:` prefix) | Show first matching badge tag |
| ATC button | Variant ID form | Default variant; disable if unavailable |
| Vendor | `product.vendor` | Optional, show if brand display is needed |

---

## 6. Filtering & Faceted Search

### 6.1 Storefront Filter Setup

Filters should be defined in **Shopify Admin → Navigation → Search & discovery → Filters**. Recommended filters:

| Filter | Source | Type |
|---|---|---|
| Product Type | `product.product_type` | List |
| Goal / Use Case | Tag prefix `goal:` | List |
| Price Range | `product.price` | Range |
| Availability | `product.available` | Boolean |

### 6.2 Liquid Filter Rendering

Use `collection.filters` when available (Online Store 2.0 themes). Never hardcode filter option values in Liquid — they must be dynamic.

```liquid
{% for filter in collection.filters %}
  <details class="filter-group">
    <summary>{{ filter.label }}</summary>
    {% for value in filter.values %}
      <label>
        <input type="checkbox"
          name="{{ value.param_name }}"
          value="{{ value.value }}"
          {% if value.active %}checked{% endif %}>
        {{ value.label }} ({{ value.count }})
      </label>
    {% endfor %}
  </details>
{% endfor %}
```

---

## 7. Pagination

- Use cursor-based pagination via `paginate` tag
- Default page size: **12 products** (adjustable via theme settings — do not hardcode)
- Support infinite scroll or "Load More" as a JavaScript enhancement over server-side pagination

```liquid
{% paginate collection.products by section.settings.products_per_page %}
  {% for product in collection.products %}
    {% render 'product-card', product: product %}
  {% endfor %}
  {{ paginate | default_pagination }}
{% endpaginate %}
```

---

## 8. SEO Content Placement

| Content | Placement | Source |
|---|---|---|
| Collection `<title>` | `<head>` | `collection.title` + store name |
| Meta description | `<head>` | First 155 chars of `collection.description` |
| H1 | Above hero | `collection.title` |
| Intro paragraph | Below H1 | `custom.collection_intro` → fallback: `collection.description` |
| SEO text block | Bottom of page (below grid) | `custom.seo_bottom_content` |
| Canonical URL | `<head>` | `collection.url` |

---

## 9. Collection Structured Data

Output `CollectionPage` schema on all collection pages:

```liquid
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": {{ collection.title | json }},
  "description": {{ collection.description | strip_html | truncate: 300 | json }},
  "url": {{ shop.url | append: collection.url | json }}
}
</script>
```

---

## 10. Internal Collection Governance

| Rule | Description |
|---|---|
| Handle stability | Never change a collection handle after it has been linked from a template, email, or ad |
| Internal collections | Prefix handles with `_` or use `hidden-` prefix to clearly distinguish from nav collections |
| Deletion policy | Archive products before deleting a collection; deleted collections return 404s for any saved/bookmarked URLs |
| Product count | Collections with 0 products should show `custom.empty_collection_message` — never a broken layout |

---

## 11. Notes for Future Build Agents

- **Collection Page Agent:** Use `custom.collection_intro` for the styled intro paragraph. Fall back to `collection.description`. Do not use the native description field directly if the metafield is set.
- **Homepage Agent:** The `homepage-featured` collection is the data source for featured products on the home page. Do not hardcode product handles — read `collection.products` for this collection.
- **Navigation Agent:** Use `custom.filter_badge_label` to display badge pills next to nav links (e.g., "NEW" or "SALE").
- **Search/Filter Agent:** Never hardcode filter option values. All filter data must come from `collection.filters` at render time.
- **SEO Agent:** `custom.seo_bottom_content` must be rendered below the product grid but above the footer, in a visually subdued style. It exists for crawlers, not conversion — do not put it above the fold.
