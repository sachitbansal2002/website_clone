/**
 * media-gallery.js
 * Product image gallery: thumbnail click, keyboard navigation, swipe support.
 *
 * Owned by: Product + Collection Agent
 * Dependencies: None (vanilla JS)
 *
 * Listens to:
 *   - product:variant-changed (from product-form.js) to sync gallery to variant image
 */

(function () {
  'use strict';

  class MediaGallery {
    constructor(galleryEl) {
      this.gallery   = galleryEl;
      this.main      = galleryEl.querySelector('[data-gallery-main]');
      this.thumbList = galleryEl.querySelector('[data-gallery-thumbs]');
      this.prevBtn   = galleryEl.querySelector('[data-gallery-prev]');
      this.nextBtn   = galleryEl.querySelector('[data-gallery-next]');

      if (!this.main) return;

      this.slides    = Array.from(this.main.querySelectorAll('[data-media-index]'));
      this.thumbs    = this.thumbList
        ? Array.from(this.thumbList.querySelectorAll('[data-thumb-index]'))
        : [];
      this.current   = 0;

      this._syncInitialState();
      this._bindEvents();
      this._initSwipe();
    }

    /* -------------------------------------------------------
       INIT
    ------------------------------------------------------- */

    _syncInitialState() {
      const activeSlide = this.slides.find(s => s.classList.contains('is-active'));
      if (activeSlide) {
        this.current = parseInt(activeSlide.dataset.mediaIndex) || 0;
      } else {
        this.goTo(0, false);
      }
    }

    /* -------------------------------------------------------
       NAVIGATION
    ------------------------------------------------------- */

    goTo(index, animate = true) {
      const count = this.slides.length;
      if (count === 0) return;

      // Clamp index
      this.current = ((index % count) + count) % count;

      this.slides.forEach((s, i) => s.classList.toggle('is-active', i === this.current));
      this.thumbs.forEach((t, i)  => t.classList.toggle('is-active', i === this.current));

      // Pause any playing videos when switching away
      this.slides.forEach((s, i) => {
        if (i !== this.current) {
          s.querySelectorAll('video').forEach(v => v.pause());
          s.querySelectorAll('iframe').forEach(iframe => {
            const src = iframe.src;
            iframe.src = src; // force reload to stop playback
          });
        }
      });

      // Scroll thumb into view
      const activeThumb = this.thumbs[this.current];
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }

      this._updateAriaLive();
    }

    _updateAriaLive() {
      if (this.main) {
        this.main.setAttribute(
          'aria-label',
          `Image ${this.current + 1} of ${this.slides.length}`
        );
      }
    }

    /* -------------------------------------------------------
       EVENT BINDING
    ------------------------------------------------------- */

    _bindEvents() {
      // Thumbnail clicks
      this.thumbs.forEach((thumb, i) => {
        thumb.addEventListener('click', () => this.goTo(i));
        thumb.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.goTo(i);
          }
        });
      });

      // Arrow buttons
      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => this.goTo(this.current - 1));
      }
      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => this.goTo(this.current + 1));
      }

      // Keyboard navigation on gallery
      this.gallery.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  { e.preventDefault(); this.goTo(this.current - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); this.goTo(this.current + 1); }
      });

      // Listen for variant image change
      document.addEventListener('product:variant-changed', e => {
        const variant = e.detail?.variant;
        if (!variant?.featured_image) return;

        const mediaId = variant.featured_image.id;
        const targetIndex = this.slides.findIndex(
          s => s.dataset.mediaId == mediaId
        );
        if (targetIndex !== -1) {
          this.goTo(targetIndex);
        }
      });
    }

    /* -------------------------------------------------------
       TOUCH/SWIPE
    ------------------------------------------------------- */

    _initSwipe() {
      let startX = 0;
      let startY = 0;
      let isDragging = false;

      this.main.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isDragging = true;
      }, { passive: true });

      this.main.addEventListener('touchmove', e => {
        if (!isDragging) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
          e.preventDefault();
        }
      }, { passive: false });

      this.main.addEventListener('touchend', e => {
        if (!isDragging) return;
        isDragging = false;

        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;

        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
          if (dx < 0) {
            this.goTo(this.current + 1); // swipe left → next
          } else {
            this.goTo(this.current - 1); // swipe right → prev
          }
        }
      }, { passive: true });
    }
  }


  /* ============================================================
     INIT
  ============================================================ */

  function init() {
    document.querySelectorAll('[data-product-gallery]').forEach(el => {
      new MediaGallery(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on Shopify section events
  document.addEventListener('shopify:section:load', e => {
    e.target.querySelectorAll('[data-product-gallery]').forEach(el => {
      new MediaGallery(el);
    });
  });

})();
