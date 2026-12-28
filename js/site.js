(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.documentElement.classList.add('motion-ready');
  }

  // 1. Conditional Popover API polyfill
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@0.7.0/dist/popover.min.js');
  }

  // 2. Responsive header navigation & scroll elevation
  var header = document.querySelector('[data-site-header]');
  var inner = document.querySelector('[data-header-inner]');
  var menu = document.querySelector('[data-site-menu]');
  var dropdown = document.querySelector('[data-nav-dropdown]');
  var trigger = document.querySelector('[data-dropdown-trigger]');
  var submenu = document.querySelector('[data-dropdown-list]');

  if (header && inner && menu) {
    var lastMeasuredWidth = 0;

    var syncLayout = function () {
      var wasWide = header.classList.contains('is-wide');
      var currentWidth = header.getBoundingClientRect().width;
      if (!wasWide && currentWidth <= lastMeasuredWidth && lastMeasuredWidth > 0) return;

      var menuWasOpen = !wasWide && menu.matches(':popover-open');
      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');
      if (submenu) {
        submenu.setAttribute('popover', 'auto');
        submenu.hidden = false;
      }

      var fits = inner.scrollWidth <= inner.clientWidth;
      lastMeasuredWidth = currentWidth;

      if (fits) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
        if (submenu) {
          submenu.setAttribute('popover', 'auto');
          submenu.hidden = false;
        }
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      } else {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        if (submenu) {
          submenu.removeAttribute('popover');
          submenu.hidden = true;
        }
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        if (menuWasOpen && typeof menu.showPopover === 'function') menu.showPopover();
      }

      requestAnimationFrame(function () { header.classList.remove('is-measuring'); });
    };

    if (trigger && submenu) {
      trigger.addEventListener('click', function (e) {
        if (!header.classList.contains('is-wide')) {
          e.preventDefault();
          var nextHidden = !submenu.hidden;
          submenu.hidden = nextHidden;
          trigger.setAttribute('aria-expanded', String(!nextHidden));
        }
      });

      submenu.addEventListener('toggle', function (e) {
        if (header.classList.contains('is-wide')) {
          var isOpen = e.newState === 'open';
          trigger.setAttribute('aria-expanded', String(isOpen));
          if (isOpen) {
            var tr = trigger.getBoundingClientRect();
            var sr = submenu.getBoundingClientRect();
            var top = tr.bottom + 8;
            if (top + sr.height > window.innerHeight) top = Math.max(8, tr.top - sr.height - 6);
            var left = Math.min(Math.max(8, tr.left), window.innerWidth - sr.width - 8);
            submenu.style.top = top + 'px';
            submenu.style.left = left + 'px';
          }
        }
      });

      if (dropdown) {
        var hoverCloseTimer = null;
        var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        var openHoverDropdown = function () {
          if (!canHover || !header.classList.contains('is-wide')) return;
          if (hoverCloseTimer) {
            clearTimeout(hoverCloseTimer);
            hoverCloseTimer = null;
          }
          if (!submenu.matches(':popover-open') && typeof submenu.showPopover === 'function') {
            submenu.showPopover();
          }
        };

        var closeHoverDropdown = function () {
          if (!canHover || !header.classList.contains('is-wide')) return;
          if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
          hoverCloseTimer = setTimeout(function () {
            if (header.classList.contains('is-wide') && submenu.matches(':popover-open') && typeof submenu.hidePopover === 'function') {
              submenu.hidePopover();
            }
          }, 140);
        };

        dropdown.addEventListener('mouseenter', openHoverDropdown);
        dropdown.addEventListener('mouseleave', closeHoverDropdown);
        submenu.addEventListener('mouseenter', openHoverDropdown);
        submenu.addEventListener('mouseleave', closeHoverDropdown);

        dropdown.addEventListener('focusout', function (e) {
          if (
            header.classList.contains('is-wide') &&
            e.relatedTarget instanceof Node &&
            !dropdown.contains(e.relatedTarget) &&
            submenu.matches(':popover-open')
          ) {
            if (typeof submenu.hidePopover === 'function') submenu.hidePopover();
          }
        });
      }
    }

    menu.addEventListener('click', function (e) {
      if (
        !header.classList.contains('is-wide') &&
        e.target instanceof Element &&
        e.target.closest('a[href]') &&
        menu.matches(':popover-open') &&
        typeof menu.hidePopover === 'function'
      ) {
        menu.hidePopover();
      }
    });

    var ro = new ResizeObserver(syncLayout);
    ro.observe(header);
    ro.observe(menu);
    syncLayout();

    var supportsScrollTimeline = CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');
    var hdrTicking = false;
    var updateHeaderScroll = function () {
      var progress = Math.min(1, Math.max(0, window.scrollY / 520));
      header.classList.toggle('is-scrolled', window.scrollY > 16);
      if (!supportsScrollTimeline) {
        header.style.setProperty('--hdr-p', progress.toFixed(3));
      }
      hdrTicking = false;
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!hdrTicking) {
          hdrTicking = true;
          requestAnimationFrame(updateHeaderScroll);
        }
      },
      { passive: true }
    );
    updateHeaderScroll();
  }

  // 3. Signature Hero Reveal & Seamless Asset Handoff (60fps compositor)
  var heroBg = document.querySelector('.hero__bg');
  if (heroBg && !prefersReduced) {
    var runHeroReveal = function () {
      heroBg.setAttribute('data-hero-reveal', 'active');
      heroBg.addEventListener(
        'animationend',
        function () {
          heroBg.setAttribute('data-hero-reveal', 'done');
        },
        { once: true }
      );
    };

    if (window.scrollY > 120) {
      heroBg.setAttribute('data-hero-reveal', 'done');
    } else if (heroBg.complete && heroBg.naturalWidth > 0) {
      runHeroReveal();
    } else {
      heroBg.setAttribute('data-hero-reveal', 'pending');
      var revealOnLoad = function () {
        if (typeof heroBg.decode === 'function') {
          heroBg.decode().then(runHeroReveal, runHeroReveal);
        } else {
          runHeroReveal();
        }
      };
      heroBg.addEventListener('load', revealOnLoad, { once: true });
      heroBg.addEventListener('error', function () {
        heroBg.setAttribute('data-hero-reveal', 'done');
      }, { once: true });
    }
  }

  var handoffImages = Array.prototype.slice.call(document.querySelectorAll('.img-handoff'));
  if (handoffImages.length) {
    var triggerSkeletonHandoff = function (img, frame) {
      if (img.dataset.handoffStarted === '1') return;
      img.dataset.handoffStarted = '1';
      var revealNow = function () {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (frame) frame.setAttribute('data-skeleton', 'handoff');
            img.setAttribute('data-handoff', 'ready');
            setTimeout(function () {
              if (frame && frame.getAttribute('data-skeleton') === 'handoff') {
                frame.setAttribute('data-skeleton', 'done');
              }
            }, 820);
          });
        });
      };

      if (typeof img.decode === 'function') {
        img.decode().then(revealNow, revealNow);
      } else {
        revealNow();
      }
    };

    var handoffIo =
      !prefersReduced && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            function (entries, observer) {
              entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var targetImg = entry.target;
                targetImg.dataset.inView = '1';
                var frame = targetImg.closest('.campus-mosaic__media, .gallery-trigger, .media-frame') || targetImg.parentElement;
                if (targetImg.complete && targetImg.naturalWidth > 0) {
                  triggerSkeletonHandoff(targetImg, frame);
                }
                observer.unobserve(targetImg);
              });
            },
            { rootMargin: '0px 0px -20% 0px', threshold: 0.08 }
          )
        : null;

    handoffImages.forEach(function (img) {
      var frame = img.closest('.campus-mosaic__media, .gallery-trigger, .media-frame') || img.parentElement;
      if (prefersReduced) {
        if (frame) frame.setAttribute('data-skeleton', 'done');
        img.setAttribute('data-handoff', 'ready');
        return;
      }

      if (frame) frame.setAttribute('data-skeleton', 'loading');
      img.setAttribute('data-handoff', 'pending');

      var onLoad = function () {
        if (!handoffIo || img.dataset.inView === '1') {
          triggerSkeletonHandoff(img, frame);
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        if (!handoffIo) {
          triggerSkeletonHandoff(img, frame);
        }
      } else {
        img.addEventListener('load', onLoad, { once: true });
      }

      img.addEventListener(
        'error',
        function () {
          if (frame) frame.setAttribute('data-skeleton', 'error');
          img.setAttribute('data-handoff', 'error');
        },
        { once: true }
      );

      if (handoffIo) handoffIo.observe(img);
    });
  }

  // 4. Coordinated Staggered Reveals & Admissions Timeline Line-Draw
  var revealGroups = Array.prototype.slice.call(document.querySelectorAll('[data-reveal-group]'));
  var timeline = document.querySelector('.steps-timeline');

  if (!prefersReduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          if (target.hasAttribute('data-reveal-group')) {
            var items = Array.prototype.slice.call(target.querySelectorAll('[data-reveal-item]'));
            items.forEach(function (item, i) {
              var delay = Math.min(i, 6) * 35;
              item.style.setProperty('--reveal-delay', delay + 'ms');
            });
            target.classList.add('is-revealed');
          } else if (target.classList.contains('steps-timeline')) {
            target.classList.add('is-drawn');
          }
          observer.unobserve(target);
        });
      },
      { threshold: 0.12 }
    );

    revealGroups.forEach(function (g) { io.observe(g); });
    if (timeline) io.observe(timeline);
  } else {
    revealGroups.forEach(function (g) { g.classList.add('is-revealed'); });
    if (timeline) timeline.classList.add('is-drawn');
  }

  // 5. Notices Year & Category Filter with FLIP Reflow + Fade-Through Count
  var yearSelect = document.querySelector('[data-filter-year]');
  var catSelect = document.querySelector('[data-filter-category]');
  var resetBtn = document.querySelector('[data-filter-reset]');
  var statusEl = document.querySelector('[data-filter-status]');
  var emptyEl = document.querySelector('[data-filter-empty]');
  var noticeItems = Array.prototype.slice.call(document.querySelectorAll('[data-notice-item]'));

  if (yearSelect && catSelect && resetBtn && statusEl && emptyEl) {
    var activeFlipAnims = [];
    var swapTimer = null;

    var updateStatusText = function (count, animateSwap) {
      var nextText = 'Showing ' + count + (count === 1 ? ' notice.' : ' notices.');
      if (statusEl.textContent === nextText) return;
      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = null;
      }
      if (!animateSwap || prefersReduced) {
        statusEl.classList.remove('is-swapping');
        statusEl.textContent = nextText;
        return;
      }
      statusEl.classList.add('is-swapping');
      swapTimer = setTimeout(function () {
        statusEl.textContent = nextText;
        statusEl.classList.remove('is-swapping');
        swapTimer = null;
      }, 180);
    };

    var applyFilters = function (syncUrl, useFlip) {
      var y = yearSelect.value;
      var c = catSelect.value;
      var isDesktop = window.matchMedia('(min-width: 48rem)').matches;

      // Cancel any interrupted FLIP animations
      activeFlipAnims.forEach(function (anim) { anim.cancel(); });
      activeFlipAnims = [];

      // FIRST
      var firstRects = new Map();
      if (useFlip && !prefersReduced && isDesktop && noticeItems.length > 1) {
        noticeItems.forEach(function (item) {
          if (!item.hidden) firstRects.set(item, item.getBoundingClientRect());
        });
      }

      // LAST (DOM update)
      var visible = 0;
      noticeItems.forEach(function (item) {
        var show = (!y || item.dataset.year === y) && (!c || item.dataset.category === c);
        item.hidden = !show;
        if (show) visible++;
      });

      emptyEl.hidden = visible > 0;
      updateStatusText(visible, useFlip);

      // INVERT & PLAY
      if (firstRects.size > 0 && typeof Element.prototype.animate === 'function') {
        noticeItems.forEach(function (item) {
          if (item.hidden) return;
          var first = firstRects.get(item);
          if (first) {
            var last = item.getBoundingClientRect();
            var dx = first.left - last.left;
            var dy = first.top - last.top;
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
              activeFlipAnims.push(
                item.animate(
                  [{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'translate(0, 0)' }],
                  { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                )
              );
            }
          } else {
            activeFlipAnims.push(
              item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
            );
          }
        });
      }

      if (syncUrl) {
        var url = new URL(window.location.href);
        if (y) url.searchParams.set('year', y);
        else url.searchParams.delete('year');
        if (c) url.searchParams.set('category', c);
        else url.searchParams.delete('category');
        history.replaceState(null, '', url.toString());
      }
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get('year')) yearSelect.value = params.get('year');
    if (params.get('category')) catSelect.value = params.get('category');
    applyFilters(false, false);

    yearSelect.addEventListener('change', function () { applyFilters(true, true); });
    catSelect.addEventListener('change', function () { applyFilters(true, true); });
    resetBtn.addEventListener('click', function () {
      yearSelect.value = '';
      catSelect.value = '';
      applyFilters(true, true);
    });
  }

  // 6. Campus gallery native <dialog> viewer
  var dialog = document.getElementById('photo-viewer');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-open]'));
  var imgEl = document.querySelector('[data-viewer-img]');
  var titleEl = document.querySelector('[data-viewer-title]');
  var captionEl = document.querySelector('[data-viewer-caption]');
  var countEl = document.querySelector('[data-viewer-count]');
  var prevBtn = document.querySelector('[data-viewer-prev]');
  var nextBtn = document.querySelector('[data-viewer-next]');

  if (dialog && imgEl && titleEl && captionEl && countEl && prevBtn && nextBtn && triggers.length) {
    var galleryData = triggers.map(function (btn) {
      var fig = btn.closest('figure');
      var img = btn.querySelector('img');
      var strong = fig ? fig.querySelector('figcaption strong') : null;
      var p = fig ? fig.querySelector('figcaption p') : null;
      return {
        src: img ? img.currentSrc || img.src : '',
        alt: img ? img.alt : '',
        width: img ? Number(img.getAttribute('width')) || 1040 : 1040,
        height: img ? Number(img.getAttribute('height')) || 780 : 780,
        title: strong ? strong.textContent.trim() : 'Campus photograph',
        caption: p ? p.textContent.trim() : '',
      };
    });

    var activeIndex = 0;
    var showPhoto = function (idx) {
      activeIndex = (idx + galleryData.length) % galleryData.length;
      var item = galleryData[activeIndex];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      imgEl.width = item.width;
      imgEl.height = item.height;
      titleEl.textContent = item.title;
      captionEl.textContent = item.caption;
      countEl.textContent = 'Photo ' + (activeIndex + 1) + ' of ' + galleryData.length;
    };

    triggers.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        showPhoto(idx);
        dialog.showModal();
      });
    });

    prevBtn.addEventListener('click', function () { showPhoto(activeIndex - 1); });
    nextBtn.addEventListener('click', function () { showPhoto(activeIndex + 1); });

    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPhoto(activeIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showPhoto(activeIndex + 1);
      }
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var pressedOutside = false;
      var isOutside = function (e) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener('pointerdown', function (e) { pressedOutside = isOutside(e); });
      dialog.addEventListener('pointerup', function (e) {
        if (pressedOutside && isOutside(e)) dialog.close();
      });
    }
  }

  // 7. On-demand map loader with contextual loading state, timeout, and retry (/contact/)
  var mapContainer = document.querySelector('[data-map-container]');
  var loadMapBtn = document.querySelector('[data-load-map]');
  var mapStatus = document.querySelector('[data-map-status]');
  if (mapContainer && loadMapBtn) {
    var activeMapTimeout = null;
    loadMapBtn.addEventListener('click', function () {
      if (loadMapBtn.getAttribute('aria-busy') === 'true') return;
      loadMapBtn.setAttribute('aria-busy', 'true');
      loadMapBtn.disabled = true;
      loadMapBtn.textContent = 'Loading map...';
      if (mapStatus) mapStatus.textContent = 'Loading interactive OpenStreetMap preview...';

      var existingFrame = mapContainer.querySelector('iframe.map-frame');
      if (existingFrame) existingFrame.remove();

      var iframe = document.createElement('iframe');
      iframe.className = 'map-frame';
      iframe.title = 'Map of Ukkinadka, Kasaragod campus area';
      iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=75.04%2C12.60%2C75.12%2C12.66&layer=mapnik';
      iframe.width = '100%';
      iframe.height = '300';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';

      var settled = false;
      var handleFailure = function (msg) {
        if (settled) return;
        settled = true;
        if (activeMapTimeout) clearTimeout(activeMapTimeout);
        loadMapBtn.removeAttribute('aria-busy');
        loadMapBtn.disabled = false;
        loadMapBtn.hidden = false;
        loadMapBtn.textContent = 'Retry loading map';
        if (mapStatus) mapStatus.textContent = msg;
        iframe.remove();
      };

      activeMapTimeout = setTimeout(function () {
        handleFailure('The map took too long to load. You can retry or use the Google Maps directions link.');
      }, 12000);

      iframe.addEventListener('load', function () {
        if (settled) return;
        settled = true;
        if (activeMapTimeout) clearTimeout(activeMapTimeout);
        loadMapBtn.removeAttribute('aria-busy');
        loadMapBtn.disabled = false;
        loadMapBtn.hidden = true;
        if (mapStatus) mapStatus.textContent = 'Interactive campus map loaded.';
      }, { once: true });

      iframe.addEventListener('error', function () {
        handleFailure('Could not load the interactive map. Please check your connection or use Google Maps.');
      }, { once: true });

      mapContainer.appendChild(iframe);
    });
  }

  // 7b. Copy email button with accessible inline status feedback (/contact/)
  var copyEmailBtn = document.querySelector('[data-copy-email]');
  var copyStatus = document.querySelector('[data-copy-status]');
  if (copyEmailBtn && copyStatus) {
    var copyTimer = null;
    var showCopyStatus = function (msg, isError) {
      if (copyTimer) clearTimeout(copyTimer);
      copyStatus.textContent = msg;
      copyStatus.setAttribute('data-state', isError ? 'error' : 'success');
      copyStatus.hidden = false;
      copyTimer = setTimeout(function () {
        copyStatus.hidden = true;
      }, 4500);
    };

    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-copy-email') || '';
      if (!email) return;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(email).then(
          function () {
            showCopyStatus('Email address copied: ' + email, false);
          },
          function () {
            showCopyStatus('Could not copy automatically. Email: ' + email, true);
          }
        );
      } else {
        showCopyStatus('Copy not supported here. Email: ' + email, true);
      }
    });
  }

  // 7c. Keep copyright year current (progressive enhancement over static 2026)
  var currentYear = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach(function (el) {
    el.textContent = currentYear;
  });

  // 8. Scroll-driven hero shrink fallback for browsers without animation-timeline: scroll()
  var heroFrame = document.querySelector('.hero__frame');
  if (
    heroFrame &&
    !prefersReduced &&
    !CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')
  ) {
    var ticking = false;
    var updateHeroScroll = function () {
      var progress = Math.min(1, Math.max(0, window.scrollY / 520));
      var scale = 1 - 0.07 * progress;
      var radius = 28 * progress;
      heroFrame.style.transform = 'scale(' + scale.toFixed(4) + ')';
      heroFrame.style.borderRadius = radius.toFixed(1) + 'px';
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateHeroScroll);
        }
      },
      { passive: true }
    );
    updateHeroScroll();
  }

  // 9. Scroll-responsive fly-in fallback (60fps compositor WAAPI, bug-free leaf targets)
  if (
    !prefersReduced &&
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    'IntersectionObserver' in window
  ) {
    var flyTargets = document.body.classList.contains('home-page')
      ? Array.prototype.slice.call(
          document.querySelectorAll(
            '.home-page main > section:not(.hero) .task-link, ' +
            '.home-page main > section:not(.hero) .section-head, ' +
            '.home-page main > section:not(.hero) .notice-item, ' +
            '.home-page main > section:not(.hero) .programme-panel, ' +
            '.home-page main > section:not(.hero) .campus-story__text, ' +
            '.home-page main > section:not(.hero) .campus-mosaic > figure, ' +
            '.home-page main > section:not(.hero) .contact-strip, ' +
            '.home-page .site-footer .footer-col, .home-page .site-footer .footer-bottom'
          )
        )
      : [];

    var revealEl = function (el, delay) {
      if (el.dataset.flyDone === '1') return;
      el.dataset.flyDone = '1';
      if (typeof el.animate === 'function') {
        el.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 42px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 650, delay: delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
        );
      } else {
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    };

    var flyIo = new IntersectionObserver(
      function (entries, observer) {
        var staggerIdx = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          revealEl(entry.target, Math.min(staggerIdx, 4) * 65);
          staggerIdx++;
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -32% 0px', threshold: 0.12 }
    );

    flyTargets.forEach(function (el) {
      if (el.getBoundingClientRect().top >= window.innerHeight * 0.68) {
        el.style.opacity = '0';
        flyIo.observe(el);
      }
    });

    // Guarantee bottom/footer elements complete at maxScroll
    window.addEventListener('scroll', function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        flyTargets.forEach(function (el) {
          if (el.style.opacity === '0' && el.getBoundingClientRect().top < window.innerHeight) {
            revealEl(el, 0);
            flyIo.unobserve(el);
          }
        });
      }
    }, { passive: true });
  }
})();
