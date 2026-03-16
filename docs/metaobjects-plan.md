# Metaobjects Plan
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** Metaobjects are reusable, structured content entries managed from Shopify Admin. They are used for repeating content blocks that must be editable by non-developers without touching Liquid templates. This document defines every metaobject type, its fields, and where it is consumed.

---

## 1. Why Metaobjects vs. Metafields

| Use This | When |
|---|---|
| **Metafield** | The data is singular and belongs to exactly one product, collection, or page |
| **Metaobject** | The data is a structured content block that may be referenced by multiple products/collections, or that has internal structure (multiple sub-fields) |

Examples:
- A trust badge (icon + label) appears on 5 different products → **Metaobject**
- A guarantee headline applies only to one product → **Metafield**
- A FAQ entry may be shared across PDP and a standalone FAQ page → **Metaobject**

---

## 2. Metaobject Definitions

### 2.1 `faq_item` — FAQ Entry

**Admin type name:** FAQ Item  
**API identifier:** `faq_item`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `question` | `single_line_text_field` | Yes | The question string |
| `answer` | `multi_line_text_field` | Yes | Rich answer text (HTML allowed) |
| `sort_order` | `number_integer` | No | Controls display order; lower = first |
| `category` | `single_line_text_field` | No | Optional grouping tag (e.g. "Shipping", "Product") |

**Referenced by:**
- `product.metafields.custom.faq_reference` (list)
- `page.metafields.custom.schema_faq_reference` (list)

**Usage notes:**
- Render as an accordion component on PDP
- When referenced from a page, output as `application/ld+json` FAQ schema

---

### 2.2 `trust_badge` — Trust Badge

**Admin type name:** Trust Badge  
**API identifier:** `trust_badge`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `label` | `single_line_text_field` | Yes | Badge text, e.g. "Lab Tested" |
| `icon` | `file_reference` | No | SVG or PNG icon (max 64×64 recommended) |
| `icon_alt_text` | `single_line_text_field` | No | Alt text for icon accessibility |
| `tooltip` | `single_line_text_field` | No | Optional hover tooltip copy |

**Referenced by:**
- `product.metafields.custom.badge_list` (list)
- `collection.metafields.custom.badge_list` (list)

**Usage notes:**
- Render as a horizontal icon strip below ATC on PDP
- Render as a strip in collection hero
- Do not hardcode badge labels in Liquid

---

### 2.3 `ingredient_block` — Ingredient / Key Feature Block

**Admin type name:** Ingredient Block  
**API identifier:** `ingredient_block`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `name` | `single_line_text_field` | Yes | Ingredient or feature name |
| `headline` | `single_line_text_field` | No | Short benefit headline for this ingredient |
| `description` | `multi_line_text_field` | Yes | 2–4 sentence description |
| `image` | `file_reference` | No | Optional ingredient image or icon |
| `dosage_note` | `single_line_text_field` | No | e.g. "500mg per serving" |
| `source_url` | `url` | No | Link to study or reference (do not display visibly by default) |

**Referenced by:**
- `product.metafields.custom.ingredient_blocks` (list, add this field to Section 2.1 of metafields-plan.md)

**Usage notes:**
- Render as a card grid or tabbed section on PDP ingredient section
- `source_url` should only be used for `aria-label` or schema markup — not visible link text

---

### 2.4 `comparison_table` — Product Comparison Table

**Admin type name:** Comparison Table  
**API identifier:** `comparison_table`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `headline` | `single_line_text_field` | Yes | Section headline, e.g. "How We Compare" |
| `competitor_name` | `single_line_text_field` | Yes | Generic competitor label (avoid real brand names unless approved) |
| `rows` | `list.metaobject_reference` | Yes | References to `comparison_row` entries |

**Referenced by:**
- `product.metafields.custom.comparison_reference`

---

### 2.5 `comparison_row` — Single Row in Comparison Table

**Admin type name:** Comparison Row  
**API identifier:** `comparison_row`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `feature_label` | `single_line_text_field` | Yes | Feature being compared, e.g. "No Artificial Fillers" |
| `our_value` | `boolean` | Yes | true = checkmark, false = X for our product |
| `competitor_value` | `boolean` | Yes | true = checkmark, false = X for competitor |
| `sort_order` | `number_integer` | No | Display order |

**Referenced by:**
- `comparison_table.fields.rows` (nested reference)

---

### 2.6 `testimonial` — Customer Testimonial

**Admin type name:** Testimonial  
**API identifier:** `testimonial`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `quote` | `multi_line_text_field` | Yes | Full testimonial text |
| `author_name` | `single_line_text_field` | Yes | Customer name |
| `author_location` | `single_line_text_field` | No | e.g. "Austin, TX" |
| `star_rating` | `number_integer` | No | 1–5 stars |
| `avatar_image` | `file_reference` | No | Optional customer photo (use placeholder if none) |
| `verified` | `boolean` | No | Whether to show "Verified Buyer" badge |
| `product_reference` | `product_reference` | No | Which product this testimonial relates to |

**Referenced by:**
- Theme section settings (as a list of metaobject references in homepage/PDP sections)

**Usage notes:**
- Do not use review app data for manual testimonials — these are curated marketing quotes
- Review app data (Okendo, Judge.me, etc.) will populate the separate reviews widget

---

### 2.7 `upsell_offer` — In-Cart or Post-Purchase Upsell

**Admin type name:** Upsell Offer  
**API identifier:** `upsell_offer`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `headline` | `single_line_text_field` | Yes | e.g. "Add This For Just $9 More" |
| `subtext` | `single_line_text_field` | No | Supporting copy |
| `product_reference` | `product_reference` | Yes | The product being upsold |
| `variant_reference` | `product_variant_reference` | No | Specific variant to add (if omitted, default variant is used) |
| `discount_code` | `single_line_text_field` | No | Auto-apply discount code when accepting upsell |
| `badge_label` | `single_line_text_field` | No | e.g. "Most Popular Add-On" |

**Referenced by:**
- Cart template (via theme settings — section picker references this metaobject)

---

### 2.8 `announcement_bar_item` — Announcement Bar Slide

**Admin type name:** Announcement Bar Item  
**API identifier:** `announcement_bar_item`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `message` | `single_line_text_field` | Yes | Announcement text |
| `link_url` | `url` | No | Optional CTA link |
| `link_label` | `single_line_text_field` | No | Link text |
| `active` | `boolean` | Yes | Toggle visibility without deleting entry |

**Referenced by:**
- Header/announcement-bar theme section (list of references in section settings)

---

### 2.9 `guarantee_block` — Money-Back / Quality Guarantee

**Admin type name:** Guarantee Block  
**API identifier:** `guarantee_block`  
**Storefront access:** Required

| Field Key | Type | Required | Notes |
|---|---|---|---|
| `headline` | `single_line_text_field` | Yes | e.g. "30-Day Money-Back Guarantee" |
| `body` | `multi_line_text_field` | Yes | Full guarantee terms/copy |
| `icon` | `file_reference` | No | Guarantee seal/icon |
| `cta_label` | `single_line_text_field` | No | e.g. "View Full Policy" |
| `cta_url` | `url` | No | Link to full policy page |

**Referenced by:**
- `product.metafields.custom.guarantee_reference` (add to metafields-plan.md Section 2.1)
- Can also be referenced from theme settings for a global guarantee section

---

## 3. Admin Creation Order

Metaobjects must be created in this order because some reference others:

1. `faq_item`
2. `trust_badge`
3. `ingredient_block`
4. `comparison_row`
5. `comparison_table` (references `comparison_row`)
6. `testimonial`
7. `upsell_offer`
8. `announcement_bar_item`
9. `guarantee_block`

---

## 4. Admin Setup Checklist

- [ ] Go to **Shopify Admin → Settings → Custom data → Metaobjects**
- [ ] Create each metaobject definition in the order listed in Section 3
- [ ] Set "Storefront access" to **enabled** for all metaobjects
- [ ] Create at least 2–3 sample entries for each type to support template development
- [ ] Assign `faq_item` entries to the primary test product
- [ ] Assign `trust_badge` entries to the primary test product and primary test collection
- [ ] Enable "Display on storefront" in metaobject settings for types that will be queried via the Storefront API

---

## 5. Storefront API Access Notes

If the storefront uses Storefront API (headless or Hydrogen), all metaobjects must have storefront access enabled. For Liquid-based themes, metaobjects are accessed via:

```liquid
{% assign faqs = product.metafields.custom.faq_reference.value %}
{% for faq in faqs %}
  <details>
    <summary>{{ faq.fields.question.value }}</summary>
    <div>{{ faq.fields.answer.value }}</div>
  </details>
{% endfor %}
```

---

## 6. Content Governance Rules

- Metaobject entries are **reusable** — one `trust_badge` entry can be referenced by 10 products. Edit the metaobject entry once to update it everywhere.
- Never duplicate content between a metafield and a metaobject. If it belongs to a single product, use a metafield. If it could apply to more than one, promote it to a metaobject.
- Archive (deactivate via `active` field where available) rather than deleting metaobject entries — deleted entries break references in templates silently.

---

## 7. Notes for Future Build Agents

- **PDP Agent:** Loop over `custom.faq_reference`, `custom.badge_list`, and `custom.ingredient_blocks` metaobject lists. Always null-check before looping (`{% if product.metafields.custom.faq_reference != blank %}`).
- **Cart Agent:** Read `upsell_offer` entries from either a theme section setting or `product.metafields.custom.upsell_products`. Do not hardcode product handles.
- **Homepage Agent:** Pull `testimonial` metaobjects via a section setting that accepts a list of metaobject references — do not hardcode quotes in Liquid or JSON templates.
- **Layout Agent:** The `announcement_bar_item` metaobject drives the header ticker. Read from a theme section setting (list of references). Toggle `active` field to disable without deleting.
