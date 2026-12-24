/**
 * LRK Acupressure Healthcare Systems — front-end behaviour.
 *
 * Progressive enhancement for the WordPress theme:
 *   - sticky header elevation on scroll
 *   - search dialog (Ctrl/Cmd+K, keyboard navigation, live catalogue search)
 *   - mobile navigation drawer (focus trap, Escape, scroll lock)
 *   - catalogue explorer (URL-synced ?q=&category=&type=&sort= filters)
 *   - enquiry + wholesale forms (validation, spam guard, WhatsApp hand-off)
 *   - Hyderabad delivery PIN checker (honest "pending" state, WhatsApp share)
 *
 * Everything reads its data from window.LRK, printed by inc/setup.php.
 */
(function () {
  "use strict";

  var LRK = window.LRK || {};
  var CATALOGUE_ALL = "all";
  var MIN_FILL_TIME_MS = 1800;
  var FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

  var SUGGESTIONS = [
    "Acupressure mat",
    "Sujok ring",
    "TENS",
    "Magnetic belt",
    "Cupping set",
    "Massager",
  ];
  var SORT_VALUES = ["featured", "name-asc", "name-desc", "category", "code"];

  var ICON_INNER = {
    "alert-circle":
      '<circle cx="12" cy="12" r="10"></circle><path d="M12 8v4"></path><path d="M12 16h.01"></path>',
    "arrow-right": '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>',
    "arrow-up-right": '<path d="M7 7h10v10"></path><path d="M7 17 17 7"></path>',
    check: '<path d="M20 6 9 17l-5-5"></path>',
    "circle-help":
      '<circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path>',
    "circle-x":
      '<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>',
    "package-search":
      '<path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"></path><path d="m7.5 4.27 9 5.15"></path><path d="M3.29 7 12 12l8.71-5"></path><path d="M12 22V12"></path><circle cx="18.5" cy="15.5" r="2.5"></circle><path d="M20.27 17.27 22 19"></path>',
    "rotate-ccw":
      '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path>',
    search:
      '<path d="m21 21-4.34-4.34"></path><circle cx="11" cy="11" r="8"></circle>',
    "shield-check":
      '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path>',
    x: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
  };
  var WHATSAPP_PATH =
    "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                      */
  /* ------------------------------------------------------------------ */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function icon(name, cls) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="lucide lucide-' +
      name +
      " " +
      (cls || "") +
      '">' +
      (ICON_INNER[name] || "") +
      "</svg>"
    );
  }

  function whatsappIcon(cls) {
    return (
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" class="shrink-0 ' +
      (cls || "") +
      '"><path d="' +
      WHATSAPP_PATH +
      '"></path></svg>'
    );
  }

  function trapTab(event, container) {
    if (event.key !== "Tab" || !container) return;
    var nodes = $$(FOCUSABLE, container).filter(function (el) {
      return el.offsetParent !== null;
    });
    if (!nodes.length) return;
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function waNumber() {
    return (LRK.primaryPhone && LRK.primaryPhone.whatsapp) || "919032519502";
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(message);
  }

  function mailtoLink(subject, body) {
    var params = new URLSearchParams();
    params.set("subject", subject);
    if (body) params.set("body", body);
    return "mailto:" + (LRK.email || "") + "?" + params.toString();
  }

  /* ------------------------------------------------------------------ */
  /* Catalogue search/sort helpers (mirror src/lib/catalogue.ts)        */
  /* ------------------------------------------------------------------ */

  function normaliseText(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function allProducts() {
    return Array.isArray(LRK.products) ? LRK.products : [];
  }

  function allCategories() {
    return Array.isArray(LRK.categories) ? LRK.categories : [];
  }

  function searchProducts(list, query, categories) {
    var cats = categories || allCategories();
    var tokens = normaliseText(query).split(" ").filter(Boolean);
    if (!tokens.length) return list.slice();
    var categoryNames = {};
    cats.forEach(function (c) {
      categoryNames[c.slug] = c.name;
    });
    return list.filter(function (product) {
      var haystack = normaliseText(
        [
          product.name,
          product.code || "",
          product.type || "",
          product.category || "",
          categoryNames[product.category] || "",
          product.desc || "",
        ]
          .concat(product.keywords || [])
          .concat(product.details || [])
          .join(" ")
      );
      return tokens.every(function (token) {
        return haystack.indexOf(token) !== -1;
      });
    });
  }

  function quickSearch(query, limit) {
    var max = limit || 6;
    var trimmed = String(query || "").trim();
    if (!trimmed) return { products: [], categories: [] };
    var tokens = normaliseText(trimmed).split(" ").filter(Boolean);
    var cats = allCategories().filter(function (c) {
      var hay = normaliseText(
        [c.name, c.shortName || "", c.summary || ""]
          .concat(c.subgroups || [])
          .join(" ")
      );
      return tokens.every(function (t) {
        return hay.indexOf(t) !== -1;
      });
    });
    return {
      products: searchProducts(allProducts(), trimmed).slice(0, max),
      categories: cats.slice(0, 3),
    };
  }

  function parseSortOption(value) {
    return SORT_VALUES.indexOf(value) !== -1 ? value : "featured";
  }

  function sortProducts(list, sort) {
    var arr = list.slice();
    function byName(a, b) {
      return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
    }
    if (sort === "name-asc") return arr.sort(byName);
    if (sort === "name-desc") return arr.sort(function (a, b) {
      return byName(b, a);
    });
    if (sort === "category") {
      var order = {};
      allCategories().forEach(function (c, i) {
        order[c.slug] = i;
      });
      return arr.sort(function (a, b) {
        var ao = order[a.category];
        var bo = order[b.category];
        var diff = (ao === undefined ? 99 : ao) - (bo === undefined ? 99 : bo);
        return diff !== 0 ? diff : byName(a, b);
      });
    }
    if (sort === "code") {
      return arr.sort(function (a, b) {
        return (a.code || "zzzz").localeCompare(b.code || "zzzz", "en", {
          numeric: true,
          sensitivity: "base",
        });
      });
    }
    return arr;
  }

  /* ------------------------------------------------------------------ */
  /* Header scroll elevation                                            */
  /* ------------------------------------------------------------------ */

  function initHeaderScroll() {
    var header = $("[data-lrk-header]");
    if (!header) return;
    function onScroll() {
      var scrolled = window.scrollY > 8;
      header.classList.toggle("scrolled", scrolled);
      header.classList.toggle("border-line/60", !scrolled);
      header.classList.toggle("bg-ivory-100/84", !scrolled);
      header.classList.toggle("border-line/90", scrolled);
      header.classList.toggle("bg-ivory-100/92", scrolled);
      header.classList.toggle("shadow-[0_18px_40px_-30px_rgba(7,31,25,0.5)]", scrolled);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Mobile drawer                                                      */
  /* ------------------------------------------------------------------ */

  var drawerApi = {
    _open: function () {},
    _close: function () {},
    _isOpen: function () {
      return false;
    },
    set: function (openFn, closeFn, isOpenFn) {
      this._open = openFn;
      this._close = closeFn;
      this._isOpen = isOpenFn;
    },
    close: function (restoreFocus) {
      this._close(restoreFocus);
    },
    isOpen: function () {
      return this._isOpen();
    },
  };

  function initDrawer() {
    var drawer = $("[data-lrk-drawer]");
    var openBtn = $("[data-lrk-menu-open]");
    var panel = $("[data-lrk-drawer-panel]");
    if (!drawer || !openBtn) return;

    var prevFocus = null;
    var prevOverflow = "";
    var isOpen = false;

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      }
      trapTab(event, panel);
    }

    function open() {
      if (isOpen) return;
      isOpen = true;
      prevFocus = document.activeElement;
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      drawer.hidden = false;
      openBtn.setAttribute("aria-expanded", "true");
      document.addEventListener("keydown", onKeyDown);
      window.setTimeout(function () {
        var closeBtn = $("[data-lrk-drawer-close]", drawer);
        if (closeBtn) closeBtn.focus();
      }, 40);
    }

    function close(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      drawer.hidden = true;
      document.body.style.overflow = prevOverflow;
      openBtn.setAttribute("aria-expanded", "false");
      document.removeEventListener("keydown", onKeyDown);
      if (restoreFocus !== false && prevFocus && prevFocus.focus) {
        try {
          prevFocus.focus();
        } catch (e) {}
      }
    }

    openBtn.addEventListener("click", function () {
      if (isOpen) close(true);
      else open();
    });
    var closeBtn = $("[data-lrk-drawer-close]", drawer);
    if (closeBtn) closeBtn.addEventListener("click", function () { close(true); });
    var backdrop = $("[data-lrk-drawer-backdrop]", drawer);
    if (backdrop) backdrop.addEventListener("click", function () { close(true); });

    window.addEventListener("resize", function () {
      if (isOpen && window.matchMedia("(min-width: 1024px)").matches) close(false);
    });

    drawerApi.set(open, close, function () { return isOpen; });
  }

  /* ------------------------------------------------------------------ */
  /* Search dialog                                                      */
  /* ------------------------------------------------------------------ */

  function initSearch() {
    var root = $("[data-lrk-search]");
    var panel = $("[data-lrk-search-panel]");
    var input = $("[data-lrk-search-input]");
    var clearBtn = $("[data-lrk-search-clear]");
    var closeBtn = $("[data-lrk-search-close]");
    var backdrop = $("[data-lrk-search-backdrop]");
    var resultsEl = $("[data-lrk-search-results]");
    var seeAllBtn = $("[data-lrk-search-seeall]");
    var seeAllLabel = $("[data-lrk-search-seeall-label]");
    if (!root || !panel || !input || !resultsEl) return;

    var open = false;
    var query = "";
    var activeIndex = -1;
    var prevFocus = null;
    var prevOverflow = "";
    var focusTimer = null;
    var flatTargets = [];

    function catalogueUrl() {
      return LRK.catalogueUrl || "/catalogue/";
    }

    function goTo(href) {
      closeSearch();
      window.location.href = href;
    }

    function submitAll() {
      var trimmed = query.trim();
      var target = trimmed ? catalogueUrl() + "?q=" + encodeURIComponent(trimmed) : catalogueUrl();
      goTo(target);
    }

    function applyActive() {
      $$("[data-lrk-target]", resultsEl).forEach(function (el) {
        var idx = parseInt(el.getAttribute("data-index"), 10);
        var active = idx === activeIndex;
        if (el.hasAttribute("data-lrk-result-product")) {
          el.classList.toggle("bg-sage-100", active);
          el.classList.toggle("hover:bg-ivory-200/70", !active);
        } else {
          el.classList.toggle("border-emerald-800", active);
          el.classList.toggle("bg-emerald-800", active);
          el.classList.toggle("text-ivory-50", active);
          el.classList.toggle("border-line", !active);
          el.classList.toggle("bg-card", !active);
          el.classList.toggle("text-forest-900", !active);
          el.classList.toggle("hover:border-emerald-700", !active);
        }
      });
    }

    function productResultHtml(product, index) {
      var price = product.price;
      var priceHtml = price
        ? '<span class="font-semibold text-forest-900">' +
          escapeHtml(price.priceLabel) +
          "</span>" +
          (price.hasDiscount
            ? '<span> · MRP <span class="line-through decoration-ink-400/80">' +
              escapeHtml(price.mrpLabel) +
              "</span> · " +
              escapeHtml(price.discountPercent) +
              "% off</span>"
            : "") +
          (LRK.samplePricing ? '<span class="text-gold-700"> · sample</span>' : "")
        : "Price on Request";
      return (
        '<li><a href="' +
        escapeHtml(product.url) +
        '" data-lrk-target data-lrk-result-product data-index="' +
        index +
        '" class="flex items-center gap-3.5 rounded-2xl px-2.5 py-2.5 transition-colors sm:px-3 hover:bg-ivory-200/70">' +
        '<span class="media-frame relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-card">' +
        '<img src="' +
        escapeHtml(product.image) +
        '" alt="" loading="lazy" decoding="async" class="lrk-studio-img object-cover" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent"/>' +
        "</span>" +
        '<span class="min-w-0 flex-1">' +
        '<span class="block truncate font-display text-[0.92rem] font-bold text-forest-900">' +
        escapeHtml(product.name) +
        "</span>" +
        '<span class="mt-0.5 block text-[0.76rem] font-medium text-ink-500">' +
        (product.code ? "Code " + escapeHtml(product.code) + " · " : "") +
        priceHtml +
        "</span>" +
        "</span>" +
        icon("arrow-up-right", "h-4 w-4 shrink-0 text-ink-400") +
        "</a></li>"
      );
    }

    function renderSearch() {
      var trimmed = query.trim();
      clearBtn.hidden = !query;
      if (seeAllLabel) {
        seeAllLabel.textContent = trimmed
          ? "See all results for “" +
            (trimmed.length > 18 ? trimmed.slice(0, 18) + "…" : trimmed) +
            "”"
          : "Browse catalogue";
      }

      if (!trimmed) {
        flatTargets = [];
        resultsEl.innerHTML =
          '<div class="px-2 py-2 sm:px-3">' +
          '<p class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">Popular searches</p>' +
          '<div class="mt-3 flex flex-wrap gap-2">' +
          SUGGESTIONS.map(function (s) {
            return (
              '<button type="button" data-lrk-suggestion="' +
              escapeHtml(s) +
              '" class="inline-flex min-h-9 items-center rounded-full border border-line bg-card px-3.5 py-1.5 text-[0.82rem] font-medium text-ink-700 transition-colors hover:border-emerald-700 hover:bg-sage-50 hover:text-forest-900">' +
              escapeHtml(s) +
              "</button>"
            );
          }).join("") +
          "</div>" +
          '<p class="mt-5 text-[0.82rem] leading-relaxed text-ink-500">Search across ' +
          escapeHtml(allProducts().length) +
          " catalogue listings by product name, catalogue code, type or category. " +
          (LRK.samplePricing
            ? "Sample prices are shown for preview; our team confirms final prices and availability."
            : "Prices shown are LRK’s current giving prices; availability is confirmed on enquiry.") +
          "</p></div>";
        return;
      }

      var results = quickSearch(trimmed, 6);
      flatTargets = results.products
        .map(function (p) {
          return { href: p.url };
        })
        .concat(
          results.categories.map(function (c) {
            return { href: c.url };
          })
        );

      if (!flatTargets.length) {
        resultsEl.innerHTML =
          '<div class="px-3 py-8 text-center sm:px-6">' +
          '<div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-emerald-800">' +
          icon("search", "h-6 w-6") +
          "</div>" +
          '<p class="mt-4 font-display text-lg font-bold text-forest-900">No catalogue matches for “' +
          escapeHtml(trimmed) +
          "”</p>" +
          '<p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">Try a shorter word, a catalogue code (like 484 or CL6) or browse all categories. Our team can also check the item for you on WhatsApp.</p>' +
          '<a href="' +
          escapeHtml(catalogueUrl()) +
          '" data-lrk-close-on-link class="btn btn-outline-dark btn-sm mt-5">Browse full catalogue' +
          icon("arrow-right", "h-4 w-4") +
          "</a></div>";
        return;
      }

      var html = "<div>";
      html +=
        '<p class="sr-only" role="status" aria-live="polite">' +
        results.products.length +
        " " +
        (results.products.length === 1 ? "product" : "products") +
        " and " +
        results.categories.length +
        " " +
        (results.categories.length === 1 ? "category" : "categories") +
        " found.</p>";

      if (results.products.length) {
        html +=
          "<div>" +
          '<p class="px-2 pb-1.5 pt-1 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700 sm:px-3">Products</p>' +
          '<ul aria-label="Matching products" class="space-y-1">' +
          results.products
            .map(function (p, i) {
              return productResultHtml(p, i);
            })
            .join("") +
          "</ul></div>";
      }

      if (results.categories.length) {
        html +=
          '<div class="mt-2">' +
          '<p class="px-2 pb-1.5 pt-2 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700 sm:px-3">Categories</p>' +
          '<div class="flex flex-wrap gap-2 px-2 pb-1 sm:px-3">' +
          results.categories
            .map(function (c, i) {
              return (
                '<a href="' +
                escapeHtml(c.url) +
                '" data-lrk-target data-index="' +
                (results.products.length + i) +
                '" class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-[0.8rem] font-semibold text-forest-900 transition-colors hover:border-emerald-700">' +
                escapeHtml(c.name) +
                icon("arrow-up-right", "h-3.5 w-3.5") +
                "</a>"
              );
            })
            .join("") +
          "</div></div>";
      }
      html += "</div>";
      resultsEl.innerHTML = html;

      $$("[data-lrk-target]", resultsEl).forEach(function (el) {
        el.addEventListener("mouseenter", function () {
          activeIndex = parseInt(el.getAttribute("data-index"), 10);
          applyActive();
        });
      });
      $$("[data-lrk-result-product]", resultsEl).forEach(function (el) {
        el.classList.remove("hover:bg-ivory-200/70");
      });
      applyActive();
    }

    function onKeyDown(event) {
      if (!open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeSearch();
        return;
      }
      trapTab(event, panel);
    }

    function openSearch() {
      if (open) {
        input.focus();
        return;
      }
      if (drawerApi.isOpen && drawerApi.isOpen()) drawerApi.close(false);
      open = true;
      prevFocus = document.activeElement;
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      root.hidden = false;
      renderSearch();
      document.addEventListener("keydown", onKeyDown);
      focusTimer = window.setTimeout(function () {
        input.focus();
      }, 30);
    }

    function closeSearch() {
      if (!open) return;
      open = false;
      root.hidden = true;
      activeIndex = -1;
      if (focusTimer) window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (prevFocus && prevFocus.focus) {
        try {
          prevFocus.focus();
        } catch (e) {}
      }
    }

    input.addEventListener("input", function () {
      query = input.value;
      activeIndex = -1;
      renderSearch();
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!flatTargets.length) return;
        activeIndex = (activeIndex + 1) % flatTargets.length;
        applyActive();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!flatTargets.length) return;
        activeIndex = activeIndex <= 0 ? flatTargets.length - 1 : activeIndex - 1;
        applyActive();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (activeIndex >= 0 && flatTargets[activeIndex]) {
          goTo(flatTargets[activeIndex].href);
        } else {
          submitAll();
        }
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        query = "";
        input.value = "";
        activeIndex = -1;
        renderSearch();
        input.focus();
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    if (backdrop) backdrop.addEventListener("click", closeSearch);
    if (seeAllBtn) seeAllBtn.addEventListener("click", submitAll);

    resultsEl.addEventListener("click", function (event) {
      var suggestion = event.target.closest ? event.target.closest("[data-lrk-suggestion]") : null;
      if (suggestion) {
        query = suggestion.getAttribute("data-lrk-suggestion") || "";
        input.value = query;
        activeIndex = -1;
        renderSearch();
        input.focus();
        return;
      }
      var target = event.target.closest ? event.target.closest("[data-lrk-target], [data-lrk-close-on-link]") : null;
      if (target) closeSearch();
    });

    $$("[data-lrk-search-open]").forEach(function (btn) {
      btn.addEventListener("click", openSearch);
    });

    document.addEventListener("keydown", function (event) {
      if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Catalogue explorer                                                 */
  /* ------------------------------------------------------------------ */

  function initExplorer() {
    var explorer = $("[data-lrk-explorer]");
    if (!explorer) return;

    var products = allProducts();
    var categories = allCategories();
    var catalogue = (LRK.layout && LRK.layout.catalogue) || {
      total: products.length,
      emptyTitle: "No products match these filters",
      emptyText:
        "Try a shorter search word or remove a filter. We stock a wider range than we can show online — send us the item you are looking for and our team will check availability for you.",
      whatsapp: "https://wa.me/" + waNumber(),
    };

    var searchInput = $("[data-lrk-search-field]", explorer);
    var typeSelect = $("[data-lrk-type]", explorer);
    var sortSelect = $("[data-lrk-sort]", explorer);
    var clearQueryBtn = $("[data-lrk-clear-query]", explorer);
    var clearAllBtn = $("[data-lrk-clear-all]", explorer);
    var summaryEl = $("[data-lrk-summary]", explorer);
    var chipsEl = $("[data-lrk-active-chips]", explorer);
    var resultsEl = $("[data-lrk-results]", explorer);
    if (!resultsEl) return;

    function typeOptionsFor(categorySlug) {
      var pool = categorySlug && categorySlug !== CATALOGUE_ALL
        ? products.filter(function (p) { return p.category === categorySlug; })
        : products;
      var seen = {};
      var out = [];
      pool.forEach(function (p) {
        if (!seen[p.type]) {
          seen[p.type] = true;
          out.push(p.type);
        }
      });
      return out.sort(function (a, b) {
        return a.localeCompare(b);
      });
    }

    function parseState(search) {
      var params = new URLSearchParams(search || "");
      var categoryRaw = params.get("category");
      if (categoryRaw === null) categoryRaw = CATALOGUE_ALL;
      var category = categories.some(function (c) { return c.slug === categoryRaw; })
        ? categoryRaw
        : CATALOGUE_ALL;
      var validTypes = typeOptionsFor(category === CATALOGUE_ALL ? null : category);
      var typeRaw = params.get("type");
      if (typeRaw === null) typeRaw = CATALOGUE_ALL;
      return {
        q: params.get("q") === null ? "" : params.get("q"),
        category: category,
        type: validTypes.indexOf(typeRaw) !== -1 ? typeRaw : CATALOGUE_ALL,
        sort: parseSortOption(params.get("sort")),
      };
    }

    function queryState(state) {
      var q = String(state.q || "").trim();
      var activeCategory =
        state.category !== CATALOGUE_ALL &&
        categories.some(function (c) { return c.slug === state.category; })
          ? state.category
          : null;
      var searched = searchProducts(products, q, categories);
      var byCategory = searched.filter(function (p) {
        return !activeCategory || p.category === activeCategory;
      });
      var typePool = activeCategory
        ? products.filter(function (p) { return p.category === activeCategory; })
        : products;
      var typeValue = state.type !== CATALOGUE_ALL ? state.type : null;
      var activeType =
        typeValue && products.some(function (p) { return p.type === typeValue; })
          ? typeValue
          : null;
      if (activeType && !typePool.some(function (p) { return p.type === activeType; })) {
        activeType = null;
      }
      var filtered = activeType
        ? byCategory.filter(function (p) { return p.type === activeType; })
        : byCategory;
      var items = sortProducts(filtered, state.sort);
      return {
        items: items,
        total: products.length,
        filteredCount: items.length,
        activeCategory: activeCategory,
        activeType: activeType,
        sort: state.sort,
        query: q,
      };
    }

    function replaceSearchParams(mutate) {
      var draft = new URLSearchParams(window.location.search);
      mutate(draft);
      var nextState = parseState("?" + draft.toString());
      var next = new URLSearchParams();
      if (nextState.q) next.set("q", nextState.q);
      if (nextState.category !== CATALOGUE_ALL) next.set("category", nextState.category);
      if (nextState.type !== CATALOGUE_ALL) next.set("type", nextState.type);
      if (nextState.sort !== "featured") next.set("sort", nextState.sort);
      var qs = next.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
      render();
    }

    function setCategory(slug) {
      replaceSearchParams(function (params) {
        if (slug === CATALOGUE_ALL) params.delete("category");
        else params.set("category", slug);
        var type = params.get("type");
        if (type) {
          var validTypes = typeOptionsFor(slug === CATALOGUE_ALL ? null : slug);
          if (validTypes.indexOf(type) === -1) params.delete("type");
        }
      });
    }

    function clearAll() {
      replaceSearchParams(function (params) {
        params.delete("q");
        params.delete("category");
        params.delete("type");
        params.delete("sort");
      });
    }

    function clearQuery() {
      replaceSearchParams(function (params) {
        params.delete("q");
      });
    }

    function setQuery(value) {
      replaceSearchParams(function (params) {
        if (value) params.set("q", value);
        else params.delete("q");
      });
    }

    function setType(value) {
      replaceSearchParams(function (params) {
        if (value === CATALOGUE_ALL) params.delete("type");
        else params.set("type", value);
      });
    }

    function setSort(value) {
      replaceSearchParams(function (params) {
        if (value === "featured") params.delete("sort");
        else params.set("sort", parseSortOption(value));
      });
    }

    function productCardHtml(p) {
      var price = p.price;
      var sample = !!LRK.samplePricing;
      var priceBlock;
      if (price) {
        priceBlock =
          '<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">' +
          '<span class="font-display text-[1.08rem] font-extrabold leading-none tracking-[-0.02em] text-forest-900">' +
          escapeHtml(price.priceLabel) +
          "</span>" +
          (price.hasDiscount
            ? '<span class="text-[0.74rem] font-medium text-ink-500">MRP <span class="line-through decoration-ink-400/80">' +
              escapeHtml(price.mrpLabel) +
              "</span></span>"
            : "") +
          "</div>" +
          '<div class="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">' +
          (price.hasDiscount
            ? '<span class="inline-flex items-center rounded-full bg-gold-100 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.08em] text-gold-700">' +
              escapeHtml(price.discountPercent + "% off · Save " + price.discountAmountLabel) +
              "</span>"
            : '<span class="text-[0.68rem] font-medium text-ink-500">MRP ' +
              escapeHtml(price.mrpLabel) +
              "</span>") +
          '<span class="rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">Enquire</span>' +
          "</div>" +
          (sample
            ? '<p class="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-400">Sample price</p>'
            : "");
      } else {
        priceBlock =
          '<div class="flex items-end justify-between gap-2">' +
          '<div class="min-w-0">' +
          '<p class="font-display text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-400">Price</p>' +
          '<p class="mt-0.5 font-display text-[0.86rem] font-extrabold tracking-[-0.01em] text-forest-900">Price on Request</p>' +
          "</div>" +
          '<span class="shrink-0 rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">Enquire</span>' +
          "</div>";
      }
      return (
        '<article class="group relative h-full overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-lift" data-lrk-slug="' +
        escapeHtml(p.slug) +
        '">' +
        '<a class="flex h-full flex-col" href="' +
        escapeHtml(p.url) +
        '">' +
        '<div class="media-frame lrk-media-square relative aspect-square overflow-hidden">' +
        '<img alt="' +
        escapeHtml(p.imageAlt || p.name) +
        '" loading="lazy" decoding="async" class="lrk-studio-img object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="' +
        escapeHtml(p.image) +
        '"/>' +
        '<span class="absolute left-3.5 top-3.5 rounded-full border border-line/80 bg-ivory-50/92 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-forest-800 backdrop-blur">' +
        (p.code ? "Code " + escapeHtml(p.code) : "Catalogue item") +
        "</span>" +
        (price && price.hasDiscount
          ? '<span class="absolute right-3.5 top-3.5 rounded-full bg-forest-900/90 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-gold-300 backdrop-blur">' +
            escapeHtml(price.discountPercent) +
            "% off</span>"
          : "") +
        '<span aria-hidden="true" class="absolute bottom-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-line/80 bg-ivory-50/92 text-forest-900 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100">' +
        icon("arrow-up-right", "h-3.5 w-3.5") +
        "</span>" +
        "</div>" +
        '<div class="flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">' +
        (p.catShort
          ? '<p class="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">' +
            escapeHtml(p.catShort) +
            "</p>"
          : "") +
        '<h3 class="mt-1.5 font-display text-[0.98rem] font-bold leading-snug tracking-[-0.015em] text-forest-900 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[1.02rem]">' +
        escapeHtml(p.name) +
        "</h3>" +
        '<div class="mt-auto border-t border-line/80 pt-4 [margin-top:auto]">' +
        priceBlock +
        "</div></div></a></article>"
      );
    }

    function setPressed(btn, pressed) {
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
    }

    function render() {
      var state = parseState(window.location.search);
      var result = queryState(state);
      var activeCategory = result.activeCategory;
      var activeCategoryCat = activeCategory
        ? categories.filter(function (c) { return c.slug === activeCategory; })[0]
        : null;
      var activeCategoryName = activeCategoryCat ? activeCategoryCat.name : null;

      // Controls
      if (searchInput && searchInput.value !== state.q) searchInput.value = state.q;
      if (sortSelect) sortSelect.value = state.sort;

      var typeOpts = typeOptionsFor(activeCategory);
      if (typeSelect) {
        var currentKey = activeCategory || "all";
        if (typeSelect.getAttribute("data-lrk-type-cat") !== currentKey) {
          typeSelect.innerHTML =
            '<option value="all">All types</option>' +
            typeOpts
              .map(function (t) {
                return '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + "</option>";
              })
              .join("");
          typeSelect.setAttribute("data-lrk-type-cat", currentKey);
        }
        typeSelect.value = result.activeType || CATALOGUE_ALL;
      }
      if (clearQueryBtn) clearQueryBtn.hidden = !state.q;

      // Category buttons (desktop sidebar + mobile chips)
      $$("[data-lrk-cat]", explorer).forEach(function (btn) {
        var slug = btn.getAttribute("data-lrk-cat");
        var isAll = slug === CATALOGUE_ALL;
        var active = isAll ? !activeCategory : activeCategory === slug;
        setPressed(btn, active);
        var inChips = !!btn.closest("[data-lrk-chip-list]");
        if (inChips) {
          btn.classList.toggle("border-emerald-800", active);
          btn.classList.toggle("bg-emerald-800", active);
          btn.classList.toggle("text-ivory-50", active);
          btn.classList.toggle("border-line", !active);
          btn.classList.toggle("bg-card", !active);
          btn.classList.toggle("text-ink-700", !active);
        } else {
          btn.classList.toggle("bg-emerald-800", active);
          btn.classList.toggle("text-ivory-50", active);
          btn.classList.toggle("text-ink-700", !active);
          btn.classList.toggle("hover:bg-ivory-200/80", !active);
          btn.classList.toggle("hover:text-forest-900", !active);
          if (!isAll) {
            btn.classList.toggle("font-semibold", active);
            btn.classList.toggle("font-medium", !active);
          }
          var badge = btn.querySelector("span:last-child");
          if (badge) {
            badge.classList.toggle("bg-white/10", active);
            badge.classList.toggle("text-gold-200", active);
            badge.classList.toggle("bg-ivory-200/90", !active);
            badge.classList.toggle("text-ink-500", !active);
          }
        }
      });

      // Summary
      var hasActiveFilters = Boolean(
        state.q.trim() || activeCategory || result.activeType || state.sort !== "featured"
      );
      if (summaryEl) {
        var summary =
          'Showing <strong class="font-display font-bold text-forest-900">' +
          result.filteredCount +
          "</strong> of " +
          result.total +
          " products";
        if (activeCategoryName) {
          summary +=
            ' in <strong class="font-display font-bold text-forest-900">' +
            escapeHtml(activeCategoryName) +
            "</strong>";
        }
        if (result.activeType) {
          summary +=
            ' · type <strong class="font-display font-bold text-forest-900">' +
            escapeHtml(result.activeType) +
            "</strong>";
        }
        summaryEl.innerHTML = summary;
      }
      if (clearAllBtn) clearAllBtn.hidden = !hasActiveFilters;

      // Active chips
      var chips = [];
      if (state.q.trim()) {
        chips.push({ key: "q", label: "“" + state.q.trim() + "”" });
      }
      if (activeCategory && activeCategoryName) {
        chips.push({ key: "category", label: activeCategoryName });
      }
      if (result.activeType) {
        chips.push({ key: "type", label: result.activeType });
      }
      if (chipsEl) {
        chipsEl.hidden = chips.length === 0;
        if (chips.length) {
          chipsEl.innerHTML =
            '<span class="font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-400">Active</span>' +
            chips
              .map(function (chip) {
                return (
                  '<button type="button" data-lrk-chip-remove="' +
                  chip.key +
                  '" class="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-emerald-800/20 bg-sage-100 px-3 py-1 text-[0.78rem] font-semibold text-forest-900 transition-colors hover:border-emerald-800/40 hover:bg-sage-200">' +
                  escapeHtml(chip.label) +
                  icon("x", "h-3.5 w-3.5") +
                  '<span class="sr-only">Remove filter</span></button>'
                );
              })
              .join("");
        } else {
          chipsEl.innerHTML = "";
        }
      }

      // Results
      if (result.items.length > 0) {
        resultsEl.innerHTML =
          '<div class="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">' +
          result.items.map(productCardHtml).join("") +
          "</div>";
      } else {
        resultsEl.innerHTML =
          '<div class="rounded-[1.75rem] border border-dashed border-line-strong bg-card px-6 py-14 text-center sm:py-16">' +
          '<div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 text-emerald-800">' +
          icon("package-search", "h-7 w-7") +
          "</div>" +
          '<h2 class="mt-5 font-display text-[1.5rem] font-bold tracking-[-0.025em] text-forest-900">' +
          escapeHtml(catalogue.emptyTitle) +
          "</h2>" +
          '<p class="mx-auto mt-2.5 max-w-md text-[0.92rem] leading-relaxed text-ink-600">' +
          escapeHtml(catalogue.emptyText) +
          "</p>" +
          '<div class="mt-6 flex flex-wrap items-center justify-center gap-3">' +
          '<button type="button" data-lrk-empty-clear class="btn btn-primary">' +
          icon("rotate-ccw", "h-4 w-4") +
          "Clear all filters</button>" +
          '<a href="' +
          escapeHtml(catalogue.whatsapp) +
          '" target="_blank" rel="noopener noreferrer" class="btn group btn-whatsapp">' +
          whatsappIcon("h-[1.15rem] w-[1.15rem] transition-transform duration-300 group-hover:scale-110") +
          "<span>Ask on WhatsApp</span></a>" +
          "</div></div>";
      }
    }

    // Events
    explorer.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || !target.closest) return;
      var catBtn = target.closest("[data-lrk-cat]");
      if (catBtn && explorer.contains(catBtn)) {
        setCategory(catBtn.getAttribute("data-lrk-cat"));
        return;
      }
      if (target.closest("[data-lrk-clear-all]") || target.closest("[data-lrk-empty-clear]")) {
        clearAll();
        return;
      }
      if (target.closest("[data-lrk-clear-query]")) {
        clearQuery();
        if (searchInput) searchInput.focus();
        return;
      }
      var chip = target.closest("[data-lrk-chip-remove]");
      if (chip) {
        var key = chip.getAttribute("data-lrk-chip-remove");
        if (key === "q") clearQuery();
        else if (key === "category") setCategory(CATALOGUE_ALL);
        else if (key === "type") setType(CATALOGUE_ALL);
      }
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        setQuery(searchInput.value);
      });
    }
    if (typeSelect) {
      typeSelect.addEventListener("change", function () {
        setType(typeSelect.value);
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        setSort(sortSelect.value);
      });
    }

    window.addEventListener("popstate", render);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Forms (enquiry + wholesale) — WhatsApp hand-off                    */
  /* ------------------------------------------------------------------ */

  var SPAM_ERROR =
    "We could not submit this form. Please wait a moment, check your details and try again — or reach us directly on WhatsApp.";
  var WHOLESALE_FOOTNOTE =
    "This form is not connected to a message server, so nothing was transmitted by this website. After you press Send in WhatsApp, our team will receive your list and respond with pricing and availability.";

  function normalisePhoneDigits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function isValidIndianPhone(value) {
    var digits = normalisePhoneDigits(value);
    if (digits.length < 10 || digits.length > 13) return false;
    var local = digits;
    if (local.length === 12 && local.indexOf("91") === 0) local = local.slice(2);
    else if (local.length === 11 && local.charAt(0) === "0") local = local.slice(1);
    else if (local.length !== 10) return false;
    return /^[6-9]\d{9}$/.test(local);
  }

  function formatIndianPhone(value) {
    var digits = normalisePhoneDigits(value);
    var local = digits;
    if (local.length === 12 && local.indexOf("91") === 0) local = local.slice(2);
    else if (local.length === 11 && local.charAt(0) === "0") local = local.slice(1);
    if (/^[6-9]\d{9}$/.test(local)) {
      return "+91 " + local.slice(0, 5) + " " + local.slice(5);
    }
    return String(value || "").trim();
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
  }

  function validateEnquiry(values) {
    var errors = {};
    var name = values.name.trim();
    var message = values.message.trim();
    var email = values.email.trim();

    if (name.length < 2) errors.name = "Please enter your name.";
    else if (name.length > 80) errors.name = "Please keep your name under 80 characters.";

    if (!values.phone.trim()) errors.phone = "Please enter a phone or WhatsApp number.";
    else if (!isValidIndianPhone(values.phone)) {
      errors.phone = "Enter a valid 10-digit Indian mobile number, or include +91.";
    }

    if (email && (!isValidEmail(email) || email.length > 120)) {
      errors.email = "Enter a valid email address, or leave this field empty.";
    }

    if (!values.subject) errors.subject = "Please choose a subject.";

    if (message.length < 10) {
      errors.message = "Please add a little detail (at least 10 characters).";
    } else if (message.length > 1500) {
      errors.message = "Please keep your message under 1500 characters.";
    }
    return errors;
  }

  function validateWholesale(values) {
    var errors = {};
    var name = values.name.trim();
    var email = values.email.trim();
    var products = values.products.trim();
    var message = values.message.trim();

    if (name.length < 2) errors.name = "Please enter your name.";
    else if (name.length > 80) errors.name = "Please keep your name under 80 characters.";

    if (!values.phone.trim()) errors.phone = "Please enter a phone or WhatsApp number.";
    else if (!isValidIndianPhone(values.phone)) {
      errors.phone = "Enter a valid 10-digit Indian mobile number, or include +91.";
    }

    if (email && (!isValidEmail(email) || email.length > 120)) {
      errors.email = "Enter a valid email address, or leave this field empty.";
    }

    if (!values.buyerType.trim()) {
      errors.buyerType = "Please select the option that best describes you.";
    }

    if (values.city.trim().length < 2) {
      errors.city = "Please enter your city or town.";
    }

    if (products.length < 5) {
      errors.products = "Please list the products or categories you are interested in.";
    } else if (products.length > 2000) {
      errors.products = "Please keep this list under 2000 characters.";
    }

    if (message.length > 1500) {
      errors.message = "Please keep your notes under 1500 characters.";
    }
    return errors;
  }

  function buildEnquiryMessage(values, productLabel) {
    var subjects = LRK.subjects || {};
    var label = subjects[values.subject] || "General enquiry";
    var lines = [
      "Hello LRK, I would like to send an enquiry.",
      "",
      "Name: " + values.name.trim(),
      "Phone / WhatsApp: " + formatIndianPhone(values.phone),
    ];
    if (values.email.trim()) lines.push("Email: " + values.email.trim());
    lines.push("Subject: " + label);
    if (productLabel && productLabel.trim()) lines.push("Product: " + productLabel.trim());
    lines.push("", "Message:", values.message.trim());
    return lines.join("\n");
  }

  function buildWholesaleMessage(values) {
    var lines = [
      "Hello LRK, I have a wholesale / bulk enquiry.",
      "",
      "Name: " + values.name.trim(),
      "Phone / WhatsApp: " + formatIndianPhone(values.phone),
    ];
    if (values.businessName.trim()) lines.push("Business / Clinic: " + values.businessName.trim());
    lines.push("Buyer type: " + values.buyerType);
    if (values.email.trim()) lines.push("Email: " + values.email.trim());
    lines.push("City: " + values.city.trim());
    if (values.state.trim()) lines.push("State: " + values.state.trim());
    lines.push("", "Products / catalogue codes / quantities:", values.products.trim());
    if (values.message.trim()) lines.push("", "Notes:", values.message.trim());
    return lines.join("\n");
  }

  function fieldHintHtml(kind, fid, field) {
    if (kind === "enquiry" && field === "phone") {
      return (
        '<p id="' +
        fid +
        '-phone-hint" class="field-hint">We use this only to respond to your enquiry.</p>'
      );
    }
    if (kind === "wholesale" && field === "products") {
      return (
        '<p id="wholesale-products-hint" class="field-hint">One product per line with an approximate quantity works best. Catalogue codes are printed on each product page.</p>'
      );
    }
    return "";
  }

  function baseDescribedBy(kind, fid, field) {
    if (kind === "enquiry" && field === "phone") return fid + "-phone-hint";
    if (kind === "wholesale" && field === "products") return "wholesale-products-hint";
    return "";
  }

  function initForm(form) {
    var kind = form.getAttribute("data-lrk-form");
    if (kind !== "enquiry" && kind !== "wholesale") return;
    var fid = form.getAttribute("data-form-id") || (kind === "wholesale" ? "wholesale" : "enquiry");
    var card = form.closest(".card-surface") || form.parentNode;
    var startedAt = Date.now();
    var submitting = false;
    var order =
      kind === "wholesale"
        ? ["name", "phone", "email", "businessName", "buyerType", "city", "state", "products", "message", "website"]
        : ["name", "phone", "email", "subject", "message", "product", "website"];

    function control(field) {
      var el = form.elements.namedItem(field);
      return el && el.nodeType === 1 ? el : null;
    }

    function removeFieldError(field) {
      var old = document.getElementById(fid + "-" + field + "-error");
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    function restoreHint(field) {
      var hintId = baseDescribedBy(kind, fid, field);
      if (!hintId) return;
      if (document.getElementById(hintId)) return;
      var el = control(field);
      if (!el) return;
      var holder = document.createElement("div");
      holder.innerHTML = fieldHintHtml(kind, fid, field);
      el.insertAdjacentElement("afterend", holder.firstElementChild);
    }

    function clearFieldError(field) {
      removeFieldError(field);
      var el = control(field);
      if (el) {
        el.removeAttribute("aria-invalid");
        var describedBy = baseDescribedBy(kind, fid, field);
        if (describedBy) el.setAttribute("aria-describedby", describedBy);
        else el.removeAttribute("aria-describedby");
      }
      restoreHint(field);
    }

    function clearAllFieldErrors() {
      order.forEach(function (field) {
        removeFieldError(field);
        var el = control(field);
        if (el) {
          el.removeAttribute("aria-invalid");
          var describedBy = baseDescribedBy(kind, fid, field);
          if (describedBy) el.setAttribute("aria-describedby", describedBy);
          else el.removeAttribute("aria-describedby");
        }
        restoreHint(field);
      });
    }

    function removeFormAlert() {
      var alert = form.querySelector(".lrk-form-alert");
      if (alert && alert.parentNode) alert.parentNode.removeChild(alert);
    }

    function showFormAlert(message) {
      removeFormAlert();
      var div = document.createElement("div");
      div.setAttribute("role", "alert");
      div.className =
        "lrk-form-alert mb-6 flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3.5 text-[0.88rem] leading-relaxed text-danger";
      div.innerHTML =
        icon("alert-circle", "mt-0.5 h-4.5 w-4.5 shrink-0") + "<p>" + escapeHtml(message) + "</p>";
      form.insertBefore(div, form.firstChild);
    }

    function applyErrors(errors) {
      clearAllFieldErrors();
      Object.keys(errors).forEach(function (field) {
        var el = control(field);
        if (!el) return;
        var hint = document.getElementById(baseDescribedBy(kind, fid, field));
        if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
        var p = document.createElement("p");
        p.id = fid + "-" + field + "-error";
        p.className = "field-error";
        p.innerHTML = icon("alert-circle", "mt-0.5 h-3.5 w-3.5 shrink-0") + escapeHtml(errors[field]);
        el.insertAdjacentElement("afterend", p);
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", p.id);
      });
      for (var i = 0; i < order.length; i++) {
        if (errors[order[i]]) {
          var first = control(order[i]);
          if (first && first.focus) first.focus();
          break;
        }
      }
    }

    function readValues() {
      function get(name) {
        var el = form.elements.namedItem(name);
        return el ? String(el.value) : "";
      }
      if (kind === "wholesale") {
        return {
          name: get("name"),
          businessName: get("businessName"),
          buyerType: get("buyerType"),
          phone: get("phone"),
          email: get("email"),
          city: get("city"),
          state: get("state"),
          products: get("products"),
          message: get("message"),
          website: get("website"),
        };
      }
      return {
        name: get("name"),
        phone: get("phone"),
        email: get("email"),
        subject: get("subject"),
        message: get("message"),
        website: get("website"),
      };
    }

    function productLabel() {
      if (kind !== "enquiry") return "";
      var name = form.getAttribute("data-product-name") || "";
      var code = form.getAttribute("data-product-code") || "";
      if (!name) return "";
      return name + (code ? " (Code " + code + ")" : "");
    }

    function updateCounter(counter) {
      var fieldName = counter.getAttribute("data-lrk-count");
      var max = parseInt(counter.getAttribute("data-max"), 10) || 0;
      var field = control(fieldName);
      var count = field ? String(field.value == null ? "" : field.value).length : 0;
      counter.textContent = count + "/" + max;
      counter.classList.toggle("text-danger", max > 0 && count > max);
    }

    function showHandoff(message, whatsappUrl, emailHref, footnote) {
      var tpl = document.getElementById("lrk-handoff-template");
      if (!tpl) return;
      var holder = document.createElement("div");
      holder.className = "mt-7 outline-none";
      holder.tabIndex = -1;
      var panel = tpl.content.firstElementChild.cloneNode(true);
      holder.appendChild(panel);

      var msgEl = panel.querySelector("[data-handoff-message]");
      if (msgEl) msgEl.textContent = message;
      var waEl = panel.querySelector("[data-handoff-whatsapp]");
      if (waEl) waEl.href = whatsappUrl;
      var mailEl = panel.querySelector("[data-handoff-email]");
      if (mailEl) mailEl.href = emailHref;
      var footEl = panel.querySelector("[data-handoff-footnote]");
      if (footEl && footnote) footEl.textContent = footnote;

      var copyBtn = panel.querySelector("[data-handoff-copy]");
      var copyLabel = panel.querySelector("[data-handoff-copy-label]");
      var copyErr = panel.querySelector("[data-handoff-copy-error]");
      var copyTimer = null;

      function resetCopy() {
        if (copyLabel) copyLabel.textContent = "Copy message";
        if (copyBtn) {
          var svg = copyBtn.querySelector("svg");
          if (svg) svg.outerHTML = icon("copy", "h-4 w-4");
        }
      }

      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          if (copyErr) copyErr.classList.add("hidden");
          function fail() {
            if (copyErr) copyErr.classList.remove("hidden");
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(message).then(
              function () {
                if (copyLabel) copyLabel.textContent = "Copied";
                var svg = copyBtn.querySelector("svg");
                if (svg) svg.outerHTML = icon("check", "h-4 w-4 text-emerald-700");
                if (copyTimer) window.clearTimeout(copyTimer);
                copyTimer = window.setTimeout(resetCopy, 2500);
              },
              fail
            );
          } else {
            fail();
          }
        });
      }

      var editBtn = panel.querySelector("[data-handoff-edit]");
      if (editBtn) {
        editBtn.addEventListener("click", function () {
          if (holder.parentNode) holder.parentNode.removeChild(holder);
          form.hidden = false;
          startedAt = Date.now();
          var firstField = control("name");
          if (firstField && firstField.focus) firstField.focus();
        });
      }

      form.hidden = true;
      form.insertAdjacentElement("afterend", holder);
      holder.focus();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (submitting) return;
      removeFormAlert();

      var values = readValues();
      var errors = kind === "wholesale" ? validateWholesale(values) : validateEnquiry(values);
      if (Object.keys(errors).length) {
        applyErrors(errors);
        return;
      }
      clearAllFieldErrors();

      var elapsed = Date.now() - startedAt;
      var honeypot = values.website || "";
      if (honeypot.trim().length > 0 || elapsed < MIN_FILL_TIME_MS) {
        showFormAlert(SPAM_ERROR);
        return;
      }

      var message = "";
      var whatsappUrl = "";
      var emailHref = "";
      var footnote = "";
      if (kind === "wholesale") {
        message = buildWholesaleMessage(values);
        whatsappUrl = buildWhatsAppUrl(message);
        emailHref = mailtoLink("Wholesale / bulk enquiry — LRK Acupressure Healthcare Systems", message);
        footnote = WHOLESALE_FOOTNOTE;
      } else {
        message = buildEnquiryMessage(values, productLabel());
        whatsappUrl = buildWhatsAppUrl(message);
        var subjects = LRK.subjects || {};
        emailHref = mailtoLink(
          "Website enquiry — " + (subjects[values.subject] || "General"),
          message
        );
      }
      submitting = true;
      showHandoff(message, whatsappUrl, emailHref, footnote);
      submitting = false;
    });

    // Live clearing of errors + character counters.
    order.forEach(function (field) {
      var el = control(field);
      if (!el) return;
      var evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, function () {
        clearFieldError(field);
        removeFormAlert();
      });
    });

    $$("[data-lrk-count]", form).forEach(function (counter) {
      var fieldName = counter.getAttribute("data-lrk-count");
      var field = control(fieldName);
      if (field) {
        field.addEventListener("input", function () {
          updateCounter(counter);
        });
      }
      updateCounter(counter);
    });
  }

  function initForms() {
    $$("[data-lrk-form]").forEach(initForm);
  }

  /* ------------------------------------------------------------------ */
  /* Hyderabad delivery PIN checker (mirrors DeliveryZoneChecker.tsx)   */
  /* ------------------------------------------------------------------ */

  function initDeliveryChecker() {
    var input = document.getElementById("delivery-pincode");
    if (!input) return;
    var form = input.closest("form");
    if (!form) return;
    var PIN_REGEX = /^[1-9][0-9]{5}$/;
    var PENDING_MESSAGE =
      "Online orders are currently available within Hyderabad city only. Automated PIN-code verification is not live yet — share your delivery PIN code with LRK on WhatsApp to confirm serviceability.";
    var INVALID_MESSAGE = "Please enter a valid 6-digit Indian PIN code.";
    var resultEl = null;

    function removeResult() {
      if (resultEl && resultEl.parentNode) resultEl.parentNode.removeChild(resultEl);
      resultEl = null;
      input.removeAttribute("aria-invalid");
      input.setAttribute("aria-describedby", "delivery-pincode-hint");
    }

    function normalisePincode(value) {
      return String(value || "").replace(/\s+/g, "").trim();
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      removeResult();
      var pincode = normalisePincode(input.value);
      var invalid = !PIN_REGEX.test(pincode);
      var message = invalid ? INVALID_MESSAGE : PENDING_MESSAGE;
      var title = invalid
        ? "That PIN code doesn’t look right"
        : "PIN " + pincode + " — here’s what we can confirm";
      var tone = invalid
        ? "border-danger/25 bg-danger-soft text-ink-800"
        : "border-gold-400/60 bg-gold-100/60 text-ink-800";
      var iconHtml = invalid
        ? icon("circle-x", "mt-0.5 h-5 w-5 shrink-0 text-danger")
        : icon("circle-help", "mt-0.5 h-5 w-5 shrink-0 text-gold-700");

      var waHtml = "";
      if (!invalid) {
        var waMessage =
          "Hello LRK, I am in Hyderabad and would like to enquire about placing an online order. My delivery PIN code is " +
          pincode +
          ".";
        waHtml =
          '<div class="mt-4 flex flex-wrap gap-2.5">' +
          '<a href="' +
          escapeHtml(buildWhatsAppUrl(waMessage)) +
          '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">' +
          whatsappIcon("h-4 w-4") +
          "Share PIN " +
          escapeHtml(pincode) +
          " on WhatsApp</a></div>";
      }

      resultEl = document.createElement("div");
      resultEl.id = "delivery-pincode-result";
      resultEl.tabIndex = -1;
      resultEl.setAttribute("role", "status");
      resultEl.setAttribute("aria-live", "polite");
      resultEl.className = "mt-5 rounded-2xl border p-4 outline-none sm:p-5 " + tone;
      resultEl.innerHTML =
        '<div class="flex items-start gap-3">' +
        iconHtml +
        '<div class="min-w-0">' +
        '<p class="font-display text-[0.92rem] font-bold text-forest-900">' +
        escapeHtml(title) +
        "</p>" +
        '<p class="mt-1.5 text-[0.88rem] leading-relaxed text-ink-700">' +
        escapeHtml(message) +
        "</p>" +
        waHtml +
        "</div></div>";
      form.insertAdjacentElement("afterend", resultEl);

      input.setAttribute("aria-describedby", "delivery-pincode-result");
      if (invalid) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");

      window.setTimeout(function () {
        if (resultEl) resultEl.focus();
      }, 30);
    });

    input.addEventListener("input", function () {
      var cleaned = String(input.value || "").replace(/[^\d]/g, "").slice(0, 6);
      if (cleaned !== input.value) input.value = cleaned;
      if (resultEl) removeResult();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */

  ready(function () {
    initHeaderScroll();
    initDrawer();
    initSearch();
    initExplorer();
    initForms();
    initDeliveryChecker();
  });
})();
