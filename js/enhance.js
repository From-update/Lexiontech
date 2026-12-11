/* ============================================================================
   LEXIONTECH — SMOOTHNESS & MICRO-INTERACTIONS (REVERSIBLE MODULE)
   Includes:
   - Option A: Lenis momentum smooth scrolling
   - Option E: Trailing cursor ring, magnetic CTAs, and glass specular glare
   ============================================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  /* ---------- OPTION A: LENIS SMOOTH SCROLL ---------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4
    });

    if (document.body.classList.contains('portal-locked')) {
      lenis.stop();
    }

    window.addEventListener('portal:enter', () => {
      if (lenis) {
        lenis.start();
        lenis.resize();
      }
    });

    window.addEventListener('route:changed', () => {
      if (lenis) {
        setTimeout(() => lenis.resize(), 60);
      }
    });

    let lenisRaf = null;
    function raf(time) {
      lenis.raf(time);
      lenisRaf = requestAnimationFrame(raf);
    }
    lenisRaf = requestAnimationFrame(raf);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && lenisRaf) {
        cancelAnimationFrame(lenisRaf);
        lenisRaf = null;
      } else if (!document.hidden && !lenisRaf) {
        lenisRaf = requestAnimationFrame(raf);
      }
    });
  }

  /* ---------- UNIVERSAL POLISH (ALL DEVICES) ---------- */
  /* Staggered grid card reveal delays */
  document.querySelectorAll('.pillars, .services-grid, .portfolio-grid, .why-list, .founders-grid').forEach((grid) => {
    Array.from(grid.children).forEach((child, idx) => {
      child.style.transitionDelay = `${Math.min(idx * 55, 330)}ms`;
    });
  });

  /* Top scroll progress bar & Back-to-Top button */
  const progressBar = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  function updateScrollUI() {
    const y = window.scrollY || window.pageYOffset || 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (y / max) * 100).toFixed(2)}%`;
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', y > 480);
    }
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('route:changed', () => setTimeout(updateScrollUI, 80));
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ---------- OPTION E: DESKTOP MICRO-INTERACTIONS ---------- */
  const canHover = window.matchMedia('(hover: hover)').matches && window.innerWidth > 760;
  if (!canHover) return;

  /* 1. Smooth trailing cursor ring */
  const ring = document.getElementById('cursorRing');
  if (ring) {
    let rx = -100, ry = -100, tx = -100, ty = -100;
    let ringRaf = null;

    function tickRing() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - rx) > 0.2 || Math.abs(ty - ry) > 0.2) {
        ringRaf = requestAnimationFrame(tickRing);
      } else {
        ringRaf = null;
      }
    }

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!ringRaf) ringRaf = requestAnimationFrame(tickRing);
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      if (e.target.closest('a, button, .glass, .svc-detail-header')) {
        ring.classList.add('active');
      }
    });

    document.addEventListener('pointerout', (e) => {
      if (e.target.closest('a, button, .glass, .svc-detail-header')) {
        ring.classList.remove('active');
      }
    });
  }

  /* 2. Magnetic pull on primary buttons */
  document.querySelectorAll('.btn-primary, .nav-cta').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6;
      const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 5;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  /* 3. Specular light glare on .glass cards */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.glass');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
    card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
  }, { passive: true });
})();
