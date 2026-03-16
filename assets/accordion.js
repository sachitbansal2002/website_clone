/**
 * accordion.js
 * Progressive enhancement for <details>/<summary> accordion components.
 *
 * The HTML already works without JS using native <details> open/close.
 * This script adds:
 *   - Animated CSS grid expansion via [data-accordion] attribute
 *   - Single-open enforcement per group via [data-accordion-group]
 *   - Optional multi-open mode via [data-accordion-multi] on the group
 *   - keyboard: Enter/Space on summary trigger (native via <details>)
 *   - Correct aria-expanded state sync
 *
 * Usage (HTML side):
 *   <div data-accordion-group>
 *     <details data-accordion>
 *       <summary data-accordion-trigger>Question</summary>
 *       <div data-accordion-body>
 *         <div>Answer content</div>
 *       </div>
 *     </details>
 *   </div>
 *
 * CSS (defined in section-faq-accordion.liquid):
 *   [data-accordion] .accordion-body {
 *     display: grid;
 *     grid-template-rows: 0fr;
 *     transition: grid-template-rows var(--duration-normal) var(--ease-out);
 *   }
 *   [data-accordion][open] .accordion-body {
 *     grid-template-rows: 1fr;
 *   }
 */

(function () {
  'use strict';

  /**
   * Close a single accordion item with animation.
   * We must remove the [open] attribute after the animation finishes,
   * otherwise the <details> will immediately collapse without transition.
   */
  function closeItem(details) {
    var body = details.querySelector('[data-accordion-body]');
    if (!body) {
      details.removeAttribute('open');
      return;
    }

    // Trigger the CSS transition back to 0fr
    details.style.overflow = 'hidden';
    body.style.gridTemplateRows = '0fr';

    var onTransitionEnd = function () {
      body.removeEventListener('transitionend', onTransitionEnd);
      details.removeAttribute('open');
      details.style.overflow = '';
      body.style.gridTemplateRows = '';
    };

    body.addEventListener('transitionend', onTransitionEnd);

    // Sync aria-expanded
    var trigger = details.querySelector('[data-accordion-trigger]');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  /**
   * Open a single accordion item.
   */
  function openItem(details) {
    details.setAttribute('open', '');

    var trigger = details.querySelector('[data-accordion-trigger]');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
  }

  /**
   * Handle a toggle on a specific details element within its group.
   */
  function handleToggle(details, group) {
    var isMulti = group.hasAttribute('data-accordion-multi');
    var willOpen = !details.hasAttribute('open');

    // In single-open mode, close all siblings first
    if (!isMulti && willOpen) {
      var siblings = group.querySelectorAll('[data-accordion][open]');
      siblings.forEach(function (sibling) {
        if (sibling !== details) {
          closeItem(sibling);
        }
      });
    }

    if (willOpen) {
      openItem(details);
    } else {
      // Prevent default close so we can animate — re-invoke close manually
      closeItem(details);
    }
  }

  /**
   * Intercept the native toggle to run our animation.
   * We listen on the <summary> click to get in before the browser toggles [open].
   */
  function initAccordionGroup(group) {
    var items = group.querySelectorAll('[data-accordion]');

    items.forEach(function (details) {
      var trigger = details.querySelector('[data-accordion-trigger]');
      if (!trigger) return;

      // Set initial aria-expanded
      trigger.setAttribute('aria-expanded', details.hasAttribute('open') ? 'true' : 'false');

      trigger.addEventListener('click', function (evt) {
        evt.preventDefault(); // stop native toggle
        handleToggle(details, group);
      });

      // Support keyboard activation (Enter / Space already fire click on <summary>)
      // No additional keyboard handler needed for <summary> elements.
    });
  }

  /**
   * Initialise all accordion groups on the page (and in section:load re-renders).
   */
  function init() {
    document.querySelectorAll('[data-accordion-group]').forEach(function (group) {
      if (group.dataset.accordionInit) return; // already wired
      group.dataset.accordionInit = '1';
      initAccordionGroup(group);
    });
  }

  // Init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init after Shopify section re-renders (theme editor)
  document.addEventListener('shopify:section:load', function () {
    init();
  });

})();
