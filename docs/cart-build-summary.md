# Cart Build Summary
**Agent:** Cart + Conversion Agent (Agent 4)
**Branch:** `cursor/cart-conversion-experience-9497`
**Date:** 2026-03-16

---

## Overview

This document describes the complete cart and pre-checkout conversion experience built for the tryprivia.com Shopify theme rebuild. The implementation covers a cart drawer (primary UX), a full cart page, conversion-supportive trust UI, a free shipping progress indicator, and clear extension points for future upsell, analytics, and app integrations.

---

## Files Created

### Assets
| File | Purpose |
|------|---------|
| `assets/cart.js` | All cart JavaScript: CartDrawer, CartItems, CartNote, QuantityInput, ShippingProgressBar web components. Handles AJAX cart mutations, Section Rendering API re-renders, and custom event dispatch. |
| `assets/cart.css` | Complete cart stylesheet. CSS custom properties, cart drawer, cart page, line items, quantity stepper, shipping bar, trust badges, responsive layout. |
| `assets/base.css` | Theme base/reset styles shared across all pages. |

### Sections
| File | Purpose |
|------|---------|
| `sections/cart-drawer.liquid` | Cart drawer component (slide-in panel). Always present in the DOM via layout/theme.liquid. Re-rendered via Section Rendering API. |
| `sections/cart-icon-bubble.liquid` | Cart header icon with item count badge. Rendered as a section so it can be re-rendered after cart mutations. |
| `sections/main-cart-items.liquid` | Cart page left column: form, line items, upsell slot, order note. |
| `sections/main-cart-footer.liquid` | Cart page right column: order summary, subtotal, checkout CTA, trust badges. |

### Snippets
| File | Purpose |
|------|---------|
| `snippets/cart-line-item.liquid` | Reusable line item component for both drawer and page contexts. Includes image, title, variant, properties, discounts, quantity stepper, remove button, and per-line error. |
| `snippets/cart-free-shipping-bar.liquid` | Free shipping progress bar. Configurable threshold via theme settings. |
| `snippets/cart-trust-badges.liquid` | Trust/reassurance badges (secure checkout, guarantee, instant access, rating). Configurable via theme settings. |
| `snippets/cart-upsell-placeholder.liquid` | Upsell/cross-sell extension point. Empty by default; structured for native Liquid or app-based injection. |
| `snippets/cart-icon-bubble.liquid` | Inner cart icon markup used inside the `cart-icon-bubble` section. |
| `snippets/icon-lock.liquid` | SVG icon |
| `snippets/icon-shield.liquid` | SVG icon |
| `snippets/icon-bolt.liquid` | SVG icon |
| `snippets/icon-star.liquid` | SVG icon |
| `snippets/icon-truck.liquid` | SVG icon |
| `snippets/icon-checkmark.liquid` | SVG icon |
| `snippets/icon-close.liquid` | SVG icon |
| `snippets/icon-cart.liquid` | SVG icon |
| `snippets/icon-tag.liquid` | SVG icon |
| `snippets/icon-box.liquid` | SVG icon (product placeholder) |

### Templates
| File | Purpose |
|------|---------|
| `templates/cart.json` | Cart page template referencing `main-cart-items` and `main-cart-footer` sections. |
| `templates/index.json` | Minimal homepage template stub for other agents to populate. |

### Layout
| File | Purpose |
|------|---------|
| `layout/theme.liquid` | Main theme layout. Includes base styles, cart styles, cart drawer section, cart JS, and clear injection comments for Header Agent, Footer Agent, and Tracking Agent. |

### Config
| File | Purpose |
|------|---------|
| `config/settings_schema.json` | Theme settings schema covering Colors, Typography, Cart behavior, and Trust Badge text. |
| `config/settings_data.json` | Default values for all theme settings. |

### Locales
| File | Purpose |
|------|---------|
| `locales/en.default.json` | All English UI strings for cart, accessibility labels, and trust copy. |

### Docs
| File | Purpose |
|------|---------|
| `docs/cart-build-summary.md` | This document. |

---

## Files Modified

No existing files were modified. This is a greenfield build on an otherwise empty repository.

---

## Architecture Decisions & Assumptions

### Cart Type: Drawer (default)
The cart defaults to a **slide-in drawer** pattern (`settings.cart_type = 'drawer'`). The cart page at `/cart` is also fully built and accessible as a fallback (linked via "View full cart" in the drawer). The setting can be toggled to `'page'` in Theme Settings, in which case the add-to-cart forms navigate to `/cart` instead.

### Section Rendering API
After every cart mutation (quantity change, remove, add-to-cart), the implementation uses Shopify's [Section Rendering API](https://shopify.dev/docs/api/section-rendering) to re-fetch and re-render `cart-drawer` and `cart-icon-bubble` sections. This eliminates the need for client-side HTML templating libraries and keeps rendering logic in Liquid where it belongs.

Re-rendered section IDs:
- `cart-drawer`
- `cart-icon-bubble`
- `main-cart-items` (cart page only)
- `main-cart-footer` (cart page only)

### Web Components
JavaScript is structured as native [Web Components](https://developer.mozilla.org/en-US/docs/Web/Web_Components) (`customElements.define`). This is the same approach used by Shopify's Dawn theme and provides:
- No framework dependency
- Progressive enhancement
- Clean separation of concerns
- Easy extensibility

Custom elements:
- `<cart-drawer>` — drawer open/close/focus management
- `<cart-items>` — quantity change + item remove + section re-render
- `<cart-remove-button>` — delegates to parent `<cart-items>`
- `<cart-note>` — debounced note save
- `<quantity-input>` — stepper +/- with validation
- `<shipping-progress-bar>` — listens for `privia:cart:updated` to live-update

### Free Shipping Threshold
Configured via `settings.free_shipping_threshold` (value in cents, e.g. `7500` = $75). Set to `0` to disable the bar entirely. The bar is rendered in both the drawer and cart page. After any cart update, the shipping bar web component updates itself client-side without requiring a full section re-render.

### Cart Note
Disabled by default (`settings.cart_note_enabled = false`) as it is not typical for digital/game products. Enable via Theme Settings → Cart.

### Trust Badges
All four badge texts are configurable in Theme Settings → Trust Badges. Icons are inline SVG. Badges appear in the drawer footer and the cart page sidebar.

### CSS Architecture
Styles use CSS custom properties (variables) that cascade from theme settings. Cart styles are scoped in `cart.css`, loaded globally (since the cart drawer is always in the DOM). Color tokens can be overridden at the `:root` level by the theme settings injection block in `layout/theme.liquid`.

### Tryprivia.com Product Assumptions
- Products are likely digital (trivia packs, game bundles). "Instant Access" trust badge reflects this.
- No physical shipping calculation needed, but the free shipping bar threshold is configurable and can be hidden.
- No subscription or recurring order logic implemented; the cart is standard one-time purchase.
- No complex bundle builder or product configurator — those would be handled by the Product Agent.

---

## Product Agent Dependencies

The following hooks require coordination with the Product Agent:

| Dependency | Details |
|-----------|---------|
| Add-to-cart form | Product pages must render `<form action="/cart/add" method="post">` with a `<button type="submit">`. `cart.js` intercepts this submit event globally to trigger drawer open. The form must have `action*="/cart/add"` for the selector to match. |
| Variant selection | When a variant is selected, the add-to-cart button should update. Cart line items will display `item.variant.title` automatically when `product.has_only_default_variant` is false. |
| Cart upsell metafield | If native upsells are implemented, the Product Agent should define a `custom.cart_upsell_product` metafield of type `product_reference`. The upsell placeholder snippet contains commented code showing how to render it. |
| Product images | The line item image uses `item.image | image_url: width: 160`. Products should have images assigned. A placeholder box icon renders if no image exists. |

---

## Future Tracking / Event Hooks

All cart interactions dispatch **namespaced custom events** on `document`. These are intentionally decoupled from any pixel or analytics logic. The Tracking Agent should listen to these events in a separate file and **never modify `cart.js`**.

| Event | Payload | When |
|-------|---------|------|
| `privia:cart:item_added` | `{ item, cart }` | After successful add-to-cart |
| `privia:cart:item_removed` | `{ key, cart }` | After item removed |
| `privia:cart:quantity_changed` | `{ key, quantity, cart }` | After quantity updated |
| `privia:cart:updated` | `{ cart }` | After any cart mutation |
| `privia:cart:drawer_opened` | `{}` | When cart drawer opens |
| `privia:cart:drawer_closed` | `{}` | When cart drawer closes |
| `privia:cart:note_updated` | `{ note }` | After cart note saved |

Example listener pattern (for Tracking Agent):
```javascript
// assets/analytics.js (Tracking Agent file — do NOT add to cart.js)
document.addEventListener('privia:cart:item_added', ({ detail: { item, cart } }) => {
  // Push to dataLayer / Meta Pixel / GA4 etc.
  dataLayer?.push({ event: 'add_to_cart', ecommerce: { ... } });
});
```

There is also an injection comment in `layout/theme.liquid`:
```html
<!-- analytics-scripts:inject -->
```
The Tracking Agent should insert pixel `<script>` tags at this location.

---

## Future Upsell / Cross-sell Hooks

### App-based (recommended)
Apps such as Rebuy, Frequently Bought Together, or CartHook can inject content by targeting:
- `[data-cart-upsell-inject]` — empty `<div>` inside `snippets/cart-upsell-placeholder.liquid`

The `[data-cart-upsell-product-ids]` attribute on the wrapper `<div>` is populated with a comma-separated list of product IDs currently in the cart. This is refreshed after every cart update by `cart.js:CartItems.refreshUpsellProductIds()`.

Apps can also listen for `privia:cart:updated` to trigger recommendation refreshes.

### Native (future Liquid)
A commented-out block in `snippets/cart-upsell-placeholder.liquid` shows the native pattern:
1. Define a `custom.cart_upsell_product` metafield on the product.
2. Render the upsell product card with a direct add-to-cart form.

### Recommendations API
```javascript
// Future: fetch via Shopify Recommendations API
fetch(`/recommendations/products.json?product_id=${productId}&limit=3&intent=cart`)
  .then(r => r.json())
  .then(({ products }) => renderUpsells(products));
```
This pattern can hook into the `privia:cart:updated` event and inject into `[data-cart-upsell-inject]`.

### Payment Info Injection
The cart page summary column contains:
```html
<div data-cart-payment-info-inject></div>
```
This is the intended injection point for Shop Pay instalment banners, Afterpay/Klarna messaging, or custom payment trust copy.

---

## Integration Notes for Other Agents

### Header Agent
- The cart icon is rendered via `{%- section 'cart-icon-bubble' -%}` in `layout/theme.liquid`.
- The cart icon must retain `id="cart-icon-bubble"` for `cart.js` to wire the drawer open behavior.
- The Header Agent can replace the minimal placeholder header but must keep the cart icon section reference.

### Footer Agent
- Footer placeholder in `layout/theme.liquid` is marked with a comment. Replace freely.

### Tracking Agent
- Do **not** modify `cart.js`. Listen to the `privia:cart:*` events in a separate file.
- Inject pixel scripts at the `<!-- analytics-scripts:inject -->` comment in `layout/theme.liquid`.

### Product Agent
- Ensure product add-to-cart forms use `action="/cart/add"` (Shopify default).
- If quick-add buttons are implemented, dispatch or trigger the same form submit so cart.js intercepts correctly.
- Leave `data-product-id` and `data-variant-id` attributes on product form elements for potential analytics use.

---

## Theme Settings Reference (Cart-related)

| Setting ID | Type | Default | Description |
|-----------|------|---------|-------------|
| `cart_type` | select | `drawer` | Drawer or page |
| `free_shipping_threshold` | number | `7500` | Cents (0 = hide bar) |
| `free_shipping_message` | text | `"You're eligible for FREE shipping!"` | Reached state message |
| `free_shipping_progress_message` | text | `"Add [amount] more for FREE shipping"` | Use `[amount]` as placeholder |
| `cart_note_enabled` | checkbox | `false` | Show order note textarea |
| `cart_upsell_enabled` | checkbox | `true` | Render upsell placeholder zone |
| `trust_badges_enabled` | checkbox | `true` | Show/hide all trust badges |
| `trust_badge_1_text` | text | `"Secure Checkout"` | Badge 1 label |
| `trust_badge_2_text` | text | `"Money-Back Guarantee"` | Badge 2 label |
| `trust_badge_3_text` | text | `"Instant Access"` | Badge 3 label |
| `trust_badge_4_text` | text | `"5-Star Rated"` | Badge 4 label |
