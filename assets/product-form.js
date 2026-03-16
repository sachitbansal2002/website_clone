/**
 * product-form.js
 * Handles: variant selection, price updates, gallery sync, ATC submission,
 * sticky ATC bar visibility, and URL state via history.replaceState.
 *
 * Depends on: theme.js (window.Theme.events)
 * Emits custom events:
 *   - product:variant-changed  { variantId, variant, productId }
 *   - product:atc-success      { variantId, quantity, productId, productTitle }
 *   - product:atc-error        { error }
 *   - product:quick-add        { variantId, quantity }  (from related-products section)
 *
 * CART AGENT: Listen to `product:atc-success` and `product:quick-add` to add items
 * to cart via AJAX and trigger cart drawer.
 *
 * TRACKING AGENT: Listen to `product:variant-changed` for ViewContent updates,
 * and to `product:atc-success` for AddToCart events.
 */

(function () {
  'use strict';

  /* ============================================================
     PRODUCT FORM
  ============================================================ */

  class ProductForm {
    constructor(formEl, sectionId) {
      this.form        = formEl;
      this.sectionId   = sectionId;
      this.productId   = formEl.closest('[data-section-id]')?.dataset.sectionId;

      // Parse product JSON from adjacent script tag
      const jsonEl = document.getElementById(`product-json-${sectionId}`);
      if (!jsonEl) return;

      try {
        this.productData = JSON.parse(jsonEl.textContent);
      } catch (e) {
        console.error('[product-form] Failed to parse product JSON', e);
        return;
      }

      this.variants       = this.productData.variants;
      this.currentVariant = this._getInitialVariant();

      this._bindVariantPicker();
      this._bindQuantitySubmit();
      this._initStickyAtc();
    }

    /* -------------------------------------------------------
       VARIANT PICKER
    ------------------------------------------------------- */

    _getInitialVariant() {
      const urlParams   = new URLSearchParams(window.location.search);
      const variantId   = parseInt(urlParams.get('variant'));
      const byId        = this.variants.find(v => v.id === variantId);
      if (byId) return byId;
      return this.variants.find(v => v.available) || this.variants[0];
    }

    _bindVariantPicker() {
      const picker = this.form.querySelector('[data-variant-picker]');
      if (!picker) return;

      // Button-style pickers
      picker.querySelectorAll('[data-option-selector]').forEach(input => {
        input.addEventListener('change', () => this._onOptionChange());
      });

      // Dropdown pickers
      picker.querySelectorAll('select[data-option-selector]').forEach(select => {
        select.addEventListener('change', () => this._onOptionChange());
      });

      // Set initial state
      this._syncUI(this.currentVariant);
    }

    _onOptionChange() {
      const selectedOptions = this._getSelectedOptions();
      const matched = this._matchVariant(selectedOptions);
      if (!matched) return;

      this.currentVariant = matched;
      this._syncUI(matched);
      this._updateURL(matched);
      this._emitVariantChanged(matched);
    }

    _getSelectedOptions() {
      const picker = this.form.querySelector('[data-variant-picker]');
      if (!picker) return [];

      const options = [];

      // Radio button pickers
      const optionCount = parseInt(picker.dataset.optionCount || '1');
      for (let i = 0; i < 3; i++) {
        const checked = picker.querySelector(
          `[data-option-selector="${i}"]:checked`
        );
        const select = picker.querySelector(
          `select[data-option-selector="${i}"]`
        );
        if (checked) {
          options[i] = checked.value;
        } else if (select) {
          options[i] = select.value;
        }
      }

      return options;
    }

    _matchVariant(selectedOptions) {
      return this.variants.find(v => {
        return selectedOptions.every((opt, i) => {
          return opt === undefined || v[`option${i + 1}`] === opt;
        });
      });
    }

    _syncUI(variant) {
      if (!variant) return;

      // Update hidden variant ID input
      const idInput = this.form.querySelector('[data-variant-id]');
      if (idInput) idInput.value = variant.id;

      // Update price display
      this._updatePrice(variant);

      // Update ATC button state
      this._updateAtcButton(variant);

      // Update gallery (switch to variant image)
      this._updateGallery(variant);

      // Update sticky ATC bar
      this._updateStickyAtc(variant);

      // Update selected value labels
      this._updateOptionValueLabels(variant);

      // Mark unavailable options
      this._markUnavailableOptions();
    }

    _updatePrice(variant) {
      const priceWrap = document.getElementById(`price-${this.sectionId}`);
      if (!priceWrap) return;

      const hasCompare = variant.compare_at_price && variant.compare_at_price > variant.price;

      priceWrap.innerHTML = `
        <div class="price ${hasCompare ? 'price--on-sale' : ''}">
          <div class="price__amounts">
            <span class="price__current">${this._formatMoney(variant.price)}</span>
            ${hasCompare
              ? `<s class="price__was">${this._formatMoney(variant.compare_at_price)}</s>`
              : ''}
          </div>
        </div>
      `;

      // Update savings line
      const savingsEl = this.form.closest('section')?.querySelector('[data-savings]');
      if (savingsEl) {
        if (hasCompare) {
          const diff = variant.compare_at_price - variant.price;
          const pct  = Math.round((diff / variant.compare_at_price) * 100);
          savingsEl.style.display = '';
          savingsEl.querySelector('span') || (savingsEl.innerHTML = `You save ${this._formatMoney(diff)} (${pct}%)`);
        } else {
          savingsEl.style.display = 'none';
        }
      }
    }

    _updateAtcButton(variant) {
      const btn   = this.form.querySelector('[data-atc-button]');
      const label = this.form.querySelector('[data-atc-label]');
      if (!btn || !label) return;

      if (variant.available) {
        btn.disabled = false;
        label.textContent = btn.dataset.addLabel || window.Theme?.i18n?.add_to_cart || 'Add to cart';
      } else {
        btn.disabled = true;
        label.textContent = btn.dataset.soldOutLabel || window.Theme?.i18n?.sold_out || 'Sold out';
      }
    }

    _updateGallery(variant) {
      if (!variant.featured_image) return;

      const gallery = document.querySelector('[data-product-gallery]');
      if (!gallery) return;

      const mediaId = variant.featured_image.id;

      gallery.querySelectorAll('[data-media-id]').forEach(slide => {
        const isTarget = slide.dataset.mediaId == mediaId;
        slide.classList.toggle('is-active', isTarget);
      });

      gallery.querySelectorAll('[data-thumb-index]').forEach(thumb => {
        const isTarget = thumb.dataset.mediaId == mediaId;
        thumb.classList.toggle('is-active', isTarget);
      });

      // Keep track of current slide index
      const activeSlide = gallery.querySelector('.product-gallery__slide.is-active');
      if (activeSlide) {
        gallery.dataset.currentSlide = activeSlide.dataset.mediaIndex;
      }
    }

    _updateStickyAtc(variant) {
      const stickyBar   = document.getElementById(`sticky-atc-${this.sectionId}`);
      if (!stickyBar) return;

      const stickyPrice = stickyBar.querySelector('[data-sticky-price]');
      const stickyBtn   = stickyBar.querySelector('[data-sticky-atc-btn]');
      const stickyLabel = stickyBar.querySelector('[data-sticky-atc-label]');
      const stickyVar   = stickyBar.querySelector('[data-sticky-variant-info] .sticky-atc__variant-label');

      if (stickyPrice) {
        stickyPrice.innerHTML = `<span class="price__current">${this._formatMoney(variant.price)}</span>`;
      }

      if (stickyBtn) {
        stickyBtn.disabled = !variant.available;
      }

      if (stickyLabel) {
        stickyLabel.textContent = variant.available
          ? (stickyBar.dataset.label || 'Add to Cart')
          : (window.Theme?.i18n?.sold_out || 'Sold Out');
      }

      if (stickyVar) {
        stickyVar.textContent = variant.title !== 'Default Title' ? variant.title : '';
      }
    }

    _updateOptionValueLabels(variant) {
      const picker = this.form.querySelector('[data-variant-picker]');
      if (!picker) return;

      [variant.option1, variant.option2, variant.option3].forEach((val, i) => {
        if (!val) return;
        const label = picker.querySelector(`[data-option-value="${i}"]`);
        if (label) label.textContent = val;
      });
    }

    _markUnavailableOptions() {
      const picker = this.form.querySelector('[data-variant-picker]');
      if (!picker) return;

      picker.querySelectorAll('[data-option-index]').forEach(optionGroup => {
        const optionIndex = parseInt(optionGroup.dataset.optionIndex);
        optionGroup.querySelectorAll('.variant-picker__button').forEach(btn => {
          const value = btn.dataset.value;
          const isAvailable = this.variants.some(v => {
            return v[`option${optionIndex + 1}`] === value && v.available;
          });
          btn.classList.toggle('is-unavailable', !isAvailable);
        });
      });
    }

    /* -------------------------------------------------------
       URL & STATE
    ------------------------------------------------------- */

    _updateURL(variant) {
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url.toString());
    }

    /* -------------------------------------------------------
       ADD-TO-CART SUBMISSION
    ------------------------------------------------------- */

    _bindQuantitySubmit() {
      this.form.addEventListener('submit', e => {
        e.preventDefault();
        this._submitForm();
      });

      // Sticky ATC button
      const stickyBtn = document.getElementById(`sticky-atc-${this.sectionId}`)
        ?.querySelector('[data-sticky-atc-btn]');
      if (stickyBtn) {
        stickyBtn.addEventListener('click', () => this._submitForm());
      }
    }

    _submitForm() {
      const btn    = this.form.querySelector('[data-atc-button]');
      const label  = this.form.querySelector('[data-atc-label]');
      const spinner = this.form.querySelector('[data-atc-spinner]');

      if (btn?.disabled) return;

      // Loading state
      if (btn) btn.disabled = true;
      if (spinner) spinner.style.display = '';
      if (label) label.style.opacity = '0';

      const formData = new FormData(this.form);

      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body: formData
      })
      .then(r => r.json())
      .then(data => {
        if (data.status) {
          // Error returned from Shopify
          const err = new Error(data.description || 'Error adding to cart');
          err.status = data.status;
          throw err;
        }

        const variant  = this.currentVariant;
        const qty      = parseInt(formData.get('quantity') || '1');
        const payload  = {
          variantId:    variant.id,
          quantity:     qty,
          productId:    this.productData.id,
          productTitle: this.productData.title,
          price:        variant.price,
          lineItem:     data
        };

        // Emit success event — Cart Agent listens here
        document.dispatchEvent(new CustomEvent('product:atc-success', { detail: payload, bubbles: true }));
        if (window.Theme?.events) {
          window.Theme.events.emit('product:atc-success', payload);
          window.Theme.events.emit('cart:item-added', payload);
        }
      })
      .catch(err => {
        console.error('[product-form] ATC error', err);
        document.dispatchEvent(new CustomEvent('product:atc-error', { detail: { error: err }, bubbles: true }));
      })
      .finally(() => {
        if (btn) {
          btn.disabled = !this.currentVariant?.available;
        }
        if (spinner) spinner.style.display = 'none';
        if (label) label.style.opacity = '';
      });
    }

    /* -------------------------------------------------------
       STICKY ATC BAR
    ------------------------------------------------------- */

    _initStickyAtc() {
      const stickyBar = document.getElementById(`sticky-atc-${this.sectionId}`);
      if (!stickyBar) return;

      const mainAtcBtn = this.form.querySelector('[data-atc-button]');
      if (!mainAtcBtn) return;

      const observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) {
              stickyBar.classList.add('is-visible');
              stickyBar.setAttribute('aria-hidden', 'false');
            } else {
              stickyBar.classList.remove('is-visible');
              stickyBar.setAttribute('aria-hidden', 'true');
            }
          });
        },
        { threshold: 0 }
      );

      observer.observe(mainAtcBtn);
    }

    /* -------------------------------------------------------
       UTILITIES
    ------------------------------------------------------- */

    _formatMoney(cents) {
      if (typeof Shopify !== 'undefined' && Shopify.formatMoney) {
        return Shopify.formatMoney(cents, window.Shopify?.money_format || '${{amount}}');
      }
      return '$' + (cents / 100).toFixed(2);
    }

    _emitVariantChanged(variant) {
      const payload = {
        variantId:  variant.id,
        variant:    variant,
        productId:  this.productData.id
      };
      document.dispatchEvent(new CustomEvent('product:variant-changed', { detail: payload, bubbles: true }));
      if (window.Theme?.events) {
        window.Theme.events.emit('product:variant-changed', payload);
      }
    }
  }


  /* ============================================================
     QUICK-ADD (from product cards)
  ============================================================ */

  function initQuickAdd() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-quick-add]');
      if (!btn) return;

      e.preventDefault();

      const variantId = parseInt(btn.dataset.variantId);
      if (!variantId) return;

      btn.disabled = true;
      const originalContent = btn.innerHTML;
      btn.innerHTML = '<span class="loading-spinner loading-spinner--sm"></span>';

      fetch('/cart/add.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ id: variantId, quantity: 1 })
      })
      .then(r => r.json())
      .then(data => {
        if (data.status) throw new Error(data.description);

        const payload = { variantId, quantity: 1, lineItem: data };
        document.dispatchEvent(new CustomEvent('product:quick-add', { detail: payload, bubbles: true }));
        if (window.Theme?.events) {
          window.Theme.events.emit('product:quick-add', payload);
          window.Theme.events.emit('cart:item-added', payload);
        }

        // Visual feedback
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
        setTimeout(() => {
          btn.innerHTML  = originalContent;
          btn.disabled   = false;
        }, 1500);
      })
      .catch(err => {
        console.error('[product-form] Quick-add error', err);
        btn.innerHTML  = originalContent;
        btn.disabled   = false;
      });
    });
  }


  /* ============================================================
     PRODUCT RECOMMENDATIONS (lazy-load via AJAX)
  ============================================================ */

  function initProductRecommendations() {
    const containers = document.querySelectorAll('[data-product-recommendations]');
    containers.forEach(container => {
      const productId = container.dataset.productId;
      const limit     = container.dataset.limit || 4;
      const sectionId = container.dataset.sectionId;

      if (!productId || !sectionId) return;

      const url = `/recommendations/products?section_id=${sectionId}&product_id=${productId}&limit=${limit}`;

      fetch(url)
        .then(r => r.text())
        .then(html => {
          const parser  = new DOMParser();
          const doc     = parser.parseFromString(html, 'text/html');
          const inner   = doc.querySelector('[data-product-recommendations]');
          if (inner) {
            container.innerHTML = inner.innerHTML;

            if (window.Theme?.events) {
              window.Theme.events.emit('product:recommendations:loaded', {
                container,
                productId,
                sectionId
              });
            }
          }
        })
        .catch(err => {
          console.error('[product-form] Recommendations error', err);
          container.innerHTML = '';
        });
    });
  }


  /* ============================================================
     INIT
  ============================================================ */

  function init() {
    document.querySelectorAll('[data-product-form]').forEach(form => {
      const sectionEl = form.closest('[data-section-id]');
      if (!sectionEl) return;
      const sectionId = sectionEl.dataset.sectionId;
      new ProductForm(form, sectionId);
    });

    initQuickAdd();
    initProductRecommendations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
