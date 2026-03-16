# Theme Scaffold & Folder Structure

## Shopify Storefront Rebuild — tryprivia.com

This document defines the exact folder structure and file list for the theme. The Scaffold Agent should create this structure in its first run.

---

## 1. Top-Level Folder Structure

```
theme/
├── assets/
├── config/
├── layout/
├── locales/
├── sections/
├── snippets/
├── templates/
│   └── customers/
└── docs/              (architecture docs — not deployed to Shopify)
```

**Note:** The `docs/` folder is for development reference only. It is excluded from the Shopify theme package. Add it to `.shopifyignore`.

---

## 2. Complete File Tree

### `layout/`

```
layout/
├── theme.liquid
└── password.liquid
```

**`theme.liquid`** — the master layout. Skeleton:

```liquid
<!DOCTYPE html>
<html lang="{{ request.locale.iso_code }}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ page_title }}{% unless page_title contains shop.name %} — {{ shop.name }}{% endunless %}</title>
  <meta name="description" content="{{ page_description | escape }}">

  {{ content_for_header }}

  {{ 'base.css' | asset_url | stylesheet_tag }}
  {{ 'component.css' | asset_url | stylesheet_tag }}
  {{ 'layout.css' | asset_url | stylesheet_tag }}

  <!-- TRACKING SNIPPETS (owned by Tracking Agent, rendered here by Header/Footer Agent) -->
  {% render 'snippet-meta-pixel' %}
  {% render 'snippet-ga4' %}
  {% render 'snippet-klaviyo' %}

  <!-- STRUCTURED DATA -->
  {% render 'snippet-structured-data', type: 'organization' %}

  {{ 'custom.css' | asset_url | stylesheet_tag }}
</head>
<body class="template-{{ template.name }}{% if template.suffix %} template-{{ template.name }}-{{ template.suffix }}{% endif %}">

  <!-- ANNOUNCEMENT BAR -->
  {% section 'section-announcement-bar' %}

  <!-- HEADER -->
  {% section 'section-header' %}

  <!-- MAIN CONTENT -->
  <main id="main-content" role="main">
    {{ content_for_layout }}
  </main>

  <!-- FOOTER -->
  {% section 'section-footer' %}

  <!-- CART DRAWER (always in DOM, hidden by default) -->
  {% section 'section-cart-drawer' %}

  <!-- GLOBAL JS -->
  <script src="{{ 'global.js' | asset_url }}" defer></script>
  <script src="{{ 'cart.js' | asset_url }}" defer></script>
  <script src="{{ 'tracking.js' | asset_url }}" defer></script>

</body>
</html>
```

**`password.liquid`** — stripped down layout for password page:

```liquid
<!DOCTYPE html>
<html lang="{{ request.locale.iso_code }}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ page_title }}</title>
  {{ content_for_header }}
  {{ 'base.css' | asset_url | stylesheet_tag }}
</head>
<body class="template-password">
  <main>
    {{ content_for_layout }}
  </main>
</body>
</html>
```

---

### `config/`

```
config/
├── settings_schema.json
└── settings_data.json
```

**`settings_schema.json`** structure (groups only, full settings populated by owning agents):

```json
[
  {
    "name": "theme_info",
    "theme_name": "Privia Custom Theme",
    "theme_version": "1.0.0",
    "theme_author": "Team",
    "theme_documentation_url": "",
    "theme_support_url": ""
  },
  {
    "name": "Brand & Colors",
    "settings": []
  },
  {
    "name": "Typography",
    "settings": []
  },
  {
    "name": "Layout",
    "settings": []
  },
  {
    "name": "Header",
    "settings": []
  },
  {
    "name": "Footer",
    "settings": []
  },
  {
    "name": "Cart",
    "settings": []
  },
  {
    "name": "Social Media",
    "settings": []
  },
  {
    "name": "Tracking & Analytics",
    "settings": []
  },
  {
    "name": "Feature Flags",
    "settings": []
  }
]
```

**`settings_data.json`** — starts as:

```json
{
  "current": {}
}
```

---

### `templates/`

```
templates/
├── index.json
├── product.json
├── collection.json
├── list-collections.json
├── cart.json
├── page.json
├── page.about.json
├── page.faq.json
├── page.contact.json
├── policy.json
├── blog.json
├── article.json
├── search.json
├── 404.json
├── password.json
├── gift_card.liquid
└── customers/
    ├── login.liquid
    ├── register.liquid
    ├── account.liquid
    ├── order.liquid
    ├── addresses.liquid
    ├── reset_password.liquid
    └── activate_account.liquid
```

**JSON template skeleton** (each `.json` file starts as):

```json
{
  "sections": {
    "main": {
      "type": "section-placeholder",
      "settings": {}
    }
  },
  "order": ["main"]
}
```

The `section-placeholder` reference will be replaced by the owning agent with the real section(s).

**Customer Liquid template skeleton** (each `.liquid` file starts as):

```liquid
{% comment %}
  Template: customers/[name].liquid
  Owner: Account Agent
  Status: Scaffold — awaiting implementation
{% endcomment %}

{{ 'TODO: Implement' }}
```

---

### `sections/`

```
sections/
├── section-header.liquid
├── section-footer.liquid
├── section-announcement-bar.liquid
├── section-cart-drawer.liquid
├── section-hero-banner.liquid
├── section-featured-collection.liquid
├── section-value-propositions.liquid
├── section-testimonials.liquid
├── section-image-with-text.liquid
├── section-newsletter.liquid
├── section-rich-text.liquid
├── section-video.liquid
├── section-collection-list.liquid
├── section-logo-bar.liquid
├── section-product-main.liquid
├── section-product-description.liquid
├── section-product-reviews.liquid
├── section-related-products.liquid
├── section-recently-viewed.liquid
├── section-collection-header.liquid
├── section-collection-toolbar.liquid
├── section-collection-grid.liquid
├── section-collection-filters.liquid
├── section-cart-content.liquid
├── section-cart-upsell.liquid
├── section-cart-summary.liquid
├── section-faq-accordion.liquid
├── section-contact-form.liquid
├── section-image-banner.liquid
├── section-multi-column.liquid
├── section-policy-content.liquid
├── section-blog-grid.liquid
├── section-article-content.liquid
├── section-search-results.liquid
├── section-404.liquid
└── section-password-content.liquid
```

**Section skeleton** (each section starts as):

```liquid
{% comment %}
  Section: [section-name]
  Owner: [Agent Name]
  Status: Scaffold — awaiting implementation
  Dependencies: [list of snippets this section will use]
{% endcomment %}

<div class="section-[name]" data-section-id="{{ section.id }}">
  {{ 'TODO: Implement section' }}
</div>

{% schema %}
{
  "name": "[Human Readable Name]",
  "tag": "section",
  "class": "section-[name]",
  "settings": [],
  "blocks": [],
  "presets": [
    {
      "name": "[Human Readable Name]"
    }
  ]
}
{% endschema %}
```

---

### `snippets/`

```
snippets/
├── snippet-product-card.liquid
├── snippet-product-media.liquid
├── snippet-price.liquid
├── snippet-product-badge.liquid
├── snippet-variant-picker.liquid
├── snippet-quantity-selector.liquid
├── snippet-cart-line-item.liquid
├── snippet-cart-totals.liquid
├── snippet-free-shipping-bar.liquid
├── snippet-button.liquid
├── snippet-icon.liquid
├── snippet-image.liquid
├── snippet-navigation.liquid
├── snippet-pagination.liquid
├── snippet-breadcrumb.liquid
├── snippet-social-icons.liquid
├── snippet-share-buttons.liquid
├── snippet-modal.liquid
├── snippet-loading-spinner.liquid
├── snippet-meta-pixel.liquid
├── snippet-ga4.liquid
├── snippet-klaviyo.liquid
├── snippet-structured-data.liquid
├── snippet-input.liquid
├── snippet-select.liquid
└── snippet-article-card.liquid
```

**Snippet skeleton** (each snippet starts as):

```liquid
{% comment %}
  Snippet: [snippet-name]
  Owner: [Agent Name]
  Parameters:
    - param_name: type — description
  Used by: [list of sections]
{% endcomment %}

{{ 'TODO: Implement snippet' }}
```

---

### `assets/`

```
assets/
├── base.css
├── component.css
├── layout.css
├── custom.css
├── global.js
├── cart.js
├── product-form.js
├── collection-filters.js
├── accordion.js
├── media-gallery.js
├── quantity-selector.js
├── announcement-bar.js
├── search.js
└── tracking.js
```

**CSS skeleton** (`base.css` starting point):

```css
/* Base CSS — Owner: Global Styles Agent */
/* CSS Custom Properties (populated from theme settings via a Liquid-generated <style> in theme.liquid) */

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* TODO: Typography, reset, utility classes */
```

**JS skeleton** (`global.js` starting point):

```javascript
/* Global JS — Owner: Scaffold Agent (initial), then shared */
/* Theme-wide utilities: pubsub, fetch helpers, accessibility */

// TODO: Implement PubSub event system
// TODO: Implement fetch wrapper for Shopify AJAX API
// TODO: Implement focus trap utility
// TODO: Implement debounce/throttle utilities
```

---

### `locales/`

```
locales/
└── en.default.json
```

**`en.default.json`** starting structure:

```json
{
  "general": {
    "skip_to_content": "Skip to content",
    "loading": "Loading...",
    "close": "Close",
    "search": "Search",
    "menu": "Menu"
  },
  "products": {
    "add_to_cart": "Add to cart",
    "sold_out": "Sold out",
    "unavailable": "Unavailable",
    "sale": "Sale",
    "quantity": "Quantity",
    "from_price": "From {{ price }}"
  },
  "cart": {
    "title": "Your cart",
    "empty": "Your cart is empty",
    "continue_shopping": "Continue shopping",
    "subtotal": "Subtotal",
    "checkout": "Checkout",
    "remove": "Remove",
    "shipping_note": "Shipping and taxes calculated at checkout"
  },
  "customer": {
    "login": "Log in",
    "register": "Create account",
    "logout": "Log out",
    "account": "My account",
    "orders": "Order history",
    "addresses": "Addresses"
  },
  "accessibility": {
    "skip_to_content": "Skip to content",
    "close_modal": "Close modal",
    "open_cart": "Open cart",
    "close_cart": "Close cart",
    "open_menu": "Open menu",
    "close_menu": "Close menu"
  }
}
```

---

### Root Files

```
theme/
├── .shopifyignore       (excludes docs/ from theme deployment)
└── .theme-check.yml     (Theme Check linter configuration)
```

**`.shopifyignore`:**

```
docs/
*.md
.theme-check.yml
.git/
```

**`.theme-check.yml`:**

```yaml
extends: :theme_app_extension

TemplateLength:
  enabled: true
  max_length: 600

LiquidTag:
  enabled: true

UnusedAssign:
  enabled: true

MissingTemplate:
  enabled: false  # Disabled during scaffold phase
```

---

## 3. Folder Purpose Summary

| Folder | Purpose | Deployed to Shopify? |
|---|---|---|
| `layout/` | Master page wrappers (HTML shell) | Yes |
| `config/` | Theme settings schema and current values | Yes |
| `templates/` | Page-type templates defining section order | Yes |
| `templates/customers/` | Customer account page templates | Yes |
| `sections/` | Self-contained content blocks with schemas | Yes |
| `snippets/` | Reusable partials (no schema) | Yes |
| `assets/` | CSS, JS, images, fonts | Yes |
| `locales/` | Translation strings | Yes |
| `docs/` | Architecture documentation | No (ignored) |

---

## 4. Scaffold Agent Checklist

The Scaffold Agent should execute these steps in order:

1. Create all directories listed above.
2. Create `layout/theme.liquid` with the skeleton from Section 2.
3. Create `layout/password.liquid` with the skeleton from Section 2.
4. Create `config/settings_schema.json` with the group skeleton from Section 2.
5. Create `config/settings_data.json` with empty current values.
6. Create all JSON template files with the placeholder skeleton.
7. Create all customer Liquid template files with the scaffold comment.
8. Create all section files with the section skeleton (fill in correct name, owner, dependencies).
9. Create all snippet files with the snippet skeleton (fill in correct name, owner, parameters, consumers).
10. Create all CSS files with minimal skeletons.
11. Create all JS files with TODO comment headers.
12. Create `locales/en.default.json` with the translation structure.
13. Create `.shopifyignore` and `.theme-check.yml`.
14. Create `section-404.liquid` and `section-password-content.liquid` with basic implementations (these are owned by the Scaffold Agent).
15. Verify no Liquid syntax errors with `shopify theme check` (if available).
16. Commit with message: `scaffold: create initial theme structure`.

After scaffold is complete, other agents can begin their work in parallel.
