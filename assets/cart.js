/**
 * cart.js — Privia Theme Cart System
 * ────────────────────────────────────────────────────────────────────────────
 * Implements:
 *   - CartDrawer        (web component: <cart-drawer>)
 *   - CartItems         (web component: <cart-items>)
 *   - CartRemoveButton  (web component: <cart-remove-button>)
 *   - CartNote          (web component: <cart-note>)
 *   - QuantityInput     (web component: <quantity-input>)
 *   - ShippingProgressBar (web component: <shipping-progress-bar>)
 *
 * Cart API: Uses Shopify's /cart/change.js and Section Rendering API.
 *
 * Analytics extension points:
 *   All user actions dispatch custom events on `document`:
 *     - privia:cart:drawer_opened
 *     - privia:cart:drawer_closed
 *     - privia:cart:updated         { detail: { cart } }
 *     - privia:cart:item_removed    { detail: { key, cart } }
 *     - privia:cart:quantity_changed { detail: { key, quantity, cart } }
 *     - privia:cart:note_updated    { detail: { note } }
 *
 * Upsell extension point:
 *   After any cart update, [data-cart-upsell-product-ids] is refreshed with
 *   the current product IDs in the cart so recommendation apps can react.
 * ────────────────────────────────────────────────────────────────────────────
 */

/* ═══════════════════════════════════════════════════════════════════════════
   Utility helpers
═══════════════════════════════════════════════════════════════════════════ */

/**
 * POST to a Shopify cart endpoint and return parsed JSON.
 * @param {string} url
 * @param {Object} [body]
 * @returns {Promise<Object>}
 */
async function cartFetch(url, body = null) {
  const options = {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  };
  if (body) options.body = JSON.stringify(body);
  const response = await fetch(url, options);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || response.statusText);
  }
  return response.json();
}

/**
 * Re-render one or more Shopify sections via the Section Rendering API.
 * Returns a map of { sectionId: htmlString }.
 * @param {string[]} sectionIds
 * @returns {Promise<Object>}
 */
async function fetchSectionRenders(sectionIds) {
  const url = `${window.Shopify?.routes?.root || '/'}?sections=${sectionIds.join(',')}`;
  const response = await fetch(url, {
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  });
  if (!response.ok) throw new Error('Section render failed');
  return response.json();
}

/**
 * Debounce a function call.
 * @param {Function} fn
 * @param {number} delay
 */
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Emit a custom analytics event on document.
 * Intentionally a no-op if event dispatch fails.
 * @param {string} name
 * @param {Object} [detail]
 */
function emitCartEvent(name, detail = {}) {
  try {
    document.dispatchEvent(
      new CustomEvent(name, { bubbles: true, detail })
    );
  } catch (_) {}
}

/**
 * Trap focus inside a container (for accessibility).
 * @param {HTMLElement} container
 */
function trapFocus(container) {
  const focusable = container.querySelectorAll(
    'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  container._trapHandler = (e) => {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  };
  container.addEventListener('keydown', container._trapHandler);
  first.focus();
}

/**
 * Release trapped focus from a container.
 * @param {HTMLElement} container
 */
function releaseFocus(container) {
  if (container._trapHandler) {
    container.removeEventListener('keydown', container._trapHandler);
    container._trapHandler = null;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   Sections to re-render after cart mutations
═══════════════════════════════════════════════════════════════════════════ */
const SECTIONS_TO_RENDER = [
  {
    id: 'cart-drawer',
    selector: '#CartDrawer',
    section: 'cart-drawer',
  },
  {
    id: 'cart-icon-bubble',
    selector: '#cart-icon-bubble',
    section: 'cart-icon-bubble',
  },
];

const PAGE_SECTIONS_TO_RENDER = [
  {
    id: 'main-cart-items',
    selector: '#CartPage-Items',
    section: 'main-cart-items',
  },
  {
    id: 'main-cart-footer',
    selector: '#CartPage-Summary',
    section: 'main-cart-footer',
  },
  {
    id: 'cart-icon-bubble',
    selector: '#cart-icon-bubble',
    section: 'cart-icon-bubble',
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   QuantityInput — <quantity-input>
═══════════════════════════════════════════════════════════════════════════ */
class QuantityInput extends HTMLElement {
  connectedCallback() {
    this.input        = this.querySelector('input[type="number"]');
    this.changeEvent  = new Event('change', { bubbles: true });
    this.minusButton  = this.querySelector('[name="minus"]');
    this.plusButton   = this.querySelector('[name="plus"]');

    this.minusButton?.addEventListener('click', () => this.adjustValue(-1));
    this.plusButton?.addEventListener('click',  () => this.adjustValue(1));
    this.input?.addEventListener('change', () => this.validateAndClamp());
  }

  adjustValue(delta) {
    if (!this.input) return;
    const prev = parseInt(this.input.value, 10) || 1;
    const next = Math.max(parseInt(this.input.min, 10) || 1, prev + delta);
    const max  = parseInt(this.input.max, 10);
    if (max && next > max) return;

    this.input.value = next;
    this.input.dispatchEvent(this.changeEvent);
    this.updateButtonStates();
  }

  validateAndClamp() {
    if (!this.input) return;
    const min = parseInt(this.input.min, 10) || 1;
    const max = parseInt(this.input.max, 10);
    let val   = parseInt(this.input.value, 10);

    if (isNaN(val) || val < min) val = min;
    if (max && val > max)        val = max;
    this.input.value = val;
    this.updateButtonStates();
  }

  updateButtonStates() {
    if (!this.input) return;
    const val = parseInt(this.input.value, 10);
    const min = parseInt(this.input.min, 10) || 1;
    const max = parseInt(this.input.max, 10);
    if (this.minusButton) this.minusButton.disabled = val <= min;
    if (this.plusButton  && max) this.plusButton.disabled = val >= max;
  }
}
customElements.define('quantity-input', QuantityInput);

/* ═══════════════════════════════════════════════════════════════════════════
   CartRemoveButton — <cart-remove-button>
═══════════════════════════════════════════════════════════════════════════ */
class CartRemoveButton extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', (e) => {
      e.preventDefault();
      const key   = this.dataset.cartItemKey;
      const index = this.dataset.index;
      this.closest('cart-items')?.removeItem(key, index);
    });
  }
}
customElements.define('cart-remove-button', CartRemoveButton);

/* ═══════════════════════════════════════════════════════════════════════════
   CartNote — <cart-note>
═══════════════════════════════════════════════════════════════════════════ */
class CartNote extends HTMLElement {
  connectedCallback() {
    this.textarea = this.querySelector('textarea');
    if (!this.textarea) return;
    this.textarea.addEventListener(
      'change',
      debounce(this.onNoteChange.bind(this), 400)
    );
  }

  async onNoteChange() {
    const note = this.textarea.value;
    try {
      await cartFetch('/cart/update.js', { note });
      emitCartEvent('privia:cart:note_updated', { note });
    } catch (err) {
      console.error('[CartNote] Failed to update note:', err);
    }
  }
}
customElements.define('cart-note', CartNote);

/* ═══════════════════════════════════════════════════════════════════════════
   ShippingProgressBar — <shipping-progress-bar>
═══════════════════════════════════════════════════════════════════════════ */
class ShippingProgressBar extends HTMLElement {
  connectedCallback() {
    document.addEventListener('privia:cart:updated', (e) => {
      const cartTotal = e.detail?.cart?.total_price;
      if (cartTotal != null) this.update(cartTotal);
    });
  }

  update(cartTotal) {
    const threshold = parseInt(this.dataset.threshold, 10);
    if (!threshold) return;

    const progress  = Math.min(Math.round((cartTotal / threshold) * 100), 100);
    const reached   = cartTotal >= threshold;
    const fill      = this.querySelector('.shipping-bar__fill');
    const track     = this.querySelector('.shipping-bar__track');
    const textEl    = this.querySelector('.shipping-bar__text');
    const iconEl    = this.querySelector('.shipping-bar__icon');

    if (fill)  fill.style.width = `${progress}%`;
    if (track) track.setAttribute('aria-valuenow', progress);

    if (textEl) {
      if (reached) {
        const msg = this.dataset.reachedMessage ||
          "You've unlocked FREE shipping!";
        textEl.textContent = msg;
        textEl.classList.add('shipping-bar__text--reached');
      } else {
        const remaining     = threshold - cartTotal;
        const formatter     = new Intl.NumberFormat(
          document.documentElement.lang || 'en',
          { style: 'currency', currency: window.Shopify?.currency?.active || 'USD' }
        );
        const formattedAmt  = formatter.format(remaining / 100);
        const template      = this.dataset.progressMessage ||
          `Add ${formattedAmt} more for FREE shipping`;
        textEl.textContent  = template.replace('[amount]', formattedAmt);
        textEl.classList.remove('shipping-bar__text--reached');
      }
    }

    if (iconEl) {
      iconEl.innerHTML = reached
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><polyline points="20 6 9 17 4 12"></polyline></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>';
    }

    this.dataset.cartTotal = cartTotal;
  }
}
customElements.define('shipping-progress-bar', ShippingProgressBar);

/* ═══════════════════════════════════════════════════════════════════════════
   CartItems — <cart-items>
   Handles quantity changes and item removals for both drawer and page.
═══════════════════════════════════════════════════════════════════════════ */
class CartItems extends HTMLElement {
  connectedCallback() {
    this.currentItemCount = Array.from(
      this.querySelectorAll('[data-line-item-key]')
    ).length;

    this.debouncedOnChange = debounce(this.onChange.bind(this), 350);
    this.addEventListener('change', this.debouncedOnChange);
  }

  /* Called when a quantity input changes */
  onChange(event) {
    const input = event.target;
    if (!input.matches('input[type="number"][data-cart-item-key]')) return;

    const key      = input.dataset.cartItemKey;
    const line     = parseInt(input.dataset.line, 10);
    const quantity = parseInt(input.value, 10);
    if (isNaN(quantity) || quantity < 0) return;

    this.setLoadingState(key, true);
    this.updateQuantity(key, line, quantity);
  }

  async updateQuantity(key, line, quantity) {
    try {
      const cart = await cartFetch('/cart/change.js', { id: key, quantity });
      emitCartEvent('privia:cart:quantity_changed', { key, quantity, cart });
      emitCartEvent('privia:cart:updated', { cart });

      await this.reRenderSections();
    } catch (err) {
      this.setLoadingState(key, false);
      this.showError(
        line,
        'Something went wrong. Please refresh the page and try again.'
      );
      console.error('[CartItems] updateQuantity failed:', err);
    }
  }

  async removeItem(key, line) {
    this.setLoadingState(key, true);
    try {
      const cart = await cartFetch('/cart/change.js', { id: key, quantity: 0 });
      emitCartEvent('privia:cart:item_removed', { key, cart });
      emitCartEvent('privia:cart:updated', { cart });

      await this.reRenderSections();
    } catch (err) {
      this.setLoadingState(key, false);
      this.showError(line, 'Could not remove item. Please try again.');
      console.error('[CartItems] removeItem failed:', err);
    }
  }

  /**
   * Determine whether we're in a drawer or page context and re-render
   * the appropriate sections via the Section Rendering API.
   */
  async reRenderSections() {
    const isDrawer  = !!this.closest('#CartDrawer');
    const sections  = isDrawer ? SECTIONS_TO_RENDER : PAGE_SECTIONS_TO_RENDER;
    const sectionIds = sections.map((s) => s.section || s.id);

    const renders = await fetchSectionRenders(sectionIds);

    sections.forEach(({ section, id, selector }) => {
      const key = section || id;
      const html = renders[key];
      if (!html) return;
      const target = document.querySelector(selector || `#${key}`);
      if (!target) return;

      // Parse and extract the inner HTML of the section wrapper
      const parser  = new DOMParser();
      const doc     = parser.parseFromString(html, 'text/html');
      const fresh   = doc.querySelector(selector || `#${key}`);
      if (fresh) {
        target.innerHTML = fresh.innerHTML;
      }
    });

    // After drawer re-render, re-open if it was open
    const drawer = document.querySelector('cart-drawer');
    if (drawer && drawer.getAttribute('aria-expanded') === 'true') {
      drawer.open();
    }

    // Update upsell product IDs
    this.refreshUpsellProductIds();
  }

  refreshUpsellProductIds() {
    // Re-collect product IDs from updated DOM for recommendation apps
    const upsellEls = document.querySelectorAll('[data-cart-upsell-product-ids]');
    upsellEls.forEach((el) => {
      const items = document.querySelectorAll('[data-variant-id]');
      const ids   = Array.from(items)
        .map((i) => i.dataset.variantId)
        .filter(Boolean)
        .join(',');
      el.dataset.cartUpsellProductIds = ids;
    });
  }

  setLoadingState(key, loading) {
    const item = this.querySelector(`[data-line-item-key="${key}"]`);
    if (!item) return;
    if (loading) {
      item.classList.add('cart-item--loading');
      item.setAttribute('aria-busy', 'true');
    } else {
      item.classList.remove('cart-item--loading');
      item.removeAttribute('aria-busy');
    }
  }

  showError(line, message) {
    const errorEl = this.querySelector(`#Line-item-error-${line}`) ||
      this.querySelector('[id$="CartErrors"]');
    if (errorEl) {
      errorEl.textContent = message;
      setTimeout(() => { errorEl.textContent = ''; }, 4000);
    }
  }
}
customElements.define('cart-items', CartItems);

/* ═══════════════════════════════════════════════════════════════════════════
   CartDrawer — <cart-drawer>
═══════════════════════════════════════════════════════════════════════════ */
class CartDrawer extends HTMLElement {
  connectedCallback() {
    this._previouslyFocused = null;

    // Close on overlay click
    const overlay = this.querySelector('#CartDrawer-Overlay');
    overlay?.addEventListener('click', () => this.close());

    // Close button
    const closeBtn = this.querySelector('#CartDrawer-Close');
    closeBtn?.addEventListener('click', () => this.close());

    // Close on Escape
    this.addEventListener('keyup', (e) => {
      if (e.key === 'Escape') this.close();
    });

    // Wire cart icon to open drawer
    this.wireCartIcon();

    // After any cart update, re-open with focus
    document.addEventListener('privia:cart:updated', () => {
      if (this.getAttribute('aria-expanded') === 'true') {
        this.open();
      }
    });
  }

  wireCartIcon() {
    const cartIcon = document.querySelector('#cart-icon-bubble');
    if (!cartIcon) return;

    const cartType = cartIcon.dataset.cartType || 'drawer';
    if (cartType !== 'drawer') return;

    cartIcon.setAttribute('role', 'button');
    cartIcon.setAttribute('aria-haspopup', 'dialog');
    cartIcon.setAttribute('aria-controls', 'CartDrawer');

    cartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      this._previouslyFocused = cartIcon;
      this.open();
    });
  }

  open(focusTarget) {
    this.setAttribute('aria-expanded', 'true');
    document.body.classList.add('cart-drawer-open');

    const panel = this.querySelector('.cart-drawer__panel');
    if (panel) trapFocus(panel);

    emitCartEvent('privia:cart:drawer_opened');
  }

  close() {
    this.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('cart-drawer-open');

    const panel = this.querySelector('.cart-drawer__panel');
    if (panel) releaseFocus(panel);

    if (this._previouslyFocused) {
      this._previouslyFocused.focus();
      this._previouslyFocused = null;
    }

    emitCartEvent('privia:cart:drawer_closed');
  }
}
customElements.define('cart-drawer', CartDrawer);

/* ═══════════════════════════════════════════════════════════════════════════
   Global: handle add-to-cart forms to open the drawer
═══════════════════════════════════════════════════════════════════════════ */
document.addEventListener('submit', async (e) => {
  const form = e.target;
  if (!form.matches('[action*="/cart/add"]')) return;

  const drawer   = document.querySelector('cart-drawer');
  const cartType = document.querySelector('#cart-icon-bubble')?.dataset.cartType;
  if (!drawer || cartType !== 'drawer') return;

  e.preventDefault();

  const submitBtn = form.querySelector('[type="submit"]');
  const originalText = submitBtn?.textContent;
  if (submitBtn) {
    submitBtn.disabled    = true;
    submitBtn.textContent = 'Adding…';
  }

  try {
    const formData = new FormData(form);
    const body     = {};
    formData.forEach((value, key) => { body[key] = value; });

    const addedItem = await cartFetch('/cart/add.js', body);
    const cart      = await cartFetch('/cart.js');

    emitCartEvent('privia:cart:item_added', { item: addedItem, cart });
    emitCartEvent('privia:cart:updated', { cart });

    // Re-render sections then open drawer
    const renders = await fetchSectionRenders(
      SECTIONS_TO_RENDER.map((s) => s.section || s.id)
    );
    SECTIONS_TO_RENDER.forEach(({ section, id, selector }) => {
      const key    = section || id;
      const html   = renders[key];
      if (!html) return;
      const target = document.querySelector(selector || `#${key}`);
      if (!target) return;
      const parser = new DOMParser();
      const doc    = parser.parseFromString(html, 'text/html');
      const fresh  = doc.querySelector(selector || `#${key}`);
      if (fresh) target.innerHTML = fresh.innerHTML;
    });

    drawer.open();
  } catch (err) {
    console.error('[Cart] Add to cart failed:', err);
    // Surface error — product page handles its own error display
  } finally {
    if (submitBtn) {
      submitBtn.disabled    = false;
      submitBtn.textContent = originalText;
    }
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   Analytics stub — future tracking hooks
   ───────────────────────────────────────────────────────────────────────────
   Implement your pixel / analytics logic by listening to these events:

   document.addEventListener('privia:cart:item_added',     (e) => { ... });
   document.addEventListener('privia:cart:item_removed',   (e) => { ... });
   document.addEventListener('privia:cart:quantity_changed', (e) => { ... });
   document.addEventListener('privia:cart:updated',        (e) => { ... });
   document.addEventListener('privia:cart:drawer_opened',  (e) => { ... });
   document.addEventListener('privia:cart:drawer_closed',  (e) => { ... });

   Each event detail contains the relevant cart/item data.
   This file intentionally contains NO tracking code.
═══════════════════════════════════════════════════════════════════════════ */
