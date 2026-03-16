# Agent Ownership Map

Each agent owns specific files and sections. Agents should NOT edit files outside their ownership unless the change is clearly documented here.

## Theme Foundation Agent

**Files owned:**
- `layout/theme.liquid`
- `layout/password.liquid`
- `assets/tokens.css`
- `assets/base.css`
- `assets/theme.css`
- `assets/theme.js`
- `sections/announcement-bar.liquid`
- `sections/header.liquid`
- `sections/footer.liquid`
- `sections/main-404.liquid`
- `sections/main-page.liquid`
- `sections/main-home.liquid`
- `snippets/icon.liquid`
- `snippets/responsive-image.liquid`
- `snippets/button.liquid`
- `snippets/breadcrumbs.liquid`
- `snippets/meta-tags.liquid`
- `snippets/price.liquid`
- `config/settings_schema.json`
- `config/settings_data.json`
- `config/header-group.json`
- `config/footer-group.json`
- `locales/en.default.json`
- `templates/index.json`
- `templates/404.json`
- `templates/page.json`
- `templates/cart.json`
- `templates/collection.json`
- `templates/product.json`
- `templates/blog.json`
- `templates/article.json`
- `templates/search.json`
- `templates/customers/*.json`

---

## Homepage Agent

**Files to create:**
- `sections/hero-banner.liquid` (or similar)
- `sections/feature-grid.liquid`
- `sections/testimonials.liquid`
- `sections/cta-band.liquid`
- Any other homepage-specific sections

**Files to modify:**
- `templates/index.json` — add section entries

**DO NOT modify:** `sections/main-home.liquid`, `layout/theme.liquid`

---

## Navigation Agent

**Files to create:**
- `snippets/mobile-menu.liquid` (mobile nav drawer)

**Files to modify:**
- `sections/header.liquid` — render mobile menu, extend dropdown if mega-menu needed

**DO NOT modify:** `assets/theme.js` core — extend via `Theme.events`

---

## Product Page Agent

**Files to create:**
- `sections/main-product.liquid`
- `snippets/product-form.liquid`
- `snippets/variant-picker.liquid`
- `assets/product.js` (if needed)

**Files to modify:**
- `templates/product.json`

---

## Collection / PLP Agent

**Files to create:**
- `sections/main-collection.liquid`
- `snippets/product-card.liquid`
- `sections/collection-filters.liquid` (if needed)

**Files to modify:**
- `templates/collection.json`

---

## Cart Agent

**Files to create:**
- `sections/cart-drawer.liquid` or `snippets/cart-drawer.liquid`
- `sections/main-cart.liquid`
- `assets/cart.js`

**Files to modify:**
- `sections/header.liquid` — swap cart icon link to drawer trigger button
- `templates/cart.json`

**JS convention:** Emit `theme:cart:updated` with `{ count }` after mutations.

---

## Search Agent

**Files to create:**
- `sections/search-modal.liquid` or `snippets/search-modal.liquid`
- `sections/main-search.liquid`
- `assets/search.js` (if needed)

**Files to modify:**
- `templates/search.json`

**JS hook:** Listen to `theme:search:open` CustomEvent.

---

## Blog / Content Agent

**Files to create:**
- `sections/main-blog.liquid`
- `sections/main-article.liquid`
- `snippets/article-card.liquid`

**Files to modify:**
- `templates/blog.json`
- `templates/article.json`

---

## Account Agent

**Files to create:**
- `sections/main-login.liquid`
- `sections/main-register.liquid`
- `sections/main-account.liquid`

**Files to modify:**
- `templates/customers/login.json`
- `templates/customers/account.json`
- `templates/customers/register.json`

---

## Analytics Agent

**Convention:** Use `settings.custom_head_scripts` theme setting for third-party `<head>` snippets.
**DO NOT modify:** `layout/theme.liquid`

If a dedicated snippet is needed:
- Create `snippets/analytics.liquid`
- Add `{%- render 'analytics' -%}` to `layout/theme.liquid` at the documented extension point

---

## Rules for All Agents

1. Add new translation keys to `locales/en.default.json`.
2. Add new design tokens to `assets/tokens.css`, not inline.
3. Use `snippets/icon.liquid` for all SVG icons — add new icons there.
4. Use `snippets/button.liquid` or `.button .button--*` classes for all CTAs.
5. Use `Theme.overlay` for backdrop management.
6. Use `Theme.events` for cross-component communication.
7. Never define global CSS in section `<style>` blocks — only BEM-scoped styles.
8. Never add `position: fixed` elements without using the `--z-*` token scale.
