# Future Integrations Map
## tryprivia.com — Shopify Commerce Data Architecture

> **Scope:** This document maps every planned and potential third-party integration, defines what each integration expects from the data model, and specifies which fields must remain flexible to support app installation without requiring template rewrites.

---

## 1. Integration Overview

| Integration | Category | Priority | Status |
|---|---|---|---|
| Meta Pixel (Facebook/Instagram) | Tracking & Ads | P0 — Launch Blocker | Planned |
| Klaviyo | Email Marketing | P0 — Launch Blocker | Planned |
| Review App (Judge.me / Okendo / Yotpo) | Social Proof | P1 | Planned |
| Google Tag Manager | Tag Management | P1 | Planned |
| Google Analytics 4 | Analytics | P1 | Planned |
| Recharge / Loop | Subscriptions | P2 | Future |
| Smile.io / LoyaltyLion | Loyalty & Rewards | P2 | Future |
| Rebuy / Frequently Bought Together | Upsell / Cross-sell | P2 | Future |
| AfterShip | Post-Purchase Tracking | P3 | Future |
| Gorgias | Customer Support | P3 | Future |
| Attentive / Postscript | SMS Marketing | P3 | Future |

---

## 2. Meta Pixel (Facebook & Instagram Ads)

### 2.1 Required Events

| Event | Trigger | Required Data |
|---|---|---|
| `PageView` | Every page load | None (fires automatically) |
| `ViewContent` | Product page load | `content_id`, `content_type`, `content_name`, `value`, `currency` |
| `AddToCart` | ATC button click | `content_id`, `content_type`, `value`, `currency` |
| `InitiateCheckout` | Checkout button click | `num_items`, `value`, `currency` |
| `Purchase` | Order confirmation page | `content_ids`, `value`, `currency`, `num_items` |
| `Search` | Storefront search | `search_string` |

### 2.2 Data Model Requirements

The Pixel event payload must read from live Liquid/JavaScript data — never hardcoded values:

| Payload Field | Source |
|---|---|
| `content_id` | `variant.id` (string) |
| `content_name` | `product.title` |
| `content_type` | `product.metafields.custom.pixel_content_type` → fallback: `"product"` |
| `value` | `variant.price / 100` (converted from cents) |
| `currency` | `cart.currency.iso_code` |
| `content_category` | `product.metafields.custom.pixel_category` → fallback: `product.product_type` |

### 2.3 Implementation Requirements

- Pixel Base Code must be injected via **theme settings app block** or Google Tag Manager — never hardcoded in `theme.liquid`
- Pixel ID must live in **theme settings** (`settings.meta_pixel_id`) — do not hardcode the ID string
- All `fbq()` event calls must be wrapped in a null-check: `if (window.fbq) { fbq(...) }`
- Use **Conversions API (CAPI)** for server-side event sending — do not rely on browser-only pixel for purchase events
- Reserve `product.metafields.custom.pixel_category` and `custom.pixel_content_type` for per-product overrides

### 2.4 Fields to Keep Flexible

- Pixel ID → theme setting
- Event category strings → product metafield, not hardcoded
- Value calculation logic → always derived from live price, never hardcoded amounts

---

## 3. Klaviyo — Email Marketing

### 3.1 Required Data Points

Klaviyo tracks customer behavior and enriches profiles with product data. The data model must support:

| Klaviyo Feature | Required Data |
|---|---|
| Browse Abandonment | `product.title`, `product.url`, `product.featured_image`, `variant.price` |
| Abandoned Cart | Cart line items with title, image, price, variant ID, URL |
| Post-Purchase Flow | Order ID, product list, total, customer email |
| Back-in-Stock | `variant.id`, `product.handle`, `product.title` |
| Welcome Series | Customer first name, email |
| Review Request | Order ID, product references, purchase date |

### 3.2 Implementation Requirements

- Install Klaviyo app from Shopify App Store — do not manually embed JS snippets
- Klaviyo's app block will handle `identify()` and `track()` calls automatically
- The `klaviyo` metafield namespace is reserved — do not create custom fields under it
- Product feed must be enabled in Klaviyo to support browse abandonment (enabled in Klaviyo settings, not in theme)

### 3.3 Product Data for Klaviyo Feed

Klaviyo's product feed reads from Shopify's native product catalog. Ensure these native fields are well-populated:
- `product.title` — used in email subject lines
- `product.featured_image` — used in email product images
- `product.price` — used in email pricing
- `product.url` — used in email CTA buttons
- `product.body_html` — stripped and used as description in feed

**Do not** rely on metafields for Klaviyo email content unless using custom Klaviyo templates with API reads.

---

## 4. Review App (Judge.me / Okendo / Yotpo)

### 4.1 Data Flow

```
Customer purchases
  → Review request email sent (triggered by Klaviyo or review app)
  → Customer submits review
  → Review app stores review data
  → Review app writes aggregate data to product metafields (reserved namespace)
  → Theme reads from review app widget OR from metafields for aggregate display
```

### 4.2 Reserved Metafield Namespace

The `reviews` namespace is reserved for review app writes:

| Key | Type | Written By | Read By |
|---|---|---|---|
| `reviews.rating` | `number_decimal` | Review app | PDP star rating display |
| `reviews.rating_count` | `number_integer` | Review app | PDP review count display |

**Until the review app is live:** use `custom.star_rating_override` and `custom.review_count_override` as manual placeholders. Remove these overrides and switch to `reviews.*` reads once the app populates data.

### 4.3 Implementation Pattern

```liquid
{% comment %} Prefer app data; fall back to manual override {% endcomment %}
{% assign rating = product.metafields.reviews.rating.value %}
{% assign rating_count = product.metafields.reviews.rating_count.value %}

{% if rating == blank %}
  {% assign rating = product.metafields.custom.star_rating_override.value %}
  {% assign rating_count = product.metafields.custom.review_count_override.value %}
{% endif %}

{% if rating != blank and rating > 0 %}
  <div class="star-rating" aria-label="{{ rating }} out of 5 stars">
    {% comment %} Render stars {% endcomment %}
  </div>
  <span>({{ rating_count }} reviews)</span>
{% endif %}
```

### 4.4 Review Widget Placement

- Install the review app widget via an **app block** in the PDP section schema — not as hardcoded Liquid
- The app block is toggled via section settings (`reviews_widget_enabled`)
- Do not replicate the widget functionality manually in Liquid

---

## 5. Google Tag Manager (GTM)

### 5.1 GTM as the Integration Layer

GTM should be used as the single container for all tracking pixels that don't have native Shopify app integrations:
- Google Analytics 4 (GA4)
- TikTok Pixel
- Pinterest Tag
- Bing/Microsoft Ads
- Any custom conversion tracking

### 5.2 Data Layer Requirements

A `dataLayer` push must be made on key events. The data layer must receive structured product data:

```javascript
// On product page load
window.dataLayer = window.dataLayer || [];
dataLayer.push({
  event: 'view_item',
  ecommerce: {
    currency: {{ cart.currency.iso_code | json }},
    value: {{ product.selected_or_first_available_variant.price | divided_by: 100.0 }},
    items: [{
      item_id: {{ product.selected_or_first_available_variant.sku | json }},
      item_name: {{ product.title | json }},
      item_category: {{ product.product_type | json }},
      price: {{ product.selected_or_first_available_variant.price | divided_by: 100.0 }},
      quantity: 1
    }]
  }
});
```

### 5.3 GTM Container ID

GTM Container ID must live in **theme settings** (`settings.gtm_container_id`). Never hardcode the `GTM-XXXXXX` string in `theme.liquid`.

---

## 6. Subscription App (Recharge / Loop)

### 6.1 Data Model Requirements

When a subscription app is installed, it expects:

| App Need | Data Model Provision |
|---|---|
| Subscription-eligible products | `custom.subscription_enabled` metafield = `true` |
| Subscribe discount percentage | `custom.subscription_discount_pct` metafield |
| Subscription-eligible product pool | Tag `subscription:eligible` on products |
| Variant-level subscription pricing | `variant.metafields.custom.variant_subscription_price` |

### 6.2 ATC Form Preparation

The ATC form must be written to support subscription app injection:

```liquid
<form method="post" action="/cart/add" id="product-form">
  <input type="hidden" name="id" value="{{ variant.id }}">
  <input type="hidden" name="quantity" value="1">
  
  {% comment %}
    Subscription apps (Recharge, Loop) inject their own fields here.
    Leave a clearly-marked placeholder div for app injection:
  {% endcomment %}
  <div id="subscription-widget-placeholder" 
       data-product-id="{{ product.id }}"
       data-variant-id="{{ variant.id }}"
       data-subscription-enabled="{{ product.metafields.custom.subscription_enabled.value }}">
  </div>
  
  <button type="submit">
    {{ product.metafields.custom.sticky_atc_label.value | default: 'Add to Cart' }}
  </button>
</form>
```

### 6.3 Reserved Namespace

The `subscription` namespace is reserved for subscription app writes. Do not create custom fields under it.

---

## 7. Loyalty App (Smile.io / LoyaltyLion)

### 7.1 Data Model Touchpoints

| Feature | Where It Appears | Data Needed |
|---|---|---|
| Points balance display | Header / account page | Customer metafields (app-written) |
| Points-per-purchase | PDP (below ATC) | Product point value (app-calculated) |
| Referral widget | Dedicated page | Customer email, referral URL |
| Rewards redemption | Cart page | Loyalty discount codes |

### 7.2 Theme Preparation

- Reserve a `div` with `id="loyalty-widget"` in the header for points balance display
- Reserve a `div` with `id="loyalty-pdp-widget"` below the ATC form on PDP
- The `loyalty` metafield namespace is reserved for app writes
- Do not attempt to manually calculate or display loyalty points in Liquid

---

## 8. Upsell / Cross-sell App (Rebuy)

### 8.1 Manual vs. App-Driven Upsells

| Phase | Method | Source |
|---|---|---|
| Pre-app launch | Manual metafield references | `custom.upsell_products`, `custom.cross_sell_products` |
| Post-app install | App-driven recommendations | Rebuy widget (app block in section) |

### 8.2 Transition Path

When Rebuy (or similar) is installed:
1. Add the Rebuy app block to the cart section and PDP section
2. Disable the manual `show_upsells` section setting
3. Do not delete `custom.upsell_products` metafields — they become fallback data if the app is uninstalled

### 8.3 Data Model Support for Rebuy

Rebuy reads from native Shopify product data and its own ML model. Ensure:
- `product.tags` are consistent (Rebuy uses tags for recommendation logic)
- `product.product_type` is consistent
- `custom.upsell_products` can be passed to Rebuy as "pinned" recommendations via their API

---

## 9. Post-Purchase Tracking (AfterShip)

### 9.1 Requirements

AfterShip requires:
- Order confirmation page access (Shopify Plus custom checkout, or the `order-status.liquid` additional scripts)
- No data model changes needed — reads from native Shopify order data
- Tracking page can be linked from transactional emails (Klaviyo handles this)

---

## 10. SMS Marketing (Attentive / Postscript)

### 10.1 Integration Points

| Feature | Placement | Notes |
|---|---|---|
| SMS opt-in popup | Global (app block) | No data model changes |
| Footer SMS signup | Footer section | Use section setting for keyword/list ID |
| Cart SMS opt-in | Cart page | App block in cart section |
| Abandoned cart SMS | Triggered from Shopify order data | No theme changes needed |

### 10.2 Theme Preparation

- Reserve a `div` with `id="sms-signup-footer"` in the footer section for the signup widget
- SMS list ID and keyword must live in **section settings**, not hardcoded

---

## 11. Fields That Must Remain Flexible for App Integration

These fields must never be hardcoded because an app may need to read or override them:

| Field | Reason |
|---|---|
| ATC button form `action` | Subscription apps may change to `/cart/add` with extra params |
| Price display | Subscription apps show alternate pricing |
| Product ID / Variant ID | Required by all tracking and subscription apps |
| Customer email | Klaviyo and Attentive identify calls |
| Cart line item data | Upsell apps manipulate cart items |
| Order confirmation data | Post-purchase apps read from order status page |
| Review star rating + count | Will be replaced by review app data |

---

## 12. Admin Setup Checklist for Integrations

### Phase 1 — Launch (P0)
- [ ] Install Meta Pixel via Shopify's Facebook & Instagram channel app (not manual script)
- [ ] Add Meta Pixel ID to theme settings
- [ ] Install Klaviyo app and connect to Shopify store
- [ ] Enable Klaviyo product feed
- [ ] Configure Klaviyo back-in-stock, abandoned cart, and post-purchase flows
- [ ] Install GTM and add Container ID to theme settings
- [ ] Set up GA4 property and connect via GTM

### Phase 2 — Post-Launch
- [ ] Install review app (evaluate Judge.me vs. Okendo based on budget)
- [ ] Enable review request emails in review app
- [ ] Remove `custom.star_rating_override` metafield reads once app populates `reviews.*`
- [ ] Install Rebuy for upsells; configure product recommendations

### Phase 3 — Growth
- [ ] Evaluate subscription app (Recharge vs. Loop) and install
- [ ] Install loyalty app and configure points program
- [ ] Install SMS marketing app and configure opt-in placements

---

## 13. Critical Rules for Future Build Agents

### What Not to Hardcode

1. **Pixel IDs and tracking IDs** — always read from theme settings
2. **API keys** — never in Liquid or JS; always in theme settings or Shopify app blocks
3. **Product handles** — use `product.handle` from Liquid context, never string literals
4. **Price values** — always derive from `variant.price` in cents via Liquid, never raw numbers in JS
5. **Currency codes** — always read from `cart.currency.iso_code`
6. **ATC form action URL** — always `/cart/add`; let apps inject their params
7. **Review counts and ratings** — always read from `reviews.*` namespace or override metafields; never hardcoded
8. **Discount codes** — always read from `upsell_offer` metaobject; never string literals in Liquid

### What Data Must Remain Configurable

1. **Meta Pixel ID** — `settings.meta_pixel_id` (theme setting)
2. **GTM Container ID** — `settings.gtm_container_id` (theme setting)
3. **Klaviyo public API key** — managed by Klaviyo app block, not theme setting
4. **Subscription eligibility** — `custom.subscription_enabled` per product
5. **Subscription discount** — `custom.subscription_discount_pct` per product
6. **Upsell product list** — `custom.upsell_products` per product
7. **Review app widget visibility** — section setting `reviews_widget_enabled`
8. **All button labels** — section settings or product metafields

### Which Fields Future Agents Should Read From

| Agent | Primary Data Sources |
|---|---|
| PDP Agent | `product.*`, `variant.*`, `product.metafields.custom.*`, metaobject references |
| Cart Agent | `cart.*`, `cart.items[].product.metafields.custom.upsell_products` |
| Homepage Agent | `collection.products` (for `homepage-featured`), `testimonial` metaobjects via section settings |
| Layout/Header Agent | Theme settings, `announcement_bar_item` metaobjects via section settings |
| SEO Agent | `custom.seo_title_override`, `custom.seo_description_override`, native fields as fallbacks |
| Tracking Agent | `product.metafields.custom.pixel_*`, `variant.id`, `variant.price`, `cart.currency.iso_code`, `settings.meta_pixel_id`, `settings.gtm_container_id` |
| Review Agent | `product.metafields.reviews.*` (app-written), fallback to `custom.star_rating_override` |
| Subscription Agent | `custom.subscription_enabled`, `custom.subscription_discount_pct`, `variant.metafields.custom.variant_subscription_price` |
