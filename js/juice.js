// 游戏手感（Juice）、无障碍偏好、平滑震动引擎、飘字提示与资源预测预加载
window.UF = window.UF || {};

window.UF.Feedback = (() => {
  const PREFS_KEY = "urban_fracture_ux_prefs_v1";
  const systemReduced = typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let prefs = {
    reduceMotion: Boolean(systemReduced),
    textPace: "smooth", // "smooth" | "instant"
    showHotkeys: true
  };

  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.reduceMotion === "boolean") prefs.reduceMotion = parsed.reduceMotion;
      if (parsed.textPace === "instant" || parsed.textPace === "smooth") prefs.textPace = parsed.textPace;
      if (typeof parsed.showHotkeys === "boolean") prefs.showHotkeys = parsed.showHotkeys;
    }
  } catch {}

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function applyBodyFlags() {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("uf-reduce-motion", Boolean(prefs.reduceMotion));
    document.documentElement.classList.toggle("uf-hide-hotkeys", !prefs.showHotkeys);
  }

  // Trauma^2 平滑多频正弦震动引擎（参考 game-feel 技能，不修改布局坐标，仅作用于视觉层 transform）
  let trauma = 0;
  let elapsed = 0;
  let lastTs = 0;
  let rafId = null;
  let shakeTarget = null;
  const DECAY_PER_SEC = 1.8;

  function resolveShakeTarget() {
    const activeLobo = document.querySelector("#screen-lobotomy.active .lobo-main-panel");
    if (activeLobo) return activeLobo;
    return document.querySelector("#screen-game.active .stage-panel") ||
      document.querySelector(".modal-window:not(.hidden)") ||
      document.getElementById("app");
  }

  function stepShake(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (prefs.reduceMotion || trauma <= 0.001) {
      trauma = 0;
      if (shakeTarget) {
        shakeTarget.style.transform = "";
        shakeTarget = null;
      }
      rafId = null;
      lastTs = 0;
      return;
    }

    trauma = Math.max(0, trauma - DECAY_PER_SEC * dt);
    const mag = trauma * trauma;
    elapsed += dt * 32;
    const dx = 9 * mag * Math.sin(elapsed * 1.73);
    const dy = 6 * mag * Math.sin(elapsed * 2.31);
    const rot = 0.7 * mag * Math.sin(elapsed * 1.13);

    const target = shakeTarget || resolveShakeTarget();
    if (target) {
      shakeTarget = target;
      target.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    }
    rafId = requestAnimationFrame(stepShake);
  }

  function addTrauma(amount) {
    if (prefs.reduceMotion || amount <= 0) return;
    trauma = Math.min(1, trauma + amount);
    if (!shakeTarget) shakeTarget = resolveShakeTarget();
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(stepShake);
    }
  }

  function ensureFlashOverlay() {
    let el = document.getElementById("uf-screen-flash");
    if (!el) {
      el = document.createElement("div");
      el.id = "uf-screen-flash";
      el.className = "uf-screen-flash";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    return el;
  }

  function flash(kind = "gold") {
    if (prefs.reduceMotion) return;
    const el = ensureFlashOverlay();
    el.className = `uf-screen-flash is-active tone-${kind}`;
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => {
      el.className = "uf-screen-flash";
    }, 260);
  }

  function popDelta(anchorEl, text, tone = "good") {
    if (!anchorEl || !text) return;
    const rect = anchorEl.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const pop = document.createElement("div");
    pop.className = `uf-delta-pop tone-${tone}`;
    pop.textContent = text;
    pop.style.left = `${Math.round(rect.left + rect.width * 0.5)}px`;
    pop.style.top = `${Math.round(Math.max(12, rect.top - 4))}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
  }

  function notify(msg, tone = "info") {
    let tray = document.getElementById("uf-notify-tray");
    if (!tray) {
      tray = document.createElement("div");
      tray.id = "uf-notify-tray";
      tray.className = "uf-notify-tray";
      tray.setAttribute("aria-live", "polite");
      document.body.appendChild(tray);
    }
    const item = document.createElement("div");
    item.className = `uf-notify-item tone-${tone}`;
    item.textContent = msg;
    tray.appendChild(item);
    while (tray.children.length > 3) {
      tray.firstElementChild.remove();
    }
    setTimeout(() => {
      item.classList.add("is-leaving");
      setTimeout(() => item.remove(), 220);
    }, 2400);
  }

  function trigger(tier = "small", opts = {}) {
    const Audio = window.UF.AudioEngine || window.UF.Audio;
    if (opts.sfx) Audio?.playSfx(opts.sfx);

    if (tier === "large") {
      addTrauma(opts.trauma ?? 0.72);
      flash(opts.tone || "danger");
    } else if (tier === "medium") {
      addTrauma(opts.trauma ?? 0.34);
      if (opts.flash) flash(opts.tone || "gold");
    } else if (tier === "small" && opts.trauma) {
      addTrauma(opts.trauma);
    }

    if (opts.anchor && opts.deltaText) {
      popDelta(opts.anchor, opts.deltaText, opts.tone || "good");
    }
  }

  // 邻接资源异步去重预加载（降低高分辨率 PNG 切换卡顿与白闪）
  const preloadedSet = new Set();
  function preloadImage(src) {
    if (!src || preloadedSet.has(src) || typeof Image === "undefined") return;
    if (!/\.(png|jpg|jpeg|webp)$/i.test(src) && !src.startsWith("assets/")) return;
    preloadedSet.add(src);
    const task = () => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      if (typeof img.decode === "function") img.decode().catch(() => {});
    };
    if (typeof requestIdleCallback === "function") requestIdleCallback(task, { timeout: 1200 });
    else setTimeout(task, 120);
  }

  applyBodyFlags();

  return {
    getPrefs: () => ({ ...prefs }),
    toggleReduceMotion() {
      prefs.reduceMotion = !prefs.reduceMotion;
      savePrefs();
      applyBodyFlags();
      return prefs.reduceMotion;
    },
    toggleTextPace() {
      prefs.textPace = prefs.textPace === "smooth" ? "instant" : "smooth";
      savePrefs();
      return prefs.textPace;
    },
    toggleHotkeys() {
      prefs.showHotkeys = !prefs.showHotkeys;
      savePrefs();
      applyBodyFlags();
      return prefs.showHotkeys;
    },
    trigger,
    popDelta,
    flash,
    notify,
    preloadImage
  };
})();
