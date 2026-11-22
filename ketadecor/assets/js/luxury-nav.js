/**
 * KETADECOR Haute Couture Luxury Navigation & Micro-Interactions
 * Ultra-smooth, responsive, accessible, zero-dependency.
 */
(function() {
  'use strict';

  function initLuxuryNav() {
    const nav = document.getElementById('mainNav');
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const openBtn = document.getElementById('drawerOpenBtn');
    const closeBtn = document.getElementById('drawerCloseBtn');

    // 1. Silky Smooth Scroll Throttle (RAF)
    let lastScrollY = window.scrollY;
    let ticking = false;

    function handleScroll() {
      if (!nav) return;
      if (window.scrollY > 30) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
      lastScrollY = window.scrollY;
      ticking = false;
    }

    window.addEventListener('scroll', function() {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    }, { passive: true });

    // Initial check
    handleScroll();

    // 2. Mobile Drawer Open / Close
    function openDrawer() {
      if (drawer && backdrop) {
        drawer.classList.add('open');
        backdrop.classList.add('open');
        if (openBtn) {
          openBtn.classList.add('active');
          openBtn.setAttribute('aria-expanded', 'true');
        }
        document.body.style.overflow = 'hidden';
      }
    }

    function closeDrawer() {
      if (drawer && backdrop) {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
        if (openBtn) {
          openBtn.classList.remove('active');
          openBtn.setAttribute('aria-expanded', 'false');
        }
        document.body.style.overflow = '';
      }
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // 3. Desktop Dropdown Accessibility & Touch Click
    const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
    dropdownItems.forEach(item => {
      const btn = item.querySelector('.nav-link-btn');
      if (!btn) return;

      // Click / Touch Toggle
      btn.addEventListener('click', function(e) {
        // Only toggle on touch/click if needed
        const isOpen = item.classList.contains('open');
        // Close others
        dropdownItems.forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.nav-link-btn');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });

        if (isOpen) {
          item.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // Close dropdowns on click outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.nav-item.has-dropdown')) {
        dropdownItems.forEach(item => {
          item.classList.remove('open');
          const btn = item.querySelector('.nav-link-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // 4. Keyboard Navigation (Escape to close)
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeDrawer();
        dropdownItems.forEach(item => {
          item.classList.remove('open');
          const btn = item.querySelector('.nav-link-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // 5. FAQ Accordion handler if present on page
    document.querySelectorAll('.faq-q').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.parentElement;
        if (item) item.classList.toggle('open');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryNav);
  } else {
    initLuxuryNav();
  }
})();
