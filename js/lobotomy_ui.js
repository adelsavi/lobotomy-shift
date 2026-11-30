// 脑叶公司《Ⅰ级收容员工》专属独立控制台界面渲染与交互引擎
window.UF = window.UF || {};

window.UF.LobotomyUI = (() => {
  const D = window.UF.LobotomyData;
  const L = window.UF.Lobotomy;
  const PORTRAITS = window.UF.DEPARTMENT_PORTRAITS;

  let rootEl = null;
  let currentState = null;
  // 临时前端选中态：工坊当前正在给谁换装/训练；当前打算派谁、去哪个收容室；当前战斗选中目标
  let uiPrefs = {
    armoryTarget: "player",
    workModalAbnoId: null,
    workActorId: "player",
    workOvertime: false,
    combatDraft: {},
    inspectPerson: null, // 同事立绘查看器
    showGuideModal: false,
    guideSection: "loop", // loop | stats | ego
    showStabilizerModal: false,
    stabilizerResult: null,
    stabilizerTimer: null,
    stabilizerPos: 50,
    stabilizerDir: 1,
    showQuizModal: false,
    activeQuiz: null,
    quizFeedback: null,
    showManagerModal: false,
    managerReplyResult: null,
    latestLifeEpisode: null,
    showAchModal: false,
    achCat: "all",
    armoryFilter: "ALL",
    logFilter: "all",
    giftTargetId: "vespra",
    charSelectChoice: {},
    lastSeenAchCount: 0,
    shyMood: "happy",
    shyTimer: null,
    cgInspect: null, // { src, title }
    toast: null, // { msg, isBad }
    mobileRosterOpen: false, // 手机端默认收起左侧员工卡以首屏直达操作区
    mobileMenuOpen: false // 手机端底部悬浮快捷下拉/上拉菜单
  };

  function showToast(msg, isBad = true) {
    uiPrefs.toast = { msg, isBad };
  }

  function stopStabilizerAnim() {
    if (uiPrefs.stabilizerTimer) {
      clearInterval(uiPrefs.stabilizerTimer);
      uiPrefs.stabilizerTimer = null;
    }
  }

  function stopShyAnim() {
    if (uiPrefs.shyTimer) {
      clearInterval(uiPrefs.shyTimer);
      uiPrefs.shyTimer = null;
    }
  }

  function ensureRoot() {
    if (!rootEl) rootEl = document.getElementById("screen-lobotomy");
    return rootEl;
  }

  let lastPhase = null;
  let lastScrollSnap = { root: 0, main: 0, roster: 0, log: 0, modal: 0 };
  let pendingCombatFx = null;
  let pendingMobileScroll = null; // "main" | "roster" | "top" | null

  function formatCombatLogLine(line) {
    return String(line || "")
      .replace(/(物理|红伤|赤红|\bR\b)/g, '<span class="dmg-tag-R">$1</span>')
      .replace(/(精神|白伤|洁白|\bW\b)/g, '<span class="dmg-tag-W">$1</span>')
      .replace(/(侵蚀|黑伤|漆黑|\bB\b)/g, '<span class="dmg-tag-B">$1</span>')
      .replace(/(灵魂|苍白|\bP\b)/g, '<span class="dmg-tag-P">$1</span>');
  }

  function runWithCombatFx(state, lab, fn) {
    const cmb = lab.activeCombat;
    if (!cmb) return fn();
    const prevEnemies = {};
    (cmb.enemies || []).forEach((e) => {
      prevEnemies[e.uid] = { hp: e.hp, shield: e.shield || 0 };
    });
    const prevAllies = {};
    (cmb.allies || []).forEach((a) => {
      const obj = a.isPlayer ? lab.player : lab.squad[a.id];
      if (obj) prevAllies[a.id] = { hp: Math.round(obj.hp), sp: Math.round(obj.sp) };
    });
    const prevLogsLen = (cmb.logs || []).length;

    const result = fn();

    const hitEnemies = {};
    const enemyPops = {};
    let totalEnemyDmg = 0;
    let maxHit = 0;
    let brokeShield = false;
    (cmb.enemies || []).forEach((e) => {
      const p = prevEnemies[e.uid];
      if (!p) return;
      const dmg = Math.max(0, p.hp - e.hp);
      const sd = Math.max(0, p.shield - (e.shield || 0));
      if (dmg > 0 || sd > 0) {
        hitEnemies[e.uid] = true;
        totalEnemyDmg += dmg;
        if (dmg > maxHit) maxHit = dmg;
        if (sd > 0 && (e.shield || 0) === 0) brokeShield = true;
        const txt = dmg > 0 && sd > 0 ? `-${dmg} (破盾-${sd})` : dmg > 0 ? `-${dmg} HP` : `护盾 -${sd}`;
        enemyPops[e.uid] = { text: txt, tone: dmg >= 60 || e.hp <= 0 ? "gold" : "danger" };
      }
    });

    const hitAllies = {};
    const allyPops = {};
    let totalAllyLoss = 0;
    let totalAllyHeal = 0;
    (cmb.allies || []).forEach((a) => {
      const obj = a.isPlayer ? lab.player : lab.squad[a.id];
      const p = prevAllies[a.id];
      if (!obj || !p) return;
      const dHp = Math.round(obj.hp) - p.hp;
      const dSp = Math.round(obj.sp) - p.sp;
      if (dHp < 0 || dSp < -6) {
        hitAllies[a.id] = true;
        if (dHp < 0) totalAllyLoss += -dHp;
        allyPops[a.id] = {
          text: dHp < 0 ? `${dHp} HP${dSp < -4 ? ` / ${dSp} SP` : ""}` : `${dSp} SP`,
          tone: "danger"
        };
      } else if (dHp > 0 || dSp > 4) {
        totalAllyHeal += Math.max(0, dHp);
        allyPops[a.id] = {
          text: dHp > 0 ? `+${dHp} HP` : `+${dSp} SP`,
          tone: "good"
        };
      }
    });

    const newLogCount = Math.max(0, (cmb.logs || []).length - prevLogsLen);
    pendingCombatFx = {
      hitEnemies,
      enemyPops,
      hitAllies,
      allyPops,
      newLogCount,
      totalEnemyDmg,
      maxHit,
      brokeShield,
      totalAllyLoss,
      totalAllyHeal,
      victory: Boolean(cmb.victory),
      defeat: Boolean(cmb.defeat)
    };
    return result;
  }

  function render(state) {
    currentState = state;
    const el = ensureRoot();
    if (!el || !L.inside(state)) return;
    const lab = state.flags.lab;

    // 同步bgm与顶栏氛围
    updateLobotomyAudio(lab);

    // 清理过期的战斗草案默认动作
    if (lab.phase === "COMBAT" && lab.activeCombat) {
      ensureCombatDraft(lab);
    }

    if (!uiPrefs.showStabilizerModal) stopStabilizerAnim();
    if (lab.phase !== "FACILITY" || !lab.abnos?.shy_look?.unlocked) stopShyAnim();

    const achToasts = lab.pendingAchToasts || [];
    const totalOwnedAch = (window.UF.LobotomyAchievements?.getUnlockedIds(state) || []).length;
    if (totalOwnedAch > (uiPrefs.lastSeenAchCount || 0) && achToasts.length > 0) {
      window.UF.Feedback ? window.UF.Feedback.trigger("medium", { sfx: "achievement", flash: true, tone: "gold" }) : window.UF.AudioEngine?.playSfx("achievement");
    }
    uiPrefs.lastSeenAchCount = totalOwnedAch;

    if (lab.phase === "COMBAT" && lastPhase !== "COMBAT") {
      window.UF.Feedback?.trigger("large", { trauma: 0.65, tone: "danger" });
    }
    lastPhase = lab.phase;

    // 记录重绘前各滚动容器位置，消除整树 innerHTML 重写导致的瞬间跳回顶部痛点
    lastScrollSnap = {
      root: el.scrollTop,
      main: el.querySelector(".lobo-main-panel")?.scrollTop || 0,
      roster: el.querySelector(".lobo-left-roster")?.scrollTop || 0,
      log: el.querySelector(".lobo-log-list")?.scrollTop || 0,
      modal: el.querySelector(".lobo-modal-card, .lobo-modal-window")?.scrollTop || 0
    };

    const curCfg = (D.getDayConfig ? D.getDayConfig(lab.day) : D.DAYS_CONFIG[lab.day]) || D.DAYS_CONFIG[12];
    const curHead = PORTRAITS.find((p) => p.id === curCfg.deptHead) || PORTRAITS[1];
    const meltCells = Object.values(lab.abnos || {}).filter((a) => a.meltdown);
    const hasMelt = meltCells.length > 0;
    const meltNames = meltCells.map((a) => D.ABNORMALITIES[a.id]?.name || a.id).join("、");
    const warnTier = lab.phase === "COMBAT"
      ? ((lab.activeCombat?.enemies || []).some((e) => e.risk === "ALEPH") ? "THIRD" : (lab.activeCombat?.enemies || []).some((e) => e.risk === "WAW") ? "SECOND" : "FIRST")
      : (hasMelt ? (meltCells.length >= 2 || (lab.meltdownLevel || 0) >= 3 ? "SECOND" : "FIRST") : "");

    el.style.setProperty("--dept-color", curHead.color || "#4ac26b");
    el.className = `screen active lobo-shell ${lab.phase === "COMBAT" ? "lobo-alarm-state" : ""} ${hasMelt ? "lobo-melt-crisis" : ""} ${lab.player.sp <= 10 ? "lobo-low-sp" : ""}`;
    el.innerHTML = `
      ${warnTier ? `
        <div class="lobo-warning-ribbon tier-${warnTier.toLowerCase()}">
          <span>⚠ ${warnTier} WARNING // ${lab.phase === "COMBAT" ? "收容突破镇压战正在进行 — 严阵以待" : `逆卡巴拉熔毁红灯已锁定：【${meltNames}】 — 请优先派员处理`}</span>
          <em>TRUMPET LV.${warnTier === "THIRD" ? 3 : warnTier === "SECOND" ? 2 : 1}</em>
        </div>
      ` : ""}
      ${renderTopHud(state, lab)}
      ${uiPrefs.toast ? `
        <div class="lobo-toast-bar ${uiPrefs.toast.isBad ? "is-bad" : "is-ok"}">
          <span>${uiPrefs.toast.isBad ? "⚠ " : "✔ "}${uiPrefs.toast.msg}</span>
          <button id="btn-close-lobo-toast" class="ltb-close">&times;</button>
        </div>
      ` : ""}
      <div class="lobo-body-grid">
        ${renderLeftRoster(state, lab)}
        <section class="lobo-main-panel">
          ${renderMainContent(state, lab)}
        </section>
      </div>
      ${uiPrefs.workModalAbnoId ? renderWorkAssignModal(state, lab) : ""}
      ${renderMobileFloatingDock(state, lab)}
      ${uiPrefs.inspectPerson ? renderInspectPersonModal(state, lab) : ""}
      ${uiPrefs.showGuideModal ? renderGuideModal() : ""}
      ${uiPrefs.showStabilizerModal ? renderStabilizerModal(state, lab) : ""}
      ${uiPrefs.showQuizModal ? renderQuizModal(state, lab) : ""}
      ${uiPrefs.showManagerModal ? renderManagerCommModal(state, lab) : ""}
      ${lab.activeCorridorEvent && lab.phase === "FACILITY" ? renderCorridorEncounterModal(lab) : ""}
      ${uiPrefs.showAchModal ? renderAchievementsModal(state, lab) : ""}
      ${(lab.pendingGijinkaPopups || []).length > 0 ? renderGijinkaUnlockModal(state, lab) : ""}
      ${uiPrefs.cgInspect ? `
        <div class="lobo-modal-overlay" id="lobo-cg-inspect-bg">
          <div class="lobo-modal-card cg-inspect-card">
            <div class="lm-head">
              <h3>${uiPrefs.cgInspect.title || "剧情事件 CG"}</h3>
              <button id="btn-close-cg-inspect" class="lm-close">&times;</button>
            </div>
            <div style="text-align:center;">
              <img src="${uiPrefs.cgInspect.src}" alt="${uiPrefs.cgInspect.title || "剧情CG"}" class="cg-inspect-img" />
            </div>
          </div>
        </div>
      ` : ""}
      ${achToasts.length ? `
        <div class="lobo-ach-toast-stack" role="status" aria-live="polite">
          ${achToasts.map((at, idx) => `
            <div class="lobo-ach-toast risk-${(at.risk || "ZAYIN").toLowerCase()}">
              <div class="lat-icon">${at.icon}</div>
              <div class="lat-txt">
                <div class="lat-kicker">成就已解锁 · ${at.risk}</div>
                <strong>${at.title}</strong>
                <span>${at.subtitle}</span>
              </div>
              <button class="lat-close" data-dismiss-ach="${idx}" title="关闭">&times;</button>
            </div>
          `).join("")}
        </div>
      ` : ""}
    `;

    bindEvents(el, state, lab);
  }

  function updateLobotomyAudio(lab) {
    const AudioEngine = window.UF.AudioEngine || window.UF.Audio;
    if (!AudioEngine) return;
    if (lab.phase === "COMBAT") {
      const enemies = lab.activeCombat?.enemies || [];
      const hasAleph = lab.day === 10 || enemies.some((e) => e.risk === "ALEPH");
      const hasWaw = enemies.some((e) => e.risk === "WAW");
      const isBossRush = enemies.some((e) => /red|crimson|dusk/i.test(e.id || ""));
      if (hasAleph) AudioEngine.setTheme("lab_third_warning");
      else if (hasWaw) AudioEngine.setTheme(isBossRush ? "lab_breach_boss" : "lab_second_warning");
      else AudioEngine.setTheme("lab_first_warning");
    } else if (lab.phase === "ENDING") {
      const isWin = lab.endingResult && !/loss|replacement/i.test(lab.endingResult.id || "");
      AudioEngine.setTheme(isWin ? "lab_dawn_seed" : "sweeper");
    } else if (lab.phase === "REST" || (lab.currentScene?.id && lab.currentScene.id.startsWith("rest_"))) {
      AudioEngine.setTheme("lab_sephirah_chill");
    } else if (lab.phase === "STORY") {
      AudioEngine.setTheme("lab_story");
    } else if (lab.phase === "WORK_STEP") {
      const ab = lab.activeWork ? D.ABNORMALITIES[lab.activeWork.abnoId] : null;
      if (ab && (ab.risk === "ALEPH" || ab.risk === "WAW")) AudioEngine.setTheme("lab_core_alert");
      else AudioEngine.setTheme(lab.day >= 5 ? "lab_neutral_2" : "lab_neutral_1");
    } else {
      const hasMeltdown = Object.values(lab.abnos || {}).some((a) => a.meltdown);
      if (hasMeltdown || lab.meltdownLevel >= 2) AudioEngine.setTheme("lab_core_alert");
      else if (lab.activeTab === "patrol") AudioEngine.setTheme("lab_sephirah_chill");
      else AudioEngine.setTheme(lab.day >= 5 ? "lab_neutral_2" : "lab_neutral_1");
    }
  }

  function renderTopHud(state, lab) {
    const cfg = (D.getDayConfig ? D.getDayConfig(lab.day) : D.DAYS_CONFIG[lab.day]) || D.DAYS_CONFIG[12];
    const head = PORTRAITS.find((p) => p.id === cfg.deptHead) || PORTRAITS[1];
    const qPct = Math.min(100, Math.round((lab.quota / lab.quotaTarget) * 100));
    const quotaMet = lab.quota >= lab.quotaTarget;
    const canSwitchTabs = lab.phase === "FACILITY";
    const recruitedCws = Object.values(lab.squad || {}).filter((c) => c.recruited !== false);
    const aliveCount = recruitedCws.filter((c) => c.status === "alive").length;
    const totalSquadCount = recruitedCws.length || 2;
    const slotsUsed = lab.workSlotsUsed || 0;
    const slotsMax = lab.workSlotsMax || 6;
    const slotsLeft = Math.max(0, slotsMax - slotsUsed);
    const quizLeft = Math.max(0, 2 - (lab.dailyQuizzesUsed ?? (lab.quizDoneToday ? 2 : 0)));
    const peekLeft = Math.max(0, 2 - (lab.cameraPeeksToday || 0));

    const chBadges = (lab.challenges || []).map((cid) => {
      const def = (D.CHALLENGE_PROTOCOLS || []).find((c) => c.id === cid);
      return def ? `<span class="lobo-ch-pill" title="${def.desc}">${def.name}</span>` : "";
    }).join("");

    return `
      <header class="lobo-hud-shell" style="--dept-color:${head.color};">
        <div class="lobo-cam-strip">
          <span class="rec-dot">● REC</span>
          <span>CAM // ${cfg.department.toUpperCase()} · OBSERVATION FEED</span>
          <span class="cam-spacer"></span>
          ${chBadges}
        </div>
        <div class="lobo-hud-bar">
          <div class="lobo-hud-day">
            <div class="lobo-day-badge">DAY ${D.getCorpDay ? D.getCorpDay(lab.day) : 38 + lab.day}${lab.endlessMode ? " ♾" : " / 50"}${(lab.rewindsUsed || 0) > 0 ? `<em class="rewind-chip" title="主管已按下回溯键次数">⏪${lab.rewindsUsed}</em>` : ""}</div>
            <div>
              <div class="lobo-day-title">${cfg.title}</div>
              <div class="lobo-dept-sub" style="color:${head.color};">第 ${lab.day}/12 班 · 直属主管：${cfg.department} · ${cfg.ordealName}</div>
              ${(() => {
                const dp = L.getDeptPerk ? L.getDeptPerk(lab) : (D.getDepartmentPerk ? D.getDepartmentPerk(cfg.deptHead) : null);
                return dp ? `<div class="dept-perk-line">🏛 ${dp.name}：${dp.desc}</div>` : "";
              })()}
            </div>
          </div>

          <div class="lobo-hud-meters">
            <div class="lobo-meter-box">
              <div class="lobo-meter-head">
                <span>⚡ 今日能源配额 (PE-BOX)</span>
                <strong class="${quotaMet ? "text-green-glow" : ""}">${lab.quota} / ${lab.quotaTarget}</strong>
              </div>
              <div class="lobo-bar-track"><div class="lobo-bar-fill fill-green" style="width:${qPct}%"></div></div>
            </div>
            <div class="lobo-meter-box compact">
              <div class="lobo-meter-head">
                <span>⏳ 班次行动槽</span>
                <strong class="${slotsLeft === 0 ? "text-amber-warn" : ""}">${slotsLeft}/${slotsMax}${lab.overtimeUsed ? " (已加班)" : ""}</strong>
              </div>
              <div class="lobo-bar-track"><div class="lobo-bar-fill fill-amber" style="width:${Math.round((slotsLeft / Math.max(1, slotsMax)) * 100)}%"></div></div>
            </div>
            ${(() => {
              const meltCnt = Object.values(lab.abnos || {}).filter((a) => a.meltdown).length;
              const mg = lab.meltdownGauge || 0;
              const meltLimit = (L.getDeptPerk ? L.getDeptPerk(lab).meltLimit : 2) || 2;
              const mPct = meltCnt > 0 ? 100 : Math.min(100, Math.round((mg / meltLimit) * 100));
              return `
                <div class="lobo-meter-box compact ${meltCnt > 0 ? "melt-critical" : mg >= 1 ? "melt-primed" : ""}" title="每次收容作业会推高逆卡巴拉波动；蓄满 ${meltLimit} 格将触发随机收容室红灯熔毁！可用【稳压校准】或【地下管道井】消警">
                  <div class="lobo-meter-head">
                    <span>☢ 逆卡巴拉熔毁计</span>
                    <strong class="${meltCnt > 0 ? "text-red-warn" : ""}">Lv.${lab.meltdownLevel || 0} · ${meltCnt > 0 ? `${meltCnt}室报警` : `${mg}/${meltLimit}`}</strong>
                  </div>
                  <div class="lobo-bar-track"><div class="lobo-bar-fill fill-qliphoth ${meltCnt > 0 || mg >= 1 ? "is-pulsing" : ""}" style="width:${Math.max(12, mPct)}%"></div></div>
                </div>
              `;
            })()}
            <div class="lobo-pe-bank" title="可用于锻造 E.G.O 装备、强化员工属性、买补给与解密异想体档案">
              <span>库藏能源</span>
              <strong>${lab.peBank} PE</strong>
            </div>
          </div>

          <div class="lobo-hud-right-acts">
            <button id="btn-lobo-jukebox" class="lobo-btn-jukebox" title="打开留声机切换曲目或导入官方原曲 OST">🎵 <span id="lobo-bgm-label">${(window.UF.AudioEngine?.getCurrentTrackMeta()?.name || "白班配乐").split("·")[0].trim()}</span></button>
            <button id="btn-open-lobo-ach" class="lobo-btn-ach" title="查看《脑叶公司》长线专属趣味成就勋章墙">🏆 成就 (${(window.UF.LobotomyAchievements?.getUnlockedIds(state) || []).length}/${(window.UF.LobotomyAchievements?.LIST || []).length})</button>
            <button id="btn-lobo-guide" class="lobo-btn-guide" title="查看游戏基础教程、四维属性与 E.G.O 装备抗性说明">❓ 教程与数值</button>
            ${canSwitchTabs ? `
              <button id="btn-lobo-endday" class="lobo-btn-endday ${quotaMet ? "ready" : ""}" ${!quotaMet ? "disabled title='请先收集满今日配额 PE-BOX'" : ""}>
                ${quotaMet ? (cfg.ordeal && !lab.ordealTriggeredToday ? "🚨 迎战考验 & 收班" : "🌙 完成指标 · 收班") : `还差 ${lab.quotaTarget - lab.quota} PE`}
              </button>
            ` : `
              <div class="lobo-phase-pill">${lab.phase === "COMBAT" ? "🚨 紧急镇压战况" : lab.phase === "WORK_STEP" ? "🔬 收容室实时作业" : lab.phase === "ENDING" ? "📜 终局归宿" : "🎬 控制部剧情演进"}</div>
            `}
          </div>
        </div>

        ${canSwitchTabs ? `
          <nav class="lobo-nav-ribbon" aria-label="控制台功能区">
            <button class="lobo-tab-btn ${lab.activeTab === "facility" ? "active" : ""}" data-tab="facility">🏢 收容与工具</button>
            <button class="lobo-tab-btn ${lab.activeTab === "squad" ? "active" : ""}" data-tab="squad">👥 同事与安吉拉 (${aliveCount}/${totalSquadCount})</button>
            <button class="lobo-tab-btn ${lab.activeTab === "patrol" ? "active" : ""}" data-tab="patrol">☕ 巡检工单 (${lab.patrolAp ?? 0})</button>
            <button class="lobo-tab-btn ${lab.activeTab === "armory" ? "active" : ""}" data-tab="armory">⚡ E.G.O 与补给</button>
            <button class="lobo-tab-btn ${lab.activeTab === "codex" ? "active" : ""}" data-tab="codex">🏛 收容档案</button>
            <span class="lobo-ribbon-spacer"></span>
            <button id="btn-open-manager-comm" class="lobo-mini-act ${L.getAvailableManagerComm?.(lab) ? "has-new" : ""}" title="接听玻璃后主管(X)的加密单向直连">📡 主管频道${L.getAvailableManagerComm?.(lab) ? "●" : ""}</button>
            <button id="btn-open-stabilizer" class="lobo-mini-act ${lab.stabilizerUsedToday ? "done" : ""}" title="交互小游戏：手动校准逆卡巴拉共振指针">🎛 稳压校准</button>
            <button id="btn-open-quiz" class="lobo-mini-act ${quizLeft === 0 ? "done" : ""}" title="控制部趣味问答与常识考核（每日可领2次奖励）">📝 有奖问答(${quizLeft})</button>
            <button id="btn-observe-camera" class="lobo-mini-act eye ${peekLeft === 0 ? "done" : ""}" title="抬头望向主管(X)与安吉拉背后的单向摄像头（每日 2 次有效收益）">👁 偷瞄主管(${peekLeft})</button>
            <button id="btn-dont-touch" class="lobo-mini-act danger-btn ${lab.dontTouchExplodedToday ? "done" : ""}" title="O-05-47 神秘红色开关——连按三次必全室越狱（每班限引爆 1 次）">${lab.dontTouchExplodedToday ? "🔒 已封盖" : "🔴 别碰我"}</button>
          </nav>
        ` : ""}
      </header>
    `;
  }

  function renderLeftRoster(state, lab) {
    const p = lab.player;
    const pGrade = D.getAgentGrade(p.attrs);
    const promotedNum = lab.promotedTier || 1;
    const promoTier = D.PROMOTION_TIERS[promotedNum] || D.PROMOTION_TIERS[1];
    const pendingPromo = L.getPendingPromotion ? L.getPendingPromotion(lab) : null;
    const nextTierDef = D.PROMOTION_TIERS[Math.min(5, promotedNum + 1)];
    const prevReq = promoTier.reqAvg || 0;
    const nextReq = nextTierDef.reqAvg || 72;
    const promoPct = promotedNum >= 5 ? 100 : Math.max(0, Math.min(100, Math.round(((pGrade.avg - prevReq) / Math.max(1, nextReq - prevReq)) * 100)));
    const pWeap = D.EGO_WEAPONS[p.weapon] || D.EGO_WEAPONS.ego_w_baton;
    const pSuit = D.EGO_SUITS[p.suit] || D.EGO_SUITS.ego_s_standard;

    const attrBadge = (key, label, hint) => {
      const val = p.attrs[key] || 20;
      const r = D.getAttrRank(val);
      return `
        <div class="lobo-attr-chip" title="${hint}">
          <div class="attr-top-row"><span class="attr-n">${label}</span><em>${r.roman}</em></div>
          <div class="attr-bot-row"><strong>${val}</strong><span class="attr-sub">${hint}</span></div>
        </div>
      `;
    };

    const resBadges = Object.entries(pSuit.res).map(([k, v]) => {
      const dm = D.DAMAGE_TYPES[k];
      const cls = v <= 0.6 ? "res-great" : v >= 1.4 ? "res-weak" : "";
      return `<span class="lobo-res-tag ${cls}" style="border-color:${dm.color};color:${dm.color};">${dm.short} ${v}</span>`;
    }).join("");

    const recruitedCws = Object.values(lab.squad || {}).filter((c) => c.recruited !== false);
    const aliveCount = recruitedCws.filter((c) => c.status === "alive").length;
    const totalSquadCount = recruitedCws.length || 2;

    const aceRank = D.getAceRank ? D.getAceRank(lab.managerTrust || 0, promotedNum) : { tag: "员工", color: "#94a3b8" };
    const dblRate = p.attrs.justice >= 52 ? Math.min(35, Math.round((p.attrs.justice - 40) * 0.8)) : 0;
    const critBoxRate = Math.round((p.attrs.temperance / 200) * 100);
    const fortShieldPct = Math.min(20, Math.max(0, Math.round((p.attrs.fortitude - 20) * 0.28)));
    const playerOriginDef = lab.profile?.originId ? (D.PLAYER_ORIGINS || []).find((o) => o.id === lab.profile.originId) : null;

    return `
      <aside class="lobo-left-panel ${uiPrefs.mobileRosterOpen ? "mobile-expanded" : ""}">
        <div class="lobo-mobile-roster-bar">
          <div class="lmr-summary">
            <strong>${state.name}</strong>
            <span class="lmr-badge">${promoTier.roman}级</span>
            <span class="lmr-vit">♥ ${Math.round(p.hp)}/${p.maxHp}</span>
            <span class="lmr-sp">🧠 ${Math.round(p.sp)}/${p.maxSp}</span>
            <span class="lmr-attrs">勇${p.attrs.fortitude} 谨${p.attrs.prudence} 自${p.attrs.temperance} 正${p.attrs.justice}</span>
          </div>
          <div class="lmr-actions">
            ${pendingPromo && lab.phase === "FACILITY" ? `<button type="button" id="btn-mobile-promote" class="lmr-promo-pill">🌟 晋升</button>` : ""}
            <button type="button" id="btn-toggle-mobile-roster" class="lmr-toggle-btn">${uiPrefs.mobileRosterOpen ? "收起 ▲" : "属性/装备 ▾"}</button>
          </div>
        </div>
        <div class="lobo-player-card">
          <div class="lp-head">
            <div class="lp-identity-wrap">
              <div class="pc-emblem-box lobo-tier-${promotedNum}">${window.UF.getIdentityEmblemSvg ? window.UF.getIdentityEmblemSvg("lobotomy_employee", promotedNum) : ""}</div>
              <div>
                <span class="lp-grade">员工等级 ${promoTier.roman} · ${promoTier.title}</span>
                <h3>${state.name}</h3>
                ${playerOriginDef ? `<div style="font-size:11px;color:#86efac;margin-top:1px;">🧬 ${playerOriginDef.name}</div>` : ""}
              </div>
            </div>
            <span class="lp-code">ID #01-${lab.day}</span>
          </div>
          <div class="lp-ace-strip" style="border-color:${aceRank.color};">
            <strong style="color:${aceRank.color};">${aceRank.tag}</strong>
            <span>主管信赖 ${lab.managerTrust || 0}</span>
          </div>
          ${pendingPromo && lab.phase === "FACILITY" ? `
            <button id="btn-lobo-promote" class="promo-ready-btn">
              🌟 晋升达标！点击开启【${D.PROMOTION_TIERS[pendingPromo].roman}级】部长共鸣考核 →
            </button>
          ` : `
            <div class="promo-prog-box">
              <div class="promo-prog-head">
                <span>${promotedNum >= 5 ? "✦ 已达人类五阶极限" : `晋升【${nextTierDef.roman}级】四维均值`}</span>
                <strong>${promotedNum >= 5 ? `${pGrade.avg}` : `${pGrade.avg} / ${nextReq}`}</strong>
              </div>
              <div class="mini-track"><div class="mini-fill fill-amber" style="width:${promoPct}%"></div></div>
            </div>
          `}
          <div class="lp-vitals">
            <div class="cw-bar-row"><span>生命 HP ${Math.round(p.hp)}/${p.maxHp}</span><div class="mini-track tall"><div class="mini-fill fill-red" style="width:${Math.round((p.hp / p.maxHp) * 100)}%"></div></div></div>
            <div class="cw-bar-row"><span>精神 SP ${Math.round(p.sp)}/${p.maxSp}</span><div class="mini-track tall"><div class="mini-fill fill-blue" style="width:${Math.round((p.sp / p.maxSp) * 100)}%"></div></div></div>
          </div>
          <div class="lobo-attr-grid">
            ${attrBadge("fortitude", "勇气", "红减伤 · 本能")}
            ${attrBadge("prudence", "谨慎", "医护增效 · 洞察")}
            ${attrBadge("temperance", "自律", "爆箱率 · 沟通")}
            ${attrBadge("justice", "正义", "二连斩 · 压迫")}
          </div>
          <div class="lp-stat-live">
            <span>⚔ 正义二连 ${dblRate}%</span>
            <span>💎 爆箱率 ${critBoxRate}%</span>
            <span>🛡 勇武减伤 ${fortShieldPct}%</span>
          </div>
          <div class="lp-gear-box">
            <div class="lp-gear-line"><span class="g-pill weap">武器</span><strong>${pWeap.name}</strong> <em>(${pWeap.minDmg}-${pWeap.maxDmg} ${D.DAMAGE_TYPES[pWeap.dmgType].short})</em></div>
            <div class="lp-gear-line"><span class="g-pill suit">护甲</span><strong>${pSuit.name}</strong></div>
            <div class="lp-res-row">${resBadges}</div>
            <div class="lp-res-hint">抗性系数越小越耐打（0.4=减伤60%，2.0=双倍弱点）</div>
            ${p.gifts.length ? `<div class="lp-gifts"><span class="g-pill gift">饰品</span> ${p.gifts.map((gid) => D.EGO_GIFTS[gid]?.name).join(" · ")}</div>` : ""}
            ${(lab.perks || []).length ? `<div class="lp-perks">${(lab.perks || []).map((pk) => {
              const num = Number(pk.replace("perk_tier", ""));
              const t = D.PROMOTION_TIERS[num];
              return t ? `<div class="promo-perk-pill" title="${t.perkDesc}">✦ ${t.perkName}</div>` : "";
            }).join("")}</div>` : ""}
          </div>
        </div>

        <div class="lp-quick-links">
          ${lab.phase === "FACILITY" ? `
            <button class="lp-nav-btn" data-tab="squad">
              <span>👥 同组同事档案与实时状态</span>
              <strong>${aliveCount}/${totalSquadCount} 存活 →</strong>
            </button>
          ` : ""}
          <button class="lp-nav-btn secondary" id="btn-open-guide-left">
            <span>📖 属性 / E.G.O 装备与新人教程</span>
            <strong>查看 →</strong>
          </button>
        </div>
      </aside>
    `;
  }

  // 手机端常驻底部悬浮导航栏与可展开快捷菜单（仅 <= 980px 渲染样式可见）
  function renderMobileFloatingDock(state, lab) {
    const cfg = (D.getDayConfig ? D.getDayConfig(lab.day) : D.DAYS_CONFIG[lab.day]) || D.DAYS_CONFIG[12];
    const canSwitchTabs = lab.phase === "FACILITY";
    const recruitedCws = Object.values(lab.squad || {}).filter((c) => c.recruited !== false);
    const aliveCount = recruitedCws.filter((c) => c.status === "alive").length;
    const totalSquadCount = recruitedCws.length || 2;
    const quotaMet = lab.quota >= lab.quotaTarget;
    const slotsLeft = Math.max(0, (lab.workSlotsMax || 6) - (lab.workSlotsUsed || 0));
    const slotsMax = lab.workSlotsMax || 6;
    const meltCnt = Object.values(lab.abnos || {}).filter((a) => a.meltdown).length;
    const mg = lab.meltdownGauge || 0;
    const meltLimit = (L.getDeptPerk ? L.getDeptPerk(lab).meltLimit : 2) || 2;
    const quizLeft = Math.max(0, 2 - (lab.dailyQuizzesUsed ?? (lab.quizDoneToday ? 2 : 0)));
    const peekLeft = Math.max(0, 2 - (lab.cameraPeeksToday || 0));
    const hasNewComm = Boolean(L.getAvailableManagerComm?.(lab));
    const hasAlertDot = hasNewComm || meltCnt > 0 || quotaMet;
    const corpDay = D.getCorpDay ? D.getCorpDay(lab.day) : 38 + lab.day;
    const sandwichCount = lab.combatTools?.sandwich || 0;
    const ampouleCount = lab.combatTools?.ampoule || 0;
    const canQuickload = Boolean(window.localStorage?.getItem("lobotomy_shift_qs_v1"));

    const drawerHtml = uiPrefs.mobileMenuOpen ? `
      <div class="lobo-mobile-drawer-backdrop" id="lobo-mobile-drawer-bg">
        <div class="lobo-mobile-drawer" role="dialog" aria-label="移动端快捷悬浮菜单">
          <div class="lmd-head">
            <div class="lmd-status">
              <strong>DAY ${corpDay} · ${cfg.department}</strong>
              <span>⚡ 配额 ${lab.quota}/${lab.quotaTarget} · ⏳ 槽 ${slotsLeft}/${slotsMax} · 🔋 ${lab.peBank} PE · ☢ ${meltCnt > 0 ? `${meltCnt}室报警` : `${mg}/${meltLimit}`}</span>
            </div>
            <button type="button" id="btn-close-mobile-menu" class="lm-close" aria-label="关闭菜单">&times;</button>
          </div>
          ${canSwitchTabs ? `
            <button type="button" id="btn-dock-endday" class="lmd-endday-btn ${quotaMet ? "ready" : ""}" ${!quotaMet ? "disabled" : ""}>
              ${quotaMet ? (cfg.ordeal && !lab.ordealTriggeredToday ? "🚨 指标已满 · 迎战考验 & 收班" : "🌙 完成今日指标 · 立即收班") : `⚡ 能源未满（还差 ${lab.quotaTarget - lab.quota} PE 才可收班）`}
            </button>
            <div class="lmd-section-title">设施高频操作</div>
            <div class="lmd-grid">
              <button type="button" class="lmd-btn ${lab.activeTab === "codex" ? "active" : ""}" data-dock-tab="codex">🏛 收容档案图鉴</button>
              <button type="button" class="lmd-btn ${hasNewComm ? "alert" : ""}" data-dock-proxy="#btn-open-manager-comm">📡 主管频道${hasNewComm ? " ●" : ""}</button>
              <button type="button" class="lmd-btn ${lab.stabilizerUsedToday ? "done" : ""}" data-dock-proxy="#btn-open-stabilizer">🎛 稳压校准</button>
              <button type="button" class="lmd-btn ${quizLeft === 0 ? "done" : ""}" data-dock-proxy="#btn-open-quiz">📝 有奖问答(${quizLeft})</button>
              <button type="button" class="lmd-btn ${peekLeft === 0 ? "done" : ""}" data-dock-proxy="#btn-observe-camera">👁 偷瞄主管(${peekLeft})</button>
              <button type="button" class="lmd-btn danger ${lab.dontTouchExplodedToday ? "done" : ""}" data-dock-proxy="#btn-dont-touch">${lab.dontTouchExplodedToday ? "🔒 按钮已封盖" : "🔴 别碰我"}</button>
              <button type="button" class="lmd-btn" data-dock-sandwich="1" ${sandwichCount <= 0 ? "disabled" : ""}>🥪 吃三明治 (${sandwichCount})</button>
              <button type="button" class="lmd-btn" data-dock-blackbox="1">🎲 盲盒机 (8 PE · 药×${ampouleCount})</button>
            </div>
          ` : ""}
          <div class="lmd-section-title">系统与快捷定位</div>
          <div class="lmd-grid">
            <button type="button" class="lmd-btn" data-dock-global="#btn-quicksave">⚡ 快速存档</button>
            <button type="button" class="lmd-btn" data-dock-global="#btn-quickload" ${!canQuickload ? "disabled" : ""}>⏪ 快速读档</button>
            <button type="button" class="lmd-btn" data-dock-roster="1">👤 查看员工与装备</button>
            <button type="button" class="lmd-btn" data-dock-global="#btn-saveload">💾 存档码管理</button>
            <button type="button" class="lmd-btn" data-dock-proxy="#btn-lobo-guide">❓ 教程与数值</button>
            <button type="button" class="lmd-btn" data-dock-proxy="#btn-open-lobo-ach">🏆 脑叶成就墙</button>
            <button type="button" class="lmd-btn" data-dock-proxy="#btn-lobo-jukebox">🎵 留声机配乐</button>
            <button type="button" class="lmd-btn" data-dock-top="1">⬆ 回到顶部看板</button>
          </div>
        </div>
      </div>
    ` : "";

    if (!canSwitchTabs) {
      return `
        ${drawerHtml}
        <div class="lobo-mobile-dock is-compact">
          <div class="lmdk-pill-row">
            <button type="button" class="lmdk-pill" data-dock-roster="1">👤 员工状态</button>
            <button type="button" class="lmdk-pill" data-dock-global="#btn-quicksave">⚡ 快存</button>
            <button type="button" class="lmdk-pill" data-dock-top="1">⬆ 顶部</button>
            <button type="button" id="btn-toggle-mobile-menu" class="lmdk-pill primary ${uiPrefs.mobileMenuOpen ? "open" : ""}">☰ 菜单</button>
          </div>
        </div>
      `;
    }

    return `
      ${drawerHtml}
      <div class="lobo-mobile-dock" role="navigation" aria-label="手机端快捷悬浮导航">
        <div class="lmdk-telemetry">
          <span>⚡ <b>${lab.quota}/${lab.quotaTarget}</b></span>
          <span>⏳ 槽 <b>${slotsLeft}/${slotsMax}</b></span>
          <span>🔋 <b>${lab.peBank} PE</b></span>
          <span class="${meltCnt > 0 ? "is-alert" : ""}">☢ <b>${meltCnt > 0 ? `${meltCnt}警` : `${mg}/${meltLimit}`}</b></span>
        </div>
        <div class="lmdk-nav-row">
          <button type="button" class="lmdk-btn ${lab.activeTab === "facility" ? "active" : ""}" data-dock-tab="facility">
            <span class="lmdk-ico">🏢</span><span>收容</span>
          </button>
          <button type="button" class="lmdk-btn ${lab.activeTab === "squad" ? "active" : ""}" data-dock-tab="squad">
            <span class="lmdk-ico">👥</span><span>同事 ${aliveCount}/${totalSquadCount}</span>
          </button>
          <button type="button" class="lmdk-btn ${lab.activeTab === "patrol" ? "active" : ""}" data-dock-tab="patrol">
            <span class="lmdk-ico">☕</span><span>巡检(${lab.patrolAp ?? 0})</span>
          </button>
          <button type="button" class="lmdk-btn ${lab.activeTab === "armory" ? "active" : ""}" data-dock-tab="armory">
            <span class="lmdk-ico">⚡</span><span>补给</span>
          </button>
          <button type="button" id="btn-toggle-mobile-menu" class="lmdk-btn menu-btn ${quotaMet ? "ready" : ""} ${uiPrefs.mobileMenuOpen ? "active" : ""}">
            <span class="lmdk-ico">${quotaMet ? "🌙" : "☰"}</span><span>${quotaMet ? "收班" : "菜单"}</span>
            ${hasAlertDot ? `<i class="lmdk-dot"></i>` : ""}
          </button>
        </div>
      </div>
    `;
  }

  function renderMainContent(state, lab) {
    if (lab.phase === "STORY" || lab.phase === "ENDING") return renderStoryView(state, lab);
    if (lab.phase === "WORK_STEP") return renderWorkStepView(state, lab);
    if (lab.phase === "COMBAT") return renderCombatView(state, lab);

    // FACILITY 阶段下的标签页
    if (lab.activeTab === "squad") return renderSquadView(state, lab);
    if (lab.activeTab === "patrol") return renderPatrolView(state, lab);
    if (lab.activeTab === "armory") return renderArmoryView(state, lab);
    if (lab.activeTab === "codex") return renderCodexView(state, lab);
    return renderFacilityBoard(state, lab);
  }

  // 1. 剧场与结局视觉舞台
  function renderStoryView(state, lab) {
    const sc = lab.currentScene;
    if (!sc) return "";
    const isCg = Boolean(sc.isCg && sc.scene);
    if (isCg) state.unlockGallery?.(sc.scene);

    let portraitHtml = "";
    if (sc.speakerType === "sephirot") {
      const head = PORTRAITS.find((p) => p.id === sc.speakerId);
      if (head) {
        const moodSrc = (sc.speakerMood === "smile" && head.smileImg) ? head.smileImg
          : (sc.speakerMood === "frown" && head.frownImg) ? head.frownImg : head.img;
        state.unlockGallery?.(moodSrc);
        portraitHtml = `
          <div class="lobo-vn-portrait sephirot-mode ${isCg ? "is-cg-mini" : ""}">
            <img src="${moodSrc}" alt="${head.name}" onerror="this.onerror=null;this.src='${head.fallbackImg || ""}';" />
            <div class="vn-p-tag" style="border-color:${head.color};">${sc.speakerName}</div>
          </div>
        `;
      }
    } else if (sc.speakerType === "coworker") {
      const cw = D.COWORKERS[sc.speakerId];
      if (cw) {
        const st = lab.squad[cw.id];
        const hurtCls = st && (st.hp / st.maxHp < 0.45) ? "hurt-glow" : "";
        const resolved = D.resolveCoworkerPortrait
          ? D.resolveCoworkerPortrait(cw, sc.speakerMood, st)
          : { src: cw.portrait, moodLabel: "" };
        state.unlockGallery?.(resolved.src);
        const moodPill = resolved.moodLabel ? `<span class="vn-mood-pill">${resolved.moodLabel}</span>` : "";
        portraitHtml = `
          <div class="lobo-vn-portrait coworker-mode ${hurtCls} ${isCg ? "is-cg-mini" : ""}">
            <img src="${resolved.src}" alt="${cw.name}" onerror="this.onerror=null;if('${cw.fallbackPortrait || ""}')this.src='${cw.fallbackPortrait || ""}'" />
            <div class="vn-p-tag">${sc.speakerName}${moodPill}</div>
          </div>
        `;
      }
    }

    const bgStyle = sc.deptBg
      ? `background-image:url('${D.SCENES.departmentsSheet}');background-size:300% 300%;background-position:${sc.deptBg};`
      : `background-image:url('${sc.scene || D.SCENES.checkin}');background-size:cover;background-position:center;`;

    const cgToolbarHtml = isCg
      ? `
        <div class="lobo-cg-toolbar">
          <span class="lobo-cg-badge">${sc.cgTitle || "🎬 剧情事件 CG"}</span>
          <button id="btn-lobo-cg-zoom" type="button" class="lobo-cg-zoom-btn" data-cg-src="${sc.scene}" data-cg-title="${sc.cgTitle || sc.title}">🖼️ 纯享放大 CG</button>
        </div>
      `
      : "";

    const canEnterEndless = ["lab_outside", "lab_last_door", "lab_angela_redemption"].includes(sc.endingId);
    const allSquad = Object.values(lab.squad || {}).filter((c) => c.recruited !== false);
    const aliveSquad = allSquad.filter((c) => c.status === "alive").length;
    const playerGrade = D.getAgentGrade(lab.player.attrs);
    const rewinds = lab.rewindsUsed || 0;
    const secretCount = (lab.unlockedSecretCgs || []).length;
    const chalCount = (lab.challenges || []).length;
    const corpDayReached = D.getCorpDay ? D.getCorpDay(lab.day) : 38 + lab.day;
    let rankLabel = "B · 勉强生还";
    let rankCls = "rank-b";
    if (aliveSquad === allSquad.length && rewinds === 0 && (sc.endingId === "lab_angela_redemption" || chalCount >= 1 || secretCount >= 2)) {
      rankLabel = "S+ · 奇迹调停者";
      rankCls = "rank-splus";
    } else if (aliveSquad === allSquad.length && rewinds <= 1) {
      rankLabel = "S · 全员生还";
      rankCls = "rank-s";
    } else if (aliveSquad >= Math.max(1, allSquad.length - 1) && sc.endingId !== "lab_dead" && sc.endingId !== "lab_abno_assimilation") {
      rankLabel = "A · 稳健守则";
      rankCls = "rank-a";
    } else if (sc.endingId === "lab_dead" || sc.endingId === "lab_abno_assimilation") {
      rankLabel = "C · 档案封存";
      rankCls = "rank-c";
    }
    const choicesHtml = lab.phase === "ENDING"
      ? `
        <div class="lobo-ending-banner">
          <div class="ending-report-head">
            <div class="eb-type">${window.UF.ENDINGS[sc.endingId]?.type || "结局达成"}</div>
            <span class="er-rank-badge ${rankCls}">🏅 本轮评级：${rankLabel}</span>
          </div>
          <h2>${sc.title}</h2>
          <p>${window.UF.ENDINGS[sc.endingId]?.desc || ""}</p>
          <div class="ending-report-grid">
            <div class="er-stat"><span>抵达公司日</span><strong>DAY ${corpDayReached} / 50</strong></div>
            <div class="er-stat"><span>女同事生还</span><strong>${aliveSquad} / ${allSquad.length}</strong></div>
            <div class="er-stat"><span>个人终局职级</span><strong>等级 ${playerGrade.roman}</strong></div>
            <div class="er-stat"><span>记忆回溯</span><strong>${rewinds} 次</strong></div>
            <div class="er-stat"><span>隐藏记忆解锁</span><strong>${secretCount} 幕</strong></div>
            <div class="er-stat"><span>协议/存余PE</span><strong>${chalCount} 条 · ${lab.peBank} PE</strong></div>
          </div>
          <div class="eb-btns">
            ${canEnterEndless ? `<button id="btn-lobo-endless" class="lobo-choice-btn primary">♾ 暂不离开：开启 DAY ${D.getCorpDay ? D.getCorpDay(lab.day + 1) : lab.day + 39}+ 无尽深渊轮班（补齐图鉴 & 成就）</button>` : ""}
            <button id="btn-lobo-show-endings" class="lobo-choice-btn ${canEnterEndless ? "" : "primary"}">🏆 查看全局结局收集墙</button>
            <button id="btn-lobo-restart-create" class="lobo-choice-btn">🔄 返回标题重新轮回</button>
          </div>
        </div>
      `
      : (sc.choices || []).map((c, idx) => `
        <button class="lobo-choice-btn ${c.style || ""}" data-scene-choice="${idx}" ${c.disabled ? "disabled" : ""}>
          <span>▸ ${c.text}</span>
        </button>
      `).join("");

    return `
      <div class="lobo-vn-stage">
        <div class="lobo-vn-backdrop ${isCg ? "is-cg-mode" : ""}" style="${bgStyle}">
          <div class="lobo-vn-vignette"></div>
          ${cgToolbarHtml}
          ${portraitHtml}
          <div class="lobo-vn-banner">
            <span class="vn-role">${sc.speakerRole || "Lobotomy Corp."}</span>
            ${sc.expr ? `<span class="vn-expr">[ ${sc.expr} ]</span>` : ""}
          </div>
        </div>
        <div class="lobo-vn-textbox">
          <h2 class="vn-title">${sc.title}</h2>
          <div class="vn-paras">
            ${sc.paragraphs.map((p) => `<p>${p}</p>`).join("")}
          </div>
          <div class="vn-choices">
            ${choicesHtml}
          </div>
        </div>
      </div>
    `;
  }

  // 2. 收容设施总控台
  function renderFacilityBoard(state, lab) {
    const unlockedAbnos = Object.values(lab.abnos).filter((a) => a.unlocked);
    const hasAlerts = unlockedAbnos.some((a) => a.meltdown);

    const cards = unlockedAbnos.map((st) => {
      const ab = D.ABNORMALITIES[st.id];
      const rm = D.RISK_META[ab.risk];
      const dm = D.DAMAGE_TYPES[ab.dmgType];
      const counterDots = Array.from({ length: ab.maxCounter }, (_, i) =>
        `<span class="c-dot ${i < st.counter ? "on" : "off"}"></span>`
      ).join("");

      const unlockCost = L.getUnlockCost ? L.getUnlockCost(lab) : 6;
      const prefsHtml = st.revealedPrefs
        ? D.WORK_TYPES.map((w) => {
          const val = ab.prefs[w.id];
          const cls = val >= 70 ? "pref-good" : val <= 38 ? "pref-bad" : "pref-mid";
          return `<span class="pref-pill ${cls}">${w.name} ${val}%</span>`;
        }).join("")
        : `<span class="pref-unknown">档案待解密（消耗 ${unlockCost} PE 或积累工作产箱）</span>`;

      return `
        <div class="lobo-abno-card ${st.meltdown ? "is-meltdown" : ""}" style="--risk-color:${rm.color};">
          <div class="abno-head">
            <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${ab.risk}</span>
            <span class="abno-code">${ab.code}</span>
            <div class="abno-counter" title="逆卡巴拉计数器">${counterDots}</div>
          </div>
          <div class="abno-visual-top">
            ${ab.img
              ? `<img src="${ab.img}" alt="${ab.name}" class="abno-thumb" />`
              : `<div class="abno-svg-badge" style="border-color:${ab.svgBadge?.accent || rm.color};box-shadow:0 0 14px ${ab.svgBadge?.glow || "rgba(255,255,255,0.12)"};"><span>${ab.svgBadge?.symbol || "⚠"}</span></div>`}
            <div>
              <h3 class="abno-name">${ab.name}</h3>
              <div class="abno-meta-line">
                <span style="color:${dm.color};">${dm.name} (${ab.dmgRange[0]}-${ab.dmgRange[1]})</span>
                <span>箱容 ${ab.maxBoxes} · Lv.${st.obsLevel}/3</span>
              </div>
            </div>
          </div>
          ${st.meltdown ? `<div class="abno-melt-warn">🚨 逆卡巴拉熔毁锁定！下次未处理直接掉计数器！</div>` : ""}
          ${st.id === "shy_look" ? `<div class="shy-live-mood ${uiPrefs.shyMood}" id="shy-live-mood-${st.id}">实时窗内表情：<strong>${uiPrefs.shyMood === "happy" ? "😊 温柔笑脸（抓紧点进！+25%成功率）" : uiPrefs.shyMood === "angry" ? "😡 阴森怒脸（千万别进！）" : "😐 僵硬呆滞（普通）"}</strong></div>` : ""}
          ${st.id === "happy_teddy" && lab.lastTeddyActorId ? `<div class="shy-live-mood angry">🧸 上轮抱过：<strong>${lab.lastTeddyActorId === "player" ? state.name : (D.COWORKERS[lab.lastTeddyActorId]?.name || lab.lastTeddyActorId)}</strong>（禁止连班！请换他人）</div>` : ""}
          ${st.id === "fairy_festival" && lab.fairyBlessActorId ? `<div class="shy-live-mood happy">🧚 【精灵照料】已绑定：<strong>${lab.fairyBlessActorId === "player" ? state.name : (D.COWORKERS[lab.fairyBlessActorId]?.name || lab.fairyBlessActorId)}</strong>（今日切勿再去碰他室！）</div>` : ""}
          ${st.id === "snow_queen" && Object.values(lab.squad || {}).some((c) => c.frozenToday) ? `<div class="shy-live-mood angry">❄️ 冰棺封锁中：<strong>${Object.values(lab.squad).filter((c) => c.frozenToday).map((c) => D.COWORKERS[c.id].name).join("、")}</strong>（让未冻者选【本能】决斗相救！）</div>` : ""}
          ${st.id === "melting_love" && lab.slimeCarrierId ? `<div class="shy-live-mood angry">🫧 【粘液携带者】：<strong>${lab.slimeCarrierId === "player" ? state.name : (D.COWORKERS[lab.slimeCarrierId]?.name || lab.slimeCarrierId)}</strong>（禁止茶水间 · 战时-22%受创）</div>` : ""}
          ${st.id === "big_bad_wolf" && lab.abnos.little_red?.unlocked ? `<div class="shy-live-mood">🐺 宿敌【小红帽】已并置收容，任一方计数器跌落都可能互相激怒！</div>` : ""}
          <p class="abno-flavor">${ab.flavor}</p>
          <div class="abno-prefs-row">${prefsHtml}</div>
          <div class="abno-card-actions">
            <button class="lobo-btn-work" data-open-work="${ab.id}">🚪 指派入室作业</button>
            ${st.obsLevel < 3
              ? `<button class="lobo-btn-unlock" data-unlock-abno="${ab.id}" title="耗费 ${unlockCost} PE-BOX 直接查明管理须知与偏好">🔓 解密 (${unlockCost} PE)</button>`
              : `${D.ABNO_GIJINKA?.[ab.id] ? `<button class="lobo-btn-gijinka" data-inspect-cg-src="${D.ABNO_GIJINKA[ab.id].img}" data-inspect-cg-title="${ab.code} · ${ab.name}（Lv.3 拟态）" title="查看观察 Lv.3 解锁的认知拟态 CG">🎀 拟态CG</button>` : ""}<span class="abno-max-obs">✔ 已掌握</span>`}
          </div>
        </div>
      `;
    }).join("");

    const rawLogs = (lab.logs || []).filter((l) => uiPrefs.logFilter !== "bad" || l.isBad);
    const logsHtml = rawLogs.slice(0, 20).map((l) =>
      `<div class="lobo-log-item ${l.isBad ? "bad" : ""}"><span>[${l.time}]</span> ${l.msg}</div>`
    ).join("") || `<div class="lobo-log-item">暂无匹配的记录。</div>`;

    const toolsUnlocked = Object.values(D.TOOL_ABNORMALITIES || {}).filter((t) => lab.day >= t.unlockDay);
    const toolsHtml = toolsUnlocked.length ? `
      <div class="lobo-tools-panel">
        <div class="ltp-head">🛠 工具型异想体（高风险辅助设施 · 每日各限接触 1 次）</div>
        <div class="ltp-grid">
          ${toolsUnlocked.map((t) => {
            const used = lab.toolsUsedToday?.[t.id];
            return `
              <div class="lobo-tool-card ${used ? "used" : ""}">
                ${t.img
                  ? `<img src="${t.img}" alt="${t.name}" class="tool-thumb" />`
                  : `<div class="abno-svg-badge sm" style="border-color:${t.svgBadge?.accent || "#38bdf8"};"><span>${t.svgBadge?.symbol || "🛠"}</span></div>`}
                <div class="ltc-info">
                  <strong>${t.code} · ${t.name}</strong>
                  <div class="ltc-eff">${t.effectSummary}</div>
                  <div class="ltc-curse">${t.curseSummary}</div>
                </div>
                <button class="lobo-btn-tool" data-use-tool="${t.id}" ${used ? "disabled" : ""}>${used ? "今日已用" : "启用工具"}</button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    const broadcastList = D.getCompanyBroadcasts
      ? D.getCompanyBroadcasts(lab)
      : (D.COMPANY_BROADCASTS || []).map((b) => (typeof b === "string" ? b : b.text));
    const curBroadcast = lab.latestWorkBroadcast || broadcastList[(lab.broadcastIdx || 0) % Math.max(1, broadcastList.length)];
    const mod = lab.shiftModifier;
    const modBannerHtml = mod ? `
      <div class="lobo-modifier-banner">
        <span class="mod-tag">${mod.tag}</span>
        <strong>${mod.name}</strong>
        <p>${mod.desc}</p>
      </div>
    ` : "";

    const bounty = lab.dailyBounty;
    const bountyHtml = bounty ? `
      <div class="lobo-bounty-strip ${lab.bountyClaimed ? "done" : ""}">
        <div>
          <span class="bounty-kicker">${lab.bountyClaimed ? "✔ 悬赏已结清" : "🏅 今日部门悬赏"}</span>
          <strong>${bounty.title}</strong>
          <small>${bounty.desc}</small>
        </div>
        <div class="bounty-right">
          <strong>${lab.bountyClaimed ? "已领奖" : `${lab.bountyProgress || 0} / ${bounty.target}`}</strong>
          <small>赏金 +${bounty.rewardPe} PE · 信赖 +${bounty.rewardTrust}</small>
        </div>
      </div>
    ` : "";

    const threeBirdsOn = lab.abnos.punishing_bird?.unlocked && lab.abnos.big_bird?.unlocked && lab.abnos.judgement_bird?.unlocked;
    const tut = lab.tutorial || {};
    const showTutorialHud = lab.day <= 2 && !tut.dismissed && !tut.bonusClaimed;
    const tutSteps = [
      { key: "unlock", label: "① 点任一收容室下方『🔓 解密』查清偏好", reward: "+2 PE", done: Boolean(tut.unlock) },
      { key: "work", label: "② 派自己或同事完成 1 次收容作业赚绿箱", reward: "+3 PE", done: Boolean(tut.work) },
      { key: "patrol", label: "③ 切到【☕ 巡检工单】恢复状态或办日常事", reward: "+2 PE", jump: "patrol", done: Boolean(tut.patrol) },
      { key: "armory", label: "④ 去【⚡ E.G.O 与补给】换装备或特训 1 次", reward: "+3 PE", jump: "armory", done: Boolean(tut.armory) }
    ];
    const tutDoneCnt = tutSteps.filter((x) => x.done).length;

    return `
      <div class="lobo-facility-wrap">
        <div class="lobo-broadcast-bar" id="btn-cycle-broadcast" title="点击切换下一条设施广播">
          <span>${curBroadcast}</span>
          <em>↻ 下一条内部通报</em>
        </div>

        ${modBannerHtml}
        ${bountyHtml}
        ${threeBirdsOn ? `
          <div class="lobo-threebirds-warn">
            <span>🌲 <strong>【黑森林三鸟同时在场】</strong> 惩戒鸟、大鸟与审判鸟正隔着廊道彼此呼应——谨慎管理三鸟计数器，莫要引来夜色终点！</span>
            ${!lab.storyFlags?.threeBirdsResolved ? `<button id="btn-trigger-threebirds" class="lobo-mini-act">🌲 查探森林共振 →</button>` : `<em style="color:#86efac;font-size:11.5px;">✔ 已安抚暮色共鸣</em>`}
          </div>` : ""}

        ${showTutorialHud ? `
          <div class="lobo-tutorial-hud">
            <div class="tut-head">
              <div>
                <strong>🎓 Ⅰ级新人入职实战向导 (${tutDoneCnt}/4 · 全达标额外赠 +5 PE)</strong>
                <span>跟着走一遍即可 100% 玩转控制部全部系统：</span>
              </div>
              <div class="ob-acts">
                <button id="btn-open-guide-banner" class="lobo-btn-guide">📖 图文百科与抗性表</button>
                <button id="btn-dismiss-guide-banner" class="ob-dismiss">收起向导</button>
              </div>
            </div>
            <div class="tut-steps-grid">
              ${tutSteps.map((st) => `
                <div class="tut-step-chip ${st.done ? "is-done" : ""}">
                  <span>${st.done ? "✔" : "◻"} ${st.label}</span>
                  ${st.jump && !st.done ? `<button class="tut-jump-btn" data-tut-jump="${st.jump}">前往 &rarr;</button>` : `<em>${st.done ? "已领奖" : st.reward}</em>`}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <div class="lobo-fac-banner">
          <div>
            <h2>收容单元总控矩阵 ${hasAlerts ? "<span class='melt-blink'>⚠ 存在熔毁警报待消！</span>" : ""}</h2>
            <p>点击任意收容室派遣自己或同事入室提取 PE-BOX。富裕 PE 可到【⚡ E.G.O 与补给】给女伴买礼物或囤积三明治！</p>
          </div>
          <div class="lobo-tool-strip">
            <span>💉 安瓿 x${lab.combatTools.ampoule}</span>
            <button id="btn-use-sandwich-fac" class="lobo-mini-act" ${(lab.combatTools.sandwich || 0) <= 0 ? "disabled" : ""} title="全员回复 +10 HP / +22 SP">🥪 吃三明治 (x${lab.combatTools.sandwich || 0})</button>
            <button id="btn-roll-blackbox" class="lobo-mini-act" ${lab.blackboxUsedToday ? "disabled" : ""} title="消耗 8 PE 摇一次茶水室走私盲盒（每日 1 次）">🎲 ${lab.blackboxUsedToday ? "盲盒已抽" : "盲盒机 (8 PE)"}</button>
            ${lab.heartBorrowedToday ? `<span style="color:#ff8a8a;">❤ 渴望之心(+30%伤)</span>` : ""}
            ${lab.portraitActiveToday ? `<span style="color:#d8b4fe;">🖼 肖像护幕(-22%受创)</span>` : ""}
            ${lab.blessedAllyId ? `<span style="color:#60a5fa;">🗡 骑士加护：${lab.blessedAllyId === "player" ? state.name : D.COWORKERS[lab.blessedAllyId]?.name}</span>` : ""}
            ${lab.storyFlags?.threeBirdsResolved ? `<span style="color:#c084fc;" title="已安抚黑森林三鸟：全队作业成功率 +4% · 战斗伤害 +8% · 受创 -10%">🌌 暮色余晖(+8%伤/-10%损)</span>` : ""}
            ${lab.abnos.magic_bullet?.unlocked ? `<span>🔫 魔弹 ${lab.magicBulletCount || 0}/7</span>` : ""}
          </div>
        </div>

        <div class="lobo-abno-grid">
          ${cards}
        </div>

        ${toolsHtml}

        <div class="lobo-log-console">
          <div class="log-title">
            <span>📟 控制部实时黑匣子记录</span>
            <span class="log-filter-btns">
              <button class="lf-btn ${uiPrefs.logFilter === "all" ? "active" : ""}" data-log-filter="all">全部 (${(lab.logs || []).length})</button>
              <button class="lf-btn ${uiPrefs.logFilter === "bad" ? "active" : ""}" data-log-filter="bad">⚠ 仅看警报</button>
            </span>
          </div>
          <div class="log-scroll">${logsHtml}</div>
        </div>
      </div>
    `;
  }

  // 独立标签页：👥 同组同事档案、状态与配装总览（无剧透性格标签，互动收拢为结构化下拉菜单）
  function renderSquadView(state, lab) {
    const apLeft = lab.socialAp ?? 0;
    const renderInteractDropdown = (charId, spec) => {
      if (!spec || !spec.options?.length) return "";
      const opts = spec.options.map((opt, oIdx) => {
        const used = Boolean(lab.charInteractedToday?.[`${charId}_${opt.id}`]);
        const lockedDay = opt.reqDay && lab.day < opt.reqDay;
        const corpReq = opt.reqDay ? (D.getCorpDay ? D.getCorpDay(opt.reqDay) : 38 + opt.reqDay) : null;
        const disabled = used || lockedDay;
        const suffix = lockedDay ? ` [需Day ${corpReq}]` : used ? " [今日已互动]" : "";
        return { opt, oIdx, disabled, suffix };
      });
      let selIdx = Number(uiPrefs.charSelectChoice?.[charId]);
      if (isNaN(selIdx) || !opts[selIdx]) {
        const firstReady = opts.find((x) => !x.disabled);
        selIdx = firstReady ? firstReady.oIdx : 0;
      }
      const selectedItem = opts[selIdx] || opts[0];
      const prankOpts = opts.filter((x) => x.opt.type === "prank");
      const bondOpts = opts.filter((x) => x.opt.type !== "prank");
      const buildOptionTags = (arr) => arr.map((x) =>
        `<option value="${x.oIdx}" ${x.oIdx === selIdx ? "selected" : ""} ${x.disabled ? "disabled" : ""}>${x.opt.label}${x.suffix}</option>`
      ).join("");

      return `
        <div class="sfc-interact-box">
          <div class="sib-head">
            <span>💬 私人互动选择</span>
            <span class="sib-ap-tag">精力 ${apLeft}/2</span>
          </div>
          <div class="sib-select-row">
            <select class="sib-select" data-interact-sel="${charId}">
              ${prankOpts.length ? `<optgroup label="😈 整活 / 试探">${buildOptionTags(prankOpts)}</optgroup>` : ""}
              ${bondOpts.length ? `<optgroup label="💓 贴近 / 深层对话">${buildOptionTags(bondOpts)}</optgroup>` : ""}
            </select>
            <button class="sib-exec-btn" data-char-exec="${charId}" ${selectedItem.disabled || apLeft <= 0 ? "disabled" : ""}>▶ 执行</button>
          </div>
          <div class="sib-preview-hint">${selectedItem.opt.label}${selectedItem.suffix}</div>
        </div>
      `;
    };

    const cards = Object.values(D.COWORKERS).map((cw) => {
      const st = lab.squad[cw.id];
      if (!st) return "";
      if (st.recruited === false) {
        if (!cw.isElite) return "";
        const prog = L.getCoworkerUnlockProgress ? L.getCoworkerUnlockProgress(state, lab, cw.id) : { unlocked: false, windowOpen: false, eligible: false, summary: "" };
        if (!prog.windowOpen) return "";
        const deptSignal = cw.id === "camilla" ? "R-DISCIPLINARY // 高阶红刃处刑编制信号" : "INF-DEEP // 机密加密解析编制信号";
        return `
          <article class="squad-full-card squad-locked-card">
            <div class="sfc-portrait-col locked-silhouette">
              <div class="cw-locked-emblem">🔒</div>
              <span class="sfc-zoom-tip">档案加密中</span>
            </div>
            <div class="sfc-body">
              <div class="sfc-head">
                <div>
                  <span class="sfc-code">${deptSignal}</span>
                  <h3>加密高阶增援位 · 未公开代号</h3>
                </div>
                <span class="cw-grade">${prog.isNGPlus ? "二周目提前开放窗" : "特殊调派"}</span>
              </div>
              <blockquote class="sfc-quote">权限尚未下放，完整履历、立绘与高战力武装配置将在满足调派条件后解封。</blockquote>
              <div class="locked-cond-box">
                <strong>解锁条件：</strong>${prog.summary}
              </div>
              ${prog.eligible ? `
                <div class="sfc-actions">
                  <button class="sfc-btn primary" data-recruit-cw="${cw.id}">🎖 核验权限 · 立即编入小队</button>
                </div>
              ` : ""}
            </div>
          </article>
        `;
      }
      const dead = st.status === "dead";
      const hpPct = Math.round((st.hp / st.maxHp) * 100);
      const spPct = Math.round((st.sp / st.maxSp) * 100);
      const cWeap = D.EGO_WEAPONS[st.weapon] || D.EGO_WEAPONS.ego_w_baton;
      const cSuit = D.EGO_SUITS[st.suit] || D.EGO_SUITS.ego_s_standard;
      const cGrade = D.getAgentGrade(st.attrs);
      const dynQuote = D.getCoworkerDynamicQuote ? D.getCoworkerDynamicQuote(cw.id, st) : cw.quote;
      const isWounded = !dead && (st.hp / st.maxHp < 0.4 || st.sp / st.maxSp < 0.35);
      const highBond = !dead && st.bond >= 70;
      const moodHint = !dead && (st.moodToday === "blush" || (!isWounded && st.bond >= 75)) ? "blush" : null;
      const resolvedP = D.resolveCoworkerPortrait ? D.resolveCoworkerPortrait(cw, moodHint, st) : { src: cw.portrait };
      const resStr = Object.entries(cSuit.res).map(([k, v]) =>
        `<span style="color:${D.DAMAGE_TYPES[k].color};">${D.DAMAGE_TYPES[k].short}${v}</span>`
      ).join(" · ");

      return `
        <article class="squad-full-card ${dead ? "is-dead" : ""} ${isWounded ? "is-wounded" : ""} ${highBond ? "high-bond" : ""}">
          <div class="sfc-portrait-col" data-inspect-cw="${cw.id}" title="点击查看立绘与完整档案">
            <img src="${resolvedP.src || cw.portrait}" alt="${cw.name}" class="${dead ? "dead-gray" : ""}" onerror="this.onerror=null;if('${cw.fallbackPortrait || ""}')this.src='${cw.fallbackPortrait || ""}'" />
            <span class="sfc-zoom-tip">🔍 档案详情</span>
          </div>
          <div class="sfc-body">
            <div class="sfc-head">
              <div>
                <span class="sfc-code">${cw.codename} · ${cw.title}</span>
                <h3>${cw.name}${cw.isElite ? ` <span class="elite-cw-pill">★ 高阶战力</span>` : ""}${lab.blessedAllyId === cw.id ? ` <span class="knight-bless-pill">🗡 骑士加护</span>` : ""}</h3>
              </div>
              <span class="cw-grade">${dead ? "✝ 已牺牲" : `${cGrade.roman}级员工`}</span>
            </div>

            <blockquote class="sfc-quote">${dynQuote}</blockquote>

            ${dead ? `
              <div class="ins-dead">✝ Day ${D.getCorpDay ? D.getCorpDay(st.deathDay) : 38 + st.deathDay}（第 ${st.deathDay} 班）阵亡：${st.deathReason}</div>
            ` : `
              <div class="sfc-vitals">
                <div class="cw-bar-row"><span>HP ${Math.round(st.hp)}/${st.maxHp}</span><div class="mini-track tall"><div class="mini-fill fill-red" style="width:${hpPct}%"></div></div></div>
                <div class="cw-bar-row"><span>SP ${Math.round(st.sp)}/${st.maxSp}</span><div class="mini-track tall"><div class="mini-fill fill-blue" style="width:${spPct}%"></div></div></div>
              </div>

              <div class="sfc-attrs">
                <span>勇 <strong>${st.attrs.fortitude}</strong></span>
                <span>谨 <strong>${st.attrs.prudence}</strong></span>
                <span>自 <strong>${st.attrs.temperance}</strong></span>
                <span>正 <strong>${st.attrs.justice}</strong></span>
                <span class="sfc-bond">❤ <strong>${st.bond}/100</strong></span>
              </div>

              <div class="sfc-gear">
                <div class="lp-gear-line"><span class="g-pill weap">武装</span><strong>${cWeap.name}</strong> / <strong>${cSuit.name}</strong> <em>(${resStr})</em></div>
              </div>

              <div class="sfc-skill">
                <span class="g-pill skill">专长</span> <strong>${cw.skill.name}</strong> · ${cw.skill.desc}
              </div>

              ${renderInteractDropdown(cw.id, D.CHARACTER_INTERACTIONS[cw.id])}

              <div class="sfc-actions">
                <button class="sfc-btn" data-inspect-cw="${cw.id}">📋 档案详情</button>
                <button class="sfc-btn primary" data-squad-armory="${cw.id}">⚡ 换装 / 特训</button>
              </div>
            `}
          </div>
        </article>
      `;
    }).join("");

    const angelaSpec = D.CHARACTER_INTERACTIONS.angela;
    const angelaHead = PORTRAITS.find((p) => p.id === "angela");
    const shardsCount = (lab.angelaMemories || []).length;
    const redeemInfo = window.UF.LobotomyStory?.canRedeemAngela ? window.UF.LobotomyStory.canRedeemAngela(lab) : null;
    const recruitedCws = Object.values(lab.squad || {}).filter((c) => c.recruited !== false);
    const aliveCntAll = recruitedCws.filter((c) => c.status === "alive").length;
    const totalCntAll = recruitedCws.length || 2;
    const isNGPlus = Boolean((state?.meta?.endings || []).length > 0);
    const showFullAngelaChecks = isNGPlus || (lab.day || 1) >= 6 || (lab.angelaTrust || 0) >= 15;
    const angelaChecksHtml = redeemInfo ? (showFullAngelaChecks ? `
      <div class="angela-check-strip" title="凑齐全部 5 项条件即可在第 50 日终局触发真彩蛋《百万天之外的黎明》">
        <span class="ac-pill ${redeemInfo.aliveAll ? "ok" : ""}">${redeemInfo.aliveAll ? "✔" : "◻"} 全员生还 ${aliveCntAll}/${totalCntAll}</span>
        <span class="ac-pill ${redeemInfo.trustOk ? "ok" : ""}">${redeemInfo.trustOk ? "✔" : "◻"} AI信赖 ${lab.angelaTrust || 0}/45</span>
        <span class="ac-pill ${redeemInfo.shardsOk ? "ok" : ""}">${redeemInfo.shardsOk ? "✔" : "◻"} 心结碎片 ${shardsCount}/2</span>
        <span class="ac-pill ${redeemInfo.rewindOk ? "ok" : "warn"}">${redeemInfo.rewindOk ? "✔" : "✖"} 回溯 ${lab.rewindsUsed || 0}/1次内</span>
        <span class="ac-pill ${redeemInfo.alephOk ? "ok" : ""}">${redeemInfo.alephOk ? "✔" : "◻"} 作业过ALEPH</span>
      </div>
    ` : `
      <div class="angela-check-strip">
        <span class="ac-pill">🔒 中枢协议深层校验观测中（推进至中后期 / 提升 AI 信赖 / 开启二周目后解封完整校验）</span>
      </div>
    `) : "";
    const angelaBox = angelaSpec ? `
      <article class="angela-terminal-card">
        <div class="atc-left">
          ${angelaHead ? `<img src="${angelaHead.img}" alt="Angela" class="atc-avatar" />` : `<div class="abno-svg-badge"><span>🖥</span></div>`}
          <div class="atc-meters">
            <div class="atc-stat"><span>AI 信赖</span><strong>${lab.angelaTrust || 0}</strong></div>
            <div class="atc-stat"><span>心结碎片</span><strong>${shardsCount} / 4</strong></div>
            <div class="atc-stat"><span>整活波动</span><strong>${lab.prankScore || 0}</strong></div>
            <div class="atc-stat"><span>回溯次数</span><strong class="${(lab.rewindsUsed || 0) > 1 ? "text-red-bad" : ""}">${lab.rewindsUsed || 0}</strong></div>
          </div>
        </div>
        <div class="atc-right">
          <div class="atc-head">
            <div>
              <span class="sfc-code">CENTRAL AI // SEPHIRAH PROTOCOL</span>
              <h3>安吉拉 (Angela) · 中枢监控盲区终端</h3>
            </div>
            <span class="cw-grade ${redeemInfo?.ok ? "redeem-glow" : ""}">${redeemInfo?.ok ? "✨ 频段共鸣" : "中枢 AI"}</span>
          </div>
          <p class="atc-desc">“第 ${D.getCorpDay ? D.getCorpDay(lab.day) : 38 + lab.day} 日（第 ${lab.day} 班）记录运行中。……如果你们组再朝摄像头贴奇怪纸片，我就扣除这里 10% 的暖气供给。”</p>
          ${angelaChecksHtml}
          ${renderInteractDropdown("angela", angelaSpec)}
        </div>
      </article>
    ` : "";

    const aliveCount = aliveCntAll;
    const totalSquad = totalCntAll;
    return `
      <div class="lobo-squad-page">
        <div class="lobo-fac-banner">
          <div>
            <h2>👥 控制部同组同事与中枢终端（${aliveCount}/${totalSquad} 存活 · 本班交互精力 ${apLeft}/2）</h2>
            <p>可通过下方分组下拉菜单与各位同僚或中枢 AI 互动，增进默契并探索她们背后的故事。</p>
          </div>
          <div class="lobo-tool-strip">
            <button id="btn-npc-life" class="lobo-mini-act" title="看看各位同事下班后真正的私人生活与茶水间日常">🍵 偷听茶水室日常</button>
            <span>🎭 整活值：${lab.prankScore || 0}</span>
          </div>
        </div>
        ${uiPrefs.latestLifeEpisode ? `
          <div class="npc-life-card">
            <div class="nlc-head"><span>☕ 活人切片 · ${uiPrefs.latestLifeEpisode.who}</span><button id="btn-close-life-card" class="lm-close">&times;</button></div>
            <p>${uiPrefs.latestLifeEpisode.text}</p>
          </div>
        ` : ""}
        ${angelaBox}
        <div class="lobo-squad-grid">${cards}</div>
      </div>
    `;
  }

  // 全新自由度核心：☕ 设施巡检、茶水角偶遇与公司黑活工单页
  function renderPatrolView(state, lab) {
    const ap = lab.patrolAp ?? 0;
    const cfg = (D.getDayConfig ? D.getDayConfig(lab.day) : D.DAYS_CONFIG[lab.day]) || D.DAYS_CONFIG[1];
    const head = PORTRAITS.find((p) => p.id === cfg.deptHead) || PORTRAITS[1];
    const err = lab.dailyErrand;

    const spotCards = (D.PATROL_SPOTS || [])
      .filter((sp) => !sp.minDay || (lab.day || 1) >= sp.minDay)
      .map((sp) => {
        if (sp.id === "spot_cafeteria") {
          const aliveCws = Object.values(D.COWORKERS).filter((c) => lab.squad[c.id]?.recruited !== false && lab.squad[c.id]?.status === "alive");
        return `
          <div class="patrol-card wide" style="background-image:linear-gradient(135deg, rgba(16,22,28,0.92), rgba(16,22,28,0.88)), url('${D.SCENES.departmentsSheet}'); background-size:cover, 300% 300%; background-position:center, ${sp.deptBg};">
            <div class="pc-head"><strong>${sp.name}</strong><span>耗 1 AP</span></div>
            <p>${sp.desc}</p>
            <div class="pc-cw-btns">
              ${aliveCws.length ? aliveCws.map((c) => {
                const resP = D.resolveCoworkerPortrait ? D.resolveCoworkerPortrait(c, null, lab.squad[c.id]) : { src: c.portrait };
                return `
                  <button class="btn-patrol-cw" data-patrol-spot="spot_cafeteria:${c.id}" ${ap <= 0 ? "disabled" : ""}>
                    <img src="${resP.src || c.portrait}" alt="${c.name}" onerror="this.onerror=null;if('${c.fallbackPortrait || ""}')this.src='${c.fallbackPortrait || ""}'" />
                    <span>找 ${c.name} 偷闲 (+6好感/+8SP)</span>
                  </button>
                `;
              }).join("") : `<button class="lobo-choice-btn" data-patrol-spot="spot_cafeteria:" ${ap <= 0 ? "disabled" : ""}>独自喝杯苦咖啡 (+8 SP)</button>`}
            </div>
          </div>
        `;
      }
      return `
        <div class="patrol-card" style="background-image:linear-gradient(135deg, rgba(16,22,28,0.92), rgba(16,22,28,0.86)), url('${D.SCENES.departmentsSheet}'); background-size:cover, 300% 300%; background-position:center, ${sp.deptBg};">
          <div class="pc-head"><strong>${sp.name}${sp.id === "spot_head_office" ? ` (${head.name})` : ""}</strong><span>耗 1 AP</span></div>
          <p>${sp.desc}</p>
          <button class="lobo-btn-work" data-patrol-spot="${sp.id}:" ${ap <= 0 ? "disabled" : ""}>${ap <= 0 ? "今日 AP 已用尽" : "▸ 前往此处巡检"}</button>
        </div>
      `;
    }).join("");

    const errandBox = err ? `
      <div class="errand-card ${lab.errandDoneToday ? "done" : ""}">
        <div class="ec-head">
          <strong>${err.title}</strong>
          <span>${lab.errandDoneToday ? "✔ 今日工单已归档" : "⏳ 今日待处理"}</span>
        </div>
        <p>${err.desc}</p>
        ${lab.errandDoneToday ? `<div class="ec-done-note">你已完成本班次黑活签批。详细流水请查看控制部记录。</div>` : `
          <div class="ec-btns">
            <button class="lobo-choice-btn" data-errand-opt="A">▸ ${err.optA.label}</button>
            <button class="lobo-choice-btn primary" data-errand-opt="B">▸ ${err.optB.label}</button>
          </div>
        `}
      </div>
    ` : "";

    return `
      <div class="lobo-patrol-wrap">
        <div class="lobo-fac-banner">
          <div>
            <h2>☕ 设施自由巡检 & 会社突发工单</h2>
            <p>利用班中喘息时间绕开死板排班！去茶水间拉近与已入列女伴的距离、巡查开放区域补给药剂，或者潜入管道提前排除熔毁红灯。</p>
          </div>
          <div class="lobo-pe-bank" style="border-color:#e2bf58;background:rgba(226,191,88,0.12);">
            <span style="color:#f3d28e;">剩余自由行动点</span>
            <strong style="color:#ffd875;">${ap} / 3 AP</strong>
          </div>
        </div>
        ${lab.lastPatrolFeedback ? `
          <div class="patrol-feedback-box ${lab.lastPatrolMeta ? "has-avatar" : ""}" style="${lab.lastPatrolMeta?.color ? `border-color:${lab.lastPatrolMeta.color};` : ""}">
            ${lab.lastPatrolMeta ? `<img class="pf-avatar" src="${lab.lastPatrolMeta.img}" alt="${lab.lastPatrolMeta.name}" style="border-color:${lab.lastPatrolMeta.color || "#e2bf58"};" />` : ""}
            <div class="pf-content">
              <div class="pf-title-line">
                <strong>🎬 ${lab.lastPatrolMeta ? lab.lastPatrolMeta.name : "刚刚发生的事"}</strong>
                ${lab.lastPatrolMeta?.badge ? `<span class="pf-badge">${lab.lastPatrolMeta.badge}</span>` : ""}
              </div>
              <span>${lab.lastPatrolFeedback}</span>
            </div>
          </div>
        ` : ""}
        ${errandBox}
        <div class="patrol-grid">${spotCards}</div>
      </div>
    `;
  }

  // 指派谁 + 用什么方法入室弹窗
  function renderWorkAssignModal(state, lab) {
    const abId = uiPrefs.workModalAbnoId;
    const ab = D.ABNORMALITIES[abId];
    const st = lab.abnos[abId];
    const candidates = [
      { id: "player", name: state.name, tag: "你本人", hp: Math.round(lab.player.hp), maxHp: lab.player.maxHp, sp: Math.round(lab.player.sp), maxSp: lab.player.maxSp, attrs: lab.player.attrs },
      ...Object.values(D.COWORKERS)
        .filter((cw) => lab.squad[cw.id]?.recruited !== false && lab.squad[cw.id]?.status === "alive")
        .map((cw) => ({ id: cw.id, name: cw.name, tag: cw.title, ...lab.squad[cw.id] }))
    ];
    if (!candidates.some((c) => c.id === uiPrefs.workActorId)) uiPrefs.workActorId = "player";

    const actorBtns = candidates.map((c) => `
      <button class="pick-actor-btn ${uiPrefs.workActorId === c.id ? "selected" : ""}" data-pick-actor="${c.id}">
        <strong>${c.name}</strong>
        <small>${c.tag} · HP ${c.hp}/${c.maxHp} · SP ${c.sp}/${c.maxSp}</small>
      </button>
    `).join("");

    const slotsLeft = Math.max(0, (lab.workSlotsMax || 6) - (lab.workSlotsUsed || 0));
    const canOvertime = slotsLeft === 0 && (lab.overtimeUsed || 0) < (lab.maxOvertime || 1);
    const outOfAllSlots = slotsLeft === 0 && !canOvertime;

    const workBtns = D.WORK_TYPES.map((w) => {
      const chance = L.calcSuccessChance(lab, uiPrefs.workActorId, abId, w.id);
      const actorAttr = candidates.find((c) => c.id === uiPrefs.workActorId)?.attrs[w.stat] || 20;
      const isForbidden = (ab.forbiddenWorks || []).includes(w.id);
      return `
        <button class="pick-work-btn ${isForbidden && st.revealedPrefs ? "is-forbidden" : ""}" data-exec-work="${w.id}" style="--wcolor:${w.color};" ${outOfAllSlots ? "disabled" : ""}>
          <div class="pw-top">
            <strong>【${w.name}】工作 ${isForbidden && st.revealedPrefs ? "<span class='forbid-tag'>🚫 禁忌</span>" : ""}</strong>
            <span class="pw-chance">${st.revealedPrefs ? `成功率约 ${chance}%` : "偏好未明（试探中）"}</span>
          </div>
          <div class="pw-sub">关联属性：${w.statName} (${actorAttr}) · ${w.desc}</div>
        </button>
      `;
    }).join("");

    return `
      <div class="lobo-modal-overlay" id="lobo-work-modal-bg">
        <div class="lobo-modal-card">
          <div class="lm-head">
            <h3>🚪 准备进入【${ab.code} · ${ab.name}】(${ab.risk})</h3>
            <button id="btn-close-work-modal" class="lm-close">&times;</button>
          </div>
          ${st.obsLevel > 0 ? `<div class="lm-tips"><strong>📋 已解锁管理须知：</strong>${ab.tips.slice(0, st.obsLevel).join(" ")}</div>` : `<div class="lm-tips">⚠ 尚无该异想体详细规程，盲目入室请优先根据直觉和谨慎应对异常。</div>`}
          <div class="lm-slot-status ${slotsLeft === 0 ? "warn" : ""}">
            ${slotsLeft > 0
              ? `⏳ 本班剩余常规行动槽：<strong>${slotsLeft} / ${lab.workSlotsMax || 6}</strong>（常规用尽后仅可加班 1 轮）`
              : canOvertime
                ? `<label class="overtime-check"><input type="checkbox" id="chk-lobo-overtime" ${uiPrefs.workOvertime ? "checked" : ""} /> ⚠ 常规行动槽已耗尽！启用【高危红灯加班（额外 SP -7 · 加速熔毁）】补救配额</label>`
                : `⛔ 今日常规行动槽与唯一加班次数均已耗尽！请点击顶栏「完成指标·收班」。`}
          </div>
          <div class="lm-sec-label">1. 选择入室执行人（出事会真实受伤或折损）：</div>
          <div class="pick-actor-grid">${actorBtns}</div>
          <div class="lm-sec-label">2. 下达具体作业规程：</div>
          <div class="pick-work-grid">${workBtns}</div>
        </div>
      </div>
    `;
  }

  // 3. 实时分阶段收容工作推演视图
  function renderWorkStepView(state, lab) {
    const wk = lab.activeWork;
    const ab = D.ABNORMALITIES[wk.abnoId];
    const midEv = wk.midEvent || ab.midEvent;
    const boxesHtml = Array.from({ length: ab.maxBoxes }, (_, idx) => {
      const b = wk.boxHistory[idx];
      if (b === "P") return `<span class="box-cell box-pe">PE</span>`;
      if (b === "N") return `<span class="box-cell box-ne">NE</span>`;
      return `<span class="box-cell box-empty">·</span>`;
    }).join("");

    const midOptionsHtml = wk.step === 1
      ? `
        <div class="work-mid-event">
          <div class="wme-label">⚡ 收容室临场突发异动（${midEv.options.length} 项战术与整活应对）</div>
          <p>${midEv.prompt}</p>
          <div class="wme-btns">
            ${midEv.options.map((opt, idx) => `
              <button class="lobo-choice-btn wme-opt-btn" data-work-mid="${idx}">
                ${opt.tag ? `<em class="wme-opt-tag">${opt.tag}</em>` : ""}
                <span>${opt.text}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `
      : `
        <div class="work-result-box">
          <div class="wr-stamp stamp-${wk.rating === "优" ? "good" : wk.rating === "良" ? "ok" : "bad"}">
            工作评定：${wk.rating}
          </div>
          <div class="wr-summary">本次共榨取 <strong>+${wk.peSoFar} PE-BOX</strong> · 异常排斥 ${wk.neSoFar} 格</div>
          <button id="btn-finish-work" class="lobo-choice-btn primary">🚪 走出隔离气闸并提交报告 →</button>
        </div>
      `;

    const liveBroadcastHtml = wk.broadcastLine
      ? `
        <div class="ws-broadcast-banner" role="status">
          <span class="wsb-badge">LIVE RADIO</span>
          <span class="wsb-text">${wk.broadcastLine}</span>
        </div>
      `
      : "";

    return `
      <div class="lobo-work-stage">
        <div class="ws-header">
          <div class="ws-title-with-img">
            ${ab.img
              ? `<img src="${ab.img}" alt="${ab.name}" class="ws-abno-img" />`
              : `<div class="abno-svg-badge sm"><span>${ab.svgBadge?.symbol || "⚠"}</span></div>`}
            <div>
              <span class="ws-code">${ab.code} · ${ab.risk}</span>
              <h2>收容实时监测 · ${ab.name}</h2>
            </div>
          </div>
          <div class="ws-worker">作业人：<strong>${wk.actorName}</strong> · 作业方式：<strong>${D.WORK_TYPES.find((w) => w.id === wk.workId).name}</strong></div>
        </div>

        ${liveBroadcastHtml}

        <div class="ws-energy-cells">
          <div class="ws-cell-label">能源萃取条（已产 PE: ${wk.peSoFar} / 异常 NE: ${wk.neSoFar}）</div>
          <div class="box-grid">${boxesHtml}</div>
        </div>

        <div class="ws-log-box">
          ${wk.stepLog.map((line) => `<p>▸ ${line}</p>`).join("")}
        </div>

        ${midOptionsHtml}
      </div>
    `;
  }

  // 4. 红色防空警报：镇压战斗指挥面板
  function ensureCombatDraft(lab) {
    const cmb = lab.activeCombat;
    const aliveEnemy = cmb.enemies.find((e) => e.hp > 0);
    cmb.allies.forEach((al) => {
      if (!uiPrefs.combatDraft[al.id] || !cmb.enemies.some((e) => e.uid === uiPrefs.combatDraft[al.id].targetUid && e.hp > 0)) {
        uiPrefs.combatDraft[al.id] = { type: "attack", targetUid: aliveEnemy ? aliveEnemy.uid : null };
      }
    });
  }

  // 生成 SVG 4 轴战术雷达图（支持敌方四色威胁弱点 & 我方小队四德战力）
  function renderRadarSvg(axes, title, accentHex = "#38bdf8") {
    const cx = 120;
    const cy = 98;
    const maxR = 54;
    const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; // 上、右、下、左
    const pts = (scale) => axes.map((_, i) => {
      const r = maxR * scale;
      return `${(cx + Math.cos(angles[i]) * r).toFixed(1)},${(cy + Math.sin(angles[i]) * r).toFixed(1)}`;
    }).join(" ");

    const dataPoly = axes.map((ax, i) => {
      const r = maxR * (Math.max(12, Math.min(100, ax.value)) / 100);
      const labelDist = (i === 1 || i === 3) ? maxR + 30 : maxR + 18;
      return {
        x: (cx + Math.cos(angles[i]) * r).toFixed(1),
        y: (cy + Math.sin(angles[i]) * r).toFixed(1),
        ax,
        lx: (cx + Math.cos(angles[i]) * labelDist).toFixed(1),
        ly: (cy + Math.sin(angles[i]) * (maxR + 18) + 4).toFixed(1)
      };
    });

    const rings = [0.33, 0.66, 1.0].map((s) =>
      `<polygon points="${pts(s)}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1" />`
    ).join("");

    const spokes = angles.map((a) =>
      `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * maxR).toFixed(1)}" y2="${(cy + Math.sin(a) * maxR).toFixed(1)}" stroke="rgba(148,163,184,0.25)" stroke-dasharray="2,2" />`
    ).join("");

    return `
      <div class="radar-card">
        <div class="radar-title">${title}</div>
        <svg viewBox="0 0 240 198" class="radar-svg" role="img" aria-label="${title}">
          ${rings}
          ${spokes}
          <polygon points="${dataPoly.map((p) => `${p.x},${p.y}`).join(" ")}" fill="${accentHex}33" stroke="${accentHex}" stroke-width="2" />
          ${dataPoly.map((p) => `
            <circle cx="${p.x}" cy="${p.y}" r="${p.ax.isWeak ? 5 : 3.5}" fill="${p.ax.isWeak ? "#facc15" : p.ax.color}" stroke="#0b111a" stroke-width="1.2" />
            <text x="${p.lx}" y="${p.ly}" text-anchor="middle" fill="${p.ax.isWeak ? "#fde047" : p.ax.color}" font-size="9.5" font-weight="700">
              ${p.ax.label}${p.ax.isWeak ? "(弱)" : ""}
            </text>
          `).join("")}
        </svg>
      </div>
    `;
  }

  function renderCombatView(state, lab) {
    const cmb = lab.activeCombat;
    const focusEnemy = cmb.enemies.find((e) => e.hp > 0) || cmb.enemies[0];
    const teamArr = [
      lab.player,
      ...Object.values(lab.squad).filter((c) => c.recruited !== false && c.status === "alive")
    ];
    const enemyAxes = focusEnemy && D.buildEnemyRadar ? D.buildEnemyRadar(focusEnemy) : [];
    const squadAxes = D.buildSquadRadar ? D.buildSquadRadar(teamArr) : [];

    const enemiesHtml = cmb.enemies.map((en) => {
      const hpPct = Math.max(0, Math.round((en.hp / en.maxHp) * 100));
      const turnsToSpecial = en.specialTurn - (en.turnCount % en.specialTurn);
      const dm = D.DAMAGE_TYPES[en.dmgType];
      const weak = D.DAMAGE_TYPES[en.weakness];
      const rm = D.RISK_META[en.risk] || D.RISK_META.TETH;
      const abDef = en.sourceAbnoId ? D.ABNORMALITIES[en.sourceAbnoId] : null;
      const abImg = abDef?.img || "";

      const statusPills = [
        en.shield > 0 ? `<span class="st-pill shield">🛡 圣盾 ${en.shield}</span>` : "",
        en.bleed > 0 ? `<span class="st-pill bleed">🩸 流血 ${en.bleed}</span>` : "",
        en.burn > 0 ? `<span class="st-pill burn">🔥 灼烧 ${en.burn}</span>` : "",
        en.fragile > 0 ? `<span class="st-pill fragile">💔 脆弱(${en.fragile}轮)</span>` : "",
        en.immuneType ? `<span class="st-pill immune">🎼 吸收:${D.DAMAGE_TYPES[en.immuneType]?.short || en.immuneType}</span>` : ""
      ].filter(Boolean).join("");

      const intentHint = (() => {
        if (en.hp <= 0) return "";
        if (en.sourceAbnoId === "punishing_bird" && !en.enraged) {
          return `<div class="ce-intent-pill safe">🕊 状态：未激怒（千万别打它！保持防御/攻击他人即可）</div>`;
        }
        if (en.stunned) {
          return `<div class="ce-intent-pill stun">⚡ 本回合被麻痹眩晕，无法行动！抓紧全力输出！</div>`;
        }
        if (turnsToSpecial === 1 && en.specialDmg) {
          let detail = "准备释放全体强力杀招！";
          if (en.shieldEvery) detail = "本回合展开 160 圣壁护盾 + 全军冲击！留好破盾技！";
          else if (en.summonsApostle) detail = "十二翼钟响！本回合召唤持镰使徒 + 圣约AOE！";
          else if (en.sourceAbnoId === "smiling_bodies") detail = "本回合吞噬残骸再生 +50 HP 并横扫全队！";
          else if (en.sourceAbnoId === "silent_orchestra") detail = "本回合终曲谢幕窃取 18 PE 并释放精神风暴！";
          return `<div class="ce-intent-pill danger">⚠ 杀招逼近：${detail}</div>`;
        }
        return `<div class="ce-intent-pill normal">🎯 常规攻击 (${dm.short} ${en.atk[0]}-${en.atk[1]}) · ${en.specialTurn ? `距大招还有 ${turnsToSpecial} 轮` : "持续施压"}</div>`;
      })();

      return `
        <div class="cmb-enemy-card ${en.hp <= 0 ? "defeated" : ""} ${pendingCombatFx?.hitEnemies?.[en.uid] ? "is-hit" : ""}" data-enemy-uid="${en.uid}">
          <div class="ce-top">
            ${abImg
              ? `<img src="${abImg}" alt="${en.name}" class="ce-thumb" />`
              : abDef?.svgBadge ? `<div class="abno-svg-badge xs"><span>${abDef.svgBadge.symbol}</span></div>` : ""}
            <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${en.risk}</span>
            <strong>${en.name}</strong>
            <span class="ce-atk" style="color:${dm.color};">${dm.short}伤 ${en.atk[0]}-${en.atk[1]}</span>
          </div>
          <div class="ce-hp-row">
            <span>${en.hp <= 0 ? "已镇压 / 归笼" : `HP ${en.hp} / ${en.maxHp}`}</span>
            <div class="mini-track tall"><div class="mini-fill fill-red" style="width:${hpPct}%"></div></div>
          </div>
          ${intentHint}
          ${en.hp > 0 && statusPills ? `<div class="ce-status-row">${statusPills}</div>` : ""}
          <p class="ce-desc">${en.desc}</p>
          ${en.hp > 0 ? `
            <div class="ce-tactic-line">
              <span>弱点：<strong style="color:${weak.color};">${weak.short}伤(1.35x)</strong></span>
            </div>
          ` : ""}
        </div>
      `;
    }).join("");

    const liveEnemies = cmb.enemies.filter((e) => e.hp > 0);
    const allyRowsHtml = cmb.allies.map((al) => {
      const obj = al.isPlayer ? lab.player : lab.squad[al.id];
      if (!al.isPlayer && obj.status !== "alive") {
        return `<div class="cmb-ally-row dead"><strong>${al.name}</strong><span>✝ 已于战场牺牲</span></div>`;
      }
      if (al.retreated) {
        return `<div class="cmb-ally-row retreated"><strong>${al.name}</strong><span>🏃 已安全撤回医疗休息室</span></div>`;
      }
      const draft = uiPrefs.combatDraft[al.id] || { type: "attack", targetUid: liveEnemies[0]?.uid };
      const weap = D.EGO_WEAPONS[obj.weapon] || D.EGO_WEAPONS.ego_w_baton;
      const cwSkill = !al.isPlayer ? D.COWORKERS[al.id].skill : { name: "王牌破盾决意", desc: "无视护盾猛击 + 破防2回合 + 全队伤害+25%与+8SP" };
      const canSkill = cwSkill && (obj.skillCooldown || 0) <= 0;

      const targetOpts = liveEnemies.map((e) =>
        `<option value="${e.uid}" ${draft.targetUid === e.uid ? "selected" : ""}>攻击：${e.name.split("·")[0]}</option>`
      ).join("");

      return `
        <div class="cmb-ally-row ${pendingCombatFx?.hitAllies?.[al.id] ? "is-wounded-hit" : ""}" data-ally-row="${al.id}">
          <div class="ca-info">
            <strong>${al.name} ${al.isPlayer ? "(你)" : ""}${lab.blessedAllyId === al.id ? ` <em class="knight-bless-pill">🗡加护</em>` : ""}</strong>
            <small>HP ${Math.round(obj.hp)}/${obj.maxHp} · SP ${Math.round(obj.sp)}/${obj.maxSp} · [武器] ${weap.name.split("（")[0]}</small>
          </div>
          <div class="ca-cmds">
            <select class="cmb-target-sel" data-ally-sel="${al.id}" ${draft.type !== "attack" && !(al.isPlayer && draft.type === "skill") ? "disabled" : ""}>
              ${targetOpts}
            </select>
            <button class="cmd-btn ${draft.type === "attack" ? "active" : ""}" data-ally-cmd="${al.id}:attack">集火攻击</button>
            <button class="cmd-btn ${draft.type === "guard" ? "active" : ""}" data-ally-cmd="${al.id}:guard">掩护你</button>
            <button class="cmd-btn skill ${draft.type === "skill" ? "active" : ""}" data-ally-cmd="${al.id}:skill" ${!canSkill ? `disabled title="冷却 ${obj.skillCooldown} 轮"` : `title="${cwSkill.desc}"`}>★ ${cwSkill.name}${obj.skillCooldown > 0 ? `(${obj.skillCooldown})` : ""}</button>
            <button class="cmd-btn ${draft.type === "heal" ? "active" : ""}" data-ally-cmd="${al.id}:heal" title="消耗1支战地安瓿大幅回复 HP/SP">💉 急救(${lab.combatTools.ampoule})</button>
            ${al.isPlayer ? `<button class="cmd-btn ${draft.type === "sandwich" ? "active" : ""}" data-ally-cmd="player:sandwich" ${(lab.combatTools.sandwich || 0) <= 0 ? "disabled" : ""} title="全队回复 +12 HP / +24 SP">🥪 三明治(${lab.combatTools.sandwich || 0})</button>` : ""}
            ${!al.isPlayer ? `<button class="cmd-btn retreat ${draft.type === "retreat" ? "active" : ""}" data-ally-cmd="${al.id}:retreat" title="让低血量队员退下火线保命（呼叫兔子前勾选此项也会先行撤出）">撤回后方</button>` : ""}
          </div>
        </div>
      `;
    }).join("");

    const canHireRed = lab.abnos.little_red?.unlocked && lab.abnos.little_red.counter > 0 && !cmb.enemies.some((e) => e.sourceAbnoId === "little_red");
    const hasWolfEnemy = cmb.enemies.some((e) => e.sourceAbnoId === "big_bad_wolf" && e.hp > 0);
    const rabbitCost = lab.shiftModifier?.rabbitCost || 30;
    const synergies = L.getAvailableSynergies ? L.getAvailableSynergies(lab).filter((syn) => syn.bothPresent) : [];
    const synergyBtnsHtml = synergies.map((syn) => {
      const label = syn.ready
        ? `${syn.icon} 连携 · ${syn.name}`
        : syn.cooldownLeft > 0
          ? `${syn.icon} ${syn.name.split("·")[0]} (冷却 ${syn.cooldownLeft}轮)`
          : `${syn.icon} ${syn.name.split("·")[0]} (需羁绊≥${syn.minBond}: ${Math.min(syn.bondA, syn.bondB)}/${syn.minBond})`;
      return `<button class="cmb-sup-btn synergy ${syn.ready ? "is-ready" : ""}" data-synergy-combo="${syn.id}" ${syn.ready ? "" : "disabled"} title="${syn.desc}">${label}</button>`;
    }).join("");

    return `
      <div class="lobo-combat-stage">
        <div class="cmb-banner">
          <div>
            <span class="cmb-badge">RED ALERT // ROUND ${cmb.round}</span>
            <h2>🚨 设施镇压实战指挥 · 双雷达战场态势</h2>
          </div>
          <div class="cmb-banner-tools">
            ${lab.abnos.magic_bullet?.unlocked ? `<div class="mb-counter">魔弹印记：${lab.magicBulletCount || 0} / 7</div>` : ""}
            <div class="mb-counter">库藏：${lab.peBank} PE</div>
          </div>
        </div>

        <div class="cmb-radar-panel">
          ${enemyAxes.length ? renderRadarSvg(enemyAxes, `🎯 敌方四色威胁与弱点雷达（${focusEnemy?.name?.split("·")[0] || "未知"}）`, "#f43f5e") : ""}
          ${squadAxes.length ? renderRadarSvg(squadAxes, `🛡 我方存活小队四德抗压均值`, "#38bdf8") : ""}
        </div>

        <div class="cmb-enemies-grid">${enemiesHtml}</div>

        ${cmb.defeat ? `
          <div class="cmb-defeat-bar">
            <h3>💀 全线溃败！生命体征归零</h3>
            <p>${cmb.defeatReason || "你的视角渐渐陷入一片噪点黑幕……"}</p>
            <div class="cmb-defeat-acts">
              <button id="btn-cmb-rewind" class="lobo-choice-btn primary">⏪ 请求主管按下『记忆回溯』重来本日（损耗 25% PE · 累计第 ${(lab.rewindsUsed || 0) + 1} 次）</button>
              <button id="btn-cmb-accept-loss" class="lobo-choice-btn danger">✝ 拒绝重来，直面本次事故归宿</button>
            </div>
          </div>
        ` : cmb.victory ? `
          <div class="cmb-victory-bar">
            <strong>✔ 威胁已全面肃清！存活全员立刻归队整备。</strong>
            <button id="btn-cmb-victory" class="lobo-choice-btn primary">📋 结束警报并推进结算 →</button>
          </div>
        ` : `
          <div class="cmb-special-support">
            ${synergyBtnsHtml}
            ${canHireRed ? `<button id="btn-hire-littlered" class="cmb-sup-btn red" title="消费 PE 召唤小红帽开枪轰击主目标并打断蓄力（打大坏狼 0 PE 免费且双倍暴击！）">${hasWolfEnemy ? "🐺🩸 宿敌免费追杀！召唤小红帽破狼 (0 PE)" : "🐺 雇佣小红帽奇袭 (14 PE)"}</button>` : ""}
            <button id="btn-call-rabbit" class="cmb-sup-btn rabbit" ${cmb.rabbitCalled ? "disabled" : ""} title="毁灭级清场支援，但 52% 概率误伤场内未撤退的我方队员！">🐇 ${cmb.rabbitCalled ? "兔子小队已封锁清场" : `呼叫 R 公司兔子小队 (${rabbitCost} PE · 有友伤风险!)`}</button>
            <button id="btn-cmb-rewind" class="cmb-sup-btn rewind" title="局面失控可提前请求主管回溯当天清晨，扣除25%PE且计入回溯次数">⏪ 放弃本战并申请主管回溯本日</button>
          </div>
          <div class="cmb-squad-box">
            <div class="cs-head">
              <span>下达小队第 ${cmb.round} 回合动作指令：</span>
              <div class="cs-head-acts">
                <button id="btn-cmb-allattack" class="lobo-mini-act" title="让全部存活前线人员对主目标发起集火攻击（自动避开未激怒惩戒鸟）">🎯 全员集火</button>
                <button id="btn-cmb-allguard" class="lobo-mini-act" title="让全部队员切入防御掩护姿态，稳稳度过敌方大招轮或惩戒鸟阶段">🛡 全军防御</button>
                <button id="btn-cmb-autopreset" class="lobo-mini-act" title="按当前敌方弱点自动分配集火、低血急救与破盾技能">⚡ 智能配招</button>
              </div>
            </div>
            ${allyRowsHtml}
            <button id="btn-cmb-exec" class="lobo-btn-exec-combat">确认战术指令 · 交锋推进一轮！</button>
          </div>
        `}

        <div class="cmb-logs">
          ${cmb.logs.map((l, idx) => `<div class="cmb-log-line ${idx < (pendingCombatFx?.newLogCount || 1) ? "is-latest" : ""}">${formatCombatLogLine(l)}</div>`).join("")}
        </div>
      </div>
    `;
  }

  // 5. E.G.O 锻造（限购配额与调拨）、属性训练与军需补给送礼中心
  function renderArmoryView(state, lab) {
    const targets = [
      { id: "player", name: `${state.name}（你）`, obj: lab.player },
      ...Object.values(D.COWORKERS).filter((c) => lab.squad[c.id]?.recruited !== false && lab.squad[c.id]?.status === "alive").map((c) => ({ id: c.id, name: c.name, obj: lab.squad[c.id] }))
    ];
    if (!targets.some((t) => t.id === uiPrefs.armoryTarget)) uiPrefs.armoryTarget = "player";
    const curTarget = targets.find((t) => t.id === uiPrefs.armoryTarget);

    const targetTabs = targets.map((t) =>
      `<button class="arm-target-btn ${uiPrefs.armoryTarget === t.id ? "active" : ""}" data-arm-target="${t.id}">${t.name}</button>`
    ).join("");

    const formatReqHtml = (reqObj) => {
      const entries = Object.entries(reqObj || {});
      if (!entries.length) return `<small>要求：无门槛</small>`;
      let hasGap = false;
      const parts = entries.map(([k, v]) => {
        const curVal = curTarget.obj.attrs[k] || 0;
        const shortName = { fortitude: "勇", prudence: "谨", temperance: "自", justice: "正" }[k];
        if (curVal < v) {
          hasGap = true;
          return `<span class="req-miss">${shortName}≥${v}(差${v - curVal})</span>`;
        }
        return `${shortName}≥${v}`;
      });
      return `<small class="${hasGap ? "req-warn-wrap" : ""}">要求：${parts.join(" ")}</small>`;
    };

    const filterRank = uiPrefs.armoryFilter || "ALL";
    const filterBtns = ["ALL", "ZAYIN", "TETH", "HE", "WAW", "ALEPH"].map((rk) =>
      `<button class="guide-tab-btn ${filterRank === rk ? "active" : ""}" data-arm-filter="${rk}">${rk === "ALL" ? "全部品阶" : rk}</button>`
    ).join("");

    let hiddenWeapons = 0;
    let hiddenSuits = 0;
    const renderGearCard = (item, kind) => {
      if (filterRank !== "ALL" && item.risk !== filterRank) return "";
      const stockCount = L.getItemCount ? L.getItemCount(lab, kind, item.id) : ((kind === "weapon" ? lab.ownedWeapons : lab.ownedSuits).includes(item.id) ? 1 : 0);
      const unlockedAbno = !item.abno || lab.abnos[item.abno]?.unlocked;
      const trustOk = !item.reqManagerTrust || (lab.managerTrust || 0) >= item.reqManagerTrust;
      const trustVisible = !item.reqManagerTrust || (lab.managerTrust || 0) >= Math.min(item.reqManagerTrust, 10) || (lab.day || 1) >= 6;
      if ((!unlockedAbno || !trustVisible) && stockCount === 0) {
        if (kind === "weapon") hiddenWeapons += 1;
        else hiddenSuits += 1;
        return "";
      }
      const maxCount = item.maxCount || 1;
      const holders = L.getItemHolders ? L.getItemHolders(lab, kind, item.id, state.name) : [];
      const equipped = (kind === "weapon" ? curTarget.obj.weapon : curTarget.obj.suit) === item.id;
      const otherHolders = holders.filter((h) => h.id !== uiPrefs.armoryTarget);
      const freeSlot = stockCount > holders.length;
      const canCraft = unlockedAbno && trustOk && stockCount < maxCount;
      const rm = D.RISK_META[item.risk] || D.RISK_META.ZAYIN;

      const rightStat = kind === "weapon"
        ? `<span class="ei-dmg" style="color:${D.DAMAGE_TYPES[item.dmgType].color};">${item.minDmg}-${item.maxDmg} ${D.DAMAGE_TYPES[item.dmgType].short}</span>`
        : `<span class="ei-dmg">${Object.entries(item.res).map(([k, v]) => `${D.DAMAGE_TYPES[k].short}${v}`).join(" · ")}</span>`;

      let actionBtns = "";
      if (equipped) {
        actionBtns += `<span class="eq-tag">✔ 已装备</span>`;
      } else if (stockCount > 0) {
        const swapHint = !freeSlot && otherHolders.length ? `调拨(从${otherHolders[0].name})` : (kind === "weapon" ? "穿戴武装" : "穿戴护衣");
        actionBtns += `<button class="btn-ego-act" data-equip="${kind}:${item.id}">${swapHint}</button>`;
      }
      if (stockCount < maxCount) {
        const craftCost = L.getCraftCost ? L.getCraftCost(lab, item) : item.cost;
        const craftLabel = !unlockedAbno
          ? "未收容"
          : !trustOk
            ? `信赖≥${item.reqManagerTrust}`
            : stockCount === 0
              ? `提取(${craftCost}PE)`
              : `增产(${craftCost}PE)`;
        actionBtns += `<button class="btn-ego-act craft" data-craft="${kind}:${item.id}" ${!canCraft ? "disabled title='尚未解锁前置条件'" : ""}>${craftLabel}</button>`;
      }

      const weakWarns = kind === "suit"
        ? Object.entries(item.res || {}).filter(([, val]) => val >= 1.6).map(([k, val]) => `${D.DAMAGE_TYPES[k].short}${val}`)
        : [];
      return `
        <div class="ego-item-card ${equipped ? "is-eq" : ""}">
          <div class="ei-top">
            <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${item.risk}</span>
            <strong>${item.name}</strong>
            <span class="ei-stock ${stockCount >= maxCount ? "full" : ""}">${stockCount}/${maxCount}件</span>
            ${rightStat}
          </div>
          <p class="ei-desc">${item.desc}</p>
          ${item.effectTag ? `<div class="ei-eff">${kind === "weapon" ? "★" : "🛡"} ${item.effectTag}</div>` : ""}
          ${weakWarns.length ? `<div class="arm-weak-alert">⚠ 致命弱点警示：受 ${weakWarns.join(" / ")} 倍伤，严禁硬抗对应高危房！</div>` : ""}
          ${holders.length ? `<div class="ei-holders">当前持有穿戴：${holders.map((h) => h.name).join("、")}</div>` : ""}
          <div class="ei-foot">
            ${formatReqHtml(item.req)}
            <div class="ei-act-group">${actionBtns}</div>
          </div>
        </div>
      `;
    };

    const weaponCards = Object.values(D.EGO_WEAPONS).map((w) => renderGearCard(w, "weapon")).join("");
    const suitCards = Object.values(D.EGO_SUITS).map((s) => renderGearCard(s, "suit")).join("");

    const trainUsed = lab.trainCountToday || 0;
    const trainMax = lab.maxTrainPerDay || 2;
    const trainBtns = [
      { key: "fortitude", name: "勇气训练 (HP+6)" },
      { key: "prudence", name: "谨慎训练 (SP+5)" },
      { key: "temperance", name: "自律训练 (产箱稳健)" },
      { key: "justice", name: "正义训练 (暴击与闪避)" }
    ].map((t) => {
      const curVal = curTarget.obj.attrs[t.key] || 20;
      const tierStep = Math.max(0, Math.floor((curVal - 20) / 15));
      const cost = 10 + tierStep * 6 + trainUsed * 4 + (lab.shiftModifier?.trainTax || 0);
      const gain = 5 + (lab.shiftModifier?.trainBonus || 0) + (L.getDeptPerk ? (L.getDeptPerk(lab).statExpBonus || 0) : 0);
      return `
        <button class="btn-train-attr" data-train-attr="${t.key}" ${trainUsed >= trainMax ? "disabled" : ""}>
          <strong>${t.name}</strong>
          <span>当前 ${curVal} → +${gain}（${trainUsed >= trainMax ? "今日已达上限" : `耗 ${cost} PE · 限 ${trainUsed}/${trainMax}`}）</span>
        </button>
      `;
    }).join("");

    const aliveCws = Object.values(D.COWORKERS).filter((c) => lab.squad[c.id]?.recruited !== false && lab.squad[c.id]?.status === "alive");
    if (aliveCws.length && !aliveCws.some((c) => c.id === uiPrefs.giftTargetId)) uiPrefs.giftTargetId = aliveCws[0].id;
    const supplyCards = (D.SUPPLY_SHOP_ITEMS || [])
      .filter((sp) => !sp.pref || lab.squad[sp.pref]?.recruited !== false)
      .map((sp) => {
      const supCost = L.getSupplyCost ? L.getSupplyCost(lab, sp) : sp.cost;
      return `
        <div class="supply-item-card">
          <div>
            <strong>${sp.name}</strong>
            <small>${sp.desc}</small>
          </div>
          <button class="btn-ego-act craft" data-buy-supply="${sp.id}" ${sp.kind === "gift" && !aliveCws.length ? "disabled" : ""}>购买 (${supCost} PE)</button>
        </div>
      `;
    }).join("");

    return `
      <div class="lobo-armory-wrap">
        <div class="arm-top-bar">
          <div>
            <h2>⚡ 惩戒部军械库 · 限额提取、调拨与补给专柜</h2>
            <p>ALEPH 唯一神器每把全设施限造 1 件（可跨人调拨，绝不克隆失衡）。可用多余 <strong>PE-BOX (${lab.peBank})</strong> 采购三明治与同事小礼物！</p>
          </div>
          <div class="arm-targets">${targetTabs}</div>
        </div>

        <div class="arm-guide-strip">
          <div class="ags-colors">
            <span><strong>四色伤害：</strong></span>
            <span style="color:#ff5a5a;">● 红伤=扣HP</span>
            <span style="color:#eef2ff;">● 白伤=扣SP</span>
            <span style="color:#b77cff;">● 黑伤=双扣HP+SP</span>
            <span style="color:#5ae3ff;">● 蓝伤=按HP比例重创</span>
          </div>
          <div class="ags-res">
            <span><strong>限额规则：</strong><code>1/1</code> 为唯一件，点击「调拨」可直接换手给当前目标。</span>
            <button id="btn-open-guide-armory" class="ags-more-btn">📖 装备与四维完整说明</button>
          </div>
        </div>

        <div class="arm-train-strip">${trainBtns}</div>

        <div class="guide-tabs">${filterBtns}</div>

        <div class="arm-columns">
          <div>
            <h3 class="arm-col-title">[兵器] E.G.O 武装兵器库</h3>
            <div class="arm-list">${weaponCards || "<p class='empty-hint'>此品阶暂无已显影武装。</p>"}</div>
            ${hiddenWeapons > 0 ? `<div class="arm-locked-hint">🔒 尚有 ${hiddenWeapons} 件高阶 E.G.O 兵器蓝图未显影（随异想体收容进度逐步解封）</div>` : ""}
          </div>
          <div>
            <h3 class="arm-col-title">[防具] E.G.O 防护西装 / 大衣</h3>
            <div class="arm-list">${suitCards || "<p class='empty-hint'>此品阶暂无已显影护衣。</p>"}</div>
            ${hiddenSuits > 0 ? `<div class="arm-locked-hint">🔒 尚有 ${hiddenSuits} 件高阶 E.G.O 护衣蓝图未显影（随异想体收容进度逐步解封）</div>` : ""}
          </div>
        </div>

        <div class="lobo-tools-panel" style="margin-top:16px;">
          <div class="ltp-head" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span>🛒 战地补给站 & 同事生活礼物专柜（把溢出的 PE 换成战力与心意！）</span>
            <label style="font-size:12px;color:#cbd5e1;">礼物赠送对象：
              <select id="sel-gift-target" class="cmb-target-sel">
                ${aliveCws.map((c) => `<option value="${c.id}" ${uiPrefs.giftTargetId === c.id ? "selected" : ""}>${c.name} (羁绊 ${lab.squad[c.id].bond})</option>`).join("")}
              </select>
            </label>
          </div>
          <div class="supply-grid">${supplyCards}</div>
        </div>
      </div>
    `;
  }

  // 收容档案只列出已启用的收容室与工具。
  function renderCodexView(state, lab) {
    const active = Object.values(D.ABNORMALITIES).filter((ab) => lab.abnos[ab.id]?.unlocked);
    const tools = Object.values(D.TOOL_ABNORMALITIES || {}).filter((tool) => lab.day >= tool.unlockDay);
    const abCards = active.map((ab) => {
      const st = lab.abnos[ab.id];
      const rm = D.RISK_META[ab.risk];
      const gj = D.ABNO_GIJINKA?.[ab.id];
      const gjUnlocked = Boolean(gj && (st.obsLevel >= 3 || (lab.unlockedGijinkas || []).includes(ab.id) || state.meta.gallery.includes(gj.img)));
      return `
        <article class="codex-abno-card" style="--risk-color:${rm.color};">
          <div class="ca-head" style="display:flex;align-items:center;gap:10px;">
            ${ab.img ? `<img src="${ab.img}" alt="${ab.name}" class="abno-thumb" style="cursor:pointer;" data-inspect-cg-src="${ab.img}" data-inspect-cg-title="${ab.code} · ${ab.name}" />` : ""}
            <div style="flex:1;min-width:0;">
              <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${ab.risk}</span>
              <strong style="margin-left:6px;">${ab.code} · ${ab.name}</strong>
              <div style="font-size:11.5px;color:#94a3b8;margin-top:3px;">产箱 ${st.peCollected} · Lv.${st.obsLevel}/3</div>
            </div>
            ${gjUnlocked ? `<button class="btn-gijinka-view" data-inspect-cg-src="${gj.img}" data-inspect-cg-title="${ab.name}（认知拟态）">🎀 拟态CG</button>` : ""}
          </div>
          <p>${ab.flavor}</p>
          <div class="ca-tips">${st.obsLevel > 0 ? ab.tips.slice(0, st.obsLevel).join("<br>") : "尚未解密管理须知。"} </div>
        </article>
      `;
    }).join("");
    const toolCards = tools.map((tool) => `
      <article class="codex-abno-card" style="--risk-color:#e2bf58;">
        <div class="ca-head" style="display:flex;align-items:center;gap:10px;">
          ${tool.img ? `<img src="${tool.img}" alt="${tool.name}" class="abno-thumb" style="cursor:pointer;" data-inspect-cg-src="${tool.img}" data-inspect-cg-title="${tool.code} · ${tool.name}" />` : ""}
          <div>
            <span class="abno-risk" style="color:#fde68a;">工具</span>
            <strong>${tool.code} · ${tool.name}</strong>
          </div>
        </div>
        <p>${tool.flavor || ""}</p>
        <div class="ca-tips">${tool.effectSummary || ""}${tool.curseSummary ? `<br><span style="color:#fca5a5;">${tool.curseSummary}</span>` : ""}</div>
      </article>
    `).join("");
    return `<div class="lobo-codex-wrap"><h2>收容档案</h2><div class="codex-abno-grid">${abCards}${toolCards}</div></div>`;
  }

  // 观察等级 Lv.3 满级突破时立即弹出的全屏特写剧场弹窗
  function renderGijinkaUnlockModal(state, lab) {
    const queue = lab.pendingGijinkaPopups || [];
    const abnoId = queue[0];
    const gj = D.ABNO_GIJINKA?.[abnoId];
    const ab = D.ABNORMALITIES?.[abnoId];
    if (!gj || !ab) return "";
    const rm = D.RISK_META[ab.risk] || D.RISK_META.ZAYIN;
    return `
      <div class="lobo-modal-overlay gijinka-fs-overlay" id="lobo-gijinka-unlock-bg" style="--risk-color:${rm.color};">
        <div class="gijinka-fs-backdrop" style="background-image:url('${gj.img}');"></div>
        <div class="gijinka-fs-vignette"></div>
        <div class="gijinka-fs-topbar">
          <div class="gijinka-fs-badge">🎀 观察等级 Lv.3 满级突破 · 认知拟态 CG 解锁</div>
          <button id="btn-close-gijinka-x" class="lm-close gijinka-fs-x" title="关闭">&times;</button>
        </div>
        <div class="gijinka-fs-stage">
          <img src="${gj.img}" alt="${ab.name}" class="gijinka-fs-img" />
        </div>
        <div class="gijinka-fs-caption">
          <div class="gijinka-fs-caption-inner">
            <div class="gijinka-fs-text">
              <div class="gijinka-fs-meta">
                <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${ab.risk}</span>
                <span class="gj-code-line">${ab.code}</span>
              </div>
              <h2>${ab.name}</h2>
              <p class="gj-quote">${gj.unlockQuote}</p>
            </div>
            <div class="gijinka-fs-actions">
              <span class="gj-saved-tip">✔ 已自动收录进画廊与图鉴</span>
              <button id="btn-close-gijinka-popup" class="lobo-choice-btn primary gijinka-fs-cta">
                ✨ 收录进图鉴并继续${queue.length > 1 ? `（余 ${queue.length - 1} 张）` : ""}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 点击高清立绘大图观赏窗
  function renderInspectPersonModal(state, lab) {
    const ip = uiPrefs.inspectPerson;
    let body = "";
    if (ip.type === "coworker") {
      const cw = D.COWORKERS[ip.id];
      const st = lab.squad[ip.id];
      const dynQuote = D.getCoworkerDynamicQuote ? D.getCoworkerDynamicQuote(ip.id, st) : cw.quote;
      const grade = D.getAgentGrade(st.attrs);
      const curMood = uiPrefs.inspectCwMood || "normal";
      const moodDefs = [
        { id: "normal", label: "基础立绘" },
        { id: "blush", label: "娇羞差分" },
        { id: "hurt", label: "战损差分" }
      ];
      const moodBtns = moodDefs.map((m) => {
        const path = cw.moods?.[m.id] || (m.id === "normal" ? cw.portrait : null);
        const ready = Boolean(path && (m.id === "normal" || D.READY_PORTRAIT_VARIANTS?.has(path)));
        if (!ready) return "";
        return `<button class="btn-ghost btn-mood-pill ${curMood === m.id ? "active" : ""}" data-cw-mood="${m.id}">${m.label}</button>`;
      }).join("");
      const resolved = D.resolveCoworkerPortrait ? D.resolveCoworkerPortrait(cw, curMood === "normal" ? "" : curMood, null) : { src: cw.portrait };
      body = `
        <div class="inspect-grid">
          <div class="inspect-img-col">
            <img src="${resolved.src}" alt="${cw.name}" class="inspect-portrait ${st.status === "dead" ? "dead-gray" : ""}" onerror="this.onerror=null;if('${cw.fallbackPortrait || ""}')this.src='${cw.fallbackPortrait || ""}'" />
          </div>
          <div class="inspect-details">
            <span class="ins-tag">${cw.codename} · 当前 ${grade.roman} 级</span>
            <h2>${cw.name}</h2>
            <div class="ins-role">${cw.title}</div>
            <div class="ins-mood-row" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;">${moodBtns}</div>
            <p class="ins-quote">${dynQuote}</p>
            <div class="ins-visual"><strong>外观特征：</strong>${cw.visualDetail}</div>
            <div class="ins-skill"><strong>✨ 战场专长【${cw.skill.name}】：</strong>${cw.skill.desc}</div>
            <div class="ins-stats">
              勇气 ${st.attrs.fortitude} · 谨慎 ${st.attrs.prudence} · 自律 ${st.attrs.temperance} · 正义 ${st.attrs.justice} · 好感羁绊 ${st.bond}/100
            </div>
            ${st.status === "dead" ? `<div class="ins-dead">✝ 阵亡档案：${st.deathReason}</div>` : ""}
          </div>
        </div>
      `;
    }

    return `
      <div class="lobo-modal-overlay" id="lobo-inspect-bg">
        <div class="lobo-modal-card wide">
          <button id="btn-close-inspect" class="lm-close top-right">&times;</button>
          ${body}
        </div>
      </div>
    `;
  }

  function renderCorridorEncounterModal(lab) {
    const enc = (D.CORRIDOR_ENCOUNTERS || []).find((e) => e.id === lab.activeCorridorEvent);
    if (!enc) return "";
    return `
      <div class="lobo-modal-overlay" id="lobo-corridor-bg">
        <div class="lobo-modal-card wide corridor-card">
          <div class="lm-head">
            <h3>⚡ 走廊突发随机遭遇 · ${enc.title}</h3>
          </div>
          <p class="corridor-desc">${enc.desc}</p>
          <div class="corridor-opts">
            <button class="lobo-choice-btn primary" data-corridor-opt="A"><span>▸ ${enc.optA.label}</span></button>
            <button class="lobo-choice-btn" data-corridor-opt="B"><span>▸ ${enc.optB.label}</span></button>
          </div>
        </div>
      </div>
    `;
  }

  // 新手入职指南、四维属性与 E.G.O 装备数值百科弹窗
  function renderGuideModal() {
    const sec = uiPrefs.guideSection || "loop";
    let contentHtml = "";

    if (sec === "loop") {
      contentHtml = `
        <div class="guide-section-body">
          <div class="guide-visual-grid">
            <div class="guide-visual-card">
              <img class="gvc-thumb" src="assets/abnos/one_sin.webp" alt="一罪与百善" />
              <div>
                <strong>入门安心提款机 · 一罪与百善</strong>
                <p>最推荐 Day 39 入职练手的 ZAYIN 级房：先点【🔓 6 PE 解密偏好】，再选最高成功率工种（通常本能/洞察）稳稳产箱。</p>
              </div>
            </div>
            <div class="guide-visual-card">
              <img class="gvc-thumb" src="assets/abnos/punishing_bird.webp" alt="惩戒鸟" />
              <div>
                <strong>⚠️ 战斗禁忌 · 小鸟不可先打！</strong>
                <p>惩戒鸟越狱时只是在走廊乱啄几口。<b>千万不要主动攻击它</b>，切【防御/无视】等它啄完自己飞回笼子，乱砍会直接狂暴秒杀员工！</p>
              </div>
            </div>
            <div class="guide-visual-card">
              <img class="gvc-thumb" src="assets/abnos/tool_heart.webp" alt="渴望之心" />
              <div>
                <strong>工具借调 &amp; 双人羁绊合击</strong>
                <p>打 Boss 前可从控制部借【渴望之心】全员增伤 +30%（当日须赢一仗归还）；把搭档羁绊养到 <code>62+</code> 能在战场直接按出金框连携技！</p>
              </div>
            </div>
          </div>
          <div class="guide-card">
            <h4>1. 每日基本作业流：提取 PE-BOX（Day 39 → Day 50）</h4>
            <p>你作为第 39 天前线补位员工加入主设施，需要在 12 班轮班内撑过光之种终幕。每天右上角会显示今日部门能源指标（如 <code>35 PE</code>），点击任意已解锁收容室派人作业即可。</p>
            <ul>
              <li>工作会分为两段：先根据属性与偏好产生第一波箱子，随后触发收容室<strong>临场异动选择</strong>，选对可稳住计数器与额外产箱。</li>
              <li><strong>走廊突发 &amp; 隐藏记忆 CG：</strong>收工回廊会撞见突发抉择；同时满足<strong>高羁绊搭档、低回溯信赖安吉拉、或黑森林三鸟齐聚</strong>等隐藏条件，还能解锁专属记忆名场面（解锁后可在档案图鉴重温）。</li>
            </ul>
          </div>
          <div class="guide-card">
            <h4>2. 逆卡巴拉熔毁警报（☣ 红灯危机）与巡检 AP</h4>
            <p>每完成 <strong>2 次工作</strong>，逆卡巴拉熔毁等级上升 1 级，并随机点亮几间收容室的<strong>红灯熔毁警报</strong>。请<strong>立刻优先派人进去工作一次</strong>即可消灯；切到顶部 <strong>【☕ 巡检工单】</strong> 可花费每日 <code>3 AP</code> 在茶水间加血/升羁绊、提前拆熔毁雷或执行黑活赏金！</p>
          </div>
        </div>
      `;
    } else if (sec === "stats") {
      contentHtml = `
        <div class="guide-section-body">
          <div class="guide-grid-2">
            <div class="guide-stat-box" style="--scolor:#e55353;">
              <h5>🔴 勇气（Fortitude）</h5>
              <p><strong>主控生命与【本能】作业：</strong>决定员工最大 <strong>HP 上限</strong>（每 5 点训练永久提高 HP），并提高【本能】类喂食/照料工作成功率。</p>
            </div>
            <div class="guide-stat-box" style="--scolor:#eceff4;">
              <h5>⚪ 谨慎（Prudence）</h5>
              <p><strong>主控理智与【洞察】作业：</strong>决定员工最大 <strong>SP 精神上限</strong>，减少恐怖房间的精神掉秤（SP 归零会陷入恐慌失控），提高【洞察】成功率。</p>
            </div>
            <div class="guide-stat-box" style="--scolor:#b77cff;">
              <h5>🟣 自律（Temperance）</h5>
              <p><strong>主控产箱效率与【沟通】作业：</strong>直接拉高全流程基础 PE 产箱稳定度与 E.G.O 饰品掉落几率，决定【沟通】成功率。</p>
            </div>
            <div class="guide-stat-box" style="--scolor:#5ae3ff;">
              <h5>🔵 正义（Justice）</h5>
              <p><strong>主控镇压暴击、闪避与【压迫】作业：</strong>镇压战斗中提供先手/暴击与免伤几率，决定【压迫】成功率。</p>
            </div>
          </div>
          <div class="guide-card">
            <h4>🌟 员工晋升体系（Ⅰ → Ⅴ 级）与部长核心共鸣</h4>
            <p>在【⚔ E.G.O特训】花费 <code>8 PE</code> 训练任意属性后，当你四维属性的<strong>平均值</strong>依次突破 <code>28（Ⅱ级） / 42（Ⅲ级） / 56（Ⅳ级） / 72（Ⅴ级）</code> 时，左侧个人面板会亮起金色晋升提示：</p>
            <ul>
              <li>点击后将进入原版部长专属<strong>核心抑制共鸣剧场</strong>（Malkuth 掌控、Yesod+Hod 洞察自律、Netzach+Gebura 生机与决意、Binah+Hokma 极境调律）。</li>
              <li>每次晋升不仅解锁剧情深度与高阶武器门槛，还会永久赋予小队<strong>常驻强力被动光环</strong>（如全属性减伤、每轮回血回蓝、额外暴击等）。</li>
            </ul>
          </div>
        </div>
      `;
    } else {
      contentHtml = `
        <div class="guide-section-body">
          <div class="guide-card">
            <h4>1. 四大伤害颜色与护甲抗性倍率（重中之重！）</h4>
            <p>无论是异想体攻击还是我方 E.G.O 武器，伤害都分为四色；护甲右侧显示如 <code>红0.6 · 白1.2 · 黑1.5 · 蓝2.0</code> 的数字即为<strong>受伤倍率</strong>：</p>
            <div class="guide-color-list">
              <div class="guide-badge-pill" style="--bcol:#ff5a5a;"><strong style="color:#ff5a5a;">RED（红伤）</strong>：直接扣减 <strong>HP 生命值</strong>（HP 归零立即阵亡）。</div>
              <div class="guide-badge-pill" style="--bcol:#eef2ff;"><strong style="color:#eef2ff;">WHITE（白伤）</strong>：直接扣减 <strong>SP 精神值</strong>（SP 归零陷入恐慌失常）。</div>
              <div class="guide-badge-pill" style="--bcol:#b77cff;"><strong style="color:#b77cff;">BLACK（黑伤）</strong>：<strong>同时</strong>对 HP 与 SP 造成双重侵蚀打击。</div>
              <div class="guide-badge-pill" style="--bcol:#5ae3ff;"><strong style="color:#5ae3ff;">PALE（蓝伤/苍白）</strong>：无视肉体防御，按<strong>最大生命值百分比</strong>造成致命灵魂伤！</div>
            </div>
            <p class="guide-tip-line">💡 <strong>抗性数字速查：</strong><code>0.4</code> = 只受 40% 伤害（极抗！）；<code>1.0</code> = 原额伤害；<code>1.5 ~ 2.0</code> = <strong>致命弱点</strong>，穿错进对应房间会瞬间暴毙！</p>
          </div>
          <div class="guide-card">
            <h4>2. E.G.O 兵器、护衣锻造与特殊词条</h4>
            <ul>
              <li><strong>解锁与锻造：</strong>先解锁并提取对应异想体，即可在【⚔ E.G.O特训】花费 PE-BOX 锻造其专属武器与护甲；部分 TETH/HE/WAW 装备需要穿戴者达到指定的<strong>勇气/谨慎/自律/正义</strong>数值门槛。</li>
              <li><strong>危险等级压制（ZAYIN &lt; TETH &lt; HE &lt; WAW &lt; ALEPH）：</strong>穿低级护甲硬扛高级异想体（如 ALEPH《失乐园/白夜残响》）会承受跨级碾压增伤！</li>
              <li><strong>魔弹步枪（Magic Bullet）与工具异想体：</strong>部分高阶 E.G.O 带有双刃剑特性——例如魔弹威力恐怖且自带贯穿，但全局累计射出<strong>第 7 发</strong>时必定倒转诅咒友军；设施工具如《渴望之心》也能在关键天借用增伤 30%。</li>
            </ul>
          </div>
        </div>
      `;
    }

    return `
      <div class="lobo-modal-overlay" id="lobo-guide-bg">
        <div class="lobo-modal-card wide guide-modal">
          <div class="lm-head">
            <h3>📘 脑叶公司控制部入职手册 · 教程与装备数值说明</h3>
            <button id="btn-close-guide" class="lm-close">&times;</button>
          </div>
          <div class="guide-tabs">
            <button class="guide-tab-btn ${sec === "loop" ? "active" : ""}" data-guide-tab="loop">🔁 每日流程与熔毁教程</button>
            <button class="guide-tab-btn ${sec === "stats" ? "active" : ""}" data-guide-tab="stats">📊 四维属性与 Ⅰ→Ⅴ 晋升</button>
            <button class="guide-tab-btn ${sec === "ego" ? "active" : ""}" data-guide-tab="ego">⚔ E.G.O 装备与四色抗性</button>
          </div>
          ${contentHtml}
          <div class="guide-footer">
            <button id="btn-close-guide-foot" class="lobo-choice-btn primary">✔ 已了解操作，回到控制部</button>
          </div>
        </div>
      </div>
    `;
  }

  // 互动小游戏：逆卡巴拉手动稳压共振条（指针实时摆动，精确卡进中心绿区）
  function renderStabilizerModal(state, lab) {
    const used = lab.stabilizerUsedToday;
    const resMsg = uiPrefs.stabilizerResult;
    return `
      <div class="lobo-modal-overlay" id="lobo-stab-bg">
        <div class="lobo-modal-card stab-modal">
          <div class="lm-head">
            <h3>🎛 逆卡巴拉手动稳压仪（每日校准 1 次）</h3>
            <button id="btn-close-stab" class="lm-close">&times;</button>
          </div>
          <p class="stab-desc">看准红色指针滑入中央 <strong>绿色最佳共振区 (40%~60%)</strong> 或浅蓝合格区时按下锁定！成功可免费赚取 PE-BOX 并安抚动摇的收容室；按歪了则会爆火花吓坏隔壁异想体！</p>
          <div class="stab-track">
            <div class="stab-zone-good" style="left:24%;width:52%;"></div>
            <div class="stab-zone-perfect" style="left:40%;width:20%;"></div>
            <div class="stab-needle" id="stab-needle" style="left:${uiPrefs.stabilizerPos}%;"></div>
          </div>
          ${resMsg ? `<div class="stab-result ${resMsg.missed ? "is-bad" : "is-ok"}">${resMsg.msg}</div>` : ""}
          <div class="stab-actions">
            ${!used ? `<button id="btn-stab-lock" class="lobo-choice-btn primary">⚡ 瞬间锁定共振指针！</button>` : `<button class="lobo-choice-btn" disabled>今日稳压校准已完成</button>`}
            <button id="btn-close-stab-foot" class="lobo-choice-btn">返回总控台</button>
          </div>
        </div>
      </div>
    `;
  }

  // 控制部有奖问答模态框
  function renderQuizModal(state, lab) {
    const q = uiPrefs.activeQuiz || D.LAB_QUIZZES[0];
    const fb = uiPrefs.quizFeedback;
    return `
      <div class="lobo-modal-overlay" id="lobo-quiz-bg">
        <div class="lobo-modal-card quiz-modal">
          <div class="lm-head">
            <h3>📝 脑叶机密有奖问答 · ${q.dept}</h3>
            <button id="btn-close-quiz" class="lm-close">&times;</button>
          </div>
          <div class="quiz-status-bar">
            <span>今日正式奖励资格：<strong>${(lab.dailyQuizzesUsed ?? (lab.quizDoneToday ? 2 : 0)) >= 2 ? "今日 2 题加薪已领完（当前仅练手）" : `🎁 今日可领 ${2 - (lab.dailyQuizzesUsed || 0)}/2 题（PE +${q.reward?.pe || 6} · 连胜 ${lab.quizStreak || 0}${lab.quizStreak >= 2 ? " 下题+3!" : ""}）`}</strong></span>
          </div>
          <div class="quiz-q-box">${q.q}</div>
          <div class="quiz-opts">
            ${q.options.map((opt, idx) => `
              <button class="lobo-choice-btn ${fb && idx === q.correct ? "primary" : ""}" data-quiz-opt="${idx}" ${fb ? "disabled" : ""}>
                <span>${opt}</span>
              </button>
            `).join("")}
          </div>
          ${fb ? `<div class="quiz-fb ${fb.isCorrect ? "is-ok" : "is-bad"}">${fb.resultMsg}</div>` : ""}
          <div class="quiz-footer">
            <button id="btn-quiz-next" class="lobo-choice-btn">🎲 换一道彩蛋难题</button>
            <button id="btn-close-quiz-foot" class="lobo-choice-btn">返回控制部</button>
          </div>
        </div>
      </div>
    `;
  }

  // 主管 X 加密单向耳麦直连窗口
  function renderManagerCommModal(state, lab) {
    const comm = L.getAvailableManagerComm ? L.getAvailableManagerComm(lab) : null;
    const replyRes = uiPrefs.managerReplyResult;
    const aceInfo = D.getAceRank ? D.getAceRank(lab.managerTrust || 0, lab.promotedTier || 1) : { tag: "新人", color: "#94a3b8" };
    return `
      <div class="lobo-modal-overlay" id="lobo-comm-bg">
        <div class="lobo-modal-card quiz-modal">
          <div class="lm-head">
            <h3>📡 主管（X）单向加密频段 · ${aceInfo.tag}</h3>
            <button id="btn-close-comm" class="lm-close">&times;</button>
          </div>
          <div class="quiz-status-bar">
            <span>当前主管信赖值：<strong>${lab.managerTrust || 0}</strong>（≥ 15 解封 R 社武器护甲 · ≥ 30 解封裁决神兵）</span>
          </div>
          ${replyRes ? `
            <div class="quiz-fb is-ok">${replyRes}</div>
          ` : comm ? `
            <div class="quiz-q-box">
              <strong style="display:block;color:#fde047;margin-bottom:6px;">${comm.title}</strong>
              ${comm.body}
            </div>
            <div class="quiz-opts">
              <button class="lobo-choice-btn primary" data-reply-comm="${comm.id}:A"><span>${comm.optA.label}</span></button>
              <button class="lobo-choice-btn" data-reply-comm="${comm.id}:B"><span>${comm.optB.label}</span></button>
            </div>
          ` : `
            <div class="quiz-q-box">📡 频段暂时静默中……头顶玻璃那端的【主管 X】正在观察你们下一步的表现（继续推进天数、提升等阶或完美压制高危异想体将触发新的主管秘密直连）。</div>
          `}
          <div class="quiz-footer">
            <button id="btn-close-comm-foot" class="lobo-choice-btn">断开直连回到岗位</button>
          </div>
        </div>
      </div>
    `;
  }

  // 脑叶公司独立专属成就勋章墙模态框
  function renderAchievementsModal(state, lab) {
    const Ach = window.UF.LobotomyAchievements;
    if (!Ach) return "";
    const unlockedIds = Ach.getUnlockedIds(state);
    const total = Ach.LIST.length;
    const pct = total ? Math.round((unlockedIds.length / total) * 100) : 0;
    const cat = uiPrefs.achCat || "all";
    const rows = Ach.LIST.filter((a) => cat === "all" || a.cat === cat);

    const tabsHtml = Ach.CATEGORIES.map((c) => `
      <button class="guide-tab-btn ${cat === c.id ? "active" : ""}" data-ach-cat="${c.id}">${c.name}</button>
    `).join("");

    const cardsHtml = rows.map((a) => {
      const done = unlockedIds.includes(a.id);
      const rm = D.RISK_META[a.risk] || D.RISK_META.ZAYIN;
      return `
        <article class="lobo-ach-card ${done ? "unlocked" : "locked"}" style="--ach-color:${rm.color};">
          <div class="lac-icon-col">
            <div class="lac-badge">${done ? a.icon : "🔒"}</div>
            <span class="abno-risk" style="background:${rm.bg};color:${rm.color};border-color:${rm.color};">${a.risk}</span>
          </div>
          <div class="lac-body">
            <div class="lac-head">
              <h4>${a.title}</h4>
              <span class="lac-state">${done ? "✔ 已入库归档" : "待触发"}</span>
            </div>
            <div class="lac-sub">${a.subtitle}</div>
            <p class="lac-desc">${a.desc}</p>
            <div class="lac-quote">${done ? `💬 ${a.quote}` : "🗝 [ 机密批注：完成该条件后解封安吉拉/部门主管评语 ]"}</div>
          </div>
        </article>
      `;
    }).join("");

    return `
      <div class="lobo-modal-overlay" id="lobo-ach-bg">
        <div class="lobo-modal-card wide ach-modal">
          <div class="lm-head">
            <h3>🏆 LOBOTOMY CORP. // 脑叶线专属趣味成就录</h3>
            <button id="btn-close-ach" class="lm-close">&times;</button>
          </div>
          <div class="ach-prog-banner">
            <div class="apb-top">
              <span>已归档机密勋章：<strong>${unlockedIds.length} / ${total}</strong></span>
              <strong>归档完成率 ${pct}%</strong>
            </div>
            <div class="lobo-bar-track"><div class="lobo-bar-fill fill-green" style="width:${pct}%"></div></div>
          </div>
          <div class="guide-tabs">${tabsHtml}</div>
          <div class="lobo-ach-grid">${cardsHtml}</div>
          <div class="guide-footer">
            <button id="btn-close-ach-foot" class="lobo-choice-btn primary">返回设施指挥台</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindEvents(el, state, lab) {
    const AudioEngine = window.UF.AudioEngine;

    el.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.toast = null;
        lab.activeTab = btn.dataset.tab;
        render(state);
      };
    });

    el.querySelectorAll("[data-scene-choice]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        L.handleSceneChoice(state, Number(btn.dataset.sceneChoice));
        render(state);
      };
    });

    el.querySelectorAll("[data-open-work]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.workModalAbnoId = btn.dataset.openWork;
        render(state);
      };
    });

    el.querySelectorAll("[data-unlock-abno]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("coin");
        L.unlockAbnoTip(state, btn.dataset.unlockAbno);
        render(state);
      };
    });

    const btnBroadcast = el.querySelector("#btn-cycle-broadcast");
    if (btnBroadcast) {
      btnBroadcast.onclick = () => {
        AudioEngine?.playSfx("click");
        const list = D.getCompanyBroadcasts
          ? D.getCompanyBroadcasts(lab)
          : (D.COMPANY_BROADCASTS || []).map((b) => (typeof b === "string" ? b : b.text));
        lab.latestWorkBroadcast = null;
        lab.broadcastIdx = ((lab.broadcastIdx || 0) + 1) % Math.max(1, list.length);
        render(state);
      };
    }

    const btnCloseToast = el.querySelector("#btn-close-lobo-toast");
    if (btnCloseToast) {
      btnCloseToast.onclick = () => { uiPrefs.toast = null; render(state); };
    }

    el.querySelectorAll("[data-use-tool]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.useToolAbnormality(state, btn.dataset.useTool);
        if (res.ok) { AudioEngine?.playSfx("knowledge"); uiPrefs.toast = null; }
        else showToast(res.msg, true);
        render(state);
      };
    });

    el.querySelectorAll("[data-patrol-spot]").forEach((btn) => {
      btn.onclick = () => {
        const [spotId, cwId] = btn.dataset.patrolSpot.split(":");
        const res = L.doPatrolAction(state, spotId, cwId || null);
        if (res.ok) { AudioEngine?.playSfx("coin"); uiPrefs.toast = null; }
        else showToast(res.msg, true);
        render(state);
      };
    });

    el.querySelectorAll("[data-errand-opt]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        L.resolveDailyErrand(state, btn.dataset.errandOpt);
        render(state);
      };
    });

    const btnEndDay = el.querySelector("#btn-lobo-endday");
    if (btnEndDay) {
      btnEndDay.onclick = () => {
        AudioEngine?.playSfx("click");
        L.triggerDayEndOrOrdeal(state);
        render(state);
      };
    }

    const btnPromote = el.querySelector("#btn-lobo-promote");
    if (btnPromote) {
      btnPromote.onclick = () => {
        AudioEngine?.playSfx("knowledge");
        L.startPromotionResonance(state);
        render(state);
      };
    }

    // 指派工作弹窗内部事件
    const closeWorkModal = el.querySelector("#btn-close-work-modal");
    if (closeWorkModal) {
      closeWorkModal.onclick = () => { uiPrefs.workModalAbnoId = null; uiPrefs.workOvertime = false; render(state); };
    }
    const chkOvertime = el.querySelector("#chk-lobo-overtime");
    if (chkOvertime) {
      chkOvertime.onchange = () => { uiPrefs.workOvertime = chkOvertime.checked; };
    }
    el.querySelectorAll("[data-pick-actor]").forEach((btn) => {
      btn.onclick = () => { uiPrefs.workActorId = btn.dataset.pickActor; render(state); };
    });
    el.querySelectorAll("[data-exec-work]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        const abId = uiPrefs.workModalAbnoId;
        const ot = Boolean(uiPrefs.workOvertime);
        const res = L.startWork(state, uiPrefs.workActorId, abId, btn.dataset.execWork, ot, uiPrefs.shyMood);
        if (res && !res.ok) {
          showToast(res.msg, true);
          render(state);
          return;
        }
        uiPrefs.workModalAbnoId = null;
        uiPrefs.workOvertime = false;
        render(state);
      };
    });

    // 实时收容中段选择 & 出门报告
    el.querySelectorAll("[data-work-mid]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        L.resolveWorkMidOption(state, Number(btn.dataset.workMid));
        render(state);
      };
    });
    const btnFinishWork = el.querySelector("#btn-finish-work");
    if (btnFinishWork) {
      btnFinishWork.onclick = () => {
        AudioEngine?.playSfx("click");
        L.finishWorkAndCheckBreach(state);
        render(state);
      };
    }

    // 镇压战斗选择与支援王牌
    el.querySelectorAll("[data-ally-sel]").forEach((sel) => {
      sel.onchange = () => {
        const allyId = sel.dataset.allySel;
        uiPrefs.combatDraft[allyId] = { ...(uiPrefs.combatDraft[allyId] || {}), targetUid: sel.value };
      };
    });
    el.querySelectorAll("[data-ally-cmd]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        const [allyId, cmdType] = btn.dataset.allyCmd.split(":");
        uiPrefs.combatDraft[allyId] = { ...(uiPrefs.combatDraft[allyId] || {}), type: cmdType };
        render(state);
      };
    });
    const btnExecCombat = el.querySelector("#btn-cmb-exec");
    if (btnExecCombat) {
      btnExecCombat.onclick = () => {
        runWithCombatFx(state, lab, () => L.executeCombatRound(state, uiPrefs.combatDraft));
        render(state);
      };
    }
    const btnHireRed = el.querySelector("#btn-hire-littlered");
    if (btnHireRed) {
      btnHireRed.onclick = () => {
        const tgtUid = uiPrefs.combatDraft?.player?.targetUid;
        const res = runWithCombatFx(state, lab, () => L.hireLittleRedInCombat(state, tgtUid));
        if (!res.ok) showToast(res.msg, true);
        render(state);
      };
    }
    const btnCallRabbit = el.querySelector("#btn-call-rabbit");
    if (btnCallRabbit) {
      btnCallRabbit.onclick = () => {
        const res = runWithCombatFx(state, lab, () => L.callRabbitTeam(state, uiPrefs.combatDraft));
        if (!res.ok) showToast(res.msg, true);
        render(state);
      };
    }
    const btnAllAttack = el.querySelector("#btn-cmb-allattack");
    if (btnAllAttack && lab.activeCombat) {
      btnAllAttack.onclick = () => {
        AudioEngine?.playSfx("click");
        const liveEnemies = lab.activeCombat.enemies.filter((e) => e.hp > 0);
        const safeTarget = liveEnemies.find((e) => e.sourceAbnoId !== "punishing_bird" || e.enraged) || liveEnemies[0];
        lab.activeCombat.allies.forEach((al) => {
          if (al.retreated) return;
          uiPrefs.combatDraft[al.id] = { type: "attack", targetUid: safeTarget?.uid };
        });
        showToast("🎯 已配置全员集火当前主力目标！", false);
        render(state);
      };
    }
    const btnAllGuard = el.querySelector("#btn-cmb-allguard");
    if (btnAllGuard && lab.activeCombat) {
      btnAllGuard.onclick = () => {
        AudioEngine?.playSfx("click");
        const firstEnemy = lab.activeCombat.enemies.find((e) => e.hp > 0);
        lab.activeCombat.allies.forEach((al) => {
          if (al.retreated) return;
          uiPrefs.combatDraft[al.id] = { type: "guard", targetUid: firstEnemy?.uid };
        });
        showToast("🛡 已配置全军防御掩护！", false);
        render(state);
      };
    }
    const btnAutoPreset = el.querySelector("#btn-cmb-autopreset");
    if (btnAutoPreset && lab.activeCombat) {
      btnAutoPreset.onclick = () => {
        AudioEngine?.playSfx("click");
        const cmb = lab.activeCombat;
        const liveEnemies = cmb.enemies.filter((e) => e.hp > 0);
        const needSandwich = (lab.combatTools.sandwich || 0) > 0 && cmb.allies.some((a) => {
          const o = a.isPlayer ? lab.player : lab.squad[a.id];
          return !a.retreated && o && (o.status === undefined || o.status === "alive") && o.sp < o.maxSp * 0.45;
        });
        cmb.allies.forEach((al) => {
          if (al.retreated) return;
          const obj = al.isPlayer ? lab.player : lab.squad[al.id];
          if (!al.isPlayer && obj.status !== "alive") return;
          if (al.isPlayer && needSandwich) {
            uiPrefs.combatDraft.player = { type: "sandwich", targetUid: liveEnemies[0]?.uid };
            return;
          }
          if (obj.hp < obj.maxHp * 0.4 && lab.combatTools.ampoule > 0) {
            uiPrefs.combatDraft[al.id] = { type: "heal", targetUid: liveEnemies[0]?.uid };
            return;
          }
          if ((obj.skillCooldown || 0) <= 0 && (al.isPlayer || ["celia", "rowan", "mireille"].includes(al.id))) {
            uiPrefs.combatDraft[al.id] = { type: "skill", targetUid: liveEnemies[0]?.uid };
            return;
          }
          const weap = D.EGO_WEAPONS[obj.weapon] || D.EGO_WEAPONS.ego_w_baton;
          const bestTarget = liveEnemies.find((e) => e.sourceAbnoId !== "punishing_bird" && e.weakness === weap.dmgType)
            || liveEnemies.find((e) => e.sourceAbnoId !== "punishing_bird")
            || liveEnemies[0];
          if (bestTarget?.sourceAbnoId === "punishing_bird" && !bestTarget.enraged) {
            uiPrefs.combatDraft[al.id] = { type: "guard", targetUid: bestTarget.uid };
          } else {
            uiPrefs.combatDraft[al.id] = { type: "attack", targetUid: bestTarget?.uid };
          }
        });
        showToast("⚡ 已按弱点克制、回避惩戒鸟与残血急救自动配置好本轮指令！", false);
        render(state);
      };
    }
    const btnCmbRewind = el.querySelector("#btn-cmb-rewind");
    el.querySelectorAll("[data-synergy-combo]").forEach((btn) => {
      btn.onclick = () => {
        const comboId = btn.dataset.synergyCombo;
        const res = runWithCombatFx(state, lab, () => L.executeSynergyCombo(state, comboId));
        if (!res?.ok) showToast(res?.msg || "连携发动失败", true);
        else {
          AudioEngine?.playSfx("crit");
          showToast(`🌟 ${res.msg}`, false);
        }
        render(state);
      };
    });
    if (btnCmbRewind) {
      btnCmbRewind.onclick = () => {
        AudioEngine?.playSfx("knowledge");
        const res = L.rewindCurrentDay(state);
        if (res && !res.ok) showToast(res.msg, true);
        else if (!res?.ended) showToast(`主管已按回溯键（累计第 ${lab.rewindsUsed} 次）！`, true);
        render(state);
      };
    }
    const btnCmbAcceptLoss = el.querySelector("#btn-cmb-accept-loss");
    if (btnCmbAcceptLoss) {
      btnCmbAcceptLoss.onclick = () => {
        AudioEngine?.playSfx("danger");
        L.acceptDefeatEnding(state);
        render(state);
      };
    }
    const btnCmbWin = el.querySelector("#btn-cmb-victory");
    if (btnCmbWin) {
      btnCmbWin.onclick = () => {
        AudioEngine?.playSfx("coin");
        L.leaveVictoryCombat(state);
        render(state);
      };
    }

    // 自由恶作剧 & 同事/安吉拉分组下拉菜单交互
    el.querySelectorAll("[data-interact-sel]").forEach((sel) => {
      sel.onchange = () => {
        const charId = sel.dataset.interactSel;
        uiPrefs.charSelectChoice = uiPrefs.charSelectChoice || {};
        uiPrefs.charSelectChoice[charId] = Number(sel.value);
        const box = sel.closest(".sfc-interact-box");
        const hint = box?.querySelector(".sib-preview-hint");
        const chosenOpt = sel.options[sel.selectedIndex];
        if (hint && chosenOpt) hint.textContent = chosenOpt.textContent || "";
        const execBtn = box?.querySelector("[data-char-exec]");
        if (execBtn) {
          execBtn.disabled = Boolean(chosenOpt?.disabled) || (lab.socialAp ?? 0) <= 0;
        }
      };
    });
    el.querySelectorAll("[data-char-exec]").forEach((btn) => {
      btn.onclick = () => {
        const charId = btn.dataset.charExec;
        const sel = el.querySelector(`[data-interact-sel="${charId}"]`);
        const oIdx = sel ? Number(sel.value) : 0;
        const res = L.interactCharacter(state, charId, oIdx);
        if (res.ok) {
          AudioEngine?.playSfx("knowledge");
          showToast(res.outcome.text, false);
        } else {
          showToast(res.msg, true);
        }
        render(state);
      };
    });

    // 偷瞄主管监控彩蛋 / 稳压小游戏 / 有奖问答入口
    const btnObserveCam = el.querySelector("#btn-observe-camera");
    if (btnObserveCam) {
      btnObserveCam.onclick = () => {
        AudioEngine?.playSfx("knowledge");
        const ev = L.observeManagerCamera(state);
        showToast(ev.text, ev.sp < 0);
        render(state);
      };
    }
    const btnOpenStab = el.querySelector("#btn-open-stabilizer");
    if (btnOpenStab) {
      btnOpenStab.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.stabilizerResult = null;
        uiPrefs.stabilizerPos = 50;
        uiPrefs.showStabilizerModal = true;
        render(state);
      };
    }
    if (uiPrefs.showStabilizerModal && !lab.stabilizerUsedToday) {
      stopStabilizerAnim();
      uiPrefs.stabilizerTimer = setInterval(() => {
        uiPrefs.stabilizerPos += uiPrefs.stabilizerDir * 2.8;
        if (uiPrefs.stabilizerPos >= 96) { uiPrefs.stabilizerPos = 96; uiPrefs.stabilizerDir = -1; }
        if (uiPrefs.stabilizerPos <= 4) { uiPrefs.stabilizerPos = 4; uiPrefs.stabilizerDir = 1; }
        const needle = el.querySelector("#stab-needle");
        if (needle) needle.style.left = `${uiPrefs.stabilizerPos}%`;
      }, 28);
    }
    const btnStabLock = el.querySelector("#btn-stab-lock");
    if (btnStabLock) {
      btnStabLock.onclick = () => {
        stopStabilizerAnim();
        const pos = uiPrefs.stabilizerPos;
        const tier = (pos >= 40 && pos <= 60) ? "perfect" : (pos >= 24 && pos <= 76) ? "good" : "miss";
        const res = L.submitStabilizerGame(state, tier);
        uiPrefs.stabilizerResult = res;
        AudioEngine?.playSfx(tier === "miss" ? "danger" : "coin");
        render(state);
      };
    }
    const closeStab = () => { stopStabilizerAnim(); uiPrefs.showStabilizerModal = false; render(state); };
    const btnCloseStab = el.querySelector("#btn-close-stab");
    if (btnCloseStab) btnCloseStab.onclick = closeStab;
    const btnCloseStabFoot = el.querySelector("#btn-close-stab-foot");
    if (btnCloseStabFoot) btnCloseStabFoot.onclick = closeStab;

    const btnOpenQuiz = el.querySelector("#btn-open-quiz");
    if (btnOpenQuiz) {
      btnOpenQuiz.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.activeQuiz = D.LAB_QUIZZES[Math.floor(Math.random() * D.LAB_QUIZZES.length)];
        uiPrefs.quizFeedback = null;
        uiPrefs.showQuizModal = true;
        render(state);
      };
    }
    el.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.submitLabQuiz(state, uiPrefs.activeQuiz.id, Number(btn.dataset.quizOpt));
        uiPrefs.quizFeedback = res;
        AudioEngine?.playSfx(res.isCorrect ? "coin" : "danger");
        render(state);
      };
    });
    const btnQuizNext = el.querySelector("#btn-quiz-next");
    if (btnQuizNext) {
      btnQuizNext.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.activeQuiz = D.LAB_QUIZZES[Math.floor(Math.random() * D.LAB_QUIZZES.length)];
        uiPrefs.quizFeedback = null;
        render(state);
      };
    }
    const closeQuiz = () => { uiPrefs.showQuizModal = false; render(state); };
    const btnCloseQuiz = el.querySelector("#btn-close-quiz");
    if (btnCloseQuiz) btnCloseQuiz.onclick = closeQuiz;
    const btnCloseQuizFoot = el.querySelector("#btn-close-quiz-foot");
    if (btnCloseQuizFoot) btnCloseQuizFoot.onclick = closeQuiz;

    // 害羞脸实时变脸定时器（看脸上班！）
    if (lab.phase === "FACILITY" && lab.abnos?.shy_look?.unlocked && !uiPrefs.workModalAbnoId) {
      stopShyAnim();
      const moods = ["happy", "neutral", "angry"];
      uiPrefs.shyTimer = setInterval(() => {
        const next = moods[(moods.indexOf(uiPrefs.shyMood) + 1) % moods.length];
        uiPrefs.shyMood = next;
        const box = el.querySelector("#shy-live-mood-shy_look");
        if (box) {
          box.className = `shy-live-mood ${next}`;
          box.innerHTML = `实时窗内表情：<strong>${next === "happy" ? "😊 温柔笑脸（抓紧点进！+25%成功率）" : next === "angry" ? "😡 阴森怒脸（千万别进！）" : "😐 僵硬呆滞（普通）"}</strong>`;
        }
      }, 1500);
    }

    // 主管加密直连频段 / 别碰我彩蛋 / NPC私生活日常碎片
    const btnOpenComm = el.querySelector("#btn-open-manager-comm");
    if (btnOpenComm) {
      btnOpenComm.onclick = () => {
        AudioEngine?.playSfx("knowledge");
        uiPrefs.managerReplyResult = null;
        uiPrefs.showManagerModal = true;
        render(state);
      };
    }
    el.querySelectorAll("[data-reply-comm]").forEach((btn) => {
      btn.onclick = () => {
        const [cid, optKey] = btn.dataset.replyComm.split(":");
        const res = L.respondManagerComm(state, cid, optKey);
        if (res.ok) {
          AudioEngine?.playSfx("coin");
          uiPrefs.managerReplyResult = res.note;
        }
        render(state);
      };
    });
    const closeComm = () => { uiPrefs.showManagerModal = false; render(state); };
    const btnCloseComm = el.querySelector("#btn-close-comm");
    if (btnCloseComm) btnCloseComm.onclick = closeComm;
    const btnCloseCommFoot = el.querySelector("#btn-close-comm-foot");
    if (btnCloseCommFoot) btnCloseCommFoot.onclick = closeComm;

    const btnDontTouch = el.querySelector("#btn-dont-touch");
    if (btnDontTouch) {
      btnDontTouch.onclick = () => {
        const res = L.pressDontTouchMe(state);
        AudioEngine?.playSfx("danger");
        showToast(res.msg, true);
        render(state);
      };
    }

    const btnNpcLife = el.querySelector("#btn-npc-life");
    if (btnNpcLife) {
      btnNpcLife.onclick = () => {
        AudioEngine?.playSfx("click");
        const ep = L.triggerNpcLifeEvent(state);
        uiPrefs.latestLifeEpisode = ep;
        render(state);
      };
    }
    const btnCloseLife = el.querySelector("#btn-close-life-card");
    if (btnCloseLife) btnCloseLife.onclick = () => { uiPrefs.latestLifeEpisode = null; render(state); };

    // E.G.O 工坊 & 训练
    el.querySelectorAll("[data-arm-target]").forEach((btn) => {
      btn.onclick = () => { uiPrefs.armoryTarget = btn.dataset.armTarget; uiPrefs.toast = null; render(state); };
    });
    el.querySelectorAll("[data-craft]").forEach((btn) => {
      btn.onclick = () => {
        const [kind, id] = btn.dataset.craft.split(":");
        const res = L.craftEgo(state, kind, id);
        if (res.ok) { AudioEngine?.playSfx("coin"); showToast("提取锻造完成，现可为小队成员穿戴！", false); }
        else showToast(res.msg, true);
        render(state);
      };
    });
    el.querySelectorAll("[data-equip]").forEach((btn) => {
      btn.onclick = () => {
        const [kind, id] = btn.dataset.equip.split(":");
        const res = L.equipEgo(state, uiPrefs.armoryTarget, kind, id);
        if (res.ok) { AudioEngine?.playSfx("click"); showToast("换装已完成，抗性与面板同步生效！", false); }
        else showToast(res.msg, true);
        render(state);
      };
    });
    el.querySelectorAll("[data-train-attr]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.trainAttribute(state, uiPrefs.armoryTarget, btn.dataset.trainAttr);
        if (res.ok) { AudioEngine?.playSfx("coin"); showToast("四维训练完成（对应属性 +5）！", false); }
        else showToast(res.msg, true);
        render(state);
      };
    });

    // 查看高清同事或部长立绘大图
    el.querySelectorAll("[data-inspect-cw]").forEach((card) => {
      card.onclick = () => { uiPrefs.inspectCwMood = "normal"; uiPrefs.inspectPerson = { type: "coworker", id: card.dataset.inspectCw }; render(state); };
    });
    el.querySelectorAll("[data-cw-mood]").forEach((btn) => {
      btn.onclick = () => { AudioEngine?.playSfx("click"); uiPrefs.inspectCwMood = btn.dataset.cwMood; render(state); };
    });
    el.querySelectorAll("[data-inspect-cg-src]").forEach((card) => {
      card.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.cgInspect = { src: card.dataset.inspectCgSrc, title: card.dataset.inspectCgTitle || "档案图览" };
        render(state);
      };
    });
    const closeIns = el.querySelector("#btn-close-inspect");
    if (closeIns) closeIns.onclick = () => { uiPrefs.inspectPerson = null; render(state); };

    // 新手教程与数值指南开关、标签与横幅事件
    const openGuide = (sec) => {
      AudioEngine?.playSfx("click");
      if (sec) uiPrefs.guideSection = sec;
      uiPrefs.showGuideModal = true;
      render(state);
    };
    const btnGuideTop = el.querySelector("#btn-lobo-guide");
    if (btnGuideTop) btnGuideTop.onclick = () => openGuide();
    const btnLoboJukebox = el.querySelector("#btn-lobo-jukebox");
    if (btnLoboJukebox) btnLoboJukebox.onclick = () => {
      AudioEngine?.unlock();
      window.UF.openJukebox?.();
    };
    const btnGuideLeft = el.querySelector("#btn-open-guide-left");
    if (btnGuideLeft) btnGuideLeft.onclick = () => openGuide("stats");
    const btnGuideBanner = el.querySelector("#btn-open-guide-banner");
    if (btnGuideBanner) btnGuideBanner.onclick = () => openGuide("loop");
    const btnGuideArmory = el.querySelector("#btn-open-guide-armory");
    if (btnGuideArmory) btnGuideArmory.onclick = () => openGuide("ego");
    const btnDismissBanner = el.querySelector("#btn-dismiss-guide-banner");
    if (btnDismissBanner) {
      btnDismissBanner.onclick = () => {
        L.dismissTutorial?.(state);
        render(state);
      };
    }
    el.querySelectorAll("[data-tut-jump]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        lab.activeTab = btn.dataset.tutJump;
        render(state);
      };
    });
    const btnThreeBirds = el.querySelector("#btn-trigger-threebirds");
    if (btnThreeBirds) {
      btnThreeBirds.onclick = () => {
        AudioEngine?.playSfx("danger");
        const res = L.triggerThreeBirdsEvent?.(state);
        if (res && !res.ok) showToast(res.msg, true);
        render(state);
      };
    }
    el.querySelectorAll("[data-corridor-opt]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.resolveCorridorEncounter?.(state, btn.dataset.corridorOpt);
        AudioEngine?.playSfx("knowledge");
        if (res?.msg) showToast(res.msg, false);
        render(state);
      };
    });
    el.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.guideSection = btn.dataset.guideTab;
        render(state);
      };
    });
    const closeGuide = () => {
      uiPrefs.showGuideModal = false;
      lab.storyFlags = lab.storyFlags || {};
      lab.storyFlags.seenGuideBanner = true;
      render(state);
    };
    const btnCloseGuide = el.querySelector("#btn-close-guide");
    if (btnCloseGuide) btnCloseGuide.onclick = closeGuide;
    const btnCloseGuideFoot = el.querySelector("#btn-close-guide-foot");
    if (btnCloseGuideFoot) btnCloseGuideFoot.onclick = closeGuide;

    // 同事页面快捷跳转到军械库给对应成员配装特训 + 高阶同僚主动核验编入
    el.querySelectorAll("[data-squad-armory]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.armoryTarget = btn.dataset.squadArmory;
        lab.activeTab = "armory";
        render(state);
      };
    });
    el.querySelectorAll("[data-recruit-cw]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.tryRecruitCoworker?.(state, btn.dataset.recruitCw, "主动核验调派");
        if (res?.ok) {
          AudioEngine?.playSfx("coin");
          showToast(`🎖 ${res.name} 已正式编入控制部行动小队！`, false);
        } else {
          showToast(res?.msg || "尚未满足解锁条件。", true);
        }
        render(state);
      };
    });

    // 脑叶专属成就弹窗 & 解锁提示条事件
    const btnOpenAch = el.querySelector("#btn-open-lobo-ach");
    if (btnOpenAch) {
      btnOpenAch.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.showAchModal = true;
        render(state);
      };
    }
    el.querySelectorAll("[data-ach-cat]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.achCat = btn.dataset.achCat;
        render(state);
      };
    });
    const closeAch = () => { uiPrefs.showAchModal = false; render(state); };
    const btnCloseAch = el.querySelector("#btn-close-ach");
    if (btnCloseAch) btnCloseAch.onclick = closeAch;
    const btnCloseAchFoot = el.querySelector("#btn-close-ach-foot");
    if (btnCloseAchFoot) btnCloseAchFoot.onclick = closeAch;
    el.querySelectorAll("[data-dismiss-ach]").forEach((btn) => {
      btn.onclick = () => {
        if (uiPrefs.achAutoTimer) clearTimeout(uiPrefs.achAutoTimer);
        const idx = Number(btn.dataset.dismissAch);
        if (Array.isArray(lab.pendingAchToasts)) lab.pendingAchToasts.splice(idx, 1);
        render(state);
      };
    });

    if (uiPrefs.achAutoTimer) clearTimeout(uiPrefs.achAutoTimer);
    if (Array.isArray(lab.pendingAchToasts) && lab.pendingAchToasts.length > 0) {
      uiPrefs.achAutoTimer = setTimeout(() => {
        const stack = el.querySelector(".lobo-ach-toast-stack");
        if (stack) stack.classList.add("is-leaving");
        setTimeout(() => {
          if (Array.isArray(lab.pendingAchToasts) && lab.pendingAchToasts.length > 0) {
            lab.pendingAchToasts.length = 0;
            render(state);
          }
        }, 380);
      }, 5500);
    }

    // 结局跳转按钮与无限加班入口、日志过滤、三明治/盲盒、军需商店与图鉴页签
    el.querySelectorAll("[data-log-filter]").forEach((btn) => {
      btn.onclick = () => { uiPrefs.logFilter = btn.dataset.logFilter; render(state); };
    });
    const btnSandFac = el.querySelector("#btn-use-sandwich-fac");
    if (btnSandFac) {
      btnSandFac.onclick = () => {
        const res = L.useSandwichInFacility(state);
        if (res.ok) { AudioEngine?.playSfx("heal"); showToast(res.msg, false); }
        else showToast(res.msg, true);
        render(state);
      };
    }
    const btnBlackbox = el.querySelector("#btn-roll-blackbox");
    if (btnBlackbox) {
      btnBlackbox.onclick = () => {
        const res = L.rollBlackboxMachine(state);
        if (res.ok) { AudioEngine?.playSfx("coin"); showToast(res.msg, false); }
        else showToast(res.msg, true);
        render(state);
      };
    }
    el.querySelectorAll("[data-arm-filter]").forEach((btn) => {
      btn.onclick = () => { AudioEngine?.playSfx("click"); uiPrefs.armoryFilter = btn.dataset.armFilter; render(state); };
    });
    const selGiftTgt = el.querySelector("#sel-gift-target");
    if (selGiftTgt) selGiftTgt.onchange = () => { uiPrefs.giftTargetId = selGiftTgt.value; };
    el.querySelectorAll("[data-buy-supply]").forEach((btn) => {
      btn.onclick = () => {
        const res = L.buySupplyItem(state, btn.dataset.buySupply, uiPrefs.giftTargetId);
        if (res.ok) { AudioEngine?.playSfx("heal"); showToast(res.msg, false); }
        else showToast(res.msg, true);
        render(state);
      };
    });
    const btnEndless = el.querySelector("#btn-lobo-endless");
    if (btnEndless) {
      btnEndless.onclick = () => {
        AudioEngine?.playSfx("knowledge");
        L.startEndlessShift(state);
        render(state);
      };
    }
    const btnShowEnds = el.querySelector("#btn-lobo-show-endings");
    if (btnShowEnds) btnShowEnds.onclick = () => document.getElementById("btn-endings")?.click();
    const btnRestartCreate = el.querySelector("#btn-lobo-restart-create");
    if (btnRestartCreate) btnRestartCreate.onclick = () => document.getElementById("btn-restart")?.click();

    const btnCgZoom = el.querySelector("#btn-lobo-cg-zoom");
    if (btnCgZoom) {
      btnCgZoom.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.cgInspect = { src: btnCgZoom.dataset.cgSrc, title: btnCgZoom.dataset.cgTitle };
        render(state);
      };
    }
    const closeCg = () => { uiPrefs.cgInspect = null; render(state); };
    const btnCloseCg = el.querySelector("#btn-close-cg-inspect");
    if (btnCloseCg) btnCloseCg.onclick = closeCg;
    const bgCg = el.querySelector("#lobo-cg-inspect-bg");
    if (bgCg) bgCg.onclick = (e) => { if (e.target === bgCg) closeCg(); };

    const closeGj = () => {
      AudioEngine?.playSfx("click");
      L.dismissGijinkaPopup?.(state);
      render(state);
    };
    const btnCloseGj = el.querySelector("#btn-close-gijinka-popup");
    if (btnCloseGj) btnCloseGj.onclick = closeGj;
    const btnCloseGjX = el.querySelector("#btn-close-gijinka-x");
    if (btnCloseGjX) btnCloseGjX.onclick = closeGj;
    const bgGj = el.querySelector("#lobo-gijinka-unlock-bg");
    if (bgGj) bgGj.onclick = (e) => { if (e.target === bgGj) closeGj(); };

    // 手机端折叠员工卡 & 底部悬浮导航栏 / 快捷下拉抽屉事件
    const btnToggleRoster = el.querySelector("#btn-toggle-mobile-roster");
    if (btnToggleRoster) {
      btnToggleRoster.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.mobileRosterOpen = !uiPrefs.mobileRosterOpen;
        render(state);
      };
    }
    const btnMobPromote = el.querySelector("#btn-mobile-promote");
    if (btnMobPromote) {
      btnMobPromote.onclick = () => el.querySelector("#btn-lobo-promote")?.click();
    }
    const btnToggleMenu = el.querySelector("#btn-toggle-mobile-menu");
    if (btnToggleMenu) {
      btnToggleMenu.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.mobileMenuOpen = !uiPrefs.mobileMenuOpen;
        render(state);
      };
    }
    const closeMobMenu = () => { uiPrefs.mobileMenuOpen = false; render(state); };
    const btnCloseMobMenu = el.querySelector("#btn-close-mobile-menu");
    if (btnCloseMobMenu) btnCloseMobMenu.onclick = closeMobMenu;
    const bgMobDrawer = el.querySelector("#lobo-mobile-drawer-bg");
    if (bgMobDrawer) bgMobDrawer.onclick = (e) => { if (e.target === bgMobDrawer) closeMobMenu(); };

    el.querySelectorAll("[data-dock-tab]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.toast = null;
        uiPrefs.mobileMenuOpen = false;
        lab.activeTab = btn.dataset.dockTab;
        pendingMobileScroll = "main";
        render(state);
      };
    });
    const btnDockEndDay = el.querySelector("#btn-dock-endday");
    if (btnDockEndDay) {
      btnDockEndDay.onclick = () => {
        uiPrefs.mobileMenuOpen = false;
        AudioEngine?.playSfx("click");
        L.triggerDayEndOrOrdeal(state);
        pendingMobileScroll = "main";
        render(state);
      };
    }
    el.querySelectorAll("[data-dock-proxy]").forEach((btn) => {
      btn.onclick = () => {
        const sel = btn.dataset.dockProxy;
        uiPrefs.mobileMenuOpen = false;
        render(state);
        el.querySelector(sel)?.click();
      };
    });
    el.querySelectorAll("[data-dock-global]").forEach((btn) => {
      btn.onclick = () => {
        const sel = btn.dataset.dockGlobal;
        uiPrefs.mobileMenuOpen = false;
        render(state);
        document.querySelector(sel)?.click();
      };
    });
    const btnDockSandwich = el.querySelector("[data-dock-sandwich]");
    if (btnDockSandwich) {
      btnDockSandwich.onclick = () => {
        uiPrefs.mobileMenuOpen = false;
        const res = L.useSandwichInFacility(state);
        if (res.ok) { AudioEngine?.playSfx("heal"); showToast(res.msg, false); }
        else showToast(res.msg, true);
        render(state);
      };
    }
    const btnDockBlackbox = el.querySelector("[data-dock-blackbox]");
    if (btnDockBlackbox) {
      btnDockBlackbox.onclick = () => {
        uiPrefs.mobileMenuOpen = false;
        const res = L.rollBlackboxMachine(state);
        if (res.ok) { AudioEngine?.playSfx("coin"); showToast(res.msg, false); }
        else showToast(res.msg, true);
        render(state);
      };
    }
    el.querySelectorAll("[data-dock-roster]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.mobileMenuOpen = false;
        uiPrefs.mobileRosterOpen = btn.dataset.dockRoster ? true : !uiPrefs.mobileRosterOpen;
        pendingMobileScroll = "roster";
        render(state);
      };
    });
    el.querySelectorAll("[data-dock-top]").forEach((btn) => {
      btn.onclick = () => {
        AudioEngine?.playSfx("click");
        uiPrefs.mobileMenuOpen = false;
        pendingMobileScroll = "top";
        render(state);
      };
    });

    if (pendingMobileScroll) {
      const targetMode = pendingMobileScroll;
      pendingMobileScroll = null;
      requestAnimationFrame(() => {
        if (targetMode === "top") window.scrollTo({ top: 0, behavior: "smooth" });
        else if (targetMode === "roster") el.querySelector(".lobo-left-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
        else el.querySelector(".lobo-main-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // 恢复滚轮位置，消除按钮点击后跳回顶部问题
    const mainEl = el.querySelector(".lobo-main-panel");
    const rosterEl = el.querySelector(".lobo-left-roster");
    const logEl = el.querySelector(".lobo-log-list");
    const modalEl = el.querySelector(".lobo-modal-card, .lobo-modal-window");
    if (mainEl && lastScrollSnap.main) mainEl.scrollTop = lastScrollSnap.main;
    if (rosterEl && lastScrollSnap.roster) rosterEl.scrollTop = lastScrollSnap.roster;
    if (logEl && lastScrollSnap.log) logEl.scrollTop = lastScrollSnap.log;
    if (modalEl && lastScrollSnap.modal) modalEl.scrollTop = lastScrollSnap.modal;
    if (lastScrollSnap.root) el.scrollTop = lastScrollSnap.root;

    if (pendingCombatFx) {
      const fx = pendingCombatFx;
      pendingCombatFx = null;
      const Fb = window.UF.Feedback;
      const isCrit = fx.victory || fx.brokeShield || fx.maxHit >= 60;
      const isDanger = fx.defeat || fx.totalAllyLoss >= 25;
      const mainSfx = fx.victory ? "crit" : fx.defeat ? "danger" : fx.brokeShield ? "shield" : isCrit ? "crit" : fx.totalEnemyDmg > 0 ? "slash" : fx.totalAllyHeal > 0 ? "heal" : "parry";
      Fb?.trigger(isCrit || isDanger ? "large" : "medium", {
        sfx: mainSfx,
        trauma: fx.defeat ? 0.85 : isCrit ? 0.62 : fx.totalEnemyDmg > 0 ? 0.34 : 0.16,
        flash: isCrit || isDanger,
        tone: isDanger ? "danger" : "gold"
      });
      requestAnimationFrame(() => {
        Object.entries(fx.enemyPops || {}).forEach(([uid, info]) => {
          const card = el.querySelector(`[data-enemy-uid="${uid}"]`);
          if (card) Fb?.popDelta(card, info.text, info.tone);
        });
        Object.entries(fx.allyPops || {}).forEach(([aid, info]) => {
          const row = el.querySelector(`[data-ally-row="${aid}"]`);
          if (row) Fb?.popDelta(row, info.text, info.tone);
        });
      });
    }
  }

  function closeTopOverlay() {
    if (!currentState || !L.inside(currentState)) return false;
    if (uiPrefs.mobileMenuOpen) { uiPrefs.mobileMenuOpen = false; render(currentState); return true; }
    if ((currentState.flags?.lab?.pendingGijinkaPopups || []).length > 0) { L.dismissGijinkaPopup?.(currentState); render(currentState); return true; }
    if (uiPrefs.cgInspect) { uiPrefs.cgInspect = null; render(currentState); return true; }
    if (uiPrefs.inspectPerson) { uiPrefs.inspectPerson = null; render(currentState); return true; }
    if (uiPrefs.workModalAbnoId) { uiPrefs.workModalAbnoId = null; uiPrefs.workOvertime = false; render(currentState); return true; }
    if (uiPrefs.showStabilizerModal) { stopStabilizerAnim(); uiPrefs.showStabilizerModal = false; render(currentState); return true; }
    if (uiPrefs.showQuizModal) { uiPrefs.showQuizModal = false; render(currentState); return true; }
    if (uiPrefs.showManagerModal) { uiPrefs.showManagerModal = false; render(currentState); return true; }
    if (uiPrefs.showAchModal) { uiPrefs.showAchModal = false; render(currentState); return true; }
    if (uiPrefs.showGuideModal) { uiPrefs.showGuideModal = false; render(currentState); return true; }
    if (uiPrefs.latestLifeEpisode) { uiPrefs.latestLifeEpisode = null; render(currentState); return true; }
    if (uiPrefs.toast) { uiPrefs.toast = null; render(currentState); return true; }
    return false;
  }

  return { render, closeTopOverlay };
})();
