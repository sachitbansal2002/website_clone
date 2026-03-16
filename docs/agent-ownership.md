# File Ownership & Agent Boundary Document

## Shopify Storefront Rebuild — tryprivia.com

This document defines which agent owns which files. It is the single source of truth for preventing collisions when multiple agents work in parallel.

---

## Rules of Engagement

1. **An agent may ONLY create or edit files it owns.** No exceptions.
2. **If an agent needs a change to a file it does not own**, it must document the request in `/docs/cross-agent-requests.md` (created by the first agent that needs it).
3. **Shared snippets** have a designated owner but require a review note when changed, because downstream agents depend on them.
4. **`theme.liquid` and `settings_schema.json`** are critical shared infrastructure. Only the Scaffold Agent creates them. Only the designated owner may edit them afterward.
5. **No agent may create a new snippet** without first checking `/docs/section-map.md`. If the snippet already exists (or a similar one does), the agent must use the existing snippet or request a modification.
6. **CSS files are scoped.** Agents write section-specific CSS within their section files (using `{% style %}` or `{% stylesheet %}` tags) OR in a clearly named CSS file (e.g., `assets/section-hero-banner.css`). No agent writes to `base.css` or `component.css` except the Global Styles Agent.

---

## Agent Roster & Ownership

### Agent 1: Scaffold Agent

**Purpose:** Creates the initial folder structure, empty placeholder files, and foundational configuration.

| Owns (CREATE) | Owns (EDIT) | Must NOT Touch |
|---|---|---|
| All directories | — | Any section content |
| `layout/theme.liquid` (initial skeleton) | — | — |
| `layout/password.liquid` (initial skeleton) | — | — |
| `config/settings_schema.json` (initial skeleton) | — | — |
| `config/settings_data.json` (initial) | — | — |
| All empty template JSON files | — | — |
| `section-404.liquid` | `section-404.liquid` | — |
| `section-password-content.liquid` | `section-password-content.liquid` | — |
| `locales/en.default.json` (initial) | — | — |

**Handoff:** After scaffold is complete, ownership of `theme.liquid` transfers to the **Header/Footer Agent** for ongoing edits. Ownership of `settings_schema.json` transfers to the **Global Styles Agent**.

---

### Agent 2: Global Styles Agent

**Purpose:** Establishes the CSS foundation, design tokens, typography, and shared component styles.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `assets/base.css` | Any section file |
| `assets/component.css` | Any template file |
| `assets/layout.css` | `theme.liquid` (request changes via Header/Footer Agent) |
| `assets/custom.css` | Any JS file |
| `config/settings_schema.json` (Brand & Colors, Typography, Layout groups) | Section-specific settings in `settings_schema.json` |

**CSS variable contract:** This agent defines all CSS custom properties in `base.css`. Other agents reference these variables but never redefine them.

---

### Agent 3: Header/Footer Agent

**Purpose:** Builds the site header, footer, announcement bar, mobile menu, and navigation.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-header.liquid` | Any product, collection, or cart section |
| `sections/section-footer.liquid` | Any template file except via section references |
| `sections/section-announcement-bar.liquid` | `base.css`, `component.css` |
| `snippets/snippet-navigation.liquid` | Any snippet not listed here |
| `snippets/snippet-social-icons.liquid` | — |
| `snippets/snippet-icon.liquid` | — |
| `assets/header.css` (if section-specific CSS needed) | — |
| `assets/footer.css` (if section-specific CSS needed) | — |
| `layout/theme.liquid` (after scaffold handoff) | — |
| `config/settings_schema.json` (Header, Footer, Social Media groups) | — |

**Critical:** This agent is the gatekeeper for `theme.liquid`. Any other agent that needs something added to `theme.liquid` (e.g., a script tag, a meta tag) must request it through this agent.

---

### Agent 4: Product Agent

**Purpose:** Builds the product page experience — media gallery, product form, variant picker, descriptions, reviews, related products.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-product-main.liquid` | Any homepage section |
| `sections/section-product-description.liquid` | Any collection section |
| `sections/section-product-reviews.liquid` | Any cart section |
| `sections/section-related-products.liquid` | `theme.liquid` |
| `sections/section-recently-viewed.liquid` | `base.css` |
| `snippets/snippet-product-media.liquid` | `snippet-icon.liquid` |
| `snippets/snippet-variant-picker.liquid` | `snippet-navigation.liquid` |
| `snippets/snippet-quantity-selector.liquid` | — |
| `snippets/snippet-product-badge.liquid` | — |
| `templates/product.json` | — |
| `assets/product-form.js` | — |
| `assets/media-gallery.js` | — |
| `assets/quantity-selector.js` | — |

**Shared snippet usage:** This agent uses `snippet-product-card.liquid`, `snippet-price.liquid`, `snippet-image.liquid`, and `snippet-button.liquid` but does NOT own them. See Shared Snippets section below.

---

### Agent 5: Collection Agent

**Purpose:** Builds the collection page — product grid, filtering, sorting, and the search results page.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-collection-header.liquid` | Any product-specific section |
| `sections/section-collection-toolbar.liquid` | Any cart section |
| `sections/section-collection-grid.liquid` | Any homepage section |
| `sections/section-collection-filters.liquid` | `theme.liquid` |
| `sections/section-search-results.liquid` | `base.css` |
| `snippets/snippet-pagination.liquid` | — |
| `templates/collection.json` | — |
| `templates/list-collections.json` | — |
| `templates/search.json` | — |
| `assets/collection-filters.js` | — |
| `assets/search.js` | — |

---

### Agent 6: Cart Agent

**Purpose:** Builds the cart drawer, cart page, AJAX cart logic, and cart-related upsells.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-cart-drawer.liquid` | Any product section |
| `sections/section-cart-content.liquid` | Any collection section |
| `sections/section-cart-upsell.liquid` | Any homepage section |
| `sections/section-cart-summary.liquid` | `theme.liquid` (request drawer mount point via Header/Footer Agent) |
| `snippets/snippet-cart-line-item.liquid` | `base.css` |
| `snippets/snippet-cart-totals.liquid` | — |
| `snippets/snippet-free-shipping-bar.liquid` | — |
| `templates/cart.json` | — |
| `assets/cart.js` | — |
| `config/settings_schema.json` (Cart group) | — |

**Critical dependency:** The cart drawer section must be rendered inside `theme.liquid`. The Cart Agent defines the section; the Header/Footer Agent includes the `{% section 'section-cart-drawer' %}` render tag in `theme.liquid`.

---

### Agent 7: Homepage Agent

**Purpose:** Builds all homepage-specific sections.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-hero-banner.liquid` | Any product-specific section |
| `sections/section-featured-collection.liquid` | Any collection-specific section |
| `sections/section-value-propositions.liquid` | Any cart section |
| `sections/section-testimonials.liquid` | `theme.liquid` |
| `sections/section-image-with-text.liquid` | `base.css` |
| `sections/section-newsletter.liquid` | Any customer template |
| `sections/section-video.liquid` | — |
| `sections/section-collection-list.liquid` | — |
| `sections/section-logo-bar.liquid` | — |
| `templates/index.json` | — |

**Note:** `section-featured-collection.liquid` renders `snippet-product-card.liquid`. The Homepage Agent must use the Product Card snippet as-is. If modifications are needed, request them from the agent that owns the shared snippet.

---

### Agent 8: Static Pages Agent

**Purpose:** Builds informational pages — FAQ, contact, about, policy, blog, generic pages.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `sections/section-rich-text.liquid` | Any product section |
| `sections/section-faq-accordion.liquid` | Any collection section |
| `sections/section-contact-form.liquid` | Any cart section |
| `sections/section-image-banner.liquid` | `theme.liquid` |
| `sections/section-multi-column.liquid` | `base.css` |
| `sections/section-policy-content.liquid` | — |
| `sections/section-blog-grid.liquid` | — |
| `sections/section-article-content.liquid` | — |
| `snippets/snippet-article-card.liquid` | — |
| `snippets/snippet-breadcrumb.liquid` | — |
| `snippets/snippet-share-buttons.liquid` | — |
| `snippets/snippet-input.liquid` | — |
| `snippets/snippet-select.liquid` | — |
| `templates/page.json` | — |
| `templates/page.about.json` | — |
| `templates/page.faq.json` | — |
| `templates/page.contact.json` | — |
| `templates/policy.json` | — |
| `templates/blog.json` | — |
| `templates/article.json` | — |
| `assets/accordion.js` | — |

---

### Agent 9: Tracking Agent

**Purpose:** Implements all analytics and tracking integrations.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `snippets/snippet-meta-pixel.liquid` | Any section file |
| `snippets/snippet-ga4.liquid` | Any template file |
| `snippets/snippet-klaviyo.liquid` | `theme.liquid` (request script inclusion via Header/Footer Agent) |
| `snippets/snippet-structured-data.liquid` | `base.css` |
| `assets/tracking.js` | — |
| `config/settings_schema.json` (Tracking & Analytics group) | — |

**Critical:** Tracking snippets are rendered in `theme.liquid` `<head>`. The Tracking Agent creates the snippets; the Header/Footer Agent adds the `{% render %}` calls to `theme.liquid`.

---

### Agent 10: Account Agent

**Purpose:** Builds customer account templates.

| Owns (CREATE + EDIT) | Must NOT Touch |
|---|---|
| `templates/customers/login.liquid` | Any section file |
| `templates/customers/register.liquid` | Any JSON template |
| `templates/customers/account.liquid` | `theme.liquid` |
| `templates/customers/order.liquid` | `base.css` |
| `templates/customers/addresses.liquid` | — |
| `templates/customers/reset_password.liquid` | — |
| `templates/customers/activate_account.liquid` | — |
| `templates/gift_card.liquid` | — |

**Note:** Customer templates are `.liquid` not `.json`. They use the global layout (`theme.liquid`) and shared CSS but have limited section support.

---

## Shared Snippet Ownership

These snippets are used by multiple agents. They have a single owner who is responsible for their implementation. Other agents consume them as-is.

| Snippet | Owner | Consumers | Change Protocol |
|---|---|---|---|
| `snippet-product-card.liquid` | Product Agent | Homepage Agent, Collection Agent, Cart Agent | Owner implements. Consumers must not modify. Request changes via cross-agent request. |
| `snippet-price.liquid` | Product Agent | Homepage Agent (via product card), Collection Agent (via product card), Cart Agent | Same as above. |
| `snippet-image.liquid` | Global Styles Agent | All agents | Foundational. Rarely changes. |
| `snippet-button.liquid` | Global Styles Agent | All agents | Foundational. Rarely changes. |
| `snippet-icon.liquid` | Header/Footer Agent | All agents | Icon additions are fine; icon interface changes need coordination. |
| `snippet-loading-spinner.liquid` | Global Styles Agent | Cart Agent, Product Agent, Collection Agent | — |
| `snippet-modal.liquid` | Global Styles Agent | Various | — |

---

## File Access Matrix (Summary)

`C` = Create, `E` = Edit, `R` = Read/Use only, `—` = Do not touch

| File / Area | Scaffold | Styles | Header/Footer | Product | Collection | Cart | Homepage | Static | Tracking | Account |
|---|---|---|---|---|---|---|---|---|---|---|
| `theme.liquid` | C | — | E | — | — | — | — | — | — | — |
| `settings_schema.json` | C | E | E | — | — | E | — | — | E | — |
| `base.css` | — | CE | — | — | — | — | — | — | — | — |
| `component.css` | — | CE | — | — | — | — | — | — | — | — |
| `layout.css` | — | CE | — | — | — | — | — | — | — | — |
| `global.js` | C | — | — | — | — | — | — | — | — | — |
| Shared snippets | — | CE | CE | CE | R | R | R | R | — | R |
| Product sections | — | — | — | CE | — | — | — | — | — | — |
| Collection sections | — | — | — | — | CE | — | — | — | — | — |
| Cart sections | — | — | — | — | — | CE | — | — | — | — |
| Homepage sections | — | — | — | — | — | — | CE | — | — | — |
| Static page sections | — | — | — | — | — | — | — | CE | — | — |
| Tracking snippets | — | — | — | — | — | — | — | — | CE | — |
| Customer templates | — | — | — | — | — | — | — | — | — | CE |

---

## Collision Hotspots

These are areas where multiple agents are most likely to step on each other:

### 1. `theme.liquid`
- **Risk:** Multiple agents need things added (cart drawer, tracking scripts, meta tags).
- **Mitigation:** Single owner (Header/Footer Agent). All requests go through them. The Scaffold Agent creates the initial skeleton with clearly marked insertion points (comments like `<!-- TRACKING SNIPPETS -->`, `<!-- CART DRAWER -->`).

### 2. `settings_schema.json`
- **Risk:** Multiple agents need to add setting groups.
- **Mitigation:** Each agent owns specific named groups. The file is structured with clear group boundaries. Agents only edit their own groups.

### 3. `snippet-product-card.liquid`
- **Risk:** Used by 5+ sections across 4 agents. A change could break many things.
- **Mitigation:** Product Agent owns it. Interface (accepted parameters) is documented. Changes require notification to all consumers.

### 4. `base.css` / CSS Variables
- **Risk:** An agent redefines a variable or adds global styles.
- **Mitigation:** Only Global Styles Agent edits `base.css`. All other agents use section-scoped CSS.

### 5. `cart.js`
- **Risk:** Product form add-to-cart and cart drawer both touch cart state.
- **Mitigation:** `cart.js` is owned by Cart Agent. `product-form.js` calls `cart.js`'s public API (exposed functions or events). Product Agent uses the API, does not modify cart logic.

---

## Cross-Agent Communication Protocol

When an agent needs something from another agent's domain:

1. **Check `/docs/section-map.md`** — does the component already exist?
2. **If yes** — use it as-is via `{% render %}`.
3. **If no, or needs modification** — create an entry in `/docs/cross-agent-requests.md`:
   ```
   ## Request: [Short Title]
   - **From:** [Requesting Agent]
   - **To:** [Owning Agent]
   - **File:** [File path]
   - **Request:** [What needs to change]
   - **Priority:** [P0/P1/P2]
   - **Status:** [Open/In Progress/Done]
   ```
4. The owning agent processes the request in its next run.
