/**
 * quantity-selector.js
 * Handles +/- quantity input interactions.
 *
 * Owned by: Product + Collection Agent
 * Dependencies: None
 *
 * Usage: Attach to any element with [data-quantity-selector].
 * Internal buttons use [data-qty-minus] and [data-qty-plus].
 * Input uses [data-qty-input].
 */

(function () {
  'use strict';

  function initQuantitySelector(el) {
    const input    = el.querySelector('[data-qty-input]');
    const minusBtn = el.querySelector('[data-qty-minus]');
    const plusBtn  = el.querySelector('[data-qty-plus]');

    if (!input) return;

    const min = parseInt(input.min) || 1;
    const max = input.max ? parseInt(input.max) : Infinity;

    function updateButtons(val) {
      if (minusBtn) minusBtn.disabled = val <= min;
      if (plusBtn)  plusBtn.disabled  = val >= max;
    }

    function setValue(newVal) {
      newVal = Math.max(min, Math.min(max, newVal));
      if (isNaN(newVal) || newVal < 1) newVal = min;
      input.value = newVal;
      updateButtons(newVal);

      // Dispatch change so other scripts (e.g. cart) can react
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    minusBtn?.addEventListener('click', () => {
      setValue(parseInt(input.value) - 1);
    });

    plusBtn?.addEventListener('click', () => {
      setValue(parseInt(input.value) + 1);
    });

    input.addEventListener('change', () => {
      setValue(parseInt(input.value));
    });

    input.addEventListener('blur', () => {
      if (input.value === '' || parseInt(input.value) < min) {
        setValue(min);
      }
    });

    // Initialize button states
    updateButtons(parseInt(input.value) || min);
  }

  function init() {
    document.querySelectorAll('[data-quantity-selector]').forEach(initQuantitySelector);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on Shopify section events and dynamic content
  document.addEventListener('shopify:section:load', e => {
    e.target.querySelectorAll('[data-quantity-selector]').forEach(initQuantitySelector);
  });

  // Re-init when new content is injected (e.g. cart drawer)
  document.addEventListener('cart:drawer:rendered', () => {
    document.querySelectorAll('[data-quantity-selector]').forEach(initQuantitySelector);
  });

})();
