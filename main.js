/* Spandan Ghoshal — site interactions
   Theme toggle, scroll reveals, masthead shadow, mobile navigation. */

(function () {
  "use strict";

  /* Night mode ("Lamp-lit Manuscript") toggle */
  (function () {
    var root = document.documentElement;
    var STORAGE_KEY = "sg-theme";
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (saved === "dark") root.setAttribute("data-theme", "dark");
    else if (saved === "light") root.removeAttribute("data-theme");

    var btn = document.querySelector(".theme-toggle");
    var mastheadInner = document.querySelector(".masthead-inner");
    if (!btn && mastheadInner) {
      btn = document.createElement("button");
      btn.className = "theme-toggle";
      btn.type = "button";
      btn.innerHTML =
        '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
        '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M2.4 12h2.2M19.4 12h2.2M5.2 18.8l1.6-1.6M17.2 6.8l1.6-1.6"/></svg>';
      mastheadInner.appendChild(btn);
    }

    function syncButton() {
      if (!btn) return;
      var isDark = root.getAttribute("data-theme") === "dark";
      var label = isDark ? "Switch to day mode" : "Switch to night mode";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }

    if (btn) {
      syncButton();
      btn.addEventListener("click", function () {
        root.classList.add("theme-transition");
        var nextDark = root.getAttribute("data-theme") !== "dark";
        if (nextDark) root.setAttribute("data-theme", "dark");
        else root.removeAttribute("data-theme");
        try { localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light"); } catch (e) {}
        syncButton();
        if (typeof CustomEvent === "function") {
          window.dispatchEvent(new CustomEvent("themechange", { detail: { dark: nextDark } }));
        }
        window.setTimeout(function () { root.classList.remove("theme-transition"); }, 420);
      });
    }
  })();

  /* Masthead shadow on scroll */
  var masthead = document.querySelector(".masthead");
  if (masthead) {
    var onScroll = function () {
      masthead.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Mobile nav toggle */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Scroll-reveal via IntersectionObserver */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Animate the change-point figure when it scrolls into view */
  var fig = document.querySelector(".fig-frame");
  if (fig && "IntersectionObserver" in window) {
    var figIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            fig.classList.add("fig-animate");
            figIo.unobserve(fig);
          }
        });
      },
      { threshold: 0.35 }
    );
    figIo.observe(fig);
  } else if (fig) {
    fig.classList.add("fig-animate");
  }

  /* Mandala background layer: two large mandalas that turn slowly as the page scrolls */
  (function () {
    var layer = document.createElement("div");
    layer.className = "mandala-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = '<div class="mandala mandala--a"></div><div class="mandala mandala--b"></div>';
    document.body.insertBefore(layer, document.body.firstChild);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    var ticking = false;
    var update = function () {
      layer.style.setProperty("--spin", (window.scrollY * 0.05).toFixed(2));
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* Copy install snippet buttons */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!text) return;
      var done = function () {
        var prev = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        window.setTimeout(function () {
          btn.textContent = prev;
          btn.classList.remove("is-copied");
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* Interactive gallery lightbox slider */
  (function () {
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-grid .gallery-item"));
    if (!items.length) return;

    var photos = items.map(function (fig) {
      var img = fig.querySelector("img");
      var cap = fig.querySelector("figcaption");
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: cap ? cap.textContent.trim() : "",
        trigger: fig
      };
    });

    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Photo gallery viewer");
    lb.innerHTML =
      '<div class="lb-top">' +
        '<span class="lb-count" aria-live="polite"></span>' +
        '<button class="lb-btn lb-close" type="button" aria-label="Close gallery" title="Close (Esc)">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="lb-stage">' +
        '<button class="lb-btn lb-nav lb-prev" type="button" aria-label="Previous photo" title="Previous (\u2190)">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' +
        '</button>' +
        '<div class="lb-img-wrap"><img class="lb-img" alt="" /></div>' +
        '<button class="lb-btn lb-nav lb-next" type="button" aria-label="Next photo" title="Next (\u2192)">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="lb-bottom">' +
        '<p class="lb-caption"></p>' +
        '<div class="lb-thumbs" role="tablist" aria-label="Gallery thumbnails"></div>' +
      '</div>';
    document.body.appendChild(lb);

    var imgEl = lb.querySelector(".lb-img");
    var capEl = lb.querySelector(".lb-caption");
    var countEl = lb.querySelector(".lb-count");
    var thumbsEl = lb.querySelector(".lb-thumbs");
    var closeBtn = lb.querySelector(".lb-close");
    var prevBtn = lb.querySelector(".lb-prev");
    var nextBtn = lb.querySelector(".lb-next");
    var stageEl = lb.querySelector(".lb-stage");

    var thumbBtns = photos.map(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lb-thumb";
      b.setAttribute("aria-label", "View photo " + (i + 1) + ": " + p.caption);
      var im = document.createElement("img");
      im.src = p.src;
      im.alt = "";
      im.loading = "lazy";
      b.appendChild(im);
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (i !== idx) show(i, i > idx ? 1 : -1);
      });
      thumbsEl.appendChild(b);
      return b;
    });

    var idx = 0;
    var isOpen = false;

    function preload(i) {
      var n = photos.length;
      var p = photos[((i % n) + n) % n];
      if (p && p.src) { var im = new Image(); im.src = p.src; }
    }

    function show(newIdx, dir) {
      var n = photos.length;
      idx = ((newIdx % n) + n) % n;
      var p = photos[idx];

      imgEl.classList.remove("is-Next", "is-Prev");
      if (dir) {
        void imgEl.offsetWidth;
        imgEl.classList.add(dir > 0 ? "is-Next" : "is-Prev");
      }
      imgEl.src = p.src;
      imgEl.alt = p.alt || p.caption;
      capEl.textContent = p.caption;
      countEl.innerHTML = (idx + 1) + '<em>/</em>' + n;

      thumbBtns.forEach(function (b, i) {
        var active = i === idx;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
        if (active && b.scrollIntoView) {
          try { b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (e) {}
        }
      });

      preload(idx + 1);
      preload(idx - 1);
    }

    function openAt(i) {
      isOpen = true;
      show(i, 0);
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      if (photos[idx] && photos[idx].trigger) photos[idx].trigger.focus();
    }

    items.forEach(function (fig, i) {
      fig.addEventListener("click", function () { openAt(i); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openAt(i);
        }
      });
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function (e) { e.stopPropagation(); show(idx - 1, -1); });
    nextBtn.addEventListener("click", function (e) { e.stopPropagation(); show(idx + 1, 1); });

    stageEl.addEventListener("click", function (e) {
      if (e.target === stageEl || e.target.classList.contains("lb-img-wrap")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1, 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1, -1); }
      else if (e.key === "Home") { e.preventDefault(); show(0, -1); }
      else if (e.key === "End") { e.preventDefault(); show(photos.length - 1, 1); }
    });

    /* Touch swipe support for mobile */
    var touchX = null, touchY = null;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) {
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
      }
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX === null || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      touchX = touchY = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) show(idx + 1, 1);
        else show(idx - 1, -1);
      }
    }, { passive: true });
  })();

  /* Footer year */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
