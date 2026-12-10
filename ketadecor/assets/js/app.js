/**
 * KETADECOR — Interaktive Seitensteuerung (Desktop & Smartphone optimiert)
 * Sauberes Schwarz/Weiß Interface, null Cookies/Tracking, WCAG-kompatibel.
 */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* 1. Mobile Navigation Drawer & Focus Trap ----------------------------- */
  var toggle = $(".nav__toggle");
  var panel = document.getElementById("nav-panel");
  var mq = window.matchMedia("(max-width: 1179px)");

  function setOpen(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = toggle.querySelector(".nav__label");
    if (label) label.textContent = open ? "Schließen" : "Menü";
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (open) {
      var first = panel.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    }
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
      if (e.key === "Tab" && toggle.getAttribute("aria-expanded") === "true" && mq.matches) {
        var items = [toggle].concat($$("a", panel));
        var i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    var onMq = function () { if (!mq.matches) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener("change", onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  /* 2. Smartphone Horizontal Subnav Auto-Center ------------------------ */
  var curSub = $(".subnav a[aria-current]");
  if (curSub && curSub.parentElement && curSub.offsetLeft > curSub.parentElement.clientWidth * 0.5) {
    curSub.parentElement.scrollLeft = Math.max(0, curSub.offsetLeft - 24);
  }

  /* 3. FAQ Accordion ----------------------------------------------------- */
  $$(".faq-q").forEach(function (q) {
    q.setAttribute("tabindex", "0");
    q.setAttribute("role", "button");
    var item = q.parentElement;
    q.setAttribute("aria-expanded", item && item.classList.contains("open") ? "true" : "false");

    function toggleFaq() {
      if (!item) return;
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
    }
    q.addEventListener("click", toggleFaq);
    q.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFaq();
      }
    });
  });

  /* 4. Video Sound Toggle (Subpages/Extras) ------------------------------ */
  window.toggleSound = function (vidId, btn) {
    var v = document.getElementById(vidId);
    if (!v || !btn) return;
    v.muted = !v.muted;
    btn.innerHTML = v.muted
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  };

  /* 5. Portfolio & Gallery Category Filter + Touch Lightbox -------------- */
  var chips = $$("#galleryFilters .filter");
  var galleryItems = $$(".masonry-item");
  if (chips.length && galleryItems.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          c.classList.remove("active");
          c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("active");
        chip.setAttribute("aria-pressed", "true");
        var filter = chip.getAttribute("data-filter");
        galleryItems.forEach(function (item) {
          var cats = (item.getAttribute("data-cat") || "").split(/\s+/);
          item.style.display = (filter === "all" || cats.indexOf(filter) !== -1) ? "block" : "none";
        });
      });
    });
  }

  var modal = document.getElementById("galleryLightbox");
  if (modal) {
    var imgEl = document.getElementById("lbImg");
    var badgeEl = document.getElementById("lbBadge");
    var counterEl = document.getElementById("lbCounter");
    var titleEl = document.getElementById("lbTitle");
    var descEl = document.getElementById("lbDesc");
    var waEl = document.getElementById("lbWaBtn");
    var prevBtn = document.getElementById("lbPrevBtn");
    var nextBtn = document.getElementById("lbNextBtn");
    var closeBtn = document.getElementById("lbCloseBtn");
    var stage = document.getElementById("lbStage");

    var visibleList = [];
    var idx = 0;

    function refreshVisible() {
      visibleList = galleryItems.filter(function (el) {
        return el.style.display !== "none" && window.getComputedStyle(el).display !== "none";
      }).map(function (el) {
        return {
          domEl: el,
          img: el.getAttribute("data-img") || (el.querySelector("img") ? el.querySelector("img").getAttribute("src") : ""),
          cat: el.getAttribute("data-cat-disp") || "Setup",
          title: el.getAttribute("data-title") || "KETADECOR Setup",
          desc: el.getAttribute("data-desc") || "",
          wa: el.getAttribute("data-wa") || "https://wa.me/4917657354779"
        };
      });
    }

    function showSlide(n) {
      if (!visibleList.length) return;
      idx = (n + visibleList.length) % visibleList.length;
      var cur = visibleList[idx];
      if (imgEl) { imgEl.src = cur.img; imgEl.alt = cur.title; }
      if (badgeEl) badgeEl.textContent = cur.cat;
      if (counterEl) counterEl.textContent = String(idx + 1).padStart(2, "0") + " / " + String(visibleList.length).padStart(2, "0");
      if (titleEl) titleEl.textContent = cur.title;
      if (descEl) descEl.textContent = cur.desc;
      if (waEl) waEl.href = cur.wa;
      if (visibleList.length > 1) {
        new Image().src = visibleList[(idx + 1) % visibleList.length].img;
        new Image().src = visibleList[(idx - 1 + visibleList.length) % visibleList.length].img;
      }
    }

    function openLb(el) {
      refreshVisible();
      var found = visibleList.findIndex(function (x) { return x.domEl === el; });
      showSlide(found >= 0 ? found : 0);
      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLb() {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    galleryItems.forEach(function (card) {
      var moved = false, sx = 0, sy = 0;
      card.addEventListener("touchstart", function (e) {
        moved = false;
        if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
      }, { passive: true });
      card.addEventListener("touchmove", function (e) {
        if (e.touches.length === 1 && (Math.abs(e.touches[0].clientX - sx) > 10 || Math.abs(e.touches[0].clientY - sy) > 10)) {
          moved = true;
        }
      }, { passive: true });
      card.addEventListener("touchend", function (e) {
        if (!moved && !e.target.closest("a") && !e.target.closest("button")) {
          card._lt = Date.now();
          openLb(card);
        }
      });
      card.addEventListener("click", function (e) {
        if (card._lt && Date.now() - card._lt < 500) return;
        if (e.target.closest("a") || e.target.closest("button")) return;
        openLb(card);
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", function (e) { e.stopPropagation(); showSlide(idx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function (e) { e.stopPropagation(); showSlide(idx + 1); });
    if (closeBtn) closeBtn.addEventListener("click", closeLb);
    modal.addEventListener("click", function (e) { if (e.target === modal || e.target === stage) closeLb(); });

    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("active")) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") showSlide(idx - 1);
      else if (e.key === "ArrowRight") showSlide(idx + 1);
    });

    if (stage) {
      var dragStart = 0;
      stage.addEventListener("touchstart", function (e) {
        if (e.touches.length === 1) dragStart = e.touches[0].clientX;
      }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (e.changedTouches.length === 1) {
          var diff = e.changedTouches[0].clientX - dragStart;
          if (Math.abs(diff) > 45) showSlide(diff < 0 ? idx + 1 : idx - 1);
        }
      }, { passive: true });
    }
  }
})();
