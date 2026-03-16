# Build Order

The following sequence is recommended for agent execution to minimize merge conflicts and dependency issues.

## Phase 1 — Foundation (complete)
- **Theme Foundation Agent** ✅

## Phase 2 — Core Commerce (parallel-safe)
These agents can work in parallel after Phase 1 is complete.

- **Navigation Agent** — mobile menu, mega-menu
- **Product Page Agent** — main-product section, variant picker, product form
- **Collection Agent** — main-collection, product card, filters

## Phase 3 — Cart & Checkout
Depends on: Product Page Agent (add-to-cart form)

- **Cart Agent** — cart drawer, mini-cart, main-cart page

## Phase 4 — Homepage
Depends on: Foundation, Cart Agent

- **Homepage Agent** — hero, features, testimonials, CTA band

## Phase 5 — Supporting Pages
Parallel-safe after Phase 1.

- **Blog/Content Agent** — blog index, article pages
- **Account Agent** — login, register, account dashboard
- **Search Agent** — search modal, search results page

## Phase 6 — Analytics & Tracking
Depends on: All phases complete.

- **Analytics Agent** — tracking pixels, event firing

## Phase 7 — Polish & QA
- Performance audit (image optimization, CSS/JS size)
- Accessibility audit
- Cross-browser QA

---

## Dependency Graph

```
Foundation
├── Navigation
├── Product Page
│   └── Cart ──── Homepage
├── Collection
├── Blog
├── Account
└── Search
         └── Analytics (all pages complete)
```
