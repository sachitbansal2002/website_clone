/**
 * collection-filters.js
 * Handles collection page filtering, sorting, and view toggle.
 * Uses Shopify's Storefront Filtering via URL params — no custom API calls needed.
 *
 * Owned by: Product + Collection Agent
 * Dependencies: None
 *
 * Features:
 *   - Sidebar filter checkbox changes update URL and reload the grid via AJAX
 *   - Sort-by select updates URL
 *   - Filter drawer open/close for mobile
 *   - Active filter count badge on filter button
 *   - Price range filter with debounced input
 *   - Grid / List view toggle (CSS class swap)
 *
 * Emits custom events:
 *   - collection:filtered  { filters, url }
 *   - collection:sorted    { sortBy, url }
 *
 * TRACKING AGENT: Listen to `collection:filtered` and `collection:sorted`
 * to fire analytics events.
 */

(function () {
  'use strict';

  /* ============================================================
     CONSTANTS
  ============================================================ */

  const SELECTOR = {
    section:       '[data-section-type="collection"]',
    grid:          '[data-product-grid]',
    filterInput:   '[data-filter-input]',
    sortSelect:    '[data-sort-select]',
    filterDrawer:  '[data-filter-drawer]',
    drawerTrigger: '[data-filter-drawer-trigger]',
    drawerClose:   '[data-filter-drawer-close]',
    drawerApply:   '[data-filter-drawer-apply]',
    filterApply:   '[data-filter-apply]',
    viewToggle:    '[data-view-toggle]',
    viewBtn:       '[data-view]',
    activeCount:   '[data-active-filter-count]',
    priceInput:    '[data-price-input]',
    productCount:  '[data-product-count]'
  };

  const DEBOUNCE_DELAY = 400;


  /* ============================================================
     MAIN CLASS
  ============================================================ */

  class CollectionFilters {
    constructor(sectionEl) {
      this.section = sectionEl;
      this._pendingURL = null;
      this._priceDebounce = null;

      this._bindFilterInputs();
      this._bindSort();
      this._bindFilterDrawer();
      this._bindViewToggle();
      this._bindPriceRange();
      this._updateActiveCount();
    }

    /* -------------------------------------------------------
       FILTER INPUTS (checkboxes)
    ------------------------------------------------------- */

    _bindFilterInputs() {
      this.section.querySelectorAll(SELECTOR.filterInput).forEach(input => {
        input.addEventListener('change', () => {
          this._applyFilters();
        });
      });

      // Sidebar apply button
      const applyBtn = this.section.querySelector(SELECTOR.filterApply);
      if (applyBtn) {
        applyBtn.addEventListener('click', () => this._applyFilters());
      }
    }

    _applyFilters() {
      const url = this._buildFilterURL();
      this._navigateToURL(url, 'collection:filtered');
    }

    _buildFilterURL() {
      const url     = new URL(window.location.href);
      const params  = new URLSearchParams();

      // Sort by — preserve current
      const currentSort = url.searchParams.get('sort_by');
      if (currentSort) params.set('sort_by', currentSort);

      // Collect all active filter values from DOM
      this.section.querySelectorAll(SELECTOR.filterInput).forEach(input => {
        if (input.checked && !input.disabled) {
          params.append(input.name, input.value);
        }
      });

      // Price range inputs
      this.section.querySelectorAll(SELECTOR.priceInput).forEach(input => {
        if (input.value !== '' && input.value !== '0') {
          params.set(input.name, input.value);
        }
      });

      // Preserve page if present
      const page = url.searchParams.get('page');
      if (page) params.set('page', '1'); // Reset to page 1 when filtering

      url.search = params.toString();
      return url.toString();
    }

    /* -------------------------------------------------------
       SORT
    ------------------------------------------------------- */

    _bindSort() {
      const select = this.section.querySelector(SELECTOR.sortSelect);
      if (!select) return;

      select.addEventListener('change', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('sort_by', select.value);
        url.searchParams.delete('page');
        this._navigateToURL(url.toString(), 'collection:sorted', { sortBy: select.value });
      });
    }

    /* -------------------------------------------------------
       PRICE RANGE
    ------------------------------------------------------- */

    _bindPriceRange() {
      this.section.querySelectorAll(SELECTOR.priceInput).forEach(input => {
        input.addEventListener('input', () => {
          clearTimeout(this._priceDebounce);
          this._priceDebounce = setTimeout(() => {
            this._applyFilters();
          }, DEBOUNCE_DELAY);
        });
      });
    }

    /* -------------------------------------------------------
       FILTER DRAWER
    ------------------------------------------------------- */

    _bindFilterDrawer() {
      const drawer  = this.section.querySelector(SELECTOR.filterDrawer);
      const trigger = this.section.querySelector(SELECTOR.drawerTrigger);

      if (!drawer || !trigger) return;

      trigger.addEventListener('click', () => this._openDrawer(drawer, trigger));

      drawer.querySelectorAll(SELECTOR.drawerClose).forEach(btn => {
        btn.addEventListener('click', () => this._closeDrawer(drawer, trigger));
      });

      const applyBtn = drawer.querySelector(SELECTOR.drawerApply);
      if (applyBtn) {
        applyBtn.addEventListener('click', () => {
          this._applyFilters();
          this._closeDrawer(drawer, trigger);
        });
      }

      // Close on Escape
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          this._closeDrawer(drawer, trigger);
        }
      });
    }

    _openDrawer(drawer, trigger) {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';

      // Focus first focusable element
      const firstFocusable = drawer.querySelector(
        'button, [href], input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable) firstFocusable.focus();
    }

    _closeDrawer(drawer, trigger) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      trigger.focus();
    }

    /* -------------------------------------------------------
       VIEW TOGGLE (grid / list)
    ------------------------------------------------------- */

    _bindViewToggle() {
      const toggleGroup = this.section.querySelector(SELECTOR.viewToggle);
      if (!toggleGroup) return;

      const grid = this.section.querySelector(SELECTOR.grid);

      toggleGroup.querySelectorAll(SELECTOR.viewBtn).forEach(btn => {
        btn.addEventListener('click', () => {
          const view = btn.dataset.view;

          toggleGroup.querySelectorAll(SELECTOR.viewBtn).forEach(b => {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });

          if (grid) {
            grid.dataset.view = view;
            grid.classList.toggle('product-grid--list', view === 'list');
          }

          try {
            sessionStorage.setItem('collection-view', view);
          } catch (e) { /* silent */ }
        });
      });

      // Restore saved view preference
      try {
        const savedView = sessionStorage.getItem('collection-view');
        if (savedView) {
          const savedBtn = toggleGroup.querySelector(`[data-view="${savedView}"]`);
          if (savedBtn) savedBtn.click();
        }
      } catch (e) { /* silent */ }
    }

    /* -------------------------------------------------------
       ACTIVE FILTER COUNT BADGE
    ------------------------------------------------------- */

    _updateActiveCount() {
      const badge = this.section.querySelector(SELECTOR.activeCount);
      if (!badge) return;

      const urlParams = new URLSearchParams(window.location.search);
      let count = 0;

      urlParams.forEach((val, key) => {
        if (key !== 'sort_by' && key !== 'page') count++;
      });

      if (count > 0) {
        badge.textContent = count;
        badge.style.display = '';
      } else {
        badge.style.display = 'none';
      }

      // Update product count label
      const countEl = this.section.querySelector(SELECTOR.productCount);
      if (countEl) {
        // Product count is already server-rendered; this is a client hook for AJAX re-renders
      }
    }

    /* -------------------------------------------------------
       NAVIGATION (AJAX-progressive)
    ------------------------------------------------------- */

    _navigateToURL(url, eventName, extraData = {}) {
      // Emit event for tracking agent
      const eventDetail = { url, filters: this._getActiveFilters(), ...extraData };
      document.dispatchEvent(new CustomEvent(eventName, { detail: eventDetail, bubbles: true }));
      if (window.Theme?.events) {
        window.Theme.events.emit(eventName, eventDetail);
      }

      // For now, full page navigation (standard Shopify filtering)
      // PROGRESSIVE ENHANCEMENT: Replace with fetch() + DOM swap for SPA-feel
      window.location.assign(url);
    }

    _getActiveFilters() {
      const active = [];
      this.section.querySelectorAll(SELECTOR.filterInput).forEach(input => {
        if (input.checked) active.push({ name: input.name, value: input.value });
      });
      return active;
    }
  }


  /* ============================================================
     ACCORDION (shared, used on description + FAQ sections)
  ============================================================ */

  function initAccordions(context = document) {
    context.querySelectorAll('[data-accordion]').forEach(accordion => {
      const trigger = accordion.querySelector('[data-accordion-trigger]');
      const content = accordion.querySelector('[data-accordion-content]');
      if (!trigger || !content) return;

      // Skip if already initialized
      if (accordion.dataset.accordionInit) return;
      accordion.dataset.accordionInit = 'true';

      trigger.addEventListener('click', () => {
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Close all in the same list (one-open behavior within a group)
        const listEl = accordion.closest('[data-accordion-list]');
        if (listEl) {
          listEl.querySelectorAll('[data-accordion]').forEach(sib => {
            if (sib !== accordion) {
              const sibTrigger = sib.querySelector('[data-accordion-trigger]');
              const sibContent = sib.querySelector('[data-accordion-content]');
              if (sibTrigger) sibTrigger.setAttribute('aria-expanded', 'false');
              if (sibContent) sibContent.hidden = true;
            }
          });
        }

        trigger.setAttribute('aria-expanded', !isOpen);
        content.hidden = isOpen;
      });
    });
  }


  /* ============================================================
     INIT
  ============================================================ */

  function init() {
    document.querySelectorAll(SELECTOR.section).forEach(section => {
      new CollectionFilters(section);
    });

    initAccordions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on Shopify section events
  document.addEventListener('shopify:section:load', e => {
    const sectionEl = e.target.querySelector(SELECTOR.section) || e.target;
    if (sectionEl.matches(SELECTOR.section)) {
      new CollectionFilters(sectionEl);
    }
    initAccordions(e.target);
  });

  // Export initAccordions so product-form sections can call it
  window.Theme = window.Theme || {};
  window.Theme.initAccordions = initAccordions;

})();
