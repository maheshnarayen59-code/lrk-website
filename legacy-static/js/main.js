/* ==========================================================================
   LRK ACUPRESSURE HEALTHCARE SYSTEMS — PREMIUM JAVASCRIPT
   Cinematic Wellness Commerce — Enhanced Animations
   ========================================================================== */

(function () {
  "use strict";

  // ── Configuration ──
  const WHATSAPP_NUMBER = "+919876543210";
  const STORE_ADDRESS = "Ramkoti X Road, King Koti, Hyderabad – 500001";

  // ── DOM Ready ──
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(() => {
    initPageLoader();
    initCursor();
    initScrollProgress();
    initHeader();
    initMegaMenu();
    initMobileMenu();
    initSearch();
    initAnnouncementBar();
    initScrollReveals();
    initProductInteractions();
    initCartDrawer();
    initWhatsApp();
    initProductTabs();
    initQuantityControls();
    initProductFinder();
    initBackToTop();
    initAccessibility();
    initParallax();
  });

  // ── Page Loader ──
  function initPageLoader() {
    const loader = document.createElement("div");
    loader.className = "page-loader";
    loader.innerHTML = `
      <div class="loader-logo">LRK</div>
      <div class="loader-gold-dot"></div>
    `;
    document.body.insertBefore(loader, document.body.firstChild);

    window.addEventListener("load", () => {
      setTimeout(() => {
        loader.classList.add("loaded");
        document.body.classList.remove("page-loading");
        // Trigger initial reveals after load
        setTimeout(() => {
          document.querySelectorAll(".reveal").forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight - 100) {
              el.classList.add("revealed");
            }
          });
        }, 300);
      }, 1200);
    });
  }

  // ── Custom Cursor (desktop only) ──
  function initCursor() {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = document.createElement("div");
    const outline = document.createElement("div");
    dot.className = "cursor-dot";
    outline.className = "cursor-outline";
    document.body.appendChild(dot);
    document.body.appendChild(outline);
    document.body.classList.add("cursor-active");

    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    // Animate outline with lag
    function animateOutline() {
      const distX = mouseX - outlineX;
      const distY = mouseY - outlineY;
      outlineX += distX * 0.15;
      outlineY += distY * 0.15;
      outline.style.left = `${outlineX}px`;
      outline.style.top = `${outlineY}px`;
      requestAnimationFrame(animateOutline);
    }
    animateOutline();

    // Hover states
    const hoverables = document.querySelectorAll("a, button, .action-btn, .category-card, .product-card, .promo-card");
    hoverables.forEach((el) => {
      el.addEventListener("mouseenter", () => outline.classList.add("hovered"));
      el.addEventListener("mouseleave", () => outline.classList.remove("hovered"));
    });
  }

  // ── Scroll Progress Bar ──
  function initScrollProgress() {
    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.insertBefore(progress, document.body.firstChild);

    window.addEventListener("scroll", () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      progress.style.width = `${scrolled}%`;
    }, { passive: true });
  }

  // ── Header Scroll Effect ──
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    let lastScroll = 0;
    window.addEventListener(
      "scroll",
      () => {
        const scroll = window.scrollY;
        if (scroll > 40) {
          header.classList.add("scrolled");
        } else {
          header.classList.remove("scrolled");
        }

        if (scroll > lastScroll && scroll > 200) {
          header.style.transform = "translateY(-100%)";
        } else {
          header.style.transform = "translateY(0)";
        }
        lastScroll = scroll;
      },
      { passive: true }
    );
  }

  // ── Mega Menu ──
  function initMegaMenu() {
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach((item) => {
      const link = item.querySelector(".nav-link");
      const mega = item.querySelector(".mega-menu");
      if (!mega) return;

      item.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          mega.style.opacity = "0";
          mega.style.visibility = "hidden";
          link.focus();
        }
      });
    });
  }

  // ── Mobile Menu ──
  function initMobileMenu() {
    const toggle = document.querySelector(".mobile-menu-toggle");
    const mobileNav = document.getElementById("mobile-menu");
    const overlay = document.getElementById("mobile-overlay");
    const closeBtn = document.getElementById("mobile-close");

    if (!toggle || !mobileNav) return;

    let isOpen = false;

    function openMenu() {
      isOpen = true;
      mobileNav.classList.add("open");
      if (overlay) overlay.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      const spans = toggle.querySelectorAll("span");
      spans[0].style.transform = "rotate(45deg) translate(5px, 5px)";
      spans[1].style.opacity = "0";
      spans[2].style.transform = "rotate(-45deg) translate(5px, -5px)";
    }

    function closeMenu() {
      isOpen = false;
      mobileNav.classList.remove("open");
      if (overlay) overlay.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      const spans = toggle.querySelectorAll("span");
      spans[0].style.transform = "none";
      spans[1].style.opacity = "1";
      spans[2].style.transform = "none";
    }

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      isOpen ? closeMenu() : openMenu();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    if (overlay) overlay.addEventListener("click", closeMenu);

    const mobileLinks = mobileNav.querySelectorAll("a");
    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 1024) closeMenu();
      });
    });
  }

  // ── Search Overlay ──
  function initSearch() {
    const searchTriggers = document.querySelectorAll('[data-action="search"]');
    const overlay = document.getElementById("search-overlay");
    const closeBtn = document.getElementById("search-close");
    const input = document.getElementById("search-input");
    const resultsContainer = document.getElementById("search-results");

    if (!overlay) return;

    const products = [
      { name: "Massage Treatment Table Pro", category: "Massage Equipment", price: "₹45,000" },
      { name: "Cupping Therapy Set", category: "Cupping & Hijama", price: "₹2,499" },
      { name: "TENS Physiotherapy Unit", category: "Physiotherapy", price: "₹8,999" },
      { name: "Acupuncture Needles (100pcs)", category: "Acupuncture", price: "₹1,299" },
      { name: "Acupressure Mat & Pillow", category: "Acupressure", price: "₹1,899" },
      { name: "Knee CPM Machine", category: "Rehabilitation", price: "₹35,000" },
    ];

    function openSearch() {
      overlay.classList.add("open");
      overlay.style.opacity = "1";
      setTimeout(() => input && input.focus(), 300);
      document.body.style.overflow = "hidden";
    }

    function closeSearch() {
      overlay.classList.remove("open");
      overlay.style.opacity = "0";
      input && (input.value = "");
      if (resultsContainer) resultsContainer.innerHTML = "";
      document.body.style.overflow = "";
    }

    searchTriggers.forEach((t) => t.addEventListener("click", (e) => {
      e.preventDefault();
      openSearch();
    }));

    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeSearch();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("open")) closeSearch();
    });

    if (input) {
      input.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (!resultsContainer) return;
        if (!query) {
          resultsContainer.innerHTML = "";
          return;
        }
        const filtered = products.filter(
          (p) => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
        );
        renderResults(filtered, query);
      });
    }

    function renderResults(items, query) {
      resultsContainer.innerHTML = items
        .map(
          (p) => `
        <a href="product.html" class="search-result" style="text-decoration:none; color:inherit; display:block; padding:var(--space-3); border-bottom:1px solid var(--lrk-border-soft);">
          <div style="display:flex; gap:var(--space-3); align-items:center;">
            <div style="width:48px;height:48px;background:var(--lrk-ivory);border-radius:var(--radius-md);flex-shrink:0;"></div>
            <div>
              <div style="font-weight:var(--fw-semibold); color:var(--lrk-text-primary);">${highlight(p.name, query)}</div>
              <div style="font-size:var(--fs-xs); color:var(--lrk-sage);">${p.category}</div>
              <div style="font-weight:var(--fw-bold); color:var(--lrk-emerald); margin-top:2px;">${p.price}</div>
            </div>
          </div>
        </a>
      `
        )
        .join("");
    }

    function highlight(text, query) {
      if (!query) return text;
      const idx = text.toLowerCase().indexOf(query);
      if (idx === -1) return text;
      return (
        text.slice(0, idx) +
        "<em style='color:var(--lrk-emerald); font-style:normal; font-weight:var(--fw-bold);'>" +
        text.slice(idx, idx + query.length) +
        "</em>" +
        text.slice(idx + query.length)
      );
    }
  }

  // ── Announcement Bar Rotation ──
  function initAnnouncementBar() {
    const messages = [
      "Professional Therapy & Wellness Equipment",
      "Visit Our Hyderabad Store",
      "WhatsApp for Catalogue & Pricing",
      "Shipping Available — Check Product Availability",
    ];
    const track = document.querySelector(".announcement-track");
    if (!track) return;

    messages.forEach((m) => {
      const clone = document.createElement("div");
      clone.className = "announcement-item";
      clone.textContent = m;
      track.appendChild(clone);
    });
    messages.forEach((m) => {
      const clone = document.createElement("div");
      clone.className = "announcement-item";
      clone.textContent = m;
      track.appendChild(clone);
    });
  }

  // ── Scroll Reveals (Intersection Observer) ──
  function initScrollReveals() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -80px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    document.querySelectorAll(".reveal, .stagger, .mask-reveal").forEach((el) => {
      observer.observe(el);
    });

    // Stagger children
    const staggerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          staggerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -80px 0px" });

    document.querySelectorAll(".stagger").forEach((el) => staggerObserver.observe(el));
  }

  // ── Product Interactions ──
  function initProductInteractions() {
    // Wishlist buttons
    document.querySelectorAll(".action-btn, .wishlist-heart").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const isWishlist = btn.classList.contains("wishlist-heart") || btn.closest(".wishlist-heart");
        const heart = isWishlist ? btn : (btn.closest(".product-card") ? btn.querySelector(".action-btn") || btn : btn);
        if (!heart) return;

        heart.classList.toggle("liked");
        const icon = heart.querySelector("i, svg") || heart;
        if (heart.classList.contains("liked")) {
          icon.textContent = "♥";
        } else {
          icon.textContent = "♡";
        }
        heart.style.transform = "scale(0.8)";
        setTimeout(() => (heart.style.transform = ""), 150);
      });
    });

    // Quick view
    document.querySelectorAll('[data-action="quickview"]').forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Quick view would open a product detail modal here.");
      });
    });

    // Add to cart
    document.querySelectorAll('[data-action="addtocart"], .btn-add').forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const productName = btn.closest(".product-card")
          ? btn.closest(".product-card").querySelector(".product-name").textContent
          : "Product";
        addToCart(productName);
        openCartDrawer();
      });
    });

    // Thumbnail click
    document.querySelectorAll(".thumb-item").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        document.querySelectorAll(".thumb-item").forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
        const mainImg = document.querySelector(".main-image");
        if (mainImg && thumb.querySelector("img")) {
          mainImg.src = thumb.querySelector("img").src;
          mainImg.style.transform = "scale(0.95)";
          setTimeout(() => (mainImg.style.transform = ""), 300);
        }
      });
    });
  }

  // ── Cart ──
  let cart = [];

  function addToCart(name, price = 0, qty = 1) {
    const existing = cart.find((i) => i.name === name);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ name, price, qty });
    }
    updateCartCount();
    openCartDrawer();
    toast(`${name} added to cart`);
  }

  function updateCartCount() {
    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll(".count").forEach((el) => {
      el.textContent = totalQty;
      el.style.display = totalQty > 0 ? "flex" : "none";
      if (totalQty > 0) el.classList.add("cart-count-pulse");
      setTimeout(() => el.classList.remove("cart-count-pulse"), 400);
    });
  }

  function openCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("cart-overlay");
    if (!drawer) return;
    renderCartItems();
    drawer.classList.add("open");
    drawer.style.right = "0";
    if (overlay) overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    const drawer = document.getElementById("cart-drawer");
    const overlay = document.getElementById("cart-overlay");
    if (!drawer) return;
    drawer.classList.remove("open");
    drawer.style.right = "-420px";
    if (overlay) overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  function renderCartItems() {
    const container = document.getElementById("cart-items");
    const empty = document.getElementById("cart-empty");
    const totalEl = document.getElementById("cart-total");
    if (!container) return;

    if (cart.length === 0) {
      if (empty) empty.style.display = "block";
      container.innerHTML = "";
      if (totalEl) totalEl.textContent = "₹0";
      return;
    }

    if (empty) empty.style.display = "none";

    let total = 0;
    container.innerHTML = cart
      .map((item) => {
        total += item.price * item.qty;
        return `
        <div class="cart-item" style="padding:var(--space-4) 0; border-bottom:1px solid var(--lrk-border-soft);">
          <div class="cart-item-image"><img src="" alt="${item.name}" style="width:100%;height:100%;object-fit:cover;"></div>
          <div style="flex:1;">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-cat">Therapy Equipment</div>
          </div>
          <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString()}</div>
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="lrk.changeQty('${item.name}', -1)">−</button>
            <input type="number" class="qty-input" value="${item.qty}" min="1">
            <button class="qty-btn" onclick="lrk.changeQty('${item.name}', 1)">+</button>
          </div>
          <a href="#" class="cart-remove">Remove</a>
        </div>
      `;
      })
      .join("");

    if (totalEl) totalEl.textContent = "₹" + total.toLocaleString();
  }

  window.lrk = window.lrk || {};
  window.lrk.changeQty = function (name, delta) {
    const item = cart.find((i) => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 1) item.qty = 1;
    renderCartItems();
    updateCartCount();
  };

  // ── Cart Drawer ──
  function initCartDrawer() {
    const closeBtn = document.getElementById("cart-close");
    const overlay = document.getElementById("cart-overlay");
    const continueBtn = document.getElementById("cart-continue");

    if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
    if (overlay) overlay.addEventListener("click", closeCartDrawer);
    if (continueBtn) continueBtn.addEventListener("click", closeCartDrawer);
  }

  // ── WhatsApp ──
  function initWhatsApp() {
    const whatsappLinks = document.querySelectorAll('[href*="wa.me"], [href*="whatsapp"], [data-action="whatsapp"]');
    whatsappLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const product = link.dataset.product || "";
        let msg = `Hello LRK Team, I am interested in ${product ? product + ". " : ""}Please share product details, availability and pricing.`;
        if (product) {
          link.href = `https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, "")}?text=${encodeURIComponent(msg)}`;
        }
      });
    });

    const productPageWhatsApp = document.querySelector('.whatsapp-enquiry');
    if (productPageWhatsApp) {
      const productName = document.querySelector(".product-detail h1");
      if (productName) {
        const msg = `Hello LRK Team, I am interested in ${productName.textContent}. Please share product details, availability and pricing.`;
        productPageWhatsApp.href = `https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, "")}?text=${encodeURIComponent(msg)}`;
      }
    }
  }

  // ── Product Tabs ──
  function initProductTabs() {
    document.querySelectorAll(".tab-button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        const parent = btn.closest(".product-tabs");
        if (!parent) return;

        parent.querySelectorAll(".tab-button").forEach((b) => b.classList.remove("active"));
        parent.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));

        btn.classList.add("active");
        const panel = parent.querySelector(`#${target}`);
        if (panel) panel.classList.add("active");
      });
    });
  }

  // ── Quantity Controls ──
  function initQuantityControls() {
    document.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = btn.parentElement.querySelector(".qty-input");
        if (!input) return;
        let val = parseInt(input.value) || 1;
        val += btn.textContent.trim() === "+" ? 1 : -1;
        if (val < 1) val = 1;
        input.value = val;
        input.dispatchEvent(new Event("change"));
      });
    });
  }

  // ── Product Finder ──
  function initProductFinder() {
    const options = document.querySelectorAll(".finder-option");
    let step = 0;
    const steps = document.querySelectorAll(".finder-step");

    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        opt.parentElement.querySelectorAll(".finder-option").forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");

        const current = steps[step];
        if (current) current.style.display = "none";
        step++;
        const next = steps[step];
        if (next) {
          next.style.display = "block";
          next.style.opacity = "0";
          next.style.transform = "translateY(20px)";
          next.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => {
            next.style.transition = "all 0.5s ease";
            next.style.opacity = "1";
            next.style.transform = "translateY(0)";
          }, 50);
        } else {
          showFinderResult();
        }
      });
    });
  }

  function showFinderResult() {
    const result = document.getElementById("finder-result");
    if (result) {
      result.style.display = "block";
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  // ── Parallax ──
  function initParallax() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const parallaxEls = document.querySelectorAll(".parallax");
    if (!parallaxEls.length) return;

    window.addEventListener(
      "mousemove",
      (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        parallaxEls.forEach((el) => {
          const speed = el.dataset.speed || 1;
          el.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
      },
      { passive: true }
    );
  }

  // ── Toast Notification ──
  function toast(message) {
    let toastEl = document.getElementById("lrk-toast");
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "lrk-toast";
      Object.assign(toastEl.style, {
        position: "fixed",
        bottom: "120px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "var(--lrk-forest)",
        color: "#fff",
        padding: "var(--space-3) var(--space-6)",
        borderRadius: "var(--radius-lg)",
        fontSize: "var(--fs-sm)",
        fontFamily: "var(--font-functional)",
        opacity: "0",
        pointerEvents: "none",
        transition: "opacity var(--transition-base), transform var(--transition-base)",
        zIndex: "1000",
        boxShadow: "var(--shadow-card)",
      });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.style.opacity = "1";
    toastEl.style.transform = "translateX(-50%) translateY(0)";
    setTimeout(() => {
      toastEl.style.opacity = "0";
      toastEl.style.transform = "translateX(-50%) translateY(10px)";
    }, 3000);
  }

  // ── Back to Top ──
  function initBackToTop() {
    let btn = document.getElementById("back-to-top");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "back-to-top";
      btn.className = "back-to-top-premium";
      btn.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
      btn.setAttribute("aria-label", "Back to top");
      document.body.appendChild(btn);

      btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    window.addEventListener("scroll", () => {
      if (window.scrollY > 400) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    });
  }

  // ── Accessibility ──
  function initAccessibility() {
    const skip = document.createElement("a");
    skip.href = "#main-content";
    skip.textContent = "Skip to main content";
    skip.className = "visually-hidden";
    document.body.insertBefore(skip, document.body.firstChild);
  }
})();
