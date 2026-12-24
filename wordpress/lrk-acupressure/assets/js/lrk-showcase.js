/* ==========================================================================
   LRK studio visuals + 3D showcase
   - Pointer-driven 3D tilt + glare on product cards, the home hero collage and
     the product-page stage (fine pointers only, skipped for reduced motion).
   - "3D view" dialog on product pages: drag / arrow keys to rotate, wheel,
     pinch or buttons to zoom, optional auto-rotate. Works with mouse, touch
     and keyboard; focus is trapped in the dialog while open and returned to
     the trigger when closed.
   No dependencies. The studio visual is a real product photograph, rotated
   and magnified in 3D space — it is not a 3D model.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false, addEventListener: null };
  var fineQuery = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)")
    : { matches: false, addEventListener: null };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function onMediaChange(query, handler) {
    if (query.addEventListener) query.addEventListener("change", handler);
    else if (query.addListener) query.addListener(handler);
  }

  /* ------------------------------------------------------------------------
     1. Pointer tilt on cards, hero collage frames and the product stage
     ------------------------------------------------------------------------ */
  var TILT_SELECTOR = 'article[data-lrk-slug], a.media-frame[href*="/products/"], [data-lrk-stage]';
  var tiltEl = null;
  var tiltRect = null;
  var tiltRaf = null;
  var tiltX = 0.5;
  var tiltY = 0.5;
  var tiltMax = 5;

  function tiltAllowed() {
    return !!(fineQuery.matches && !reduceQuery.matches);
  }

  function syncTiltMode() {
    var allowed = tiltAllowed();
    root.classList.toggle("lrk-tilt-on", allowed);
    if (!allowed) endTilt();
  }

  function tiltStrength(el) {
    if (el.matches("[data-lrk-stage]")) return 4;
    if (el.matches("article[data-lrk-slug]")) return 4.5;
    return 6;
  }

  function startTilt(el, event) {
    endTilt();
    tiltEl = el;
    tiltMax = tiltStrength(el);
    tiltRect = el.getBoundingClientRect();
    updateTiltFromEvent(event);
    el.classList.add("is-tilting");
    applyTilt();
  }

  function updateTiltFromEvent(event) {
    if (!tiltRect || !tiltRect.width || !tiltRect.height) return;
    tiltX = clamp((event.clientX - tiltRect.left) / tiltRect.width, 0, 1);
    tiltY = clamp((event.clientY - tiltRect.top) / tiltRect.height, 0, 1);
  }

  function applyTilt() {
    if (!tiltEl) return;
    tiltEl.style.setProperty("--lrk-rx", ((0.5 - tiltY) * tiltMax * 2).toFixed(3) + "deg");
    tiltEl.style.setProperty("--lrk-ry", ((tiltX - 0.5) * tiltMax * 2).toFixed(3) + "deg");
    tiltEl.style.setProperty("--lrk-mx", (tiltX * 100).toFixed(1) + "%");
    tiltEl.style.setProperty("--lrk-my", (tiltY * 100).toFixed(1) + "%");
  }

  function endTilt() {
    if (tiltRaf) {
      cancelAnimationFrame(tiltRaf);
      tiltRaf = null;
    }
    if (!tiltEl) return;
    tiltEl.classList.remove("is-tilting");
    tiltEl.style.removeProperty("--lrk-rx");
    tiltEl.style.removeProperty("--lrk-ry");
    tiltEl.style.removeProperty("--lrk-mx");
    tiltEl.style.removeProperty("--lrk-my");
    tiltEl = null;
    tiltRect = null;
  }

  function requestTiltApply() {
    if (tiltRaf) return;
    tiltRaf = requestAnimationFrame(function () {
      tiltRaf = null;
      applyTilt();
    });
  }

  document.addEventListener("pointerover", function (event) {
    if (!tiltAllowed() || event.pointerType === "touch") return;
    var target = event.target && event.target.closest ? event.target.closest(TILT_SELECTOR) : null;
    if (!target || target === tiltEl) return;
    startTilt(target, event);
  });

  document.addEventListener("pointermove", function (event) {
    if (!tiltEl || event.pointerType === "touch") return;
    var target = event.target && event.target.closest ? event.target.closest(TILT_SELECTOR) : null;
    if (target && target !== tiltEl) {
      startTilt(target, event);
      return;
    }
    if (!target) {
      endTilt();
      return;
    }
    updateTiltFromEvent(event);
    requestTiltApply();
  });

  document.addEventListener("pointerout", function (event) {
    if (!tiltEl) return;
    var target = event.target && event.target.closest ? event.target.closest(TILT_SELECTOR) : null;
    if (target !== tiltEl) return;
    if (event.relatedTarget && tiltEl.contains(event.relatedTarget)) return;
    endTilt();
  });

  document.addEventListener("pointercancel", endTilt);
  window.addEventListener("blur", endTilt);
  window.addEventListener("scroll", function () {
    if (tiltEl) tiltRect = tiltEl.getBoundingClientRect();
  }, true);
  window.addEventListener("resize", endTilt);

  syncTiltMode();
  onMediaChange(fineQuery, syncTiltMode);
  onMediaChange(reduceQuery, syncTiltMode);

  /* ------------------------------------------------------------------------
     2. 3D photo viewer dialog (product pages)
     ------------------------------------------------------------------------ */
  var modal = document.querySelector("[data-lrk-3d-modal]");
  if (!modal) return;

  var dialog = modal.querySelector("[data-lrk-3d-dialog]");
  var scene = modal.querySelector("[data-lrk-3d-scene]");
  var card = modal.querySelector("[data-lrk-3d-card]");
  var floor = modal.querySelector(".lrk-3d-floor");
  var openBtn = document.querySelector("[data-lrk-3d-open]");
  var spinBtn = modal.querySelector("[data-lrk-3d-spin]");
  var resetBtn = modal.querySelector("[data-lrk-3d-reset]");
  var zoomBtns = modal.querySelectorAll("[data-lrk-3d-zoom]");
  if (!dialog || !scene || !card) return;

  var MAX_RY = 42;
  var MAX_RX = 26;
  var MIN_ZOOM = 0.78;
  var MAX_ZOOM = 2.4;

  var isOpen = false;
  var lastFocus = null;
  var rx = 0;
  var ry = 0;
  var zoom = 1;
  var dragging = false;
  var lastX = 0;
  var lastY = 0;
  var pointers = {};
  var pointerCount = 0;
  var pinch = null;
  var spinning = false;
  var spinT = 0;
  var spinLast = 0;
  var spinRaf = null;

  function render() {
    card.style.setProperty("--lrk-vx", rx.toFixed(2) + "deg");
    card.style.setProperty("--lrk-vy", ry.toFixed(2) + "deg");
    card.style.setProperty("--lrk-vzoom", zoom.toFixed(3));
    // Glare slides across the card opposite to the horizontal rotation.
    card.style.setProperty("--lrk-vglare", clamp(-ry * 1.5, -42, 42).toFixed(1) + "%");
    card.style.setProperty(
      "--lrk-vglare-o",
      (0.22 + Math.min(0.5, Math.abs(ry) / 75 + Math.abs(rx) / 62)).toFixed(2)
    );
    if (floor) {
      floor.style.transform = "translateX(-50%) scale(" + (0.84 + zoom * 0.16).toFixed(3) + ")";
      floor.style.opacity = clamp(0.95 - (zoom - 1) * 0.4, 0.35, 1).toFixed(2);
    }
  }

  function resetView() {
    rx = 0;
    ry = 0;
    zoom = 1;
    render();
  }

  function setZoom(value) {
    zoom = clamp(value, MIN_ZOOM, MAX_ZOOM);
    render();
  }

  function stopSpin() {
    if (spinRaf) cancelAnimationFrame(spinRaf);
    spinRaf = null;
    spinning = false;
    scene.classList.remove("is-spinning");
    if (spinBtn) spinBtn.setAttribute("aria-pressed", "false");
  }

  function spinStep(now) {
    if (!spinning) return;
    var dt = Math.min(48, now - spinLast);
    spinLast = now;
    spinT += dt * 0.0011;
    ry = 26 * Math.sin(spinT);
    rx = -2 + 7 * Math.sin(spinT * 2 + 0.5);
    zoom = 1.1 + 0.08 * Math.sin(spinT * 0.55);
    render();
    spinRaf = requestAnimationFrame(spinStep);
  }

  function startSpin() {
    if (reduceQuery.matches) return;
    stopSpin();
    spinning = true;
    scene.classList.add("is-spinning");
    if (spinBtn) spinBtn.setAttribute("aria-pressed", "true");
    spinT = Math.asin(clamp(ry / 26, -1, 1));
    spinLast = performance.now();
    spinRaf = requestAnimationFrame(spinStep);
  }

  function distanceBetween(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function twoPointers() {
    var ids = Object.keys(pointers);
    if (ids.length < 2) return null;
    return [pointers[ids[0]], pointers[ids[1]]];
  }

  scene.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest && event.target.closest("button, a")) return;
    stopSpin();
    try {
      scene.setPointerCapture(event.pointerId);
    } catch (err) { /* older browsers */ }
    pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
    pointerCount += 1;
    if (pointerCount === 1) {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      scene.classList.add("is-dragging");
    } else if (pointerCount === 2) {
      dragging = false;
      var pair = twoPointers();
      pinch = pair ? { dist: distanceBetween(pair[0], pair[1]), zoom: zoom } : null;
    }
  });

  scene.addEventListener("pointermove", function (event) {
    if (!pointers[event.pointerId]) return;
    pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
    if (pointerCount >= 2 && pinch) {
      var pair = twoPointers();
      if (pair && pinch.dist > 0) {
        setZoom(pinch.zoom * (distanceBetween(pair[0], pair[1]) / pinch.dist));
      }
      return;
    }
    if (!dragging) return;
    var dx = event.clientX - lastX;
    var dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    ry = clamp(ry + dx * 0.32, -MAX_RY, MAX_RY);
    rx = clamp(rx - dy * 0.24, -MAX_RX, MAX_RX);
    render();
  });

  function endPointer(event) {
    if (!pointers[event.pointerId]) return;
    delete pointers[event.pointerId];
    pointerCount = Math.max(0, pointerCount - 1);
    if (pointerCount < 2) pinch = null;
    if (pointerCount === 0) {
      dragging = false;
      scene.classList.remove("is-dragging");
    } else if (pointerCount === 1) {
      var ids = Object.keys(pointers);
      lastX = pointers[ids[0]].x;
      lastY = pointers[ids[0]].y;
      dragging = true;
    }
  }

  scene.addEventListener("pointerup", endPointer);
  scene.addEventListener("pointercancel", endPointer);
  scene.addEventListener("lostpointercapture", endPointer);

  scene.addEventListener("wheel", function (event) {
    if (!isOpen) return;
    event.preventDefault();
    stopSpin();
    var factor = event.deltaY < 0 ? 1.09 : 1 / 1.09;
    setZoom(zoom * factor);
  }, { passive: false });

  // Double-click / double-tap resets the view.
  scene.addEventListener("dblclick", function () {
    stopSpin();
    resetView();
  });

  scene.addEventListener("keydown", function (event) {
    var key = event.key;
    if (key === "ArrowLeft" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      stopSpin();
      if (key === "ArrowLeft") ry = clamp(ry - 6, -MAX_RY, MAX_RY);
      if (key === "ArrowRight") ry = clamp(ry + 6, -MAX_RY, MAX_RY);
      if (key === "ArrowUp") rx = clamp(rx + 5, -MAX_RX, MAX_RX);
      if (key === "ArrowDown") rx = clamp(rx - 5, -MAX_RX, MAX_RX);
      render();
    } else if (key === "+" || key === "=") {
      event.preventDefault();
      stopSpin();
      setZoom(zoom + 0.15);
    } else if (key === "-" || key === "_") {
      event.preventDefault();
      stopSpin();
      setZoom(zoom - 0.15);
    } else if (key === "Home" || key === "0") {
      event.preventDefault();
      stopSpin();
      resetView();
    }
  });

  if (zoomBtns) {
    Array.prototype.forEach.call(zoomBtns, function (btn) {
      btn.addEventListener("click", function () {
        stopSpin();
        setZoom(zoom + (btn.getAttribute("data-lrk-3d-zoom") === "in" ? 0.18 : -0.18));
      });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      stopSpin();
      resetView();
    });
  }

  if (spinBtn) {
    spinBtn.setAttribute("aria-pressed", "false");
    spinBtn.addEventListener("click", function () {
      if (spinning) stopSpin();
      else startSpin();
    });
  }

  function focusable() {
    return Array.prototype.filter.call(
      dialog.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
      function (el) {
        return el.offsetParent !== null || el === scene;
      }
    );
  }

  function onKeydown(event) {
    if (!isOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Tab") {
      var items = focusable();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function open() {
    if (isOpen) return;
    endTilt();
    isOpen = true;
    lastFocus = openBtn || document.activeElement;
    stopSpin();
    resetView();
    modal.hidden = false;
    document.body.classList.add("lrk-modal-open");
    dialog.scrollTop = 0;
    dialog.focus({ preventScroll: true });
    document.addEventListener("keydown", onKeydown, true);
    // Move focus to the interactive scene so arrow keys work immediately.
    scene.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    stopSpin();
    dragging = false;
    pointerCount = 0;
    pointers = {};
    pinch = null;
    scene.classList.remove("is-dragging");
    modal.hidden = true;
    document.body.classList.remove("lrk-modal-open");
    document.removeEventListener("keydown", onKeydown, true);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  if (openBtn) {
    openBtn.addEventListener("click", open);
  }

  Array.prototype.forEach.call(modal.querySelectorAll("[data-lrk-3d-close]"), function (el) {
    el.addEventListener("click", close);
  });

  onMediaChange(reduceQuery, function () {
    if (reduceQuery.matches) stopSpin();
  });

  render();
})();
