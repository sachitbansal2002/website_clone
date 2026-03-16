# Theme Foundation Summary

**Agent:** Theme Foundation Agent  
**Phase:** 1 — Core scaffold  
**Branch:** `cursor/theme-foundation-structure-0870`  
**Date:** 2026-03-16

---

## Overview

This document describes the complete output of the Theme Foundation phase for the TryPrivia Shopify storefront rebuild. All files listed below are owned by this agent and form the shared scaffold that every subsequent agent builds upon.

---

## Files Created

### Layout
| File | Purpose |
|------|---------|
| `layout/theme.liquid` | Main HTML shell. Loads all global assets, renders header-group and footer-group, provides skip link, overlay div, and two extension-point comment blocks. |
| `layout/password.liquid` | Minimal coming-soon layout for Shopify's password-protected store mode. |

### Assets
| File | Purpose |
|------|---------|
| `assets/tokens.css` | All design tokens as CSS custom properties. Colors, typography, spacing, radius, shadows, transitions, z-index, and layout grid. |
| `assets/base.css` | CSS reset, element normalization, and base typographic styles. No components. |
| `assets/theme.css` | Global layout utilities (container, grid, flex), shared components (buttons, badges, form helpers, skeleton states), and utility classes. |
| `assets/theme.js` | Vanilla JS theme bootstrap: event bus, sticky header, mobile menu toggle, overlay manager, cart count badge sync, disclosure/accordion toggle, smooth scroll, and section init events. |

### Sections
| File | Purpose |
|------|---------|
| `sections/announcement-bar.liquid` | Configurable top-of-page announcement bar. Toggle, text, link, and color controls via schema. |
| `sections/header.liquid` | Site header with logo, primary nav (with 1-level dropdown), search/account/cart utility icons, and mobile menu trigger. Full schema. |
| `sections/footer.liquid` | Site footer with brand column, dynamic nav-column and newsletter blocks, social icons, payment icons, and policy links. Full schema. |
| `sections/main-404.liquid` | 404 error page section. |
| `sections/main-page.liquid` | Generic static page section with RTE styles. |
| `sections/main-home.liquid` | Homepage template passthrough (renders `content_for_index`). |

### Snippets
| File | Purpose |
|------|---------|
| `snippets/icon.liquid` | Inline SVG icon renderer. 40+ icons. Accepts `name`, `size`, `class`, `title`. |
| `snippets/responsive-image.liquid` | Responsive lazy-loaded image using Shopify `image_url` + `image_tag`. Handles missing images with a placeholder. |
| `snippets/button.liquid` | Button component. Renders `<a>` or `<button>`. Accepts `variant`, `size`, `icon`, `loading`, `disabled`, `url`. |
| `snippets/breadcrumbs.liquid` | Schema.org BreadcrumbList. Auto-detects template context for trail (collection, product, page, blog, article). |
| `snippets/meta-tags.liquid` | Open Graph and Twitter Card meta tags. Reads product/article/collection context automatically. |
| `snippets/price.liquid` | Product price display with sale/compare-at logic and badge support. |

### Config
| File | Purpose |
|------|---------|
| `config/settings_schema.json` | Theme settings schema: colors, typography, layout, favicon, social image, custom CSS/scripts. |
| `config/settings_data.json` | Default values for all theme settings. |
| `config/header-group.json` | Section group definition for the header area (announcement bar + header). |
| `config/footer-group.json` | Section group definition for the footer. |

### Templates
| File | Purpose |
|------|---------|
| `templates/index.json` | Homepage template — references `main-home` section. |
| `templates/404.json` | 404 template. |
| `templates/page.json` | Generic page template. |
| `templates/cart.json` | Cart template — shell only, awaiting cart agent. |
| `templates/collection.json` | Collection template — shell only. |
| `templates/product.json` | Product template — shell only. |
| `templates/blog.json` | Blog index template — shell only. |
| `templates/article.json` | Article template — shell only. |
| `templates/search.json` | Search results template — shell only. |
| `templates/customers/login.json` | Login template — shell only. |
| `templates/customers/account.json` | Account template — shell only. |
| `templates/customers/register.json` | Register template — shell only. |

### Locales
| File | Purpose |
|------|---------|
| `locales/en.default.json` | English translation strings for accessibility, navigation, cart, products, account, search, newsletter, 404, and footer. |

### Docs
| File | Purpose |
|------|---------|
| `docs/theme-foundation-summary.md` | This file. |

---

## Files Modified

| File | Change |
|------|--------|
| `README.md` | (unchanged — left to project lead) |

---

## Design Token Summary

The design system uses CSS custom properties defined in `assets/tokens.css`. All tokens are Liquid-rendered so they respond to theme settings set in the Shopify customizer.

### Brand Color Defaults
| Token | Default | Setting |
|-------|---------|---------|
| `--color-brand-primary` | `#1a1f5e` (deep navy) | `settings.color_brand_primary` |
| `--color-brand-secondary` | `#f5a623` (golden amber) | `settings.color_brand_secondary` |
| `--color-brand-accent` | `#e63946` (red) | `settings.color_brand_accent` |

### Typography Defaults
| Token | Default |
|-------|---------|
| `--font-family-body` | Inter (400) via `settings.type_body_font` |
| `--font-family-heading` | Inter (700) via `settings.type_header_font` |
| Heading sizes | Fluid clamp() from 3xl to 5xl |

### Spacing
8pt grid scale: `--space-1` (4px) through `--space-32` (128px).

---

## Extension Points for Later Agents

### Homepage Agent
- **File to extend:** Create new sections under `sections/` (e.g. `hero-banner.liquid`, `feature-grid.liquid`, `testimonials.liquid`)
- **Register in:** `templates/index.json` — add section entries to the `sections` map
- **CSS convention:** Use `.section` class for block-level spacing, `.container` for max-width, `.section__header` for title+subtitle blocks
- **DO NOT edit:** `sections/main-home.liquid` — it is intentionally a passthrough

### Navigation/Header Agent
- **File to extend:** `sections/header.liquid` — add mobile drawer `<nav id="MobileMenu">` element
- **JS hook:** `data-action="open-mobile-menu"` trigger is already wired in `theme.js`
- **Event:** `theme:mobile-menu:opened` / `theme:mobile-menu:closed` fire on open/close
- **Dropdown nav:** Insert `<ul class="header__dropdown">` children in the nav item loop

### Cart Agent
- **File to extend:** Create `sections/cart-drawer.liquid` or `snippets/cart-drawer.liquid`
- **Replace in header:** Swap the `<a href="{{ routes.cart_url }}">` cart button with a `<button data-action="open-cart">` trigger
- **JS hook:** Emit `theme:cart:updated` with `{ count: number }` to auto-update all badge counts
- **Overlay:** Use `Theme.overlay.show('cart-drawer', closeFn)` / `Theme.overlay.hide('cart-drawer')`
- **Template:** `templates/cart.json` already scaffolded — implement `sections/main-cart.liquid`

### Search Agent
- **JS event:** `theme:search:open` is emitted by the search icon button — wire a modal to it
- **DOM hook:** `data-action="open-search"` on the header button

### Product Page Agent
- **Template:** `templates/product.json` is scaffolded — implement `sections/main-product.liquid`
- **Reuse:** `snippets/price.liquid`, `snippets/responsive-image.liquid`, `snippets/button.liquid`
- **Breadcrumbs:** `{%- render 'breadcrumbs' -%}` auto-detects product context

### Collection/PLP Agent
- **Template:** `templates/collection.json` is scaffolded — implement `sections/main-collection.liquid`
- **Reuse:** `snippets/price.liquid`, `snippets/responsive-image.liquid`

### Blog/Content Agent
- **Templates:** `templates/blog.json` and `templates/article.json` are scaffolded
- **RTE styles:** `.rte` class in `sections/main-page.liquid` can be moved to `theme.css` if shared widely

### Footer/Marketing Agent
- **Newsletter block:** `sections/footer.liquid` already has a `newsletter` block type — implement the form inside it
- **Social icons:** `snippets/icon.liquid` includes Instagram, Facebook, Twitter, TikTok, YouTube icons

### Analytics Agent
- **Injection point:** `settings.custom_head_scripts` textarea in theme settings for `<head>` scripts
- **DO NOT edit:** `layout/theme.liquid` — use the settings injection point instead

### Internationalization Agent
- **Add locales:** Create `locales/[locale].json` files alongside `locales/en.default.json`
- **Existing keys:** All UI strings are already in `locales/en.default.json`

---

## Warnings & Shared Dependencies

1. **`tokens.css` is the single source of truth** for design tokens. If any agent needs a new token, add it to `tokens.css` rather than hardcoding values inline.

2. **`theme.js` exports `window.Theme`** — all agents can read `Theme.events`, `Theme.utils`, and `Theme.overlay`. Do not redefine these globals.

3. **Section group JSON files** (`config/header-group.json`, `config/footer-group.json`) control which sections appear in the header/footer region in the theme editor. Only the header and footer agents should modify these.

4. **`locales/en.default.json`** must be kept in sync. Any agent adding user-visible strings must add the corresponding key to this file.

5. **`settings_schema.json` ordering matters** — Shopify renders settings groups in schema order. New groups should be appended, not inserted mid-array, to avoid shifting editor UI unexpectedly.

6. **`layout/theme.liquid`** is the only file that loads global CSS and JS. Do not add `<link>` or `<script>` tags in section files for global assets — use the asset loading pipeline.

7. **CSS naming convention:** BEM-flavored with block prefixes matching section/component names (e.g. `.header__nav`, `.footer__column`). Utility classes are single-word prefixes (`.text-`, `.flex-`, `.bg-`). Avoid global bare-element overrides in section CSS.

8. **Z-index scale** is defined in `tokens.css`. Always use `--z-*` tokens rather than arbitrary z-index values.

9. **The `--btn-*` tokens** in `tokens.css` control all button sizing and transitions. Agents creating buttons should use `snippets/button.liquid` or apply `.button .button--[variant]` classes rather than implementing custom button CSS.

10. **The `<div id="overlay">` element** in `layout/theme.liquid` is managed by `Theme.overlay` in `theme.js`. Do not create additional backdrop elements — use the provided overlay manager.
