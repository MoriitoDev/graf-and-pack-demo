/* ==========================================================================
   Grafypack — Interactividad «Catalogue» (Taste Skill 2.6)
   Datos cargados desde window.GP_CATALOG y window.GP_LEGAL
   ========================================================================== */

(function () {
  'use strict';

  const catalog = window.GP_CATALOG || { families: [], products: [] };

  const ALLOWED_EXTENSIONS = ['pdf', 'ai', 'eps', 'jpg', 'jpeg', 'png', 'webp'];
  const MAX_FILE_BYTES = 8 * 1024 * 1024;

  const state = {
    family: 'all',
    featuredOnly: false,
    catalogExpanded: false,
    custTab: 'stock',
    search: '',
    stageProductId: catalog.products[0]?.id || '',
    activeProduct: null,
    activeGalleryIndex: 0,
    selectedMeasure: '',
    selectedMeasureStatus: '',
    selectedFile: null,
    lastFocusedElement: null,
    diagram: 'bolsa',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(str) {
    return String(str ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function lockScroll(lock) {
    document.body.classList.toggle('no-scroll', lock);
  }

  // Diagrams (shared between Blueprint Measure Guide & White Product Drawer via CSS vars)
  function getDiagramSvg(type) {
    if (type === 'bolsa') {
      return `
        <svg class="measure-diagram" viewBox="0 0 200 176" role="img" aria-label="Esquema de la bolsa: ancho, fuelle y alto">
          <g fill="none" stroke="var(--diagram-stroke)" stroke-width="1.6" stroke-linejoin="round">
            <path d="M50 28h80v112H50z" fill="var(--diagram-fill-a)"/>
            <path d="M130 28l34 10v112l-34-10z" fill="var(--diagram-fill-b)"/>
            <path d="M147 33v112" stroke-dasharray="3 3" stroke="var(--diagram-dash)"/>
          </g>
          <g fill="none" stroke="var(--diagram-accent)" stroke-width="1.6">
            <path d="M130 18h34M130 14v8M164 14v8"/>
            <path d="M50 154h80M50 150v8M130 150v8"/>
            <path d="M36 28v112M32 28h8M32 140h8"/>
          </g>
          <g fill="var(--diagram-accent)" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" text-anchor="middle">
            <text x="147" y="10">fuelle</text>
            <text x="90" y="171">ancho</text>
            <text transform="translate(22 84) rotate(-90)">alto</text>
          </g>
        </svg>`;
    }
    if (type === 'caja') {
      return `
        <svg class="measure-diagram" viewBox="0 0 200 160" role="img" aria-label="Esquema de la caja: largo, ancho y alto">
          <g fill="none" stroke="var(--diagram-stroke)" stroke-width="1.6" stroke-linejoin="round">
            <path d="M32 70l70-30 66 26-70 30z" fill="var(--diagram-fill-a)"/>
            <path d="M32 70l66 26v38l-66-26z" fill="var(--diagram-fill-b)"/>
            <path d="M98 96l70-30v38l-70 30z" fill="var(--diagram-fill-c)"/>
          </g>
          <g fill="none" stroke="var(--diagram-accent)" stroke-width="1.6">
            <path d="M32 120l66 26"/>
            <path d="M98 146l70-30"/>
            <path d="M178 66v38M174 66h8M174 104h8"/>
          </g>
          <g fill="var(--diagram-accent)" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" text-anchor="middle">
            <text x="54" y="148">ancho</text>
            <text x="144" y="148">largo</text>
            <text transform="translate(192 85) rotate(-90)">alto</text>
          </g>
        </svg>`;
    }
    if (type === 'disco') {
      return `
        <svg class="measure-diagram" viewBox="0 0 180 140" role="img" aria-label="Esquema del disco: diámetro Ø">
          <g fill="none" stroke="var(--diagram-stroke)" stroke-width="1.6">
            <ellipse cx="90" cy="76" rx="68" ry="34" fill="var(--diagram-fill-b)"/>
            <ellipse cx="90" cy="68" rx="68" ry="34" fill="var(--diagram-fill-a)"/>
          </g>
          <g fill="none" stroke="var(--diagram-accent)" stroke-width="1.6">
            <path d="M22 68h136" stroke-dasharray="4 3"/>
            <circle cx="22" cy="68" r="3" fill="var(--diagram-accent)"/>
            <circle cx="158" cy="68" r="3" fill="var(--diagram-accent)"/>
          </g>
          <text x="90" y="24" fill="var(--diagram-accent)" font-family="JetBrains Mono, monospace" font-size="12" font-weight="500" text-anchor="middle">Ø diámetro</text>
        </svg>`;
    }
    if (type === 'base') {
      return `
        <svg class="measure-diagram" viewBox="0 0 190 130" role="img" aria-label="Esquema de la base: largo y ancho">
          <g fill="none" stroke="var(--diagram-stroke)" stroke-width="1.6" stroke-linejoin="round">
            <path d="M28 58l82-26 52 34-82 26z" fill="var(--diagram-fill-a)"/>
            <path d="M28 58l52 34v7l-52-34z" fill="var(--diagram-fill-b)"/>
            <path d="M80 92l82-26v7l-82 26z" fill="var(--diagram-fill-c)"/>
          </g>
          <g fill="var(--diagram-accent)" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" text-anchor="middle">
            <text x="48" y="106">ancho</text>
            <text x="132" y="109">largo</text>
          </g>
        </svg>`;
    }
    return '';
  }

  // ==========================================================================
  // Scroll Progress Bar + Sticky Hero Choreography + Auto-hide Glass Nav + Spy
  // (Unified into a single rAF-throttled scroll handler)
  // ==========================================================================
  const scrollProgress = $('#scroll-progress');
  const heroRunway = $('#inicio');
  const heroSticky = $('#hero-sticky');
  const heroHeadB = $('#hero-head-b');
  const glassNav = $('#glass-nav');
  const darkBands = ['#nosotros', '#artes-graficas', '.site-footer']
    .map((sel) => $(sel))
    .filter(Boolean);
  const statementLines = $$('.statement-line');
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const mobileMql = window.matchMedia('(max-width: 820px)');
  const spySections = ['#inicio', '#catalogo-peek', '#catalogo', '#medidas', '#nosotros', '#personalizacion', '#artes-graficas', '#calidad', '#contacto']
    .map((id) => $(id))
    .filter(Boolean);

  let scrollTicking = false;
  let lastScrollY = Math.max(0, window.scrollY || 0);
  let lastScrollDir = 0;

  function updateActiveSection() {
    if (!spySections.length) return;
    const ordered = spySections.slice().sort((a, b) => a.offsetTop - b.offsetTop);
    const marker = Math.max(0, window.scrollY || 0) + Math.min(220, window.innerHeight * 0.32);
    let currentId = '#inicio';
    for (const sec of ordered) {
      if (sec.offsetTop <= marker) currentId = `#${sec.id}`;
    }

    const menuBtn = $('#bottom-menu-btn');
    const inDrawerSection = ['#nosotros', '#personalizacion', '#artes-graficas', '#calidad'].includes(currentId);
    if (menuBtn) {
      menuBtn.classList.toggle('is-current', inDrawerSection);
    }

    $$('[data-nav-link]').forEach((link) => {
      const href = link.dataset.navLink;
      const isBottom = Boolean(link.closest('.mobile-bottom-bar'));
      const isGlass = Boolean(link.closest('.glass-nav'));
      let active = href === currentId;

      if (isGlass) {
        if (href === '#catalogo' && currentId === '#catalogo-peek') active = true;
        if (href === '#nosotros' && ['#personalizacion', '#artes-graficas'].includes(currentId)) active = true;
        if (href === '#calidad' && currentId === '#contacto') active = false;
      }
      if (isBottom) {
        if (href === '#catalogo' && ['#catalogo-peek', '#medidas'].includes(currentId)) active = true;
        if (href === '#inicio' && ['#catalogo-peek', '#nosotros', '#personalizacion', '#artes-graficas', '#calidad'].includes(currentId)) active = false;
      }

      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function updateScrollEffects() {
    const y = Math.max(0, window.scrollY || 0);

    // 1. Reading progress bar (inside #glass-nav)
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));
      scrollProgress.style.width = `${pct.toFixed(1)}%`;
    }

    // 2. Sticky Illustrated Hero Scroll Cross-Fade (desktop/tablet > 820px)
    if (heroRunway && heroSticky) {
      if (!prefersReducedMotion && window.innerWidth > 820) {
        const rect = heroRunway.getBoundingClientRect();
        const travel = Math.max(1, heroRunway.offsetHeight - window.innerHeight);
        const prog = Math.min(1, Math.max(0, -rect.top / travel));
        heroSticky.style.setProperty('--hero-progress', prog.toFixed(3));
        heroHeadB?.classList.toggle('is-active', prog > 0.45);
      } else {
        heroSticky.style.setProperty('--hero-progress', '0');
        heroHeadB?.classList.remove('is-active');
      }
    }

    // 3. Adaptive Navbar (transparent over hero sky, paper when scrolled, dark over espresso bands)
    if (glassNav) {
      glassNav.classList.toggle('is-at-top', y < 40);
      if (darkBands.length) {
        const isOverDark = darkBands.some((band) => {
          const r = band.getBoundingClientRect();
          return r.top < 64 && r.bottom > 56;
        });
        glassNav.classList.toggle('is-dark', isOverDark);
      }

      // 3b. Mobile auto-hide on downscroll (clamped, respects :focus-within & reduced-motion)
      if (!mobileMql.matches || prefersReducedMotion) {
        glassNav.classList.remove('is-hidden');
        lastScrollY = y;
        lastScrollDir = 0;
      } else if (glassNav.contains(document.activeElement) || document.body.classList.contains('no-scroll') || y < 40) {
        glassNav.classList.remove('is-hidden');
        lastScrollY = y;
        lastScrollDir = 0;
      } else {
        const delta = y - lastScrollY;
        if (delta > 0 && lastScrollDir < 0) {
          lastScrollY = y;
          lastScrollDir = 1;
        } else if (delta < 0 && lastScrollDir > 0) {
          lastScrollY = y;
          lastScrollDir = -1;
        } else if (delta > 8 && y > 120) {
          glassNav.classList.add('is-hidden');
          lastScrollY = y;
          lastScrollDir = 1;
        } else if (delta < -6) {
          glassNav.classList.remove('is-hidden');
          lastScrollY = y;
          lastScrollDir = -1;
        }
      }
    }

    // 4. Illuminated Progressive Editorial Statement
    if (statementLines.length) {
      if (prefersReducedMotion) {
        statementLines.forEach((line) => line.classList.add('is-lit'));
      } else {
        const triggerY = window.innerHeight * 0.72;
        statementLines.forEach((line, idx) => {
          const r = line.getBoundingClientRect();
          line.classList.toggle('is-lit', idx === 0 || r.top < triggerY);
        });
      }
    }

    // 5. Active section spy (same rAF frame)
    updateActiveSection();
  }

  function scheduleScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      updateScrollEffects();
    });
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
  glassNav?.addEventListener('focusin', () => {
    glassNav.classList.remove('is-hidden');
    lastScrollY = Math.max(0, window.scrollY || 0);
  });
  updateScrollEffects();

  // Factory Illustration Hotspots (desktop tooltips + mobile panoramic inline card)
  function initFactoryHotspots() {
    const spots = $$('.zone-spot');
    const viewport = $('#artwork-viewport');
    const pills = $$('.mobile-zone-pill');
    const mzImg = $('#mz-img');
    const mzMetric = $('#mz-metric');
    const mzTitle = $('#mz-title');
    const mzDesc = $('#mz-desc');
    const mzLink = $('#mz-link');
    if (!spots.length) return;

    function selectMobileZone(zoneId, shouldScroll = true) {
      const targetSpot = spots.find((s) => s.dataset.zone === zoneId);
      if (!targetSpot) return;

      spots.forEach((s) => {
        const active = s === targetSpot;
        s.classList.toggle('is-mobile-active', active);
        s.setAttribute('aria-expanded', active ? 'true' : 'false');
      });

      pills.forEach((p) => {
        const active = p.dataset.selectZone === zoneId;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const tip = $('.zone-tooltip', targetSpot);
      if (tip) {
        const img = $('img', tip);
        const metric = $('.tip-metric', tip);
        const title = $('h3', tip);
        const desc = $('p', tip);
        const link = $('.tip-link', tip);

        if (mzImg && img) {
          mzImg.src = img.getAttribute('src');
          mzImg.alt = img.getAttribute('alt') || '';
        }
        if (mzMetric && metric) mzMetric.textContent = metric.textContent;
        if (mzTitle && title) mzTitle.textContent = title.textContent;
        if (mzDesc && desc) mzDesc.textContent = desc.textContent;
        if (mzLink && link) {
          mzLink.setAttribute('href', link.getAttribute('href') || '#catalogo');
          mzLink.textContent = link.textContent;
          if (link.dataset.jumpFamily) mzLink.dataset.jumpFamily = link.dataset.jumpFamily;
          else delete mzLink.dataset.jumpFamily;
        }
      }

      if (shouldScroll && viewport && window.innerWidth <= 820) {
        const art = $('.artwork-wrap', viewport);
        if (art) {
          const spotCenter = targetSpot.offsetLeft;
          const targetLeft = Math.max(0, Math.min(art.scrollWidth - viewport.clientWidth, spotCenter - viewport.clientWidth / 2));
          viewport.scrollTo({ left: targetLeft, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      }
    }

    spots.forEach((spot) => {
      spot.addEventListener('click', (e) => {
        // Let clicks on links inside an open tooltip navigate normally
        if (e.target.closest('a, button')) {
          spots.forEach((s) => {
            s.classList.remove('is-open');
            s.setAttribute('aria-expanded', 'false');
          });
          return;
        }
        e.stopPropagation();

        // On mobile, update the sleek inline card & center the panorama (no giant popup!)
        if (window.innerWidth <= 820) {
          selectMobileZone(spot.dataset.zone, true);
          return;
        }

        const wasOpen = spot.classList.contains('is-open');
        spots.forEach((s) => {
          s.classList.remove('is-open');
          s.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          spot.classList.add('is-open');
          spot.setAttribute('aria-expanded', 'true');
        }
      });

      spot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a, button')) return;
          e.preventDefault();
          if (window.innerWidth <= 820) {
            selectMobileZone(spot.dataset.zone, true);
            return;
          }
          const willOpen = !spot.classList.contains('is-open');
          spots.forEach((s) => {
            s.classList.remove('is-open');
            s.setAttribute('aria-expanded', 'false');
          });
          if (willOpen) {
            spot.classList.add('is-open');
            spot.setAttribute('aria-expanded', 'true');
          }
        }
      });
    });

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        selectMobileZone(pill.dataset.selectZone, true);
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.zone-spot')) {
        spots.forEach((s) => {
          s.classList.remove('is-open');
          s.setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  function initScrollReveals() {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const targets = $$('[data-reveal]');
    if (prefersReduced || !('IntersectionObserver' in window) || !targets.length) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );
    targets.forEach((el) => observer.observe(el));
  }

  // Live Opening Status (Mos, Pontevedra · Europe/Madrid · L-V 07:00-15:00)
  function updateOpenStatus() {
    const targets = Array.from(new Set([
      $('#open-status'),
      $('#drawer-open-status'),
      ...$$('[data-open-status]'),
    ].filter(Boolean)));
    if (!targets.length) return;
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Madrid',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const day = parts.find((p) => p.type === 'weekday')?.value || '';
      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? -1);
      const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
      const isOpen = isWeekday && hour >= 7 && hour < 15;
      const text = isOpen ? 'Abierto ahora en Mos' : 'Cerrado ahora · Abre L–V 7:00';
      targets.forEach((el) => {
        el.classList.toggle('is-open', isOpen);
        el.textContent = text;
      });
    } catch {
      targets.forEach((el) => {
        el.textContent = '';
      });
    }
  }

  // ==========================================================================
  // Catalogue Index & Specimen Stage
  // ==========================================================================
  const familyTabsEl = $('#family-tabs');
  const stageEl = $('#specimen-stage');
  const productListEl = $('#product-list');
  const catalogCountEl = $('#catalog-count');
  const catalogEmptyEl = $('#catalog-empty');
  const resetFiltersBtn = $('#reset-filters');
  const emptyResetBtn = $('#empty-reset');
  const featuredToggleBtn = $('#featured-toggle');
  const searchInput = $('#catalog-search');
  const searchClearBtn = $('#search-clear');

  function renderFamilyTabs() {
    if (!familyTabsEl) return;
    const tabs = [
      { id: 'all', label: 'Todos', count: catalog.products.length },
      ...catalog.families.map((f) => ({
        id: f.id,
        label: f.shortLabel || f.label,
        count: f.count,
      })),
    ];

    familyTabsEl.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          role="tab"
          class="family-tab"
          data-family="${escapeHtml(t.id)}"
          aria-selected="${state.family === t.id ? 'true' : 'false'}"
        >
          <span>${escapeHtml(t.label)}</span>
          <span class="tab-count">${t.count}</span>
        </button>`
      )
      .join('');

    $$('.family-tab', familyTabsEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.family = btn.dataset.family;
        updateTabSelection();
        renderCatalogue();
      });
    });
  }

  function updateTabSelection() {
    $$('.family-tab', familyTabsEl).forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.family === state.family ? 'true' : 'false');
    });
  }

  function getFilteredProducts() {
    const q = normalizeText(state.search);
    return catalog.products.filter((p) => {
      if (state.family !== 'all' && p.family !== state.family) return false;
      if (state.featuredOnly && !p.featured) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [
          p.name,
          p.familyLabel,
          p.shortDesc,
          p.longDesc,
          ...(p.uses || []),
          ...(p.finishes || []),
          ...(p.stockSizes || []),
          ...(p.orderSizes || []),
          ...(p.allSizes || []),
        ].join(' ')
      );
      return haystack.includes(q);
    });
  }

  function renderSpecimenStage(product) {
    if (!stageEl) return;
    if (!product) {
      stageEl.innerHTML = '';
      return;
    }

    const stockCount = product.stockSizes.length;
    const orderCount = product.orderSizes.length;
    const sampleStock = product.stockSizes.slice(0, 4).join(' · ');
    const sampleOrder = product.orderSizes.slice(0, 3).join(' · ');
    const imgs = product.gallery?.length ? product.gallery : [{ src: product.cover, thumb: product.cover, alt: product.coverAlt }];

    const miniThumbsHtml = imgs.length > 1
      ? `<div class="stage-mini-thumbs" role="group" aria-label="Vistas rápidas de ${escapeHtml(product.name)}">
          ${imgs.slice(0, 4).map((im, idx) => `
            <button type="button" class="stage-thumb-btn" data-stage-img="${escapeHtml(im.src)}" data-stage-alt="${escapeHtml(im.alt)}" aria-current="${idx === 0 ? 'true' : 'false'}" aria-label="Vista ${idx + 1}">
              <img src="${escapeHtml(im.thumb || im.src)}" alt="" loading="lazy" decoding="async">
            </button>`).join('')}
        </div>`
      : '';

    stageEl.innerHTML = `
      <div class="stage-photo">
        <img id="stage-main-img" src="${escapeHtml(imgs[0].src)}" alt="${escapeHtml(imgs[0].alt || product.coverAlt)}" decoding="async">
      </div>
      ${miniThumbsHtml}
      <div class="stage-body">
        <p class="stage-meta">${escapeHtml(product.familyLabel)} · ${escapeHtml(product.badgeLabel)}</p>
        <h3 class="stage-title ts-title">${escapeHtml(product.name)}</h3>
        <p class="stage-desc">${escapeHtml(product.longDesc)}</p>
        <div class="stage-sizes">
          ${stockCount ? `<span><strong>En stock (${stockCount}):</strong> ${escapeHtml(sampleStock)}${stockCount > 4 ? '…' : ''}</span>` : ''}
          ${orderCount ? `<span><strong>Bajo pedido (${orderCount}):</strong> ${escapeHtml(sampleOrder)}${orderCount > 3 ? '…' : ''}</span>` : ''}
        </div>
        <div class="stage-actions">
          <button type="button" class="ts-button ts-button-primary" data-open-product="${escapeHtml(product.id)}">Ver ficha y medidas</button>
          <button type="button" class="text-action" data-quote-product="${escapeHtml(product.id)}">Pedir presupuesto</button>
        </div>
      </div>
    `;

    $$('.stage-thumb-btn', stageEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const mainImg = $('#stage-main-img', stageEl);
        if (!mainImg) return;
        mainImg.classList.add('is-swapping');
        setTimeout(() => {
          mainImg.src = btn.dataset.stageImg;
          mainImg.alt = btn.dataset.stageAlt || product.coverAlt;
          mainImg.classList.remove('is-swapping');
        }, 120);
        $$('.stage-thumb-btn', stageEl).forEach((b) => b.setAttribute('aria-current', b === btn ? 'true' : 'false'));
      });
    });
  }

  function ensureCatalogExpandControls() {
    if (!productListEl) return { note: null, btn: null };
    let note = $('.catalog-showing-note', productListEl.parentElement);
    let btn = $('.catalog-expand-btn', productListEl.parentElement);
    if (!note || !btn) {
      let wrap = $('.catalog-expand-wrap', productListEl.parentElement);
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'catalog-expand-wrap';
        productListEl.insertAdjacentElement('afterend', wrap);
      }
      if (!note) {
        note = document.createElement('p');
        note.className = 'catalog-showing-note';
        note.setAttribute('aria-live', 'polite');
        wrap.append(note);
      }
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ts-button catalog-expand-btn';
        wrap.append(btn);
      }
    }
    if (!btn.dataset.bound) {
      btn.dataset.bound = 'true';
      btn.addEventListener('click', () => {
        state.catalogExpanded = !state.catalogExpanded;
        renderCatalogue();
        if (!state.catalogExpanded) {
          $('#catalogo')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    }
    return { note, btn };
  }

  function renderCatalogue() {
    if (!productListEl) return;
    const filtered = getFilteredProducts();
    const total = catalog.products.length;
    const hasFilters = state.family !== 'all' || state.featuredOnly || state.search.trim() !== '';

    const canCollapse = mobileMql.matches && !hasFilters;
    const featuredItems = filtered.filter((p) => p.featured);
    const collapseList = featuredItems.length > 0 && featuredItems.length < filtered.length
      ? featuredItems
      : filtered.slice(0, 8);
    const isCollapsed = canCollapse && !state.catalogExpanded && collapseList.length < filtered.length;
    const displayed = isCollapsed ? collapseList : filtered;

    if (catalogCountEl) {
      catalogCountEl.textContent = isCollapsed
        ? `${displayed.length} de ${total} productos`
        : `${filtered.length} de ${total} productos`;
    }

    if (resetFiltersBtn) resetFiltersBtn.hidden = !hasFilters;
    if (searchClearBtn) searchClearBtn.hidden = state.search.length === 0;

    const { note: showingNote, btn: expandBtn } = ensureCatalogExpandControls();
    if (showingNote && expandBtn) {
      if (canCollapse && filtered.length > collapseList.length) {
        showingNote.hidden = false;
        expandBtn.hidden = false;
        if (isCollapsed) {
          const remaining = filtered.length - displayed.length;
          showingNote.textContent = `Mostrando ${displayed.length} más solicitados de ${filtered.length}`;
          expandBtn.textContent = `Ver las ${filtered.length} líneas (+${remaining})`;
          expandBtn.setAttribute('aria-expanded', 'false');
        } else {
          showingNote.textContent = `Mostrando las ${filtered.length} líneas`;
          expandBtn.textContent = `Mostrar solo las ${collapseList.length} más solicitadas`;
          expandBtn.setAttribute('aria-expanded', 'true');
        }
      } else {
        showingNote.hidden = true;
        expandBtn.hidden = true;
      }
    }

    if (!filtered.length) {
      productListEl.innerHTML = '';
      if (stageEl) stageEl.innerHTML = '';
      if (catalogEmptyEl) catalogEmptyEl.hidden = false;
      return;
    }

    if (catalogEmptyEl) catalogEmptyEl.hidden = true;

    if (!displayed.some((p) => p.id === state.stageProductId)) {
      state.stageProductId = displayed[0].id;
    }

    const activeStageProd = displayed.find((p) => p.id === state.stageProductId) || displayed[0];
    renderSpecimenStage(activeStageProd);

    productListEl.innerHTML = displayed
      .map((p) => {
        const isActive = p.id === state.stageProductId;
        const stockCount = p.stockSizes.length;
        const orderCount = p.orderSizes.length;
        let availText = '';
        if (stockCount > 0 && orderCount > 0) {
          availText = `<span class="is-stock">${stockCount} stock</span> · <span class="is-order">${orderCount} pedido</span>`;
        } else if (stockCount > 0) {
          availText = `<span class="is-stock">En stock</span>`;
        } else if (orderCount > 0) {
          availText = `<span class="is-order">Bajo pedido</span>`;
        }

        return `
          <li class="ledger-row${isActive ? ' is-active' : ''}" data-row-id="${escapeHtml(p.id)}">
            <button type="button" class="ledger-btn" data-select-product="${escapeHtml(p.id)}">
              <span class="row-ref">
                <img class="row-thumb" src="${escapeHtml(p.cover)}" alt="" loading="lazy" decoding="async">
                <span class="row-name">${escapeHtml(p.name)}</span>
              </span>
              <span class="row-family">${escapeHtml(p.familyLabel)}</span>
              <span class="row-count">${escapeHtml(p.totalMeasures || '')}</span>
              <span class="row-avail">${availText}</span>
            </button>
          </li>`;
      })
      .join('');

    $$('[data-select-product]', productListEl).forEach((btn) => {
      const pid = btn.dataset.selectProduct;
      btn.addEventListener('mouseenter', () => {
        if (window.innerWidth > 1060 && state.stageProductId !== pid) {
          setStageProduct(pid);
        }
      });
      btn.addEventListener('focus', () => {
        if (window.innerWidth > 1060 && state.stageProductId !== pid) {
          setStageProduct(pid);
        }
      });
      btn.addEventListener('click', () => {
        if (window.innerWidth <= 1060) {
          openProductDrawer(pid);
        } else {
          setStageProduct(pid);
          openProductDrawer(pid);
        }
      });
    });
  }

  function setStageProduct(pid) {
    state.stageProductId = pid;
    const prod = catalog.products.find((p) => p.id === pid);
    renderSpecimenStage(prod);
    $$('.ledger-row', productListEl).forEach((row) => {
      row.classList.toggle('is-active', row.dataset.rowId === pid);
    });
  }

  function resetAllFilters() {
    state.family = 'all';
    state.featuredOnly = false;
    state.catalogExpanded = false;
    state.search = '';
    if (featuredToggleBtn) featuredToggleBtn.setAttribute('aria-pressed', 'false');
    if (searchInput) searchInput.value = '';
    updateTabSelection();
    renderCatalogue();
  }

  featuredToggleBtn?.addEventListener('click', () => {
    state.featuredOnly = !state.featuredOnly;
    featuredToggleBtn.setAttribute('aria-pressed', state.featuredOnly ? 'true' : 'false');
    renderCatalogue();
  });

  searchInput?.addEventListener('input', () => {
    state.search = searchInput.value;
    renderCatalogue();
  });

  searchClearBtn?.addEventListener('click', () => {
    state.search = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    renderCatalogue();
  });

  resetFiltersBtn?.addEventListener('click', resetAllFilters);
  emptyResetBtn?.addEventListener('click', resetAllFilters);

  function jumpToFamily(familyId, searchTerm = '') {
    state.family = familyId || 'all';
    state.featuredOnly = false;
    state.catalogExpanded = state.family === 'all';
    state.search = searchTerm;
    if (featuredToggleBtn) featuredToggleBtn.setAttribute('aria-pressed', 'false');
    if (searchInput) searchInput.value = searchTerm;
    updateTabSelection();
    renderCatalogue();
    $('#catalogo')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  // ==========================================================================
  // Measure Guide Switcher (Clue section — clickable chips jump to quote form)
  // ==========================================================================
  const DIAGRAM_INFO = {
    bolsa: {
      formula: 'ancho + fuelle × alto (cm)',
      note: 'El ancho es el frente plano de la bolsa; el fuelle, el pliegue lateral que se abre al meter el pan o la bollería; el alto, la longitud total.',
      productId: 'bolsas-kraft-marron',
      examples: [
        { label: '10 + 5 × 24', clickable: true },
        { label: '14 + 7 × 27', clickable: true },
        { label: '18 + 8 × 35', clickable: true },
        { label: '23 + 10 × 40', clickable: true },
        { label: '31 + 8 × 40', clickable: true },
      ],
    },
    caja: {
      formula: 'largo × ancho × alto (cm)',
      note: 'Las cajas de pizza, empanada, roscón, bica, trenza y pastelería se miden siempre por su base interior y altura útil.',
      productId: 'cajas-pizza',
      examples: [
        { label: '24 × 24 × 4', clickable: true },
        { label: '30 × 30 × 4', clickable: true },
        { label: '33 × 33 × 4', clickable: true },
        { label: '40 × 40 × 4', clickable: true },
      ],
    },
    disco: {
      formula: 'Ø diámetro (cm)',
      note: 'Discos redondos de cartón para tartas y pasteles, desde Ø 28 cm hasta Ø 50 cm. En almacén de 30 a 50 cm.',
      productId: 'discos-carton',
      examples: [
        { label: 'Ø 30 cm', clickable: true },
        { label: 'Ø 35 cm', clickable: true },
        { label: 'Ø 40 cm', clickable: true },
        { label: 'Ø 45 cm', clickable: true },
        { label: 'Ø 50 cm', clickable: true },
      ],
    },
    base: {
      formula: 'largo × ancho (cm)',
      note: 'Bases rectangulares de cartón para pastelería y empanadas. También personalizables con tu diseño bajo pedido.',
      productId: 'bases-rectangulares',
      examples: [
        { label: 'Consultar 5 medidas en stock', clickable: false },
        { label: 'Consultar 4 medidas bajo pedido', clickable: false },
      ],
    },
  };

  function renderDiagramGuide() {
    const readout = $('#diagram-readout');
    if (!readout) return;
    const info = DIAGRAM_INFO[state.diagram] || DIAGRAM_INFO.bolsa;
    readout.innerHTML = `
      ${getDiagramSvg(state.diagram)}
      <div>
        <p class="readout-formula">${escapeHtml(info.formula)}</p>
        <p class="readout-note">${escapeHtml(info.note)}</p>
        <ul class="readout-examples">
          ${info.examples
            .map((ex) =>
              ex.clickable
                ? `<li><button type="button" class="example-chip-btn" data-example-product="${escapeHtml(info.productId)}" data-example-size="${escapeHtml(ex.label)}">${escapeHtml(ex.label)}</button></li>`
                : `<li><button type="button" class="example-chip-btn" data-open-product="${escapeHtml(info.productId)}">${escapeHtml(ex.label)}</button></li>`
            )
            .join('')}
        </ul>
      </div>
    `;

    $$('[data-example-size]', readout).forEach((btn) => {
      btn.addEventListener('click', () => {
        prefillQuoteForm({
          tipo: 'presupuesto',
          productId: btn.dataset.exampleProduct,
          measure: btn.dataset.exampleSize,
          measureStatus: 'stock',
        });
      });
    });

    const examplesList = $('.readout-examples', readout);
    if (examplesList) attachCarouselCounter(examplesList, 'li', 'diagram-examples');
  }

  $$('.diagram-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.diagram = tab.dataset.diagram;
      $$('.diagram-tab').forEach((t) => {
        t.setAttribute('aria-selected', t.dataset.diagram === state.diagram ? 'true' : 'false');
      });
      renderDiagramGuide();
    });
  });

  // Customizable product quick cards with real mini-thumbnails
  function renderCustomizableLinks() {
    const container = $('#custom-product-chips');
    if (!container) return;
    container.innerHTML = catalog.products
      .filter((p) => p.customizable)
      .map(
        (p) => `
          <button type="button" class="custom-link-btn" data-open-product="${escapeHtml(p.id)}">
            <img src="${escapeHtml(p.cover)}" alt="" loading="lazy" decoding="async">
            <span>${escapeHtml(p.name)}</span>
          </button>`
      )
      .join('');
  }

  // Form Product Select
  function populateProductSelect() {
    const select = $('#f-producto');
    if (!select) return;
    const groups = catalog.families
      .map((fam) => {
        const items = catalog.products.filter((p) => p.family === fam.id);
        return `
          <optgroup label="${escapeHtml(fam.label)}">
            ${items.map((p) => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('')}
          </optgroup>`;
      })
      .join('');

    select.innerHTML = `
      <option value="">Elige un producto</option>
      ${groups}
      <option value="Varios productos u otro artículo">Varios productos u otro artículo</option>
    `;
  }

  // ==========================================================================
  // Product Detail Drawer
  // ==========================================================================
  const drawerBackdrop = $('#product-drawer-backdrop');
  const drawerEl = $('#product-drawer');
  const drawerFamilyEl = $('#drawer-family');
  const drawerTitleEl = $('#drawer-title');
  const drawerBodyEl = $('#drawer-body');
  const drawerCloseBtn = $('#drawer-close');
  const drawerSelLabelEl = $('#drawer-selection-label');
  const drawerSelValueEl = $('#drawer-selection-value');
  const drawerQuoteBtn = $('#drawer-quote-btn');
  const drawerAskBtn = $('#drawer-ask-btn');

  function updateDrawerSelectionBar() {
    if (!drawerSelLabelEl || !drawerSelValueEl || !drawerQuoteBtn) return;
    if (state.selectedMeasure) {
      drawerSelLabelEl.textContent =
        state.selectedMeasureStatus === 'stock'
          ? 'Habitualmente en stock'
          : state.selectedMeasureStatus === 'order'
          ? 'Bajo pedido'
          : 'Medida seleccionada';
      drawerSelValueEl.textContent = state.selectedMeasure;
      drawerQuoteBtn.textContent = 'Pedir esta medida';
    } else {
      drawerSelLabelEl.textContent = 'Selecciona una medida en la lista';
      drawerSelValueEl.textContent = 'Sin medida seleccionada';
      drawerQuoteBtn.textContent = 'Pedir presupuesto';
    }
  }

  function renderDrawerGallery(product) {
    const imgs = product.gallery?.length ? product.gallery : [{ src: product.cover, thumb: product.cover, alt: product.coverAlt }];
    const current = imgs[state.activeGalleryIndex] || imgs[0];
    const hasMulti = imgs.length > 1;

    return `
      <div class="drawer-gallery">
        <div class="gallery-main">
          <img id="drawer-main-img" src="${escapeHtml(current.src)}" alt="${escapeHtml(current.alt)}" decoding="async">
          ${
            hasMulti
              ? `
            <button type="button" class="gallery-nav gallery-prev" data-gal-nav="-1" aria-label="Imagen anterior">
              <svg class="lucide lucide-chevron-left" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" class="gallery-nav gallery-next" data-gal-nav="1" aria-label="Imagen siguiente">
              <svg class="lucide lucide-chevron-right" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
            </button>`
              : ''
          }
        </div>
        ${
          hasMulti
            ? `<div class="gallery-thumbs" role="group" aria-label="Más fotos del producto">
                ${imgs
                  .map(
                    (im, idx) => `
                  <button type="button" class="thumb-btn" data-gal-index="${idx}" aria-current="${idx === state.activeGalleryIndex ? 'true' : 'false'}" aria-label="Foto ${idx + 1} de ${imgs.length}: ${escapeHtml(im.alt)}">
                    <img src="${escapeHtml(im.thumb || im.src)}" alt="" loading="lazy" decoding="async">
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        <p class="gallery-caption" id="drawer-gallery-caption">${escapeHtml(current.alt)}${hasMulti ? ` (${state.activeGalleryIndex + 1}/${imgs.length})` : ''}</p>
      </div>`;
  }

  function switchGalleryImage(newIndex) {
    const p = state.activeProduct;
    if (!p) return;
    const imgs = p.gallery?.length ? p.gallery : [{ src: p.cover, thumb: p.cover, alt: p.coverAlt }];
    state.activeGalleryIndex = (newIndex + imgs.length) % imgs.length;
    const current = imgs[state.activeGalleryIndex];
    const mainImg = $('#drawer-main-img');
    const caption = $('#drawer-gallery-caption');
    if (mainImg) {
      mainImg.src = current.src;
      mainImg.alt = current.alt;
    }
    if (caption) {
      caption.textContent = `${current.alt}${imgs.length > 1 ? ` (${state.activeGalleryIndex + 1}/${imgs.length})` : ''}`;
    }
    $$('.thumb-btn', drawerBodyEl).forEach((btn, idx) => {
      btn.setAttribute('aria-current', idx === state.activeGalleryIndex ? 'true' : 'false');
    });
  }

  function openProductDrawer(productId) {
    const product = catalog.products.find((p) => p.id === productId);
    if (!product || !drawerBackdrop || !drawerBodyEl) return;

    state.lastFocusedElement = document.activeElement;
    state.activeProduct = product;
    state.activeGalleryIndex = 0;
    state.selectedMeasure = '';
    state.selectedMeasureStatus = '';

    drawerFamilyEl.textContent = `${product.familyLabel} · ${product.badgeLabel}`;
    drawerTitleEl.textContent = product.name;

    const finishesHtml = product.finishes?.length
      ? `<p class="drawer-finishes"><strong>Acabados:</strong> ${escapeHtml(product.finishes.join(', '))}</p>`
      : '';

    const usesHtml = product.uses?.length
      ? `<ul class="drawer-uses" aria-label="Usos recomendados">${product.uses.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}</ul>`
      : '';

    const stockHtml = product.stockSizes.length
      ? `<div class="group-stock">
           <span class="measure-group-title"><i class="dot-stock" aria-hidden="true"></i>Habitualmente en stock (${product.stockSizes.length})</span>
           <div class="measure-chips">
             ${product.stockSizes.map((sz) => `<button type="button" class="size-chip" data-size="${escapeHtml(sz)}" data-status="stock" aria-pressed="false">${escapeHtml(sz)}</button>`).join('')}
           </div>
         </div>`
      : '';

    const orderHtml = product.orderSizes.length
      ? `<div class="group-order">
           <span class="measure-group-title"><i class="dot-order" aria-hidden="true"></i>Bajo pedido (${product.orderSizes.length})</span>
           <div class="measure-chips">
             ${product.orderSizes.map((sz) => `<button type="button" class="size-chip" data-size="${escapeHtml(sz)}" data-status="order" aria-pressed="false">${escapeHtml(sz)}</button>`).join('')}
           </div>
         </div>`
      : '';

    const notesHtml = product.extraNotes?.length
      ? `<div class="measure-notes">${product.extraNotes.map((n) => `<p>${escapeHtml(n)}</p>`).join('')}</div>`
      : '';

    drawerBodyEl.innerHTML = `
      ${renderDrawerGallery(product)}
      <p class="drawer-desc">${escapeHtml(product.longDesc)}</p>
      ${finishesHtml}
      ${usesHtml}
      <div class="measures-panel">
        <div class="measures-panel-head">
          <div>
            <h3>Medidas disponibles</h3>
            <p>${escapeHtml(product.measureHint || 'Selecciona la medida que necesitas para incluirla en tu presupuesto.')}</p>
          </div>
          ${getDiagramSvg(product.diagram)}
        </div>
        ${stockHtml}
        ${orderHtml}
        ${notesHtml}
      </div>
    `;

    updateDrawerSelectionBar();
    drawerBackdrop.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => {
      drawerBackdrop.classList.add('is-open');
      drawerEl.focus();
    });
    drawerBodyEl.scrollTop = 0;

    $$('[data-gal-index]', drawerBodyEl).forEach((btn) => {
      btn.addEventListener('click', () => switchGalleryImage(Number(btn.dataset.galIndex)));
    });
    $$('[data-gal-nav]', drawerBodyEl).forEach((btn) => {
      btn.addEventListener('click', () => switchGalleryImage(state.activeGalleryIndex + Number(btn.dataset.galNav)));
    });
    $$('.size-chip', drawerBodyEl).forEach((chip) => {
      chip.addEventListener('click', () => {
        const same = state.selectedMeasure === chip.dataset.size && state.selectedMeasureStatus === chip.dataset.status;
        $$('.size-chip', drawerBodyEl).forEach((c) => c.setAttribute('aria-pressed', 'false'));
        if (same) {
          state.selectedMeasure = '';
          state.selectedMeasureStatus = '';
        } else {
          chip.setAttribute('aria-pressed', 'true');
          state.selectedMeasure = chip.dataset.size;
          state.selectedMeasureStatus = chip.dataset.status;
        }
        updateDrawerSelectionBar();
      });
    });
  }

  function closeProductDrawer() {
    if (!drawerBackdrop || drawerBackdrop.hidden) return;
    drawerBackdrop.classList.remove('is-open');
    lockScroll(false);
    setTimeout(() => {
      drawerBackdrop.hidden = true;
      state.activeProduct = null;
      if (state.lastFocusedElement?.focus) state.lastFocusedElement.focus();
    }, 220);
  }

  drawerCloseBtn?.addEventListener('click', closeProductDrawer);
  drawerBackdrop?.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeProductDrawer();
  });

  drawerQuoteBtn?.addEventListener('click', () => {
    if (!state.activeProduct) return;
    const p = state.activeProduct;
    const measure = state.selectedMeasure;
    const status = state.selectedMeasureStatus;
    closeProductDrawer();
    prefillQuoteForm({ tipo: 'presupuesto', productId: p.id, measure, measureStatus: status });
  });

  drawerAskBtn?.addEventListener('click', () => {
    if (!state.activeProduct) return;
    const p = state.activeProduct;
    const measure = state.selectedMeasure;
    const status = state.selectedMeasureStatus;
    closeProductDrawer();
    prefillQuoteForm({
      tipo: 'informacion',
      productId: p.id,
      measure,
      measureStatus: status,
      customMessage: measure
        ? `Hola, quisiera consultar la disponibilidad de ${p.name} en la medida ${measure}.`
        : `Hola, quisiera consultar la disponibilidad de ${p.name}.`,
    });
  });

  // ==========================================================================
  // Modal (Artes Gráficas — Próximamente)
  // ==========================================================================
  const modalBackdrop = $('#modal-backdrop');
  const modalDialog = $('#modal-dialog');
  const modalEyebrowEl = $('#modal-eyebrow');
  const modalTitleEl = $('#modal-title');
  const modalBodyEl = $('#modal-body');
  const modalFooterEl = $('#modal-footer');
  const modalCloseBtn = $('#modal-close');
  const modalDismissBtn = $('#modal-dismiss');

  function openArtesModal() {
    if (!modalBackdrop) return;
    state.lastFocusedElement = document.activeElement;
    modalEyebrowEl.textContent = 'Web en construcción';
    modalTitleEl.textContent = 'Material para artes gráficas';
    modalBodyEl.innerHTML = `
      <p>Próximamente estará disponible nuestro catálogo en línea de <strong>material para artes gráficas</strong>.</p>
      <p>Mientras tanto, puedes llamarnos al <a href="tel:+34986473448">986 473 448</a>, escribirnos a <a href="mailto:pedidos@grafypack.com">pedidos@grafypack.com</a> o dejarnos tu consulta en el formulario.</p>
    `;
    modalFooterEl.innerHTML = `
      <button type="button" class="ts-button" id="modal-dismiss-dyn">Entendido</button>
      <a href="#contacto" class="ts-button ts-button-primary" id="modal-contact-artes">Contactar</a>
    `;
    $('#modal-dismiss-dyn')?.addEventListener('click', closeModal);
    $('#modal-contact-artes')?.addEventListener('click', () => {
      closeModal();
      prefillQuoteForm({
        tipo: 'informacion',
        customMessage: 'Hola, quiero hacer una consulta sobre material para artes gráficas.',
      });
    });

    modalBackdrop.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => {
      modalBackdrop.classList.add('is-open');
      modalDialog.focus();
    });
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.classList.remove('is-open');
    lockScroll(false);
    setTimeout(() => {
      modalBackdrop.hidden = true;
      if (state.lastFocusedElement?.focus) state.lastFocusedElement.focus();
    }, 200);
  }

  modalCloseBtn?.addEventListener('click', closeModal);
  modalDismissBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // Keyboard shortcuts (Escape + Drawer gallery arrows + Mobile drawer focus trap)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && mobileDrawerBackdrop && !mobileDrawerBackdrop.hidden && mobileDrawer) {
      const focusable = $$(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        mobileDrawer
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === mobileDrawer) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (modalBackdrop && !modalBackdrop.hidden) closeModal();
      else if (drawerBackdrop && !drawerBackdrop.hidden) closeProductDrawer();
      else if (mobileDrawerBackdrop && !mobileDrawerBackdrop.hidden) setMobileNavOpen(false);
      else {
        $$('.zone-spot.is-open').forEach((s) => {
          s.classList.remove('is-open');
          s.setAttribute('aria-expanded', 'false');
        });
      }
    } else if (drawerBackdrop && !drawerBackdrop.hidden && state.activeProduct) {
      const imgs = state.activeProduct.gallery || [];
      if (imgs.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        switchGalleryImage(state.activeGalleryIndex + (e.key === 'ArrowRight' ? 1 : -1));
      }
    }
  });

  // Slide-in Mobile Drawer, Top Quick Search & Bottom Bar
  const bottomMenuBtn = $('#bottom-menu-btn');
  const navSearchBtn = $('#nav-search-btn');
  const mobileDrawerBackdrop = $('#mobile-drawer-backdrop');
  const mobileDrawer = $('#mobile-drawer');
  const mobileDrawerClose = $('#mobile-drawer-close');
  const backgroundRegions = [$('main'), glassNav, $('.site-footer'), $('#mobile-bottom-bar')].filter(Boolean);

  function setBackgroundInert(isInert) {
    backgroundRegions.forEach((el) => {
      if ('inert' in el) el.inert = isInert;
    });
  }

  function setMobileNavOpen(isOpen, { restoreFocus = true } = {}) {
    if (!mobileDrawerBackdrop || !mobileDrawer) return;
    if (isOpen) {
      state.lastFocusedElement = document.activeElement;
      mobileDrawerBackdrop.hidden = false;
      lockScroll(true);
      setBackgroundInert(true);
      glassNav?.classList.remove('is-hidden');
      bottomMenuBtn?.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => {
        mobileDrawerBackdrop.classList.add('is-open');
        mobileDrawer.focus();
      });
    } else {
      if (mobileDrawerBackdrop.hidden) return;
      mobileDrawerBackdrop.classList.remove('is-open');
      lockScroll(false);
      setBackgroundInert(false);
      bottomMenuBtn?.setAttribute('aria-expanded', 'false');
      const focusTarget = restoreFocus ? state.lastFocusedElement : null;
      setTimeout(() => {
        mobileDrawerBackdrop.hidden = true;
        if (focusTarget?.focus) focusTarget.focus();
      }, 240);
    }
  }

  bottomMenuBtn?.addEventListener('click', () => {
    setMobileNavOpen(mobileDrawerBackdrop?.hidden !== false);
  });
  navSearchBtn?.addEventListener('click', () => {
    glassNav?.classList.remove('is-hidden');
    $('#catalogo')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    setTimeout(() => {
      if (searchInput) searchInput.focus({ preventScroll: true });
    }, prefersReducedMotion ? 0 : 320);
  });
  mobileDrawerClose?.addEventListener('click', () => setMobileNavOpen(false));
  mobileDrawerBackdrop?.addEventListener('click', (e) => {
    if (e.target === mobileDrawerBackdrop) setMobileNavOpen(false);
  });

  // Active Section Spy (driven by the unified rAF scroll handler above)
  function initActiveSectionSpy() {
    updateActiveSection();
  }

  // Progressive <details open data-mobile-collapse> management
  function syncMobileCollapses() {
    const isMobile = mobileMql.matches;
    $$('details[data-mobile-collapse]').forEach((det) => {
      if (isMobile) {
        if (det.dataset.keepOpen !== 'true') det.open = false;
      } else {
        det.open = true;
      }
    });
  }

  function initMobileCollapses() {
    syncMobileCollapses();
    const onBpChange = () => {
      syncMobileCollapses();
      renderCatalogue();
      scheduleScrollUpdate();
    };
    if (mobileMql.addEventListener) mobileMql.addEventListener('change', onBpChange);
    else if (mobileMql.addListener) mobileMql.addListener(onBpChange);
  }

  function openContactoExtras() {
    const extras = $('#contacto-extras');
    if (extras) {
      extras.open = true;
      extras.dataset.keepOpen = 'true';
    }
  }

  // Personalización segmented tabs (<=820px; both panels visible on desktop via CSS)
  function initPersonalizacionTabs() {
    const tabs = $$('[data-cust-tab]');
    const panels = $$('[data-cust-panel]');
    if (!tabs.length || !panels.length) return;

    function applyCustTab(tabId) {
      state.custTab = tabId;
      tabs.forEach((t) => {
        const active = t.dataset.custTab === tabId;
        t.setAttribute('aria-selected', active ? 'true' : 'false');
        t.classList.toggle('is-active', active);
      });
      panels.forEach((p) => {
        const active = p.dataset.custPanel === tabId;
        p.classList.toggle('is-active', active);
        p.dataset.active = active ? 'true' : 'false';
      });
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => applyCustTab(t.dataset.custTab));
    });
    applyCustTab(state.custTab || tabs[0].dataset.custTab);
  }

  // Horizontal scroll-snap carousel counters (tabular-nums, single shared resize listener)
  const carouselCounterUpdaters = new Map();
  let carouselResizeTicking = false;
  window.addEventListener('resize', () => {
    if (carouselResizeTicking) return;
    carouselResizeTicking = true;
    requestAnimationFrame(() => {
      carouselResizeTicking = false;
      carouselCounterUpdaters.forEach((fn) => fn());
    });
  }, { passive: true });

  function findOrCreateCounter(track, key) {
    let counter = $(`.carousel-counter[data-counter-for="${key}"]`);
    if (!counter && track.nextElementSibling?.classList.contains('carousel-counter')) {
      counter = track.nextElementSibling;
    }
    if (!counter) {
      counter = document.createElement('p');
      counter.className = 'carousel-counter';
      counter.dataset.counterFor = key;
      counter.setAttribute('aria-live', 'polite');
      track.insertAdjacentElement('afterend', counter);
    }
    return counter;
  }

  function attachCarouselCounter(track, itemSelector, key) {
    const items = $$(itemSelector, track);
    if (items.length < 2) {
      const existing = $(`.carousel-counter[data-counter-for="${key}"]`);
      if (existing) existing.textContent = '';
      carouselCounterUpdaters.delete(key);
      return;
    }
    const counter = findOrCreateCounter(track, key);
    let ticking = false;

    function update() {
      ticking = false;
      const trackRect = track.getBoundingClientRect();
      const targetLeft = trackRect.left + (parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0) + 8;
      let best = 0;
      let bestDist = Infinity;
      items.forEach((item, i) => {
        const dist = Math.abs(item.getBoundingClientRect().left - targetLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      counter.textContent = `${best + 1}/${items.length}`;
    }

    if (!track.dataset.counterBound) {
      track.dataset.counterBound = 'true';
      track.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      }, { passive: true });
    }
    carouselCounterUpdaters.set(key, update);
    update();
  }

  function initCarouselCounters() {
    const nightMetrics = $('.night-metrics');
    if (nightMetrics) attachCarouselCounter(nightMetrics, '.glass-stat-card', 'night-metrics');
    const customLinks = $('#custom-product-chips');
    if (customLinks) attachCarouselCounter(customLinks, '.custom-link-btn', 'custom-links');
  }

  // ==========================================================================
  // Quote Form Prefill, File Handling & Validation
  // ==========================================================================
  const quoteForm = $('#quote-form');
  const formSuccess = $('#form-success');
  const successSummary = $('#success-summary');
  const formResetBtn = $('#form-reset-btn');
  const selBanner = $('#selected-measure-banner');
  const selBannerText = $('#selected-measure-text');
  const clearSelBannerBtn = $('#clear-selection-banner');

  const fNombre = $('#f-nombre');
  const fEmpresa = $('#f-empresa');
  const fEmail = $('#f-email');
  const fTelefono = $('#f-telefono');
  const fTipo = $('#f-tipo');
  const fProducto = $('#f-producto');
  const fMedida = $('#f-medida');
  const fMensaje = $('#f-mensaje');
  const fArchivo = $('#f-archivo');
  const fPrivacidad = $('#f-privacidad');

  const dropzone = $('#dropzone');
  const fileChip = $('#file-chip');
  const fileChipName = $('#file-chip-name');
  const fileChipSize = $('#file-chip-size');
  const fileRemoveBtn = $('#file-remove');

  function showFormView() {
    if (quoteForm) quoteForm.hidden = false;
    if (formSuccess) formSuccess.hidden = true;
  }

  function prefillQuoteForm({ tipo, productId, measure, measureStatus, customMessage } = {}) {
    showFormView();
    if (tipo && fTipo) fTipo.value = tipo;

    const product = productId ? catalog.products.find((p) => p.id === productId) : null;
    if (product && fProducto) fProducto.value = product.name;
    if (measure && fMedida) fMedida.value = measure;

    if (selBanner && selBannerText) {
      if (product && measure) {
        const label = measureStatus === 'stock' ? ' (habitualmente en stock)' : measureStatus === 'order' ? ' (bajo pedido)' : '';
        selBannerText.textContent = `Selección: ${product.name} · ${measure}${label}`;
        selBanner.hidden = false;
      } else if (product) {
        selBannerText.textContent = `Selección: ${product.name}`;
        selBanner.hidden = false;
      } else {
        selBanner.hidden = true;
      }
    }

    if (fMensaje) {
      if (customMessage) fMensaje.value = customMessage;
      else if (product && measure) fMensaje.value = `Hola, quisiera pedir presupuesto para ${product.name} en la medida ${measure}.`;
      else if (product) fMensaje.value = `Hola, quisiera pedir presupuesto para ${product.name}.`;
    }

    if (product || measure || (customMessage && /logotipo|diseño|archivo|adjunt|personaliz|artes/i.test(customMessage))) {
      openContactoExtras();
    }

    $('#contacto')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    setTimeout(() => {
      if (fNombre && !fNombre.value.trim()) fNombre.focus({ preventScroll: true });
    }, 450);
  }

  clearSelBannerBtn?.addEventListener('click', () => {
    if (selBanner) selBanner.hidden = true;
    if (fProducto) fProducto.value = '';
    if (fMedida) fMedida.value = '';
  });

  function handleSelectedFile(file) {
    const errEl = $('#e-archivo');
    if (errEl) errEl.textContent = '';
    if (!file) {
      state.selectedFile = null;
      if (fileChip) fileChip.hidden = true;
      return;
    }
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      state.selectedFile = null;
      if (fArchivo) fArchivo.value = '';
      if (fileChip) fileChip.hidden = true;
      if (errEl) errEl.textContent = 'Formato no válido. Usa PDF, AI, EPS, JPG, PNG o WEBP.';
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      state.selectedFile = null;
      if (fArchivo) fArchivo.value = '';
      if (fileChip) fileChip.hidden = true;
      if (errEl) errEl.textContent = 'El archivo supera el límite de 8 MB.';
      return;
    }
    state.selectedFile = file;
    if (fileChipName) fileChipName.textContent = file.name;
    if (fileChipSize) fileChipSize.textContent = formatFileSize(file.size);
    if (fileChip) fileChip.hidden = false;
  }

  fArchivo?.addEventListener('change', () => handleSelectedFile(fArchivo.files?.[0]));
  fileRemoveBtn?.addEventListener('click', () => {
    state.selectedFile = null;
    if (fArchivo) fArchivo.value = '';
    if (fileChip) fileChip.hidden = true;
    const errEl = $('#e-archivo');
    if (errEl) errEl.textContent = '';
  });

  if (dropzone) {
    ['dragenter', 'dragover'].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleSelectedFile(file);
    });
  }

  function setError(el, id, msg) {
    const err = $(`#${id}`);
    if (err) err.textContent = msg;
    if (el) el.classList.toggle('is-invalid', Boolean(msg));
  }

  function validateForm() {
    let ok = true;
    if (!fNombre.value.trim()) { setError(fNombre, 'e-nombre', 'Indícanos tu nombre y apellidos.'); ok = false; }
    else setError(fNombre, 'e-nombre', '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fEmail.value.trim())) { setError(fEmail, 'e-email', 'Introduce un correo electrónico válido.'); ok = false; }
    else setError(fEmail, 'e-email', '');

    if (!fTipo.value) { setError(fTipo, 'e-tipo', 'Selecciona el tipo de consulta.'); ok = false; }
    else setError(fTipo, 'e-tipo', '');

    if (!fMensaje.value.trim()) { setError(fMensaje, 'e-mensaje', 'Cuéntanos brevemente qué necesitas.'); ok = false; }
    else setError(fMensaje, 'e-mensaje', '');

    if (!fPrivacidad.checked) { setError(fPrivacidad, 'e-privacidad', 'Debes aceptar la política de privacidad.'); ok = false; }
    else setError(fPrivacidad, 'e-privacidad', '');

    return ok;
  }

  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) {
      quoteForm.querySelector('.is-invalid')?.focus();
      return;
    }
    const tipoLabel = fTipo.options[fTipo.selectedIndex]?.text || fTipo.value;
    const rows = [
      ['Nombre', fNombre.value.trim()],
      fEmpresa.value.trim() ? ['Empresa', fEmpresa.value.trim()] : null,
      ['Correo', fEmail.value.trim()],
      fTelefono.value.trim() ? ['Teléfono', fTelefono.value.trim()] : null,
      ['Consulta', tipoLabel],
      fProducto.value ? ['Producto', fProducto.value] : null,
      fMedida.value.trim() ? ['Medida', fMedida.value.trim()] : null,
      state.selectedFile ? ['Adjunto', `${state.selectedFile.name} (${formatFileSize(state.selectedFile.size)})`] : null,
      ['Mensaje', fMensaje.value.trim()],
    ].filter(Boolean);

    if (successSummary) {
      successSummary.innerHTML = rows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('');
    }
    quoteForm.hidden = true;
    if (selBanner) selBanner.hidden = true;
    if (formSuccess) {
      formSuccess.hidden = false;
      formSuccess.focus();
    }
  });

  [
    [fNombre, 'e-nombre'],
    [fEmail, 'e-email'],
    [fTipo, 'e-tipo'],
    [fMensaje, 'e-mensaje'],
    [fPrivacidad, 'e-privacidad'],
  ].forEach(([el, id]) => {
    el?.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => setError(el, id, ''));
  });

  formResetBtn?.addEventListener('click', () => {
    quoteForm?.reset();
    state.selectedFile = null;
    if (fileChip) fileChip.hidden = true;
    if (selBanner) selBanner.hidden = true;
    showFormView();
    fNombre?.focus();
  });

  // On-demand Google Maps
  $('#load-map-btn')?.addEventListener('click', () => {
    const mapCard = $('#map-card');
    const src = mapCard?.dataset.mapSrc;
    if (!src) return;
    mapCard.innerHTML = `<iframe src="${escapeHtml(src)}" title="Mapa de ubicación de Grafypack en Mos, Pontevedra" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });

  // Delegated click handler
  document.addEventListener('click', (e) => {
    const closeMobileEl = e.target.closest('[data-close-mobile]');
    const isDrawerNavLink = Boolean(closeMobileEl && (closeMobileEl.matches('a[href^="#"], [data-jump-family], [data-preset-tipo]')));

    const openProd = e.target.closest('[data-open-product]');
    if (openProd) {
      e.preventDefault();
      if (closeMobileEl) setMobileNavOpen(false, { restoreFocus: false });
      openProductDrawer(openProd.dataset.openProduct);
      return;
    }
    const quoteProd = e.target.closest('[data-quote-product]');
    if (quoteProd) {
      e.preventDefault();
      if (closeMobileEl) setMobileNavOpen(false, { restoreFocus: false });
      prefillQuoteForm({ tipo: 'presupuesto', productId: quoteProd.dataset.quoteProduct });
      return;
    }
    const jumpFam = e.target.closest('[data-jump-family]');
    if (jumpFam) {
      e.preventDefault();
      if (closeMobileEl) setMobileNavOpen(false, { restoreFocus: false });
      jumpToFamily(jumpFam.dataset.jumpFamily, jumpFam.dataset.jumpSearch || '');
      return;
    }
    if (e.target.closest('[data-open-artes]')) {
      e.preventDefault();
      if (closeMobileEl) setMobileNavOpen(false, { restoreFocus: false });
      openArtesModal();
      return;
    }
    const preset = e.target.closest('[data-preset-tipo]');
    if (preset) {
      if (fTipo && preset.dataset.presetTipo) fTipo.value = preset.dataset.presetTipo;
      if (fMensaje && preset.dataset.presetNote) fMensaje.value = preset.dataset.presetNote;
      if (
        preset.closest('#personalizacion') ||
        preset.hasAttribute('data-open-extras') ||
        (preset.dataset.presetNote && /logotipo|diseño|archivo|adjunt|personaliz/i.test(preset.dataset.presetNote))
      ) {
        openContactoExtras();
      }
      showFormView();
    }
    if (closeMobileEl) setMobileNavOpen(false, { restoreFocus: !isDrawerNavLink });
  });

  // Autoplay Factory Video gently when scrolled into view (muted & respects reduced motion)
  function initFactoryVideoAutoplay() {
    const video = $('#factory-video');
    if (!video) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.35 }
    );
    obs.observe(video);
  }

  // Peek families carousel (mobile snap row; harmless on desktop where it is a grid)
  function initPeekCarousel() {
    const track = $('#peek-track');
    const markersNav = $('#peek-markers');
    const statusEl = $('#peek-status');
    if (!track || !markersNav) return;

    const slides = $$('.peek-slide', track);
    if (slides.length < 2) return;
    const total = slides.length;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let settledIndex = 0;
    let pendingIndex = null;
    let rafId = null;
    let settleTimer = null;

    const markerBtns = slides.map((slide, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.markerName = slide.dataset.markerName || `Ir a la familia ${i + 1}`;
      btn.setAttribute('aria-label', btn.dataset.markerName);
      if (i === 0) btn.setAttribute('aria-current', 'true');
      btn.addEventListener('click', () => goToIndex(i));
      markersNav.append(btn);
      return btn;
    });

    function slideLeft(index) {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const slideRect = slides[index].getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      return track.scrollLeft + (slideRect.left - trackRect.left) - pad;
    }

    function nearestIndex() {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      const target = track.scrollLeft + pad + 4;
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const dist = Math.abs(slideLeft(i) + pad - target);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      return best;
    }

    function syncMarkers(index) {
      markerBtns.forEach((btn, i) => {
        if (i === index) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }

    function settle() {
      pendingIndex = null;
      const index = nearestIndex();
      syncMarkers(index);
      if (index !== settledIndex) {
        settledIndex = index;
        if (statusEl) {
          const name = slides[index].querySelector('h3')?.textContent?.trim() || '';
          statusEl.textContent = `Familia ${index + 1} de ${total}${name ? `: ${name}` : ''}`;
        }
      }
    }

    function scheduleSettle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 140);
    }

    function goToIndex(index) {
      const wrapped = ((index % total) + total) % total;
      pendingIndex = wrapped;
      syncMarkers(wrapped);
      track.scrollTo({ left: slideLeft(wrapped), behavior: reduceMotion ? 'auto' : 'smooth' });
      scheduleSettle();
    }

    $$('[data-peek-dir]', track.closest('.catalog-peek') || document).forEach((btn) => {
      btn.addEventListener('click', () => {
        const base = pendingIndex ?? nearestIndex();
        goToIndex(base + (btn.dataset.peekDir === 'next' ? 1 : -1));
      });
    });

    // Live marker feedback while scrolling (rAF-throttled geometric fallback,
    // with native snap events taking over where supported)
    function onScroll() {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (pendingIndex === null) syncMarkers(nearestIndex());
      });
      scheduleSettle();
    }
    track.addEventListener('scroll', onScroll, { passive: true });
    if ('onscrollend' in track) track.addEventListener('scrollend', settle);
    track.addEventListener('scrollsnapchange', (event) => {
      const idx = slides.indexOf(event.snapTargetInline);
      if (idx >= 0) { pendingIndex = null; syncMarkers(idx); }
    });

    syncMarkers(nearestIndex());
  }

  // Boot
  initMobileCollapses();
  initPeekCarousel();
  renderFamilyTabs();
  renderCatalogue();
  renderDiagramGuide();
  renderCustomizableLinks();
  initPersonalizacionTabs();
  initCarouselCounters();
  populateProductSelect();
  updateOpenStatus();
  initScrollReveals();
  initActiveSectionSpy();
  initFactoryHotspots();
  initFactoryVideoAutoplay();
})();
