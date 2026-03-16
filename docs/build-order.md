# Dependency Roadmap & Build Order

## Shopify Storefront Rebuild — tryprivia.com

This document defines the execution sequence for all agents. It identifies dependencies, parallelization opportunities, and acceptance criteria for each phase.

---

## Build Phases Overview

```
Phase 0: Scaffold          ──────────────────────────►
Phase 1: Foundation         ──────────────────────►
Phase 2: Core Commerce        ════════════════════════► (parallel)
Phase 3: Content Pages          ══════════════════════► (parallel)
Phase 4: Integration              ════════════════════► (parallel)
Phase 5: Polish & QA                 ─────────────────►
```

---

## Phase 0: Scaffold

**Agent:** Scaffold Agent
**Duration estimate:** 1 session
**Depends on:** Nothing
**Blocks:** Everything

### Tasks
1. Create complete folder structure per `/docs/theme-structure.md`.
2. Create all skeleton files (layouts, templates, sections, snippets, assets, locales).
3. Create `.shopifyignore` and `.theme-check.yml`.
4. Implement `section-404.liquid` (basic: heading, message, link home, search).
5. Implement `section-password-content.liquid` (basic: logo, message, password form).
6. Commit and push.

### Acceptance Criteria
- [ ] All directories exist.
- [ ] All files from theme-structure.md exist with correct skeletons.
- [ ] `theme.liquid` has the correct HTML structure with section render calls and asset links.
- [ ] `settings_schema.json` has all group stubs.
- [ ] `en.default.json` has the initial translation keys.
- [ ] No Liquid syntax errors in layout files.

### Output
The complete file tree is ready. All subsequent agents can find their files and begin work.

---

## Phase 1: Foundation

**Agents:** Global Styles Agent, Header/Footer Agent (sequential — Styles first, then Header/Footer)
**Duration estimate:** 2 sessions (1 each)
**Depends on:** Phase 0 complete
**Blocks:** All section implementation in Phase 2+

### Phase 1a: Global Styles Agent

#### Tasks
1. Populate `base.css` with:
   - CSS reset / normalize.
   - CSS custom properties (color, typography, spacing, border-radius) using Liquid values from theme settings.
   - Base typography styles (`h1`–`h6`, `p`, `a`, `ul`, `ol`).
   - Utility classes (`.u-visually-hidden`, `.u-text-center`, `.u-container`, `.u-grid`).
2. Populate `component.css` with:
   - Button styles (`.snippet-button`, `.snippet-button--primary`, `.snippet-button--secondary`, `.snippet-button--outline`).
   - Form input styles (`.snippet-input`, `.snippet-select`).
   - Card base styles.
   - Badge styles.
3. Populate `layout.css` with:
   - Page container / max-width.
   - Grid system (CSS Grid based).
   - Section spacing defaults.
   - Responsive breakpoints.
4. Implement `snippet-button.liquid`.
5. Implement `snippet-image.liquid` (responsive `<img>` with srcset and lazy loading).
6. Implement `snippet-loading-spinner.liquid`.
7. Implement `snippet-modal.liquid`.
8. Populate `config/settings_schema.json` — Brand & Colors, Typography, and Layout groups with full settings.
9. Create a Liquid snippet or `<style>` block in `theme.liquid` that maps theme settings to CSS custom properties (this may be a snippet like `snippet-css-variables.liquid` rendered in `<head>`).

#### Acceptance Criteria
- [ ] `base.css` provides a clean visual reset across browsers.
- [ ] All CSS custom properties are defined and sourced from theme settings.
- [ ] `.u-container` constrains content to max-width with centered padding.
- [ ] `.u-grid` supports 2, 3, 4 column layouts with responsive fallbacks.
- [ ] Buttons render correctly in all 3 variants.
- [ ] `snippet-image.liquid` outputs valid `<img>` with `srcset`, `sizes`, `loading="lazy"`, and `alt`.
- [ ] Theme Check passes on all created/edited files.

---

### Phase 1b: Header/Footer Agent

**Depends on:** Phase 1a complete (needs `base.css`, `component.css`, `snippet-button.liquid`, `snippet-image.liquid`, `snippet-icon.liquid`)

#### Tasks
1. Implement `snippet-icon.liquid` with initial icon set (cart, search, menu, close, chevron, plus, minus, social icons).
2. Implement `snippet-navigation.liquid` (renders a Shopify menu linklist, supports nested dropdowns).
3. Implement `snippet-social-icons.liquid`.
4. Implement `section-header.liquid`:
   - Logo (image or text).
   - Desktop navigation (horizontal).
   - Mobile hamburger menu with slide-out.
   - Cart icon with item count.
   - Search icon.
   - Sticky header option.
   - Full `{% schema %}` with settings for logo, menu, sticky toggle.
5. Implement `section-footer.liquid`:
   - Multi-column link navigation.
   - Newsletter signup form.
   - Social media icons.
   - Payment icons.
   - Copyright.
   - Full `{% schema %}`.
6. Implement `section-announcement-bar.liquid`:
   - Dismissible bar with text and optional link.
   - Full `{% schema %}`.
7. Update `theme.liquid`:
   - Ensure all section render calls are correct.
   - Add cart drawer render call (section file implemented by Cart Agent later).
   - Add tracking snippet render calls (snippet files implemented by Tracking Agent later).
   - Ensure CSS and JS load order is correct.
8. Populate `config/settings_schema.json` — Header, Footer, and Social Media groups.
9. Implement `assets/announcement-bar.js` (dismiss logic).

#### Acceptance Criteria
- [ ] Header renders with logo, navigation, cart icon, search icon on desktop.
- [ ] Header collapses to hamburger menu on mobile.
- [ ] Footer renders with link columns, newsletter form, social icons, payment icons.
- [ ] Announcement bar shows, dismisses, and respects settings.
- [ ] Navigation handles 2-level nested menus.
- [ ] `theme.liquid` is complete and renders without errors.

---

## Phase 2: Core Commerce (Parallel)

**Agents:** Product Agent, Collection Agent, Cart Agent
**Depends on:** Phase 1 complete
**These three agents can run in parallel.** They do not share owned files.

### Phase 2a: Product Agent

#### Tasks
1. Implement `snippet-product-card.liquid`:
   - Product image, title, price, sale badge, quick-add button (optional).
   - Accepts `product` object and `show_quick_add` boolean.
2. Implement `snippet-price.liquid`:
   - Regular price, compare-at price (strikethrough), "Sale" label, "From" prefix for multi-variant.
3. Implement `snippet-product-badge.liquid`:
   - Sale, Sold Out, New badges.
4. Implement `snippet-product-media.liquid`:
   - Single media item renderer (image, video, model).
5. Implement `snippet-variant-picker.liquid`:
   - Variant option selectors (dropdown or color swatches).
6. Implement `snippet-quantity-selector.liquid`.
7. Implement `section-product-main.liquid`:
   - Media gallery (thumbnail strip + main image).
   - Product title, vendor, price, variant picker, quantity, add-to-cart.
   - Full `{% schema %}` with comprehensive settings.
8. Implement `section-product-description.liquid`:
   - Collapsible tabs: Description, Ingredients, Usage, Shipping.
   - Blocks for each tab. Supports metafield content.
9. Implement `section-product-reviews.liquid`:
   - Placeholder/app block pattern for review integration.
10. Implement `section-related-products.liquid`:
    - Uses Shopify recommendations API. Renders `snippet-product-card.liquid`.
11. Implement `section-recently-viewed.liquid`:
    - JS-driven recently viewed using localStorage.
12. Populate `templates/product.json` with correct section ordering.
13. Implement `assets/product-form.js`:
    - Variant selection, price update, availability check, add-to-cart fetch call.
    - Fires `cart:item-added` custom event on success.
14. Implement `assets/media-gallery.js`:
    - Thumbnail click to change main image, swipe on mobile.
15. Implement `assets/quantity-selector.js`.

#### Acceptance Criteria
- [ ] Product page renders complete product information.
- [ ] Variant selection updates price, availability, and selected media.
- [ ] Add to cart works via AJAX (fires event for cart drawer).
- [ ] Product card snippet works in isolation with any product object passed to it.
- [ ] Related products section renders using recommendations API.
- [ ] All sections have complete `{% schema %}` definitions.

---

### Phase 2b: Collection Agent

#### Tasks
1. Implement `snippet-pagination.liquid`:
   - Previous, next, page number links.
2. Implement `section-collection-header.liquid`:
   - Collection title, description, banner image.
3. Implement `section-collection-toolbar.liquid`:
   - Sort by dropdown, filter toggle, product count display.
4. Implement `section-collection-grid.liquid`:
   - Product grid using `snippet-product-card.liquid`.
   - Paginated with `{% paginate %}` tag.
   - Configurable columns (2, 3, 4).
5. Implement `section-collection-filters.liquid`:
   - Faceted filtering using Shopify Storefront Filtering.
   - Sidebar or drawer layout.
6. Implement `section-search-results.liquid`:
   - Search form + results grid (reuses `snippet-product-card.liquid`).
7. Populate `templates/collection.json`, `templates/list-collections.json`, `templates/search.json`.
8. Implement `assets/collection-filters.js`:
   - AJAX-based filtering without full page reload.
   - URL parameter management.
9. Implement `assets/search.js`:
   - Predictive search using `/search/suggest.json`.

#### Acceptance Criteria
- [ ] Collection page renders products in a grid with pagination.
- [ ] Filters work and update the grid without full page reload.
- [ ] Sort dropdown changes product order.
- [ ] Search page renders results using the shared product card.
- [ ] Pagination works correctly.
- [ ] All sections have complete `{% schema %}` definitions.

---

### Phase 2c: Cart Agent

#### Tasks
1. Implement `snippet-cart-line-item.liquid`:
   - Product image, title, variant, quantity selector, line price, remove button.
2. Implement `snippet-cart-totals.liquid`:
   - Subtotal, discount display, shipping note, total.
3. Implement `snippet-free-shipping-bar.liquid`:
   - Progress bar based on cart total vs. theme setting threshold.
4. Implement `section-cart-drawer.liquid`:
   - Slide-out overlay with line items, upsells, totals, checkout button.
   - Empty cart state.
   - Full `{% schema %}`.
5. Implement `section-cart-content.liquid`:
   - Full-page cart with line items table.
6. Implement `section-cart-upsell.liquid`:
   - Upsell product suggestions (configurable via section settings).
7. Implement `section-cart-summary.liquid`:
   - Order summary for cart page.
8. Populate `templates/cart.json`.
9. Implement `assets/cart.js`:
   - AJAX cart operations: add, update quantity, remove.
   - Cart drawer open/close.
   - Cart state management (fetch `/cart.js`, update DOM).
   - PubSub: listen for `cart:item-added`, emit `cart:updated`.
   - Free shipping bar recalculation on change.
10. Populate `config/settings_schema.json` — Cart group:
    - Cart type (drawer/page), free shipping threshold, upsell collection.

#### Acceptance Criteria
- [ ] Cart drawer opens when item is added from any page.
- [ ] Line items show correct info; quantity can be changed; items can be removed.
- [ ] Cart totals update in real time.
- [ ] Free shipping bar calculates correctly.
- [ ] Cart page works as a full-page fallback.
- [ ] `cart.js` exposes a clean public API for other scripts to use.

---

## Phase 3: Content & Static Pages (Parallel with Phase 2)

**Agent:** Static Pages Agent, Homepage Agent
**Depends on:** Phase 1 complete
**Can run in parallel with Phase 2.** Can also run in parallel with each other.

### Phase 3a: Homepage Agent

**Additional dependency:** Requires `snippet-product-card.liquid` from Product Agent. If Product Agent hasn't finished, Homepage Agent should stub `section-featured-collection.liquid` and complete it after Product Agent is done.

#### Tasks
1. Implement `section-hero-banner.liquid`:
   - Full-width hero with background image/video, overlay, heading, subheading, CTA button.
   - Mobile-responsive with different image option.
2. Implement `section-featured-collection.liquid`:
   - Grid of products from a selected collection.
   - Uses `snippet-product-card.liquid`.
3. Implement `section-value-propositions.liquid`:
   - 3-4 column icon grid (e.g., "Free Shipping", "30-Day Returns", "Lab Tested").
4. Implement `section-testimonials.liquid`:
   - Testimonial cards in a slider or grid.
5. Implement `section-image-with-text.liquid`:
   - Split layout, reversible.
6. Implement `section-newsletter.liquid`:
   - Email capture form.
7. Implement `section-video.liquid`:
   - Embedded video player.
8. Implement `section-collection-list.liquid`:
   - Grid of collection cards.
9. Implement `section-logo-bar.liquid`:
   - Row of logos.
10. Populate `templates/index.json` with section ordering.

#### Acceptance Criteria
- [ ] Homepage renders all sections in correct order.
- [ ] Hero banner is visually impactful and responsive.
- [ ] Featured collection shows products from the selected collection.
- [ ] All sections are fully configurable via the theme editor.
- [ ] Newsletter form submits correctly.

---

### Phase 3b: Static Pages Agent

#### Tasks
1. Implement `section-rich-text.liquid`.
2. Implement `section-faq-accordion.liquid` + `assets/accordion.js`.
3. Implement `section-contact-form.liquid`.
4. Implement `section-image-banner.liquid`.
5. Implement `section-multi-column.liquid`.
6. Implement `section-policy-content.liquid`.
7. Implement `section-blog-grid.liquid` + `snippet-article-card.liquid`.
8. Implement `section-article-content.liquid` + `snippet-share-buttons.liquid`.
9. Implement `snippet-breadcrumb.liquid`.
10. Implement `snippet-input.liquid` + `snippet-select.liquid`.
11. Populate all static page templates: `page.json`, `page.about.json`, `page.faq.json`, `page.contact.json`, `policy.json`, `blog.json`, `article.json`.

#### Acceptance Criteria
- [ ] FAQ accordion opens/closes correctly.
- [ ] Contact form submits to Shopify.
- [ ] Blog grid renders article cards with pagination.
- [ ] Policy pages render the policy body content.
- [ ] All sections are customizable in the theme editor.

---

## Phase 4: Integration (After Phase 2)

**Agents:** Tracking Agent, Account Agent
**Depends on:** Phase 1 complete (minimum). Phase 2 complete (recommended, for full event tracking).

### Phase 4a: Tracking Agent

#### Tasks
1. Implement `snippet-meta-pixel.liquid`:
   - Full Meta Pixel base code, controlled by theme setting.
   - Includes `fbq('track', 'PageView')`.
2. Implement `snippet-ga4.liquid`:
   - GA4 gtag.js loader + `page_view` event.
3. Implement `snippet-klaviyo.liquid`:
   - Klaviyo JS snippet for tracking and forms.
4. Implement `snippet-structured-data.liquid`:
   - JSON-LD for Organization, Product, BreadcrumbList.
5. Implement `assets/tracking.js`:
   - Listen for custom DOM events and dispatch to Meta Pixel and GA4.
   - Event mapping: `cart:item-added` → `fbq('track', 'AddToCart')` + `gtag('event', 'add_to_cart')`.
   - `product:viewed` → `ViewContent`.
   - `search:performed` → `Search`.
6. Populate `config/settings_schema.json` — Tracking & Analytics group.

#### Acceptance Criteria
- [ ] Meta Pixel fires `PageView` on every page (when pixel ID is set).
- [ ] GA4 fires `page_view` on every page (when measurement ID is set).
- [ ] `AddToCart` events fire with correct product data.
- [ ] No tracking code executes when IDs are empty/blank.
- [ ] Structured data is valid (test with Google Rich Results Test).

---

### Phase 4b: Account Agent

#### Tasks
1. Implement `templates/customers/login.liquid`:
   - Email/password form, "Forgot password" link, "Create account" link.
2. Implement `templates/customers/register.liquid`:
   - First name, last name, email, password form.
3. Implement `templates/customers/account.liquid`:
   - Order history table, account details.
4. Implement `templates/customers/order.liquid`:
   - Order line items, shipping address, billing, status.
5. Implement `templates/customers/addresses.liquid`:
   - Add/edit/delete addresses.
6. Implement `templates/customers/reset_password.liquid`.
7. Implement `templates/customers/activate_account.liquid`.
8. Implement `templates/gift_card.liquid`:
   - Gift card code display, balance, QR code, Apple Wallet button.

#### Acceptance Criteria
- [ ] Login/register forms submit correctly.
- [ ] Account page shows order history.
- [ ] Address management works (add, edit, delete).
- [ ] All customer pages use consistent styling from `base.css` and `component.css`.
- [ ] Forms use `snippet-input.liquid` and `snippet-button.liquid`.

---

## Phase 5: Polish & QA

**Agent:** Dedicated QA Agent or manual review
**Depends on:** All previous phases complete

### Tasks
1. Cross-browser testing (Chrome, Safari, Firefox, Edge).
2. Mobile responsiveness audit (320px, 375px, 768px, 1024px, 1440px).
3. Accessibility audit (WAVE, Lighthouse, keyboard navigation).
4. Performance audit (Lighthouse, WebPageTest).
5. Theme Check (`shopify theme check`) — fix all warnings.
6. Test all tracking events fire correctly.
7. Test cart flow end-to-end (add, update, remove, checkout button).
8. Test variant selection on products with multiple option types.
9. Verify all sections work in theme editor (settings save and render).
10. Verify locale strings are used (no hardcoded English).

---

## Dependency Graph (Visual)

```
Phase 0: Scaffold Agent
    │
    ▼
Phase 1a: Global Styles Agent
    │
    ▼
Phase 1b: Header/Footer Agent
    │
    ├──────────────────┬──────────────────┬──────────────────┐
    ▼                  ▼                  ▼                  ▼
Phase 2a:          Phase 2b:          Phase 2c:          Phase 3b:
Product Agent      Collection Agent   Cart Agent         Static Pages Agent
    │                  │                  │                  │
    ├──────────────────┘                  │                  │
    ▼                                     │                  │
Phase 3a:                                 │                  │
Homepage Agent ◄──────────────────────────┘                  │
    │              (needs product card)                      │
    │                                                        │
    ├────────────────────────────────────────────────────────┘
    ▼
Phase 4a: Tracking Agent
Phase 4b: Account Agent
    │
    ▼
Phase 5: QA
```

---

## Parallel Execution Summary

| Time Slot | Agents Running | Max Parallelism |
|---|---|---|
| T1 | Scaffold Agent | 1 |
| T2 | Global Styles Agent | 1 |
| T3 | Header/Footer Agent | 1 |
| T4 | Product Agent, Collection Agent, Cart Agent, Static Pages Agent | 4 |
| T5 | Homepage Agent (after Product Agent delivers product card), Tracking Agent, Account Agent | 3 |
| T6 | QA | 1 |

**Critical path:** Scaffold → Global Styles → Header/Footer → Product Agent → Homepage Agent → QA

**Estimated total elapsed time** (assuming agents complete in ~1 session each):
- Sequential minimum: 10 sessions
- With parallelization: ~6 sessions

---

## Next Agents to Launch

After this architecture phase is accepted, launch agents in this order:

### Immediate (Wave 1)
1. **Scaffold Agent** — Must run first. Creates the entire file tree. All other agents depend on this.
   - Prompt: "Create the complete Shopify theme scaffold per /docs/theme-structure.md. Create all directories, layout files, template files, section skeletons, snippet skeletons, asset skeletons, config files, and locales. Implement section-404 and section-password-content. Do not implement any other sections."

### After Scaffold Complete (Wave 2)
2. **Global Styles Agent** — Must run before any section agent.
   - Prompt: "Implement the CSS foundation per /docs/architecture.md and /docs/theme-structure.md. Populate base.css, component.css, layout.css. Implement snippet-button, snippet-image, snippet-loading-spinner, snippet-modal. Populate settings_schema.json for Brand & Colors, Typography, and Layout groups."

### After Global Styles Complete (Wave 3)
3. **Header/Footer Agent** — Must run before section agents (they depend on working layout).
   - Prompt: "Implement the header, footer, announcement bar, and navigation per /docs/section-map.md and /docs/agent-ownership.md. Implement snippet-icon, snippet-navigation, snippet-social-icons. Finalize theme.liquid. Populate settings_schema.json for Header, Footer, and Social Media groups."

### After Header/Footer Complete (Wave 4 — PARALLEL)
4. **Product Agent** — Can run in parallel with Collection, Cart, Static Pages agents.
5. **Collection Agent** — Can run in parallel.
6. **Cart Agent** — Can run in parallel.
7. **Static Pages Agent** — Can run in parallel.

### After Product Agent Complete (Wave 5 — PARALLEL)
8. **Homepage Agent** — Needs `snippet-product-card.liquid` from Product Agent.
9. **Tracking Agent** — Can run after Scaffold. Better after Phase 2 for event integration.
10. **Account Agent** — Can run any time after Header/Footer.

### Final
11. **QA Agent** — After all implementation agents complete.
