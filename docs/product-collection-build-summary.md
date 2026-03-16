# Product + Collection Build Summary

**Agent:** Agent 3 — Product + Collection Agent  
**Branch:** `cursor/product-collection-architecture-dc14`  
**Date:** 2026-03-16  
**Status:** Complete — ready for Cart Agent and Tracking Agent integration

---

## Files Created

### Templates (updated from scaffold)

| File | Change |
|------|--------|
| `templates/product.json` | Updated from stub. Adds 4 sections in order: main-product, product-description, product-guarantee, related-products |
| `templates/collection.json` | Updated from stub. Single section: main-collection (contains all collection page regions) |

### Sections (new)

| File | Purpose |
|------|---------|
| `sections/main-product.liquid` | Core product section. Media gallery, product form, variant picker, quantity selector, sticky ATC bar, trust badges, benefits list, subscription toggle placeholder, featured review, urgency text, JSON-LD structured data |
| `sections/product-description.liquid` | Product body HTML, "How It Works" steps, ingredient cards. Accordion or flat mode via schema setting |
| `sections/product-guarantee.liquid` | Guarantee block (metaobject-driven), FAQ accordion (metaobject-driven with FAQ JSON-LD schema), comparison table (metaobject-driven) |
| `sections/related-products.liquid` | Shopify product recommendations (AJAX-loaded), upsell products (from `custom.upsell_products` metafield), cross-sell products (from `custom.cross_sell_products`) |
| `sections/main-collection.liquid` | All-in-one collection section: hero header with background image, breadcrumbs, filter sidebar and drawer, sort toolbar, featured products pinning, product grid with pagination, active filter pills, empty state, SEO bottom content block, CollectionPage JSON-LD |

### Snippets (new)

| File | Purpose | Used By |
|------|---------|---------|
| `snippets/product-card.liquid` | Product card: image (with hover swap), badge, title, rating stars, price, quick-add button | main-collection, related-products, any future section with product grids |
| `snippets/product-media.liquid` | Single media item (image / video / external video / 3D model), or thumbnail variant | main-product gallery |
| `snippets/product-badge.liquid` | Product badge: Sale, Sold Out, or tag-driven custom badge (`badge:` prefix) | product-card, main-product |
| `snippets/variant-picker.liquid` | Variant option selectors (button-style or dropdown). Serializes option state; JS drives live updates | main-product |
| `snippets/quantity-selector.liquid` | Accessible +/- quantity input with min/max constraints | main-product, cart (reusable) |
| `snippets/trust-badges.liquid` | Trust badge strip from `trust_badge` metaobject list | main-product, main-collection hero |
| `snippets/pagination.liquid` | Pagination controls (prev, page numbers, ellipsis, next) with ARIA | main-collection, blog, search |

### JavaScript Assets (new)

| File | Purpose |
|------|---------|
| `assets/product-form.js` | Variant picker state management, price/gallery/ATC sync, URL state (`history.replaceState`), ATC form submission via `fetch()`, sticky ATC bar visibility via `IntersectionObserver`, quick-add handler, product recommendations AJAX loader |
| `assets/media-gallery.js` | Gallery slide navigation (thumbnail click, prev/next arrows, keyboard, swipe), variant image sync |
| `assets/quantity-selector.js` | +/- quantity input with min/max enforcement and button state |
| `assets/collection-filters.js` | Collection filter checkbox changes, sort select, price range (debounced), filter drawer open/close, grid/list view toggle, active filter count badge, accordion initialization (shared) |

### Locales (updated)

| File | Change |
|------|--------|
| `locales/en.default.json` | Added: `products.product.*` extensions, `collection.toolbar.*`, `collection.filters.*`, `collection.empty.*`, `accessibility.close`, `accessibility.yes/no`, gallery navigation strings |

### Documentation (new)

| File | Purpose |
|------|---------|
| `docs/product-collection-build-summary.md` | This file |

---

## Files Modified

| File | Change |
|------|--------|
| `templates/product.json` | Replaced stub with full section map |
| `templates/collection.json` | Replaced stub with full section map |
| `locales/en.default.json` | Extended with product/collection UI strings |

---

## Foundation Files Merged (read-only from other branches)

These files were merged into the feature branch from sibling branches and are **not modified** by this agent:

| Source Branch | Files |
|---------------|-------|
| `cursor/shopify-storefront-architecture-6167` | `docs/architecture.md`, `docs/section-map.md`, `docs/agent-ownership.md`, `docs/build-order.md`, `docs/page-inventory.md`, `docs/theme-structure.md` |
| `cursor/theme-foundation-structure-0870` | All layout, sections, snippets, assets, config, templates from the foundation scaffold |
| `cursor/commerce-data-model-53fd` | `docs/product-data-model.md`, `docs/collection-data-model.md`, `docs/metafields-plan.md`, `docs/metaobjects-plan.md`, `docs/theme-settings-vs-metafields.md`, `docs/future-integrations-map.md` |
| `cursor/storefront-asset-mapping-5190` | `docs/asset-map.md`, `docs/page-reference-map.md`, `docs/missing-assets-checklist.md` |

---

## Data Assumptions

### Product Page

| Assumption | Source | Fallback |
|------------|--------|----------|
| Short description/tagline exists | `product.metafields.custom.short_description` | Vendor name or empty |
| Star rating is manually set until review app goes live | `product.metafields.custom.star_rating_override` | Hide rating block |
| Benefits are a list of text strings | `product.metafields.custom.benefit_list` | Hide section |
| Trust badges are `trust_badge` metaobjects | `product.metafields.custom.badge_list` | Hide section |
| FAQs are `faq_item` metaobjects | `product.metafields.custom.faq_reference` | Hide section |
| Guarantee is a `guarantee_block` metaobject | `product.metafields.custom.guarantee_reference` | Fall back to `custom.guarantee_headline` + `custom.guarantee_body` |
| Ingredients are `ingredient_block` metaobjects | `product.metafields.custom.ingredient_blocks` | Hide section |
| Comparison table is a `comparison_table` metaobject | `product.metafields.custom.comparison_reference` | Hide section |
| Subscription flag is a boolean | `product.metafields.custom.subscription_enabled` | Hide subscription toggle |
| Upsell/cross-sell products are product list metafields | `product.metafields.custom.upsell_products`, `custom.cross_sell_products` | Fall back to Shopify recommendations |
| Products have 1–3 variants max | `product.variants` | Default variant rendered |
| ATC label override is optional | `product.metafields.custom.sticky_atc_label` | "Add to Cart" |
| Urgency text is optional | `product.metafields.custom.atc_urgency_text` | Hide urgency line |

### Collection Page

| Assumption | Source | Fallback |
|------------|--------|----------|
| Collection has a hero image | `collection.image` | Plain background header |
| Hero subheadline is set | `collection.metafields.custom.hero_subheadline` | Fall back to `collection.description` |
| Intro copy is richer than description | `collection.metafields.custom.collection_intro` | Fall back to `collection.description` |
| Featured products are pinned | `collection.metafields.custom.featured_products` | Normal sort order |
| Filters are configured in Shopify Admin → Search & Discovery | `collection.filters` | No filter UI rendered |
| Empty message exists | `collection.metafields.custom.empty_collection_message` | Default string |
| SEO content is set for key collection pages | `collection.metafields.custom.seo_bottom_content` | Hide SEO block |

---

## Missing Assets / Reference Gaps

The following are noted gaps that do not block implementation but should be resolved before production:

| Gap | Impact | Notes |
|-----|--------|-------|
| No actual product images in repo | Low — placeholders render via `image-placeholder` div | Will resolve when merchant uploads products |
| No brand logo SVG | Low — `header.liquid` already handles missing logo | See `docs/asset-map.md` BRD-01 |
| `brand-logo-favicon.png` missing | Low | See `docs/missing-assets-checklist.md` |
| Trust badge icons not uploaded to Shopify Files | Medium — badges show fallback checkmark icon | Must upload SVG/PNG files as Shopify media and reference in metaobjects |
| Guarantee seal image not uploaded | Low — default icon renders | |
| No review app installed | Medium — star rating uses manual override metafields | `product.metafields.custom.star_rating_override` is the placeholder. Remove once app goes live |
| Recharge / Loop subscription widget not integrated | Medium — subscription toggle UI renders as placeholder | Cart Agent or dedicated subscription agent must wire Recharge SDK into `[data-subscription-widget]` |
| Shopify Recommendations section ID | Low | `related-products.liquid` uses `data-section-id` for the recommendations URL. Works correctly in live theme context |
| `Shopify.money_format` not injected | Low — `product-form.js` falls back to `${{amount}}` | Foundation agent should ensure `window.Shopify.money_format` is set in `theme.liquid` or add a `<script>` bridge |
| 3D model viewer (`model-viewer`) not tested | Low | Shopify injects `model-viewer` library; `product-media.liquid` uses native `media_tag` filter |

---

## Integration Points for Cart Agent

### Required Hooks

The Cart Agent **must** listen for the following custom events fired by `product-form.js`:

```javascript
// Fired after successful /cart/add.js call — open cart drawer
document.addEventListener('product:atc-success', (e) => {
  const { variantId, quantity, lineItem } = e.detail;
  // 1. Open cart drawer
  // 2. Re-render cart line items
  // 3. Update cart count badge
});

// Fired from quick-add buttons on product cards and related products
document.addEventListener('product:quick-add', (e) => {
  const { variantId, quantity, lineItem } = e.detail;
  // Same handler as atc-success
});
```

### Event Already Emitted

Both `product:atc-success` and `product:quick-add` also emit `cart:item-added` via `Theme.events.emit('cart:item-added', payload)` for the existing cart badge sync in `theme.js`.

### Sticky ATC

The sticky ATC bar (`[data-sticky-atc]`) submits via the same product form — no special Cart Agent wiring needed. The ATC button click in the sticky bar delegates to `ProductForm._submitForm()`.

### Quantity Selector in Cart Drawer

The `snippets/quantity-selector.liquid` snippet can be reused in cart line items. The Cart Agent must call `window.Theme.initAccordions()` (or re-initialize) after re-rendering cart items if the drawer contains accordions.

The Cart Agent should also reinitialize quantity selectors:
```javascript
document.querySelectorAll('[data-quantity-selector]').forEach(el => {
  // cart drawer re-renders — fire this after DOM update
});
document.dispatchEvent(new CustomEvent('cart:drawer:rendered'));
// quantity-selector.js listens to this event and auto-re-initializes
```

### Upsell Data

Cart upsell products are accessible via:
- `cart.items[0].product.metafields.custom.upsell_products`
- Or via `sections/related-products.liquid`'s upsell section if surfaced there

The Cart Agent can read `custom.upsell_products` on the highest-value cart item to drive in-cart upsells. Product handles are not hardcoded anywhere.

---

## Integration Points for Tracking Agent

### Custom Events Available

All tracking events are clean DOM `CustomEvent` dispatches that the Tracking Agent should map to pixel calls:

| DOM Event | Payload | Map To |
|-----------|---------|--------|
| `product:variant-changed` | `{ variantId, variant, productId }` | `ViewContent` with variant data |
| `product:atc-success` | `{ variantId, quantity, productId, productTitle, price }` | `AddToCart` |
| `product:quick-add` | `{ variantId, quantity }` | `AddToCart` |
| `collection:filtered` | `{ filters, url }` | Custom filter event |
| `collection:sorted` | `{ sortBy, url }` | Custom sort event |
| `product:recommendations:loaded` | `{ container, productId, sectionId }` | `ProductListView` |

### ViewContent on Page Load

The Tracking Agent should fire `ViewContent` on product page load. The product JSON is available at:
```javascript
const productData = JSON.parse(
  document.getElementById('product-json-SECTION_ID')?.textContent
);
```

Or via Liquid in a `<script>` tag using `{{ product | json }}`.

### Pixel Category

For Meta Pixel `ViewContent`, the `pixel_category` is available as:
```liquid
{{ product.metafields.custom.pixel_category.value }}
{{ product.metafields.custom.pixel_content_type.value }}
```

These are set per product in Shopify Admin. The tracking agent should read these when building the `ViewContent` payload.

### Collection ViewCollection Event

The collection page does not yet emit a `collection:viewed` event. The Tracking Agent should either:
1. Fire it directly in `tracking.js` on `DOMContentLoaded` when `template.name == 'collection'`
2. Or add a `data-tracking-collection` attribute to `section-main-collection` and listen for `shopify:section:load`

---

## Cart Agent Hand-off Notes

1. **ATC Form action** is `/cart/add` and always uses `method="POST"` with `form_type=product`. The JS layer intercepts and uses `fetch()` to `/cart/add.js`. If JS fails, the standard POST fallback works.

2. **Sticky ATC bar** (`[data-sticky-atc]`) is built into `main-product.liquid`. It becomes visible via `IntersectionObserver` when the main ATC button scrolls out of view. The Cart Agent does **not** need to manage sticky ATC visibility.

3. **Variant ID** is always in `input[name="id"][data-variant-id]` inside the product form. JS keeps this in sync with variant selection.

4. **Subscribe toggle** (if subscription is enabled) renders a `purchase_type` radio input (`onetime` or `subscribe`). The subscription app (Recharge / Loop) will likely override this entire block via app block injection. The Cart Agent should not depend on `purchase_type` unless coordinated with the subscription integration.

5. **Cart count badge** — `theme.js` already handles this via `Theme.events.on('cart:item-added', ...)`. The Cart Agent only needs to emit `Theme.events.emit('cart:item-added', { count })` after successful cart operations.

6. **Upsell slot** — `sections/related-products.liquid` renders upsells from `custom.upsell_products`. The cart drawer's own upsell section (`section-cart-upsell.liquid`) is owned by the Cart Agent. Both should read from the same metafield source — do not duplicate product data.

---

## Tracking Agent Hand-off Notes

1. **Do not add tracking code to section files.** All product/collection sections fire generic DOM events. The Tracking Agent maps these to pixel/GA4 calls in `tracking.js`.

2. **The product JSON bridge** (`<script type="application/json" id="product-json-SECTION_ID">`) contains the full product object including `tags`, `id`, `variants`, `vendor`, and `product_type`. Use this to build structured pixel payloads without additional Liquid.

3. **Meta Pixel `pixel_category`** metafield (`custom.pixel_category`) is defined in the data model for per-product category overrides. Read it in `tracking.js` after `product:variant-changed` to keep ViewContent in sync with the selected variant.

4. **Collection events** — `collection:filtered` and `collection:sorted` are emitted with filter/sort data. Map these to GA4 `select_item` or custom events as needed.

5. **Product list tracking** — When `product:recommendations:loaded` fires, the recommendations container is populated with product cards. Use the injected product data attributes (`data-product-id` on `.product-card` elements) to build `view_item_list` payloads.

6. **ATC timing** — `product:atc-success` fires after the `/cart/add.js` response is received, not before the request. The `lineItem` in the payload is the Shopify cart line item object with confirmed price, variant, and product data.

---

## Architecture Decisions & Notes

### Why single `main-collection.liquid` instead of split sections?

The collection page has tightly coupled state between the filter sidebar, grid, toolbar, and pagination. Splitting them into separate sections would require complex cross-section communication via JS or URL params. A single section gives one clear `{% paginate %}` tag context and avoids section ordering complexity in the JSON template.

### Why accordion inside sections, not a shared section?

`collection-filters.js` exports `window.Theme.initAccordions()` so any section that needs accordion behavior (product-description, product-guarantee, collection-filters) can call the same initializer. This avoids loading a separate `accordion.js` file.

### Product recommendations AJAX strategy

`related-products.liquid` uses Shopify's native recommendations endpoint (`/recommendations/products?section_id=...`). This requires the `section.id` to be passed as a URL parameter so Shopify can render the section in isolation. The section must be registered in the product template (not inserted ad-hoc) for this to work.

### Sticky ATC implementation

`IntersectionObserver` watches the main ATC button. When it leaves the viewport (user scrolls past it), the sticky bar slides in from the bottom. This is progressive — if JS is disabled, the sticky bar remains hidden and the main ATC button is always visible on the page.

### Subscription placeholder

The subscription toggle renders `<input type="radio" name="purchase_type">` inputs without any subscription-app-specific data. This is intentional. Subscription apps like Recharge inject their own widget and typically override or replace this entire block. The placeholder ensures the UI structure exists for merchant previewing before the app is installed.
