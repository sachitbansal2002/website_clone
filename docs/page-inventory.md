# Page Inventory

## Shopify Storefront Rebuild — tryprivia.com

This document catalogs every page the storefront requires, its Shopify template type, its URL pattern, and the sections expected on each page.

---

## Legend

| Column | Meaning |
|---|---|
| **Page** | Human-readable page name |
| **URL** | Expected URL path |
| **Template** | Shopify template file |
| **Template Type** | `json` (OS 2.0 customizable) or `liquid` (fixed layout) |
| **Priority** | P0 = launch blocker, P1 = important, P2 = nice to have |

---

## 1. Core Commerce Pages

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| Homepage | `/` | `templates/index.json` | json | P0 | Primary landing page. Hero, featured products, social proof. |
| Product Page | `/products/{handle}` | `templates/product.json` | json | P0 | Product media, variant picker, description, reviews, upsells. |
| Collection Page | `/collections/{handle}` | `templates/collection.json` | json | P0 | Product grid with filtering and sorting. |
| All Collections | `/collections` | `templates/list-collections.json` | json | P1 | Grid of all collections. |
| Cart Page | `/cart` | `templates/cart.json` | json | P0 | Full cart view. Fallback for cart drawer. |
| Search Results | `/search` | `templates/search.json` | json | P1 | Search bar + results grid. |

---

## 2. Informational / Static Pages

These use the generic `page` template or alternate page templates.

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| About Us | `/pages/about` | `templates/page.about.json` | json | P1 | Brand story, team, mission. Uses rich text + image sections. |
| FAQ | `/pages/faq` | `templates/page.faq.json` | json | P1 | Accordion-style FAQ. Likely uses metafields or section blocks for Q&A pairs. |
| Contact | `/pages/contact` | `templates/page.contact.json` | json | P1 | Contact form + info (email, social, hours). |
| Generic Page | `/pages/{handle}` | `templates/page.json` | json | P1 | Default for any page without a specific template. Rich text section. |

---

## 3. Policy Pages

Shopify auto-generates policy pages from admin settings. They use a fixed template.

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| Privacy Policy | `/policies/privacy-policy` | `templates/policy.json` | json | P0 | Legal requirement. Content from Shopify Admin > Settings > Policies. |
| Terms of Service | `/policies/terms-of-service` | `templates/policy.json` | json | P0 | Shared template with all policy pages. |
| Refund Policy | `/policies/refund-policy` | `templates/policy.json` | json | P0 | — |
| Shipping Policy | `/policies/shipping-policy` | `templates/policy.json` | json | P1 | — |

---

## 4. Blog Pages

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| Blog Index | `/blogs/{blog-handle}` | `templates/blog.json` | json | P2 | Article grid. Useful for SEO/content marketing. |
| Blog Article | `/blogs/{blog-handle}/{article-handle}` | `templates/article.json` | json | P2 | Single article. Author, date, content, share, related. |

---

## 5. Customer Account Pages

Shopify customer account pages use `.liquid` templates (not JSON). They have a fixed layout and limited customization.

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| Login | `/account/login` | `templates/customers/login.liquid` | liquid | P1 | Email + password form. Link to register and forgot password. |
| Register | `/account/register` | `templates/customers/register.liquid` | liquid | P1 | Registration form. |
| Account Dashboard | `/account` | `templates/customers/account.liquid` | liquid | P1 | Order history, account details. |
| Order Detail | `/account/orders/{id}` | `templates/customers/order.liquid` | liquid | P1 | Single order details. |
| Addresses | `/account/addresses` | `templates/customers/addresses.liquid` | liquid | P2 | Manage saved addresses. |
| Reset Password | `/account/reset/{token}` | `templates/customers/reset_password.liquid` | liquid | P1 | Password reset form. |
| Activate Account | `/account/activate/{token}` | `templates/customers/activate_account.liquid` | liquid | P2 | Account activation after invite. |

---

## 6. System Pages

| Page | URL | Template | Type | Priority | Notes |
|---|---|---|---|---|---|
| 404 Page | (any invalid URL) | `templates/404.json` | json | P1 | Friendly error with navigation help. |
| Password Page | `/password` | `templates/password.json` | json | P2 | Storefront password gate. Uses `layout/password.liquid`. |
| Gift Card | `/gift_cards/{id}` | `templates/gift_card.liquid` | liquid | P2 | Gift card display with code and balance. |

---

## 7. Non-Page Routes (No Template Needed)

These exist in the Shopify storefront but don't have templates:

| Route | Purpose | Notes |
|---|---|---|
| `/cart/add.js` | AJAX add to cart | Used by product forms |
| `/cart/change.js` | AJAX update cart line | Used by cart drawer/page |
| `/cart/clear.js` | AJAX clear cart | Rarely used |
| `/cart.js` | Get cart JSON | Used by cart drawer to refresh |
| `/search/suggest.json` | Predictive search | Used by search component |
| `/checkout` | Shopify checkout | Hosted by Shopify. Not customizable in theme (except checkout extensibility). |

---

## 8. Page-to-Section Mapping (High Level)

Detailed section assignments are in `/docs/section-map.md`. This is a summary.

### Homepage (`index.json`)
1. Announcement bar (global, in theme.liquid)
2. Hero banner
3. Featured collection / product grid
4. Value propositions (icon grid)
5. Testimonials / reviews showcase
6. Image with text (brand story)
7. Newsletter signup
8. Rich text / CTA block

### Product Page (`product.json`)
1. Product media gallery
2. Product info (title, price, variant picker, add-to-cart)
3. Product description (collapsible tabs or rich text)
4. Reviews section
5. Related products / "You may also like"
6. Recently viewed

### Collection Page (`collection.json`)
1. Collection header (title, description, banner image)
2. Toolbar (filter toggle, sort, view toggle)
3. Product grid
4. Pagination

### Cart Page (`cart.json`)
1. Cart line items
2. Cart upsells
3. Order summary / totals
4. Trust badges / guarantees

---

## 9. URL Mapping Assumptions

The following URL patterns are expected based on standard Shopify DTC storefronts:

```
/                               → Homepage
/products/*                     → Product pages
/collections/*                  → Collection pages
/collections                    → All collections
/cart                           → Cart page
/pages/about                    → About page
/pages/faq                      → FAQ page
/pages/contact                  → Contact page
/policies/*                     → Policy pages
/blogs/*                        → Blog listing
/blogs/*/*                      → Blog articles
/account                        → Account dashboard
/account/login                  → Login
/account/register               → Register
/search                         → Search results
/password                       → Password page
```

If the live site uses custom URL paths beyond these, they are likely Shopify pages with custom handles. Those are covered by the generic `page.json` template.
