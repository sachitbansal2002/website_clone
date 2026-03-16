# Theme File Structure Reference

This document describes every directory and its purpose in the TryPrivia Shopify theme.

## `layout/`
Shopify layout files — the outer HTML shell wrapping all templates.

| File | Description |
|------|-------------|
| `theme.liquid` | Default layout for all storefront pages |
| `password.liquid` | Layout for the password/coming-soon page |

## `sections/`
Shopify sections — modular content blocks, each with their own schema, settings, and scoped CSS.

**Naming conventions:**
- `main-*.liquid` — The primary content section for a template (one per template)
- Feature sections are named after their content (e.g. `hero-banner.liquid`, `testimonials.liquid`)
- Global sections that appear on every page: `header.liquid`, `footer.liquid`, `announcement-bar.liquid`

## `snippets/`
Reusable Liquid partials without schemas. Called via `{%- render 'snippet-name' -%}`.

| File | Description |
|------|-------------|
| `icon.liquid` | SVG icon renderer |
| `responsive-image.liquid` | Lazy-loaded responsive images |
| `button.liquid` | Button component (link or button element) |
| `breadcrumbs.liquid` | Schema.org breadcrumb trail |
| `meta-tags.liquid` | OG/Twitter meta tags |
| `price.liquid` | Product price with sale badge |

## `assets/`
Static files (CSS, JS, images, fonts) uploaded to Shopify CDN.

| File | Description |
|------|-------------|
| `tokens.css` | CSS custom properties (design tokens) |
| `base.css` | CSS reset and element styles |
| `theme.css` | Shared layout utilities and component styles |
| `theme.js` | Global JavaScript (theme bootstrap) |

## `config/`
| File | Description |
|------|-------------|
| `settings_schema.json` | Theme settings panel definition |
| `settings_data.json` | Default and saved theme settings |
| `header-group.json` | Header section group (announcement bar + header) |
| `footer-group.json` | Footer section group |

## `templates/`
OS 2.0 JSON templates that map to sections. One per page type.

| File | Renders |
|------|---------|
| `index.json` | Homepage |
| `product.json` | Product detail page |
| `collection.json` | Collection listing page |
| `cart.json` | Cart page |
| `page.json` | Generic CMS page |
| `blog.json` | Blog index |
| `article.json` | Blog article |
| `search.json` | Search results |
| `404.json` | Not found |
| `customers/login.json` | Login page |
| `customers/account.json` | Account dashboard |
| `customers/register.json` | Registration page |

## `locales/`
| File | Description |
|------|-------------|
| `en.default.json` | Default English strings for all UI text |

## `docs/`
| File | Description |
|------|-------------|
| `architecture.md` | High-level architecture overview |
| `theme-structure.md` | This file |
| `agent-ownership.md` | File ownership by agent |
| `build-order.md` | Recommended agent execution sequence |
| `theme-foundation-summary.md` | Foundation phase output summary |
