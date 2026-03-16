# TryPrivia Shopify Theme — Architecture

## Stack

- **Platform:** Shopify (Online Store 2.0)
- **Language:** Liquid, CSS (custom properties), Vanilla JavaScript (ES2020)
- **No build toolchain required** — assets are plain CSS/JS uploaded directly to Shopify

## File Structure

```
├── layout/
│   ├── theme.liquid          # Global HTML shell
│   └── password.liquid       # Coming-soon layout
├── sections/
│   ├── header.liquid          # Global header
│   ├── footer.liquid          # Global footer
│   ├── announcement-bar.liquid
│   ├── main-*.liquid          # Per-template main sections
│   └── ...                   # Feature sections (added by later agents)
├── snippets/
│   ├── icon.liquid            # SVG icon renderer
│   ├── responsive-image.liquid
│   ├── button.liquid
│   ├── breadcrumbs.liquid
│   ├── meta-tags.liquid
│   └── price.liquid
├── assets/
│   ├── tokens.css             # Design tokens (CSS custom properties)
│   ├── base.css               # Reset + element styles
│   ├── theme.css              # Global layout + utilities
│   └── theme.js               # Shared JS (event bus, sticky header, etc.)
├── config/
│   ├── settings_schema.json   # Theme settings definition
│   ├── settings_data.json     # Default settings values
│   ├── header-group.json      # Header section group
│   └── footer-group.json      # Footer section group
├── templates/                 # JSON templates (OS2.0)
├── locales/                   # Translation strings
└── docs/                      # Agent documentation
```

## Design System

All design decisions flow from `assets/tokens.css`:

- **Colors:** `--color-brand-primary`, `--color-brand-secondary`, `--color-brand-accent`
- **Typography:** `--font-family-heading`, `--font-size-h1` through `--font-size-h6`
- **Spacing:** 8pt grid, `--space-1` (4px) through `--space-32` (128px)
- **Z-index scale:** `--z-dropdown` (100) through `--z-tooltip` (700)

## CSS Architecture

Load order: `tokens.css` → `base.css` → `theme.css` → section-scoped `<style>` blocks

- **tokens.css** — CSS variables only, no selectors
- **base.css** — HTML element resets, no class names except `.visually-hidden` and accessibility helpers
- **theme.css** — Reusable class-based patterns: `.container`, `.button`, `.badge`, `.section`, utilities
- **Section `<style>` blocks** — Scoped to that section's BEM block

## JavaScript Architecture

`theme.js` exposes `window.Theme` with:

- `Theme.events` — pub/sub event bus
- `Theme.utils` — DOM helpers (qs, qsa, debounce, throttle, trapFocus, announce)
- `Theme.overlay` — shared backdrop overlay manager
- `Theme.stickyHeader` — header scroll behavior
- `Theme.mobileMenu` — mobile nav toggle
- `Theme.cartCount` — cart badge synchronization
- `Theme.disclosure` — accordion/dropdown toggle pattern

Section-specific JS is added as `<script>` inside section files or as dedicated `assets/*.js` files. Do not add feature JS to `theme.js`.

## Naming Conventions

- **BEM for components:** `.block__element--modifier`
- **Section root class:** matches section file name (e.g. `.header`, `.footer`, `.announcement-bar`)
- **JS hooks:** `data-action="verb-noun"` (e.g. `data-action="open-cart"`)
- **JS state classes:** `is-*` prefix (e.g. `is-sticky`, `is-open`, `is-loading`)
- **Theme events:** `theme:noun:verb` (e.g. `theme:cart:updated`, `theme:mobile-menu:opened`)
