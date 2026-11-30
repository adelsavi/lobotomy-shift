// 《脑叶公司：控制部十日收容档案》独立启动与存档宿主引擎
(() => {
  const UF = (window.UF = window.UF || {});
  const D = UF.LobotomyData;
  const L = UF.Lobotomy;
  const AudioEngine = UF.AudioEngine || UF.Audio;
  const Feedback = UF.Feedback;
  const PORTRAITS = UF.DEPARTMENT_PORTRAITS || [];
  const CG_NAMES = {
    cg_locker_meet: "更衣室", cg_celia_triage: "试衣间", cg_mireille_training: "夜间培训",
    cg_enkephalin_corridor: "收容走廊", cg_vespra_rest: "下班后", cg_rowan_duct: "配电间",
    cg_celia_night: "夜间分诊", cg_blackout_gate: "停电走廊", cg_angela_dawn: "光海",
    cg_escape_sunlight: "地面", cg_iris_archive: "监控室", cg_camilla_locker: "兵器库",
    cg_night_tea: "休息室", cg_whitenight_stand: "警报响起",
    cg_secret_angela_terminal: "深夜终端", cg_secret_iris_camilla: "暗房", cg_secret_all_sleepover: "通宵"
  };

  const META_KEY = "lobotomy_shift_meta_v1";
  const SLOTS_KEY = "lobotomy_shift_saves_v1";
  const QS_KEY = "lobotomy_shift_qs_v1";
  const LEGACY_META_KEY = "urban_fracture_meta_v1";
  const RANDOM_NAMES = [
    "莱因", "诺亚", "凛", "夏尔", "希芙", "温蒂", "索菲", "艾琳",
    "凯撒", "灰雀", "阿萨", "尤里", "克劳德", "梅薇丝", "零式", "希尔",
    "维克托", "南希", "雷欧", "芙蕾雅",
    "那位九阶收尾人", "已老实求放过", "精神状态美丽", "赛博木鱼", "HamHam常客", "疯狂星期四"
  ];

  function loadMeta() {
    const base = { endings: [], gallery: [], labAchievements: [] };
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          endings: Array.isArray(parsed.endings) ? parsed.endings : [],
          gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
          labAchievements: Array.isArray(parsed.labAchievements) ? parsed.labAchievements : []
        };
      }
      // 首次从《都市褶皱》独立出来时平滑继承旧版中的脑叶结局与图鉴进度
      const legRaw = localStorage.getItem(LEGACY_META_KEY);
      if (legRaw) {
        const leg = JSON.parse(legRaw);
        base.endings = (leg.endings || []).filter((id) => id.startsWith("lab_"));
        base.gallery = (leg.gallery || []).filter((p) => p.includes("lab_") || p.includes("enkephalin"));
        base.labAchievements = Array.isArray(leg.labAchievements) ? leg.labAchievements : [];
      }
    } catch {}
    return base;
  }

  class StandaloneLabState {
    constructor() {
      this.meta = loadMeta();
      this.reset("莱因", "early");
    }
    saveMeta() {
      try {
        localStorage.setItem(META_KEY, JSON.stringify(this.meta));
      } catch {}
    }
    unlockEnding(id) {
      if (!id) return;
      if (!this.meta.endings.includes(id)) {
        this.meta.endings.push(id);
        this.saveMeta();
        refreshHeaderBadges();
      }
    }
    unlockGallery(path) {
      if (!path) return;
      const lab = this.flags.lab;
      if (lab) {
        const seen = (lab.seenGallery ||= []);
        if (!seen.includes(path)) seen.push(path);
      }
      if (!this.meta.gallery.includes(path)) {
        this.meta.gallery.push(path);
        this.saveMeta();
        refreshHeaderBadges();
      }
    }
    reset(name, eraId = "early", ngAttr = null, challenges = [], profileOpts = {}) {
      this.name = (name || "莱因").trim() || "莱因";
      this.origin = L.origin;
      this.district = "K";
      this.day = 1;
      this.hp = 36;
      this.maxHp = 36;
      this.san = 34;
      this.maxSan = 34;
      this.rank = "Ⅰ级员工 · 控制部";
      this.quest = "控制部入职报到";
      this.items = ["lab_employee_badge"];
      this.relations = {};
      this.flags = {};
      this.currentNodeId = "lab_hub";
      L.initialize(this, {
        eraId,
        challenges,
        originId: profileOpts.originId || null,
        expIds: profileOpts.expIds || [],
        focusAttr: profileOpts.focusAttr || null
      });
      if (this.flags.lab?.player) {
        this.hp = this.flags.lab.player.hp;
        this.maxHp = this.flags.lab.player.maxHp;
        this.san = this.flags.lab.player.sp;
        this.maxSan = this.flags.lab.player.maxSp;
      }
      if (ngAttr && this.flags.lab?.player?.attrs?.[ngAttr] !== undefined && this.meta.endings.length > 0) {
        this.flags.lab.player.attrs[ngAttr] += 8;
        this.flags.lab.peBank = (this.flags.lab.peBank || 0) + 12;
      }
    }
    snapshot() {
      return {
        name: this.name,
        origin: this.origin,
        day: this.flags.lab?.day || this.day,
        hp: this.hp,
        maxHp: this.maxHp,
        san: this.san,
        maxSan: this.maxSan,
        rank: this.rank,
        quest: this.quest,
        items: [...this.items],
        relations: { ...(this.relations || {}) },
        flags: JSON.parse(JSON.stringify(this.flags)),
        currentNodeId: this.currentNodeId,
        savedAt: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      };
    }
    restore(snap) {
      if (!snap || !snap.flags?.lab) return false;
      this.name = snap.name || "莱因";
      this.origin = L.origin;
      this.day = snap.day || 1;
      this.hp = snap.hp ?? 36;
      this.maxHp = snap.maxHp ?? 36;
      this.san = snap.san ?? 34;
      this.maxSan = snap.maxSan ?? 34;
      this.rank = snap.rank || "Ⅰ级员工 · 控制部";
      this.quest = snap.quest || "控制部中枢值守";
      this.items = [...(snap.items || ["lab_employee_badge"])];
      this.relations = { ...(snap.relations || {}) };
      this.flags = JSON.parse(JSON.stringify(snap.flags));
      this.currentNodeId = snap.currentNodeId || "lab_hub";
      for (const path of this.flags.lab.seenGallery || []) this.unlockGallery(path);
      L.rehydrateScene(this);
      return true;
    }
  }

  const state = new StandaloneLabState();
  let selectedEra = "early";
  let selectedChallenges = [];
  let selectedOriginId = null;
  let selectedExpIds = [];
  let selectedFocusAttr = "fortitude";

  function rollOriginId(excludeId = null) {
    const pool = (D.PLAYER_ORIGINS || []).filter((o) => o.id !== excludeId);
    const list = pool.length ? pool : (D.PLAYER_ORIGINS || []);
    return list.length ? list[Math.floor(Math.random() * list.length)].id : null;
  }

  function rollExpIds() {
    const pool = [...(D.PLAYER_EXPERIENCES || [])];
    const picked = [];
    while (pool.length && picked.length < 2) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0].id);
    }
    return picked;
  }

  selectedOriginId = rollOriginId();
  selectedExpIds = rollExpIds();

  const screenCreate = document.getElementById("screen-create");
  const screenLobo = document.getElementById("screen-lobotomy");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const btnQuickSave = document.getElementById("btn-quicksave");
  const btnQuickLoad = document.getElementById("btn-quickload");

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.style.display = "flex";
    modalBackdrop.classList.remove("hidden");
  }
  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalBackdrop.style.display = "none";
  }
  document.getElementById("btn-close-modal").addEventListener("click", (e) => {
    e.stopPropagation();
    closeModal();
  });
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  function notifyToast(msg) {
    let el = document.getElementById("standalone-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "standalone-toast";
      el.className = "uf-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.display = "none"; }, 2600);
  }

  function refreshHeaderBadges() {
    const labEnds = Object.values(UF.ENDINGS || {}).filter((e) => e.origin === L.origin);
    const endCnt = document.getElementById("ending-count");
    const endTot = document.getElementById("ending-total");
    if (endCnt) endCnt.textContent = String(state.meta.endings.filter((id) => id.startsWith("lab_")).length);
    if (endTot) endTot.textContent = String(labEnds.length || 9);
    const hasQs = Boolean(localStorage.getItem(QS_KEY));
    if (btnQuickLoad) btnQuickLoad.disabled = !hasQs;
  }

  function enterFacility() {
    screenCreate.classList.remove("active");
    screenLobo.classList.add("active");
    if (btnQuickSave) btnQuickSave.disabled = false;
    if (btnQuickLoad) btnQuickLoad.disabled = !localStorage.getItem(QS_KEY);
    UF.LobotomyUI?.render(state);
  }

  function backToCreate() {
    screenLobo.classList.remove("active");
    screenCreate.classList.add("active");
    if (btnQuickSave) btnQuickSave.disabled = true;
    AudioEngine?.setTheme("title");
    renderCreateScreen();
  }

  function computeProfilePreview() {
    const era = (D.START_ERAS || {})[selectedEra] || (D.START_ERAS || {}).early;
    const baseAttrs = { ...(era?.startAttrs || { fortitude: 24, prudence: 24, temperance: 22, justice: 22 }) };
    let hp = era?.id === "mid" ? 54 : 36;
    let sp = era?.id === "mid" ? 48 : 34;
    let pe = era?.startPe || 14;
    let amp = 2;
    let sand = 2;
    let bondAll = era?.id === "mid" ? 10 : 0;

    if (selectedChallenges.includes("ironman_no_rewind")) {
      baseAttrs.fortitude += 2;
      baseAttrs.justice += 2;
    }

    const originDef = (D.PLAYER_ORIGINS || []).find((o) => o.id === selectedOriginId);
    const expDefs = selectedExpIds.map((eid) => (D.PLAYER_EXPERIENCES || []).find((e) => e.id === eid)).filter(Boolean);
    [originDef, ...expDefs].filter(Boolean).forEach((tr) => {
      Object.entries(tr.attrs || {}).forEach(([k, v]) => {
        if (baseAttrs[k] !== undefined) baseAttrs[k] = Math.max(15, Math.min(99, baseAttrs[k] + v));
      });
      hp += tr.hpDelta || 0;
      sp += tr.spDelta || 0;
      pe += tr.peDelta || 0;
      amp += tr.ampouleDelta || 0;
      sand += tr.sandwichDelta || 0;
      bondAll += tr.bondAllDelta || 0;
    });
    if (selectedFocusAttr && baseAttrs[selectedFocusAttr] !== undefined) {
      baseAttrs[selectedFocusAttr] = Math.min(99, baseAttrs[selectedFocusAttr] + 2);
    }
    return {
      era,
      originDef,
      expDefs,
      attrs: baseAttrs,
      hp: Math.max(24, hp),
      sp: Math.max(22, sp),
      pe: Math.max(0, pe),
      amp,
      sand,
      bondAll
    };
  }

  function renderProfileBuilder() {
    const prev = computeProfilePreview();
    const oCard = document.getElementById("profile-origin-card");
    if (oCard && prev.originDef) {
      oCard.innerHTML = `
        <div class="oc-top">
          <strong>${prev.originDef.name}</strong>
          <span class="oc-tag">${prev.originDef.tag}</span>
          <span class="oc-bonus">${prev.originDef.bonusText}</span>
        </div>
        <p>${prev.originDef.desc}</p>
      `;
    }

    const expList = document.getElementById("profile-exp-list");
    if (expList) {
      expList.innerHTML = prev.expDefs.map((ex, i) => `
        <div class="exp-item">
          <div>
            <strong>经历 ${i + 1}：${ex.name}</strong>
            <p>${ex.desc}</p>
          </div>
          <span class="exp-bonus">${ex.bonusText}</span>
        </div>
      `).join("");
    }

    const focusRow = document.getElementById("focus-attr-row");
    if (focusRow) {
      const fDefs = [
        { k: "fortitude", label: "🔴 勇气 +2" },
        { k: "prudence", label: "⚪ 谨慎 +2" },
        { k: "temperance", label: "🟣 自律 +2" },
        { k: "justice", label: "🔵 正义 +2" }
      ];
      focusRow.innerHTML = fDefs.map((f) => `
        <button type="button" class="focus-attr-btn ${selectedFocusAttr === f.k ? "active" : ""}" data-focus-attr="${f.k}">${f.label}</button>
      `).join("");
      focusRow.querySelectorAll("[data-focus-attr]").forEach((btn) => {
        btn.onclick = () => {
          AudioEngine?.playSfx("click");
          selectedFocusAttr = btn.dataset.focusAttr;
          renderProfileBuilder();
        };
      });
    }

    const statStrip = document.getElementById("profile-stat-strip");
    if (statStrip) {
      statStrip.innerHTML = `
        <span>HP <b>${prev.hp}</b></span>
        <span>SP <b>${prev.sp}</b></span>
        <span>勇 <b>${prev.attrs.fortitude}</b></span>
        <span>谨 <b>${prev.attrs.prudence}</b></span>
        <span>自 <b>${prev.attrs.temperance}</b></span>
        <span>正 <b>${prev.attrs.justice}</b></span>
        <span>PE <b>${prev.pe}</b></span>
        <span>💊×${prev.amp} 🥪×${prev.sand}</span>
        ${prev.bondAll ? `<span>羁绊 +${prev.bondAll}</span>` : ""}
      `;
    }

    const footerSum = document.getElementById("profile-footer-summary");
    if (footerSum) {
      footerSum.innerHTML = `
        <strong style="color:#f8fafc;display:block;">${prev.era?.id === "mid" ? "Ⅱ级调遣工牌" : "Ⅰ级见习工牌"} · ${prev.originDef?.name || "控制部新员"}</strong>
        <span>HP ${prev.hp} · SP ${prev.sp} · 库藏 ${prev.pe} PE · ${prev.era?.id === "mid" ? "TETH 鸟喙组" : "制式镇压电棍"}</span>
      `;
    }
  }

  function renderCreateScreen() {
    renderProfileBuilder();
    const eras = Object.values(D.START_ERAS || {});
    const eraGrid = document.getElementById("era-grid");
    eraGrid.innerHTML = eras.map((era) => `
      <button type="button" class="era-card ${selectedEra === era.id ? "selected" : ""}" data-era="${era.id}">
        <span class="era-tag">${era.badge}</span>
        <strong>${era.title || era.name}</strong>
        <p>${era.desc}</p>
      </button>
    `).join("");
    eraGrid.querySelectorAll("[data-era]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        selectedEra = btn.dataset.era;
        renderCreateScreen();
      };
    });

    const chGrid = document.getElementById("challenge-grid");
    if (chGrid && D.CHALLENGE_PROTOCOLS) {
      chGrid.innerHTML = D.CHALLENGE_PROTOCOLS.map((c) => {
        const on = selectedChallenges.includes(c.id);
        return `
          <button type="button" class="challenge-card ${on ? "selected" : ""}" data-ch="${c.id}">
            <strong>${on ? "☑ " : "☐ "}${c.name}</strong>
            <span>${c.badge}</span>
            <p>${c.desc}</p>
          </button>
        `;
      }).join("");
      chGrid.querySelectorAll("[data-ch]").forEach((btn) => {
        btn.onclick = () => {
          AudioEngine?.playSfx("click");
          const id = btn.dataset.ch;
          if (selectedChallenges.includes(id)) selectedChallenges = selectedChallenges.filter((x) => x !== id);
          else selectedChallenges = [...selectedChallenges, id];
          renderCreateScreen();
        };
      });
    }

    const ngBox = document.getElementById("ng-plus-box");
    if (ngBox) {
      ngBox.style.display = state.meta.endings.length > 0 ? "flex" : "none";
      document.getElementById("ng-end-num").textContent = String(state.meta.endings.length);
    }

    const emb = document.getElementById("preview-emblem");
    if (emb && UF.getIdentityEmblemSvg) {
      emb.innerHTML = UF.getIdentityEmblemSvg("lobotomy_employee", 1);
    }
    refreshHeaderBadges();
  }

  document.getElementById("btn-rand-name").onclick = () => {
    AudioEngine?.playSfx("click");
    document.getElementById("input-name").value = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
  };

  document.getElementById("btn-reroll-origin").onclick = () => {
    AudioEngine?.playSfx("click");
    selectedOriginId = rollOriginId(selectedOriginId);
    renderProfileBuilder();
  };

  document.getElementById("btn-reroll-exp").onclick = () => {
    AudioEngine?.playSfx("click");
    selectedExpIds = rollExpIds();
    renderProfileBuilder();
  };

  document.getElementById("btn-reroll-all").onclick = () => {
    AudioEngine?.playSfx("knowledge");
    document.getElementById("input-name").value = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
    selectedOriginId = rollOriginId(selectedOriginId);
    selectedExpIds = rollExpIds();
    const attrs = ["fortitude", "prudence", "temperance", "justice"];
    selectedFocusAttr = attrs[Math.floor(Math.random() * attrs.length)];
    renderProfileBuilder();
  };

  document.getElementById("btn-start-game").onclick = () => {
    AudioEngine?.unlock();
    AudioEngine?.playSfx("knowledge");
    const name = document.getElementById("input-name").value;
    const ngSel = document.getElementById("select-ng-skill");
    const ngAttr = state.meta.endings.length > 0 && ngSel ? ngSel.value : null;
    state.reset(name, selectedEra, ngAttr, selectedChallenges, {
      originId: selectedOriginId,
      expIds: selectedExpIds,
      focusAttr: selectedFocusAttr
    });
    enterFacility();
  };

  document.getElementById("btn-restart").onclick = () => {
    AudioEngine?.playSfx("click");
    backToCreate();
  };

  // 快存 / 快读
  function doQuickSave() {
    if (!screenLobo.classList.contains("active")) return;
    localStorage.setItem(QS_KEY, JSON.stringify(state.snapshot()));
    if (btnQuickLoad) btnQuickLoad.disabled = false;
    AudioEngine?.playSfx("knowledge");
    const dNum = state.flags.lab?.day || 1;
    const cDay = D.getCorpDay ? D.getCorpDay(dNum) : (38 + dNum);
    notifyToast(`⚡ 已快速存档（Day ${cDay} · 第 ${dNum} 班）`);
  }
  function doQuickLoad() {
    const raw = localStorage.getItem(QS_KEY);
    if (!raw) return;
    try {
      const snap = JSON.parse(raw);
      if (state.restore(snap)) {
        enterFacility();
        AudioEngine?.playSfx("click");
        const dNum = snap.day || 1;
        const cDay = D.getCorpDay ? D.getCorpDay(dNum) : (38 + dNum);
        notifyToast(`⏪ 已读入快存（Day ${cDay} · 第 ${dNum} 班 · ${snap.savedAt}）`);
      }
    } catch {}
  }
  btnQuickSave.onclick = doQuickSave;
  btnQuickLoad.onclick = doQuickLoad;

  // 结局墙
  document.getElementById("btn-endings").onclick = () => {
    const ends = Object.values(UF.ENDINGS || {}).filter((e) => e.origin === L.origin);
    const reached = ends.filter((entry) => state.meta.endings.includes(entry.id));
    const cards = reached.map((entry) => `
      <div class="codex-card">
        <h4>${entry.title}</h4>
        <p>${entry.desc}</p>
      </div>
    `).join("");
    const remaining = ends.length - reached.length;
    const locked = remaining ? `<p class="codex-card">还有 ${remaining} 个结局未达成。</p>` : "";
    openModal(`🏆 结局墙（${reached.length}/${ends.length}）`, cards + locked);
  };

  function openMemoryGallery(selectedIndex) {
    const lab = state.flags.lab;
    const seen = new Set(state.meta.gallery);
    const seenGijinkas = new Set(lab?.unlockedGijinkas || []);
    const entries = new Map();
    for (const entry of D.GALLERY_CATALOG) {
      const observed = entry.abnoId && (seenGijinkas.has(entry.abnoId) || lab?.abnos?.[entry.abnoId]?.obsLevel >= 3);
      if (!seen.has(entry.img) && !observed) continue;
      entries.set(entry.img, { img: entry.img, title: entry.cgKey ? CG_NAMES[entry.cgKey] || "剧情片段" : entry.title });
    }
    for (const [key, scene] of Object.entries(D.EVENT_CGS)) {
      if (seen.has(scene.path) && !entries.has(scene.path)) {
        entries.set(scene.path, { img: scene.path, title: CG_NAMES[key] || "剧情片段" });
      }
    }
    for (const head of PORTRAITS) {
      for (const img of [head.img, head.smileImg, head.frownImg]) {
        if (img && seen.has(img)) entries.set(img, { img, title: head.name });
      }
    }
    for (const person of Object.values(D.COWORKERS)) {
      for (const img of Object.values(person.moods || {})) {
        if (img && seen.has(img) && !entries.has(img)) entries.set(img, { img, title: person.name });
      }
    }
    const gallery = [...entries.values()];
    const cards = gallery.map(({ img, title }, index) => `
      <button class="gallery-card" type="button" data-memory-index="${index}">
        <img src="${img}" alt="" loading="lazy">
        <span>${title}</span>
      </button>
    `).join("");
    openModal("记忆画廊", cards ? `<div class="gallery-grid">${cards}</div>` : '<p class="codex-card">亲历的画面会收录在这里。</p>');
    const buttons = modalBody.querySelectorAll("[data-memory-index]");
    (buttons[selectedIndex] || buttons[0] || document.getElementById("btn-close-modal")).focus();
    buttons.forEach((button) => {
      button.onclick = () => {
        const index = Number(button.dataset.memoryIndex);
        const { img, title } = gallery[index];
        openModal(title, `
          <img class="memory-full" src="${img}" alt="${title}">
          <button id="btn-back-to-memory" class="btn-secondary" type="button">返回画廊</button>
        `);
        document.getElementById("btn-back-to-memory").onclick = () => openMemoryGallery(index);
        document.getElementById("btn-back-to-memory").focus();
      };
    });
  }
  document.getElementById("btn-memory-gallery").onclick = () => openMemoryGallery();

  // 多槽位本地存档与 Base64 导入导出
  function openSaveManager() {
    let saves = {};
    try { saves = JSON.parse(localStorage.getItem(SLOTS_KEY) || "{}"); } catch {}
    const inGame = screenLobo.classList.contains("active");
    const slotsHtml = [1, 2, 3].map((idx) => {
      const data = saves[`slot_${idx}`];
      return `
        <div class="codex-card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h4>存档槽位 #${idx} ${data ? `· ${data.name}（第 ${data.day} 班）` : "（空）"}</h4>
            <p>${data ? `等级：${data.rank} ｜ HP ${data.hp}/${data.maxHp} ｜ SP ${data.san}/${data.maxSan} ｜ 保存于 ${data.savedAt}` : "尚未写入值班存档"}</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-accent btn-slot-save" data-slot="${idx}" ${inGame ? "" : "disabled"}>存入当前进度</button>
            <button class="btn-secondary btn-slot-load" data-slot="${idx}" ${data ? "" : "disabled"}>读取</button>
          </div>
        </div>
      `;
    }).join("");

    openModal("💾 独立存档管理与档案码", `
      ${slotsHtml}
      <div class="codex-card">
        <h4>📋 跨设备 Base64 档案码（导出 / 导入）</h4>
        <textarea id="txt-save-code" rows="3" style="width:100%;margin:8px 0;background:#070a0d;color:#d1fae5;border:1px solid rgba(148,163,184,0.3);border-radius:6px;padding:8px;font-family:monospace;font-size:11.5px;" placeholder="点击下方导出当前进度代码，或粘贴已备份的档案码..."></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="btn-export-code" class="btn-secondary" ${inGame ? "" : "disabled"}>导出当前存档码</button>
          <button id="btn-import-code" class="btn-accent">从存档码恢复并进入游戏</button>
        </div>
      </div>
    `);

    modalBody.querySelectorAll(".btn-slot-save").forEach((btn) => {
      btn.onclick = () => {
        saves[`slot_${btn.dataset.slot}`] = state.snapshot();
        localStorage.setItem(SLOTS_KEY, JSON.stringify(saves));
        AudioEngine?.playSfx("knowledge");
        openSaveManager();
      };
    });
    modalBody.querySelectorAll(".btn-slot-load").forEach((btn) => {
      btn.onclick = () => {
        const snap = saves[`slot_${btn.dataset.slot}`];
        if (snap && state.restore(snap)) {
          closeModal();
          enterFacility();
          AudioEngine?.playSfx("click");
          notifyToast(`✔ 已读取存档槽位 #${btn.dataset.slot}`);
        }
      };
    });
    document.getElementById("btn-export-code").onclick = () => {
      if (!inGame) return;
      const json = JSON.stringify(state.snapshot());
      document.getElementById("txt-save-code").value = btoa(unescape(encodeURIComponent(json)));
      AudioEngine?.playSfx("knowledge");
    };
    document.getElementById("btn-import-code").onclick = () => {
      try {
        const code = document.getElementById("txt-save-code").value.trim();
        const snap = JSON.parse(decodeURIComponent(escape(atob(code))));
        if (state.restore(snap)) {
          closeModal();
          enterFacility();
          AudioEngine?.playSfx("knowledge");
          notifyToast("✔ 档案码导入成功！");
        }
      } catch {
        notifyToast("⚠ 档案码格式无效或已损坏");
      }
    };
  }
  document.getElementById("btn-saveload").onclick = () => { AudioEngine?.playSfx("click"); openSaveManager(); };

  // 音频与留声机
  const btnAudio = document.getElementById("btn-audio");
  const inputVol = document.getElementById("input-vol");
  const syncNowPlaying = (meta) => {
    const shortName = meta?.name ? meta.name.split("·")[0].trim() : "";
    if (!shortName) return;
    const lbl = document.getElementById("jukebox-now-label");
    if (lbl) lbl.textContent = shortName;
    const loboLbl = document.getElementById("lobo-bgm-label");
    if (loboLbl) loboLbl.textContent = shortName;
  };
  AudioEngine?.onChange?.(syncNowPlaying);
  if (btnAudio) {
    const syncMute = () => { btnAudio.textContent = AudioEngine?.muted ? "🔇 静音" : "🔊 音乐: 开"; };
    syncMute();
    btnAudio.onclick = () => { AudioEngine?.unlock(); AudioEngine?.toggleMute(); syncMute(); };
  }
  if (inputVol) {
    inputVol.value = String(Math.round((AudioEngine?.volume ?? 0.45) * 100));
    inputVol.oninput = () => { AudioEngine?.unlock(); AudioEngine?.setVolume(Number(inputVol.value) / 100); };
  }

  let jukeboxNotice = "";
  const openJukebox = () => {
    AudioEngine?.unlock();
    const tracks = UF.BGM_TRACKS || [];
    const cur = AudioEngine?.getCurrentTrackMeta?.() || tracks[0];
    const isLocked = !!AudioEngine?.lockedTheme;
    const customMap = AudioEngine?.customSources || {};
    const mountedCount = Object.keys(customMap).length;
    const groups = Array.from(new Set(tracks.map((t) => t.group || "全部配乐")));

    const renderGroup = (grp) => {
      const rows = tracks.filter((t) => (t.group || "全部配乐") === grp).map((t) => {
        const playing = cur && cur.id === t.id;
        const bound = customMap[t.id];
        return `
          <div class="jukebox-track-card ${playing ? "playing" : ""}">
            <div>
              <div class="jt-title-row">
                <strong>${playing ? "▶ " : ""}${t.name}</strong>
                <span class="jt-source-pill ${bound ? "is-ost" : ""}">${bound ? `🎵 已载入：${bound.label}` : "🎹 内置多轨编曲"}</span>
              </div>
              <div class="jt-mood">${t.mood}</div>
              ${t.officialRef ? `<div class="jt-ref">对应官方原曲：<code>${t.officialRef}</code></div>` : ""}
            </div>
            <div class="jt-actions">
              <button class="btn-secondary btn-play-track" data-tid="${t.id}">${playing && isLocked ? "锁曲播放中" : "点播"}</button>
              <button class="btn-ghost btn-bind-file" data-tid="${t.id}">📁 绑原曲</button>
              ${bound ? `<button class="btn-ghost btn-unbind-track" data-tid="${t.id}">还原</button>` : ""}
            </div>
          </div>
        `;
      }).join("");
      return `<div class="jukebox-group"><div class="jukebox-group-title">${grp}</div>${rows}</div>`;
    };

    openModal(`📻 设施留声机 · 脑叶音乐厅（${tracks.length} 曲目）`, `
      <div class="jukebox-hero">
        <div>
          <div class="jh-kicker">NOW PLAYING · ${isLocked ? "手动锁定单曲" : "随收容危险度自动切歌"}</div>
          <div class="jh-title">${cur ? cur.name : "-"}</div>
          <div class="jh-sub">${cur ? cur.mood : ""}</div>
        </div>
        <button id="btn-bgm-auto" class="btn-accent" ${!isLocked ? "disabled" : ""}>恢复随剧情自动切歌</button>
      </div>
      <div class="jukebox-ost-bar">
        <div>
          <h4>💿 官方原曲（OST）一键挂载（已配对 ${mountedCount}/${tracks.length} 首）</h4>
          <p>支持批量选中正版《脑叶公司》OST 音频文件或目录，自动按文件名配对 First Warning、Neutral01 等曲槽。</p>
        </div>
        <div class="jukebox-ost-btns">
          <button id="btn-ost-batch" class="btn-accent">📂 批量导入音频文件</button>
          <button id="btn-ost-dir" class="btn-secondary">📁 选择 OST 文件夹</button>
          ${mountedCount > 0 ? `<button id="btn-ost-clear" class="btn-danger-ghost">清空挂载</button>` : ""}
        </div>
        ${jukeboxNotice ? `<div class="jukebox-notice">${jukeboxNotice}</div>` : ""}
      </div>
      ${groups.map(renderGroup).join("")}
    `);

    const pickFiles = ({ dir = false, trackId = null } = {}) => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "audio/*,.mp3,.ogg,.wav,.flac,.m4a";
      inp.multiple = !trackId;
      if (dir) inp.setAttribute("webkitdirectory", "");
      inp.onchange = async () => {
        if (!inp.files?.length) return;
        const res = await AudioEngine.bindLocalOstFiles(inp.files, trackId);
        jukeboxNotice = trackId ? "✔ 已挂载指定曲目！" : `✔ 成功自动匹配 ${res.matched} 首曲槽！`;
        openJukebox();
      };
      inp.click();
    };
    document.getElementById("btn-bgm-auto").onclick = () => {
      AudioEngine?.lockTrack(null);
      if (screenLobo.classList.contains("active")) UF.LobotomyUI?.render(state);
      syncNowPlaying(AudioEngine?.getCurrentTrackMeta?.());
      openJukebox();
    };
    document.getElementById("btn-ost-batch").onclick = () => pickFiles({ dir: false });
    document.getElementById("btn-ost-dir").onclick = () => pickFiles({ dir: true });
    const btnClear = document.getElementById("btn-ost-clear");
    if (btnClear) btnClear.onclick = async () => { await AudioEngine.clearAllCustomOst(); jukeboxNotice = "已清空全部本地挂载。"; openJukebox(); };
    modalBody.querySelectorAll(".btn-play-track").forEach((b) => {
      b.onclick = () => {
        AudioEngine?.lockTrack(b.dataset.tid);
        syncNowPlaying(AudioEngine?.getCurrentTrackMeta?.());
        openJukebox();
      };
    });
    modalBody.querySelectorAll(".btn-bind-file").forEach((b) => { b.onclick = () => pickFiles({ trackId: b.dataset.tid }); });
    modalBody.querySelectorAll(".btn-unbind-track").forEach((b) => { b.onclick = async () => { await AudioEngine.unbindTrack(b.dataset.tid); openJukebox(); }; });
  };
  UF.openJukebox = openJukebox;
  document.getElementById("btn-jukebox").onclick = openJukebox;

  // 动效切换与快捷键
  const btnMotion = document.getElementById("btn-motion-toggle");
  if (btnMotion && Feedback) {
    const syncMotion = () => { btnMotion.textContent = Feedback.getPrefs().reduceMotion ? "✨ 动效: 减震" : "✨ 动效: 完整"; };
    syncMotion();
    btnMotion.onclick = () => { Feedback.toggleReduceMotion(); syncMotion(); };
  }
  const btnToggleTools = document.getElementById("btn-toggle-tools");
  const topSecondary = document.getElementById("top-secondary");
  if (btnToggleTools && topSecondary) {
    btnToggleTools.onclick = () => {
      const open = topSecondary.classList.toggle("open");
      btnToggleTools.setAttribute("aria-expanded", String(open));
    };
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s")) {
      if (screenLobo.classList.contains("active")) { e.preventDefault(); doQuickSave(); }
    } else if (e.key === "F9") {
      if (localStorage.getItem(QS_KEY)) { e.preventDefault(); doQuickLoad(); }
    } else if (e.key === "Escape") {
      if (!modalBackdrop.classList.contains("hidden")) closeModal();
      else UF.LobotomyUI?.closeTopOverlay?.();
    }
  });

  // 动态封面 CG 舞台：鼠标 3D 视差 + 脑啡肽光粒漂浮动画
  (function initDynamicCover() {
    const stage = document.getElementById("dynamic-cover-stage");
    const layer = document.getElementById("cover-parallax-layer");
    const canvas = document.getElementById("cover-particles");
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = stage.clientWidth || 640;
      canvas.height = stage.clientHeight || 360;
    };
    resize();
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.1 + Math.random() * 2.4,
      vy: 0.00045 + Math.random() * 0.0009,
      vx: (Math.random() - 0.5) * 0.0003,
      tone: i % 5 === 0 ? "rgba(250, 204, 21, 0.72)" : i % 7 === 0 ? "rgba(248, 113, 113, 0.62)" : "rgba(74, 222, 128, 0.65)",
      phase: Math.random() * Math.PI * 2
    }));

    if (layer) {
      stage.addEventListener("mousemove", (e) => {
        if (Feedback?.getPrefs?.().reduceMotion) return;
        const rect = stage.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 14;
        const dy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 10;
        layer.style.transform = `scale(1.06) translate(${-dx}px, ${-dy}px)`;
      });
      stage.addEventListener("mouseleave", () => {
        layer.style.transform = "";
      });
    }

    const tick = (t) => {
      if (screenCreate.classList.contains("active") && !Feedback?.getPrefs?.().reduceMotion) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        motes.forEach((m) => {
          m.y -= m.vy;
          m.x += m.vx + Math.sin(t * 0.001 + m.phase) * 0.00025;
          if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
          if (m.x < 0) m.x = 1;
          if (m.x > 1) m.x = 0;
          ctx.beginPath();
          ctx.fillStyle = m.tone;
          ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  renderCreateScreen();
})();
