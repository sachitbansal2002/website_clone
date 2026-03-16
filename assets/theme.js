/**
 * theme.js
 * Global theme JavaScript — shared utilities and site-wide interactions.
 *
 * Responsibilities:
 *   - Sticky header behavior
 *   - Mobile menu toggle
 *   - Overlay management
 *   - Accessible focus trap (utility)
 *   - Cart count badge updates (listens for Shopify cart events)
 *   - Shared event bus
 *   - DOM ready helper
 *
 * EXTENSION POINT:
 *   - Cart drawer: listen to `theme:cart:open` event dispatched from this file.
 *   - Search modal: listen to `theme:search:open`.
 *   - Section-specific JS should live in dedicated asset files or inline <script>
 *     tags within sections, NOT in this file.
 *   - Do NOT add tracking/analytics code here.
 *
 * Dependencies: None (vanilla JS, no framework required).
 * Browser support: Modern browsers (ES2020+). Shopify polyfills handle older browsers.
 */

(function () {
  'use strict';

  /* ============================================================
     THEME NAMESPACE
  ============================================================ */

  window.Theme = window.Theme || {};

  const Theme = window.Theme;


  /* ============================================================
     EVENT BUS
     Lightweight pub/sub for decoupled component communication.

     Usage:
       Theme.events.on('theme:cart:updated', (data) => { ... });
       Theme.events.emit('theme:cart:updated', { count: 3 });
  ============================================================ */

  Theme.events = {
    _listeners: {},

    on(event, handler) {
      if (!this._listeners[event]) this._listeners[event] = [];
      this._listeners[event].push(handler);
      return () => this.off(event, handler); // returns unsubscribe function
    },

    off(event, handler) {
      if (!this._listeners[event]) return;
      this._listeners[event] = this._listeners[event].filter(h => h !== handler);
    },

    emit(event, data) {
      if (!this._listeners[event]) return;
      this._listeners[event].forEach(handler => {
        try { handler(data); } catch (e) { console.error(`[Theme] Event handler error (${event}):`, e); }
      });
      // Also dispatch as a native DOM CustomEvent for cross-script communication
      document.dispatchEvent(new CustomEvent(event, { detail: data, bubbles: true }));
    }
  };


  /* ============================================================
     DOM UTILITIES
  ============================================================ */

  Theme.utils = {
    /** Safely query a single element */
    qs(selector, context = document) {
      return context.querySelector(selector);
    },

    /** Safely query multiple elements as an Array */
    qsa(selector, context = document) {
      return Array.from(context.querySelectorAll(selector));
    },

    /** Throttle a function to run at most once per `limit` ms */
    throttle(fn, limit = 100) {
      let inThrottle = false;
      return function (...args) {
        if (!inThrottle) {
          fn.apply(this, args);
          inThrottle = true;
          setTimeout(() => { inThrottle = false; }, limit);
        }
      };
    },

    /** Debounce a function — waits `delay` ms after last call */
    debounce(fn, delay = 300) {
      let timer;
      return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    },

    /** Trap focus inside a container (for modals/drawers) */
    trapFocus(container, initialFocus = null) {
      const focusable = Array.from(
        container.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), ' +
          'select:not([disabled]), textarea:not([disabled]), ' +
          '[tabindex]:not([tabindex="-1"])'
        )
      ).filter(el => !el.closest('[hidden]') && !el.closest('[aria-hidden="true"]'));

      if (!focusable.length) return;

      const first = focusable[0];
      const last  = focusable[focusable.length - 1];

      const target = initialFocus || first;
      target.focus();

      function handleKeyDown(e) {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      container.addEventListener('keydown', handleKeyDown);

      // Return cleanup function
      return () => container.removeEventListener('keydown', handleKeyDown);
    },

    /** Remove focus trap */
    removeTrapFocus(container) {
      // Focus trap cleanup is handled by the returned function from trapFocus
      // This is a convenience method for manual cleanup
      const firstFocusable = container.querySelector('[tabindex]:not([tabindex="-1"])');
      if (firstFocusable) firstFocusable.blur();
    },

    /** Announce text to screen readers via a live region */
    announce(message, politeness = 'polite') {
      let announcer = document.getElementById('theme-announcer');
      if (!announcer) {
        announcer = document.createElement('div');
        announcer.id = 'theme-announcer';
        announcer.setAttribute('aria-live', politeness);
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'visually-hidden';
        document.body.appendChild(announcer);
      }
      announcer.setAttribute('aria-live', politeness);
      // Clear then set to ensure re-announcement
      announcer.textContent = '';
      requestAnimationFrame(() => { announcer.textContent = message; });
    }
  };


  /* ============================================================
     OVERLAY MANAGER
  ============================================================ */

  Theme.overlay = {
    _overlay: null,
    _stack: [],
    _bodyScrollY: 0,

    init() {
      this._overlay = Theme.utils.qs('#overlay');
      if (!this._overlay) return;
      this._overlay.addEventListener('click', () => this._handleClick());
    },

    show(id, onClose) {
      this._stack.push({ id, onClose });
      this._overlay.classList.add('is-visible');
      document.body.classList.add('overflow-hidden');
      this._bodyScrollY = window.scrollY;
      document.body.style.top = `-${this._bodyScrollY}px`;
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    },

    hide(id) {
      this._stack = this._stack.filter(item => item.id !== id);
      if (this._stack.length === 0) {
        this._overlay.classList.remove('is-visible');
        document.body.classList.remove('overflow-hidden');
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, this._bodyScrollY);
      }
    },

    _handleClick() {
      if (!this._stack.length) return;
      const top = this._stack[this._stack.length - 1];
      if (top.onClose) top.onClose();
      this.hide(top.id);
    }
  };


  /* ============================================================
     STICKY HEADER
  ============================================================ */

  Theme.stickyHeader = {
    _header: null,
    _isSticky: false,
    _threshold: 10,

    init() {
      this._header = Theme.utils.qs('#SiteHeader');
      if (!this._header || !this._header.classList.contains('header--sticky-enabled')) return;

      const handler = Theme.utils.throttle(() => this._update(), 50);
      window.addEventListener('scroll', handler, { passive: true });
      this._update();
    },

    _update() {
      const shouldBeSticky = window.scrollY > this._threshold;
      if (shouldBeSticky === this._isSticky) return;
      this._isSticky = shouldBeSticky;
      this._header.classList.toggle('is-sticky', shouldBeSticky);
    }
  };


  /* ============================================================
     MOBILE MENU
     EXTENSION POINT: Replace this with a full navigation drawer
     implementation in the navigation/header agent's section JS.
     This provides the minimum viable toggle behavior.
  ============================================================ */

  Theme.mobileMenu = {
    _trigger: null,
    _menu: null,
    _isOpen: false,
    _cleanupFocusTrap: null,

    init() {
      this._trigger = Theme.utils.qs('[data-action="open-mobile-menu"]');
      this._menu    = Theme.utils.qs('#MobileMenu');
      if (!this._trigger) return;

      this._trigger.addEventListener('click', () => this.toggle());
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this._isOpen) this.close();
      });
    },

    open() {
      if (!this._menu) return;
      this._isOpen = true;
      this._menu.removeAttribute('hidden');
      this._menu.setAttribute('aria-hidden', 'false');
      this._trigger.setAttribute('aria-expanded', 'true');
      Theme.overlay.show('mobile-menu', () => this.close());
      this._cleanupFocusTrap = Theme.utils.trapFocus(this._menu);
      Theme.events.emit('theme:mobile-menu:opened');
    },

    close() {
      if (!this._menu) return;
      this._isOpen = false;
      this._menu.setAttribute('hidden', '');
      this._menu.setAttribute('aria-hidden', 'true');
      this._trigger.setAttribute('aria-expanded', 'false');
      Theme.overlay.hide('mobile-menu');
      if (this._cleanupFocusTrap) {
        this._cleanupFocusTrap();
        this._cleanupFocusTrap = null;
      }
      this._trigger.focus();
      Theme.events.emit('theme:mobile-menu:closed');
    },

    toggle() {
      this._isOpen ? this.close() : this.open();
    }
  };


  /* ============================================================
     SEARCH TRIGGER
     EXTENSION POINT: Search agent wires a modal/drawer to these events.
  ============================================================ */

  Theme.search = {
    init() {
      Theme.utils.qsa('[data-action="open-search"]').forEach(btn => {
        btn.addEventListener('click', () => {
          Theme.events.emit('theme:search:open');
        });
      });
    }
  };


  /* ============================================================
     CART COUNT
     Listens for Shopify cart change events and updates badge counts.
     EXTENSION POINT: Cart agent should emit `theme:cart:updated` with
     { count: number } after any cart mutation.
  ============================================================ */

  Theme.cartCount = {
    init() {
      Theme.events.on('theme:cart:updated', ({ count }) => this._update(count));

      // Also listen for native Shopify cart change (cart.js AJAX responses)
      document.addEventListener('cart:updated', (e) => {
        const count = e.detail?.cart?.item_count ?? 0;
        this._update(count);
      });
    },

    _update(count) {
      const badges = Theme.utils.qsa('[data-cart-count]');
      const triggers = Theme.utils.qsa('[data-cart-trigger]');
      badges.forEach(badge => {
        badge.textContent = count;
        badge.classList.toggle('hidden', count === 0);
      });
      triggers.forEach(trigger => {
        trigger.setAttribute('aria-label', `Cart (${count} item${count !== 1 ? 's' : ''})`);
      });
    }
  };


  /* ============================================================
     ACCESSIBLE DISCLOSURE
     Handles [data-disclosure] toggle pattern for dropdowns/accordions.
     Pattern: data-disclosure-trigger controls data-disclosure-panel.

     Usage in Liquid:
       <button
         data-disclosure-trigger
         aria-expanded="false"
         aria-controls="panel-id"
       >Toggle</button>
       <div id="panel-id" data-disclosure-panel hidden>Content</div>
  ============================================================ */

  Theme.disclosure = {
    init() {
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-disclosure-trigger]');
        if (!trigger) return;

        const panelId = trigger.getAttribute('aria-controls');
        const panel   = panelId ? Theme.utils.qs(`#${panelId}`) : trigger.nextElementSibling;
        if (!panel) return;

        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        this._toggle(trigger, panel, !isOpen);
      });

      // Close on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const openTrigger = Theme.utils.qs('[data-disclosure-trigger][aria-expanded="true"]');
        if (!openTrigger) return;
        const panelId = openTrigger.getAttribute('aria-controls');
        const panel   = panelId ? Theme.utils.qs(`#${panelId}`) : openTrigger.nextElementSibling;
        if (panel) this._toggle(openTrigger, panel, false);
        openTrigger.focus();
      });
    },

    _toggle(trigger, panel, open) {
      trigger.setAttribute('aria-expanded', open);
      panel.hidden = !open;
      Theme.events.emit('theme:disclosure:toggled', { trigger, panel, open });
    }
  };


  /* ============================================================
     SMOOTH SCROLL TO ANCHOR
  ============================================================ */

  Theme.smoothScroll = {
    init() {
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;

        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) return;

        const target = Theme.utils.qs(`#${targetId}`);
        if (!target) return;

        e.preventDefault();

        const headerHeight = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--header-height') || '64'
        );

        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    }
  };


  /* ============================================================
     LAZY SECTION INIT
     Sections can register themselves for deferred init via:
       document.addEventListener('theme:section:init', (e) => {
         const { sectionId, sectionType } = e.detail;
         if (sectionType === 'my-section') { ... }
       });
  ============================================================ */

  Theme.sections = {
    init() {
      // Notify all sections that theme is ready
      Theme.utils.qsa('[data-section-type]').forEach(el => {
        Theme.events.emit('theme:section:init', {
          sectionId:   el.dataset.sectionId,
          sectionType: el.dataset.sectionType,
          el
        });
      });
    }
  };


  /* ============================================================
     BOOTSTRAP — runs after DOM is ready
  ============================================================ */

  function bootstrap() {
    Theme.overlay.init();
    Theme.stickyHeader.init();
    Theme.mobileMenu.init();
    Theme.search.init();
    Theme.cartCount.init();
    Theme.disclosure.init();
    Theme.smoothScroll.init();
    Theme.sections.init();

    // Signal that theme JS is fully loaded
    document.documentElement.classList.add('theme-loaded');
    Theme.events.emit('theme:ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
