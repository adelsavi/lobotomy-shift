// 脑叶公司《Ⅰ级收容员工》独立引擎：属性成长、收容作业推演、逆卡巴拉熔毁、四色EGO配装与回合制镇压战斗
window.UF = window.UF || {};
window.UF.ENDINGS = window.UF.ENDINGS || {};

window.UF.Lobotomy = (() => {
  const origin = "lobotomy_employee";
  const D = window.UF.LobotomyData;
  const S = window.UF.LobotomyStory;

  // 登记 9 大脑叶独立结局到独立结局壁（不再向都市线注入 ORIGINS/ITEMS/Carriage）
  window.UF.ENDINGS.lab_outside = { id: "lab_outside", origin, type: "脑叶总部 · 真结局", title: "下班以后还有路", desc: "全员（或幸存羁绊者）在第 50 日白夜后踢开外闸，活生生走出 L 巢地下地狱。" };
  window.UF.ENDINGS.lab_last_door = { id: "lab_last_door", origin, type: "脑叶总部 · 幸存", title: "她们签完了字", desc: "带着牺牲战友的遗物，与残存的同伴迎着黑雨走上都市街道。" };
  window.UF.ENDINGS.lab_duplicate = { id: "lab_duplicate", origin, type: "脑叶总部 · 隐藏", title: "副本请勿销毁", desc: "拒绝独活，投身光之种核心熔炉点亮整座L巢，留下永不销毁的名册副本。" };
  window.UF.ENDINGS.lab_replacement = { id: "lab_replacement", origin, type: "脑叶总部 · 隐藏", title: "席位始终有人", desc: "在孤寂、绝望与异想体侵蚀后留在了控制部椅子上，用非人的声音迎候下一批新人。" };
  window.UF.ENDINGS.lab_loss = { id: "lab_loss", origin, type: "脑叶总部 · 事故", title: "交班人缺席", desc: "在某次熔毁或怪物镇压中倒下，工位在五分钟内被擦洗一空。" };
  window.UF.ENDINGS.lab_angela_redemption = { id: "lab_angela_redemption", origin, type: "脑叶总部 · 极难真彩蛋", title: "百万天之外的黎明", desc: "满足全部极难条件并集齐安吉拉心结碎片——你撕碎百万年的冷酷剧本，把机器与女伴一并拉出了无尽循环。" };
  window.UF.ENDINGS.lab_mimic = { id: "lab_mimic", origin, type: "脑叶总部 · 血肉吞噬", title: "你好，我是新员工", desc: "在『一无所有』的伪音陷阱与崩溃之中被彻底披上人皮取代，微笑着走向下一班大厅。" };
  window.UF.ENDINGS.lab_melody = { id: "lab_melody", origin, type: "脑叶总部 · 疯狂共鸣", title: "鲜血圆舞与终章绝唱", desc: "失足落入红舞鞋或歌唱机的血肉旋律之中，双脚在没有尽头的节拍里踏碎走廊。" };
  window.UF.ENDINGS.lab_rewind_loop = { id: "lab_rewind_loop", origin, type: "脑叶总部 · 时空死锁", title: "主管的无限回溯囚笼", desc: "过度依赖时间回溯抹去失败代价，令整组员工与记忆永远卡在了同一秒的钟摆裂隙。" };

  function inside(s) {
    return Boolean(s && s.origin === origin && s.flags && s.flags.lab && !s.flags.lab.released);
  }

  function pickShuffled(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function buildRandomSchedule(eraId = "early") {
    const zayin = pickShuffled(D.RANDOM_POOL.zayin || []);
    const teth = pickShuffled(D.RANDOM_POOL.teth);
    const he = pickShuffled(D.RANDOM_POOL.he);
    const waw = pickShuffled(D.RANDOM_POOL.waw);
    const aleph = pickShuffled(D.RANDOM_POOL.aleph.filter((id) => id !== "whitenight_echo"));
    const used = new Set(["one_sin", "whitenight_echo"]);
    const put = (id) => { if (id) used.add(id); return id; };

    let schedule;
    if (eraId === "mid") {
      schedule = {
        1: ["one_sin", put(zayin[0]), put(teth[0]), put(he[0])],
        2: [put(he[1]), put(teth[1])],
        3: [put(waw[0]), put(zayin[1])],
        4: [put(he[2]), put(teth[2])],
        5: [put(waw[1]), put(he[3])],
        6: [put(aleph[0]), put(he[4])],
        7: [put(waw[2]), put(waw[3])],
        8: [put(aleph[1]), put(he[5])],
        9: [put(waw[4]), put(aleph[2])],
        10: ["whitenight_echo", put(waw[5]), put(he[6])],
        11: [put(aleph[3]), put(he[7]), put(waw[6])],
        12: []
      };
    } else {
      schedule = {
        1: ["one_sin", put(zayin[0]), put(teth[0])],
        2: [put(teth[1]), put(he[0])],
        3: [put(he[1]), put(teth[2]), put(zayin[1])],
        4: [put(he[2]), put(he[3])],
        5: [put(waw[0]), put(he[4])],
        6: [put(waw[1]), put(he[5])],
        7: [put(waw[2]), put(waw[3])],
        8: [put(aleph[0]), put(he[6])],
        9: [put(waw[4]), put(aleph[1])],
        10: ["whitenight_echo", put(aleph[2]), put(waw[5])],
        11: [put(waw[6]), put(he[7]), put(aleph[3])],
        12: []
      };
    }

    // 其余未抽进主线的遗珠排入后续增补/无尽队列（如无尽模式首轮即可解锁）
    const unlockMap = {};
    Object.entries(schedule).forEach(([dayStr, ids]) => {
      const dNum = Number(dayStr);
      ids.filter(Boolean).forEach((id) => { unlockMap[id] = dNum; });
    });
    Object.keys(D.ABNORMALITIES).forEach((id) => {
      if (!unlockMap[id]) unlockMap[id] = 12;
    });
    return { schedule, unlockMap };
  }

  function rollShiftModifier(day) {
    if (day <= 1) return null;
    return D.SHIFT_MODIFIERS[Math.floor(Math.random() * D.SHIFT_MODIFIERS.length)];
  }

  function rollDailyBounty(day) {
    const list = D.DEPARTMENT_BOUNTIES || [];
    if (!list.length) return null;
    return list[(day - 1 + Math.floor(Math.random() * list.length)) % list.length];
  }

  function getDeptPerk(lab) {
    const cfg = D.getDayConfig ? D.getDayConfig(lab.day || 1) : D.DAYS_CONFIG[lab.day || 1];
    return D.getDepartmentPerk ? D.getDepartmentPerk(cfg?.deptHead) : { name: "常规调度", desc: "" };
  }

  function getUnlockCost(lab) {
    return Math.max(2, 6 - (getDeptPerk(lab).codexDiscount || 0));
  }

  function getCraftCost(lab, item) {
    const mult = getDeptPerk(lab).egoCraftMult || 1;
    return Math.max(1, Math.round((item?.cost || 0) * mult));
  }

  function getSupplyCost(lab, spec) {
    return Math.max(3, (spec?.cost || 0) - (getDeptPerk(lab).supplyDiscount || 0));
  }

  function getItemCount(lab, kind, egoId) {
    const map = kind === "weapon" ? lab.weaponCounts : lab.suitCounts;
    if (map && typeof map[egoId] === "number") return map[egoId];
    const arr = kind === "weapon" ? lab.ownedWeapons : lab.ownedSuits;
    return arr?.includes(egoId) ? 1 : 0;
  }

  function getItemHolders(lab, kind, egoId, playerName = "你") {
    const holders = [];
    if ((kind === "weapon" ? lab.player.weapon : lab.player.suit) === egoId) {
      holders.push({ id: "player", name: playerName });
    }
    Object.values(lab.squad || {}).forEach((cw) => {
      if (cw.recruited !== false && cw.status === "alive" && (kind === "weapon" ? cw.weapon : cw.suit) === egoId) {
        holders.push({ id: cw.id, name: D.COWORKERS[cw.id]?.name || cw.id });
      }
    });
    return holders;
  }

  function isCwRecruited(lab, cwId) {
    const cw = lab?.squad?.[cwId];
    return Boolean(cw && cw.recruited !== false);
  }

  function isCwAlive(lab, cwId) {
    const cw = lab?.squad?.[cwId];
    return Boolean(cw && cw.recruited !== false && cw.status === "alive");
  }

  function getActiveSquadList(lab) {
    return Object.values(lab?.squad || {}).filter((c) => c.recruited !== false && c.status === "alive");
  }

  function isNewGamePlus(s) {
    return Boolean((s?.meta?.endings || []).length > 0);
  }

  function getCoworkerUnlockProgress(s, lab, cwId) {
    const def = D.COWORKERS[cwId];
    const st = lab?.squad?.[cwId];
    if (!def || !st) return { unlocked: false, windowOpen: false, eligible: false, isNGPlus: false, summary: "" };
    const isNGPlus = isNewGamePlus(s);
    const unlocked = st.recruited !== false;
    if (unlocked) return { unlocked: true, windowOpen: true, eligible: true, isNGPlus, summary: "已在编制队列中" };

    const day = lab.day || 1;
    if (cwId === "rowan") {
      const eligible = day >= (def.unlockDay || 2);
      return { unlocked: false, windowOpen: day >= 2, eligible, isNGPlus, summary: `第 ${def.unlockDay || 2} 班（D-040）报到入列` };
    }
    if (cwId === "celia") {
      const eligible = day >= (def.unlockDay || 4);
      return { unlocked: false, windowOpen: day >= 4, eligible, isNGPlus, summary: `第 ${def.unlockDay || 4} 班（D-042）报到入列` };
    }
    if (cwId === "camilla") {
      const minDay = isNGPlus ? (def.ngPlusDay || 3) : (def.unlockDay || 6);
      const reqSup = isNGPlus ? 1 : 2;
      const reqTier = isNGPlus ? 2 : 3;
      const curSup = lab.totalSuppressions || 0;
      const curTier = lab.promotedTier || 1;
      const windowOpen = day >= minDay;
      const eligible = windowOpen && (curSup >= reqSup || curTier >= reqTier);
      return {
        unlocked: false,
        windowOpen,
        eligible,
        isNGPlus,
        summary: `需抵达第 ${minDay} 班（${isNGPlus ? "二周目提前开放" : "一周目"}）且累计镇压 ≥ ${reqSup} 次（${curSup}/${reqSup}）或晋升至 ${D.PROMOTION_TIERS[reqTier]?.roman || reqTier} 级`
      };
    }
    if (cwId === "iris") {
      const minDay = isNGPlus ? (def.ngPlusDay || 4) : (def.unlockDay || 7);
      const obs2 = Object.values(lab.abnos || {}).filter((a) => a.unlocked && (a.obsLevel || 0) >= 2).length;
      const reqObs = isNGPlus ? 2 : 4;
      const reqTrust = isNGPlus ? 6 : 10;
      const curTrust = lab.managerTrust || 0;
      const curAngela = lab.angelaTrust || 0;
      const windowOpen = day >= minDay;
      const eligible = windowOpen && (obs2 >= reqObs || curTrust >= reqTrust || (!isNGPlus && curAngela >= 12));
      return {
        unlocked: false,
        windowOpen,
        eligible,
        isNGPlus,
        summary: `需抵达第 ${minDay} 班（${isNGPlus ? "二周目提前开放" : "一周目"}）且解密 Lv.2 档案 ≥ ${reqObs} 份（${obs2}/${reqObs}）或主管信赖 ≥ ${reqTrust}（${curTrust}/${reqTrust}）${!isNGPlus ? ` / AI信赖 ≥ 12（${curAngela}/12）` : ""}`
      };
    }
    const minDay = def.unlockDay || 1;
    return { unlocked: false, windowOpen: day >= minDay, eligible: day >= minDay, isNGPlus, summary: `第 ${minDay} 班解锁` };
  }

  function tryRecruitCoworker(s, cwId, reasonTag = "") {
    const lab = bindHelpers(s);
    const st = lab?.squad?.[cwId];
    const def = D.COWORKERS[cwId];
    if (!st || !def) return { ok: false, msg: "档案编号不存在。" };
    if (st.recruited !== false) return { ok: false, msg: "该同僚已在小队中。" };
    const prog = getCoworkerUnlockProgress(s, lab, cwId);
    if (!prog.eligible) return { ok: false, msg: `尚未满足调派解锁条件：${prog.summary}` };
    st.recruited = true;
    st.status = "alive";
    addLog(lab, `🎖 【高阶增援入列】${def.codename}「${def.name}」（${def.title}）已正式调派加入控制部编队！${reasonTag ? `（${reasonTag}）` : ""}`);
    syncOuterState(s);
    return { ok: true, id: cwId, name: def.name };
  }

  function checkCoworkerUnlocks(s, lab) {
    const recruitedNow = [];
    Object.keys(lab?.squad || {}).forEach((cwId) => {
      const st = lab.squad[cwId];
      if (!st || st.recruited !== false) return;
      const prog = getCoworkerUnlockProgress(s, lab, cwId);
      if (prog.eligible) {
        st.recruited = true;
        st.status = "alive";
        const def = D.COWORKERS[cwId];
        recruitedNow.push(`${def.name}（${def.title}）`);
      }
    });
    if (recruitedNow.length) {
      addLog(lab, `🎖 【人员调派扩编】${recruitedNow.join("、")} 已完成权限核验，正式加入本日行动队列！`);
    }
    return recruitedNow;
  }

  function pickDailyErrand(lab) {
    const pool = (D.CORPORATE_ERRANDS || []).filter((e) => {
      if (e.minDay && (lab.day || 1) < e.minDay) return false;
      if (e.reqCws && !e.reqCws.every((id) => isCwAlive(lab, id))) return false;
      return true;
    });
    const used = lab.usedErrandIds || [];
    const fresh = pool.filter((e) => !used.includes(e.id));
    const finalPool = fresh.length ? fresh : (pool.length ? pool : D.CORPORATE_ERRANDS);
    const chosen = finalPool[((lab.day || 1) - 1) % finalPool.length] || D.CORPORATE_ERRANDS[0];
    if (chosen && !used.includes(chosen.id)) {
      lab.usedErrandIds = [...used, chosen.id];
    }
    return chosen;
  }

  function ensureGearStock(lab) {
    lab.weaponCounts = lab.weaponCounts || {};
    lab.suitCounts = lab.suitCounts || {};
    (lab.ownedWeapons || []).forEach((id) => {
      if (!lab.weaponCounts[id]) lab.weaponCounts[id] = id === "ego_w_baton" ? 5 : 1;
    });
    (lab.ownedSuits || []).forEach((id) => {
      if (!lab.suitCounts[id]) lab.suitCounts[id] = id === "ego_s_standard" ? 5 : 1;
    });
    if (!lab.weaponCounts.ego_w_baton) lab.weaponCounts.ego_w_baton = 5;
    if (!lab.suitCounts.ego_s_standard) lab.suitCounts.ego_s_standard = 5;
  }

  function applyGiftBonusToUnit(target, giftId) {
    const gift = D.EGO_GIFTS[giftId];
    if (!gift) return;
    Object.entries(gift.statMods || {}).forEach(([k, v]) => {
      target.attrs[k] = Math.max(10, Math.min(99, (target.attrs[k] || 20) + v));
    });
    const hpAdd = gift.maxHpBonus ?? 4;
    const spAdd = gift.maxSpBonus ?? 4;
    target.maxHp = Math.max(20, target.maxHp + hpAdd);
    target.hp = Math.max(1, Math.min(target.maxHp, target.hp + Math.max(0, hpAdd)));
    target.maxSp = Math.max(20, target.maxSp + spAdd);
    target.sp = Math.max(1, Math.min(target.maxSp, target.sp + Math.max(0, spAdd)));
  }

  function snapshotDayState(lab) {
    const copy = JSON.parse(JSON.stringify({
      day: lab.day,
      peBank: lab.peBank,
      player: lab.player,
      squad: lab.squad,
      abnos: lab.abnos,
      ownedWeapons: lab.ownedWeapons,
      ownedSuits: lab.ownedSuits,
      weaponCounts: lab.weaponCounts,
      suitCounts: lab.suitCounts,
      combatTools: lab.combatTools,
      perks: lab.perks,
      promotedTier: lab.promotedTier,
      angelaTrust: lab.angelaTrust,
      prankScore: lab.prankScore,
      angelaMemories: lab.angelaMemories,
      storyFlags: lab.storyFlags,
      endlessMode: Boolean(lab.endlessMode)
    }));
    lab.daySnapshot = copy;
  }

  // 初始化整套全新《脑叶公司》战役数据结构
  function initialize(s, opts = {}) {
    const challenges = Array.isArray(opts.challenges) ? [...opts.challenges] : [];
    const { schedule, unlockMap } = buildRandomSchedule();
    const abnos = {};
    Object.values(D.ABNORMALITIES).forEach((ab) => {
      const assignedDay = unlockMap[ab.id] || 99;
      abnos[ab.id] = {
        id: ab.id,
        assignedDay,
        unlocked: assignedDay <= 1,
        counter: ab.maxCounter,
        obsLevel: 0,
        peCollected: 0,
        meltdown: false,
        workedCount: 0,
        workedToday: 0,
        revealedPrefs: false
      };
    });

    const squad = {};
    Object.values(D.COWORKERS).forEach((cw) => {
      squad[cw.id] = {
        id: cw.id,
        recruited: cw.startRecruited !== false,
        status: "alive", // alive | dead
        hp: cw.baseHp,
        maxHp: cw.baseHp,
        sp: cw.baseSan,
        maxSp: cw.baseSan,
        bond: 40,
        attrs: { ...cw.attrs },
        weapon: cw.weapon,
        suit: cw.suit,
        gift: null,
        skillCooldown: 0,
        charmed: false,
        panicked: false,
        deathDay: null,
        deathReason: ""
      };
    });

    const day1 = D.DAYS_CONFIG[1];
    s.flags.lab = {
      version: 4,
      day: 1,
      phase: "STORY", // STORY | FACILITY | WORK_STEP | COMBAT | REST | ENDING
      quota: 0,
      quotaTarget: day1.quota,
      peBank: 12,
      workSlotsUsed: 0,
      workSlotsMax: 6,
      overtimeUsed: 0,
      maxOvertime: 1,
      trainCountToday: 0,
      maxTrainPerDay: 2,
      shiftModifier: null,
      dailyBounty: rollDailyBounty(1),
      bountyProgress: 0,
      bountyClaimed: false,
      bountyGoodStreak: true,
      schedule,
      unlockMap,
      meltdownGauge: 0,
      meltdownLevel: 0,
      magicBulletCount: 0,
      ordealTriggeredToday: false,
      dailyCalmCount: 0,
      breachedTodayCount: 0,
      rewindsUsed: 0,
      era: "early",
      challenges,
      profile: {
        originId: opts.originId || null,
        expIds: Array.isArray(opts.expIds) ? [...opts.expIds] : [],
        focusAttr: opts.focusAttr || null
      },
      tutorial: { unlock: false, work: false, patrol: false, armory: false, dismissed: false, bonusClaimed: false },
      corridorEncountersToday: 0,
      activeCorridorEvent: null,
      managerTrust: 2,
      answeredComms: [],
      dontTouchCount: 0,
      dontTouchExplodedToday: false,
      cameraPeeksToday: 0,
      suppressedAbnosToday: [],
      seenLifeIds: [],
      galaxyNeglect: 0,
      laetitiaCurse: false,
      angelaTrust: 0,
      prankScore: 0,
      angelaMemories: [],
      quizDoneToday: false,
      dailyQuizzesUsed: 0,
      quizStreak: 0,
      stabilizerUsedToday: false,
      blackboxUsedToday: false,
      socialAp: 2,
      charInteractedToday: {},
      player: {
        hp: 36,
        maxHp: 36,
        sp: 34,
        maxSp: 34,
        attrs: { fortitude: 24, prudence: 24, temperance: 22, justice: 22 },
        weapon: "ego_w_baton",
        suit: "ego_s_standard",
        gifts: [],
        skillCooldown: 0,
        apostleReviveUsed: false
      },
      ownedWeapons: ["ego_w_baton", "ego_w_beak", "ego_w_penitence"],
      ownedSuits: ["ego_s_standard"],
      weaponCounts: { ego_w_baton: 5, ego_w_beak: 1, ego_w_penitence: 1 },
      suitCounts: { ego_s_standard: 5 },
      combatTools: { ampoule: 2, sandwich: 2 },
      squad,
      abnos,
      storyFlags: {},
      activeTab: "facility",
      activeWork: null,
      activeCombat: null,
      currentScene: null,
      endingResult: null,
      passedDays: 0,
      promotedTier: 1,
      perks: [],
      gutsUsedToday: false,
      patrolAp: 3,
      broadcastIdx: 0,
      dailyErrand: null,
      usedErrandIds: [],
      totalSuppressions: 0,
      errandDoneToday: false,
      heartBorrowedToday: false,
      heartSatisfiedToday: false,
      portraitActiveToday: false,
      blessedAllyId: null,
      giftsGivenCount: 0,
      sandwichesUsedCount: 0,
      endlessMode: false,
      toolsUsedToday: {},
      unlockedGijinkas: [],
      pendingGijinkaPopups: [],
      logs: [{ msg: "⚙ 正在核验新进干员履历档案并乘降梯前往 L 巢控制部……", isBad: false, time: "D1" }]
    };

    s.flags.lab.dailyErrand = pickDailyErrand(s.flags.lab);

    if (opts.eraId) {
      applyStartEra(s, opts.eraId);
    } else {
      snapshotDayState(s.flags.lab);
      syncOuterState(s);
      if (S.buildEraSelectScene) {
        s.flags.lab.phase = "STORY";
        s.flags.lab.currentScene = S.buildEraSelectScene(s.flags.lab, s.name);
        syncOuterState(s);
      } else {
        openMorningStory(s);
      }
    }
  }

  function applyStartEra(s, eraId) {
    const lab = bindHelpers(s);
    const safeEraId = eraId === "mid" ? "mid" : "early";
    const era = D.START_ERAS[safeEraId] || D.START_ERAS.early;
    lab.era = era.id;
    lab.managerTrust = era.initManagerTrust || 2;
    lab.peBank = era.startPe || 14;
    lab.player.attrs = { ...era.startAttrs };
    lab.player.weapon = era.startWeapon;
    lab.player.suit = era.startSuit;
    lab.ownedWeapons = [...era.startWeapons];
    lab.ownedSuits = [...era.startSuits];
    lab.weaponCounts = { ego_w_baton: 5 };
    lab.suitCounts = { ego_s_standard: 5 };
    lab.ownedWeapons.forEach((id) => { if (id !== "ego_w_baton") lab.weaponCounts[id] = 1; });
    lab.ownedSuits.forEach((id) => { if (id !== "ego_s_standard") lab.suitCounts[id] = 1; });

    const { schedule, unlockMap } = buildRandomSchedule(era.id);
    lab.schedule = schedule;
    lab.unlockMap = unlockMap;
    Object.values(lab.abnos).forEach((abState) => {
      const def = D.ABNORMALITIES[abState.id];
      const assignedDay = unlockMap[abState.id] || 99;
      abState.assignedDay = assignedDay;
      abState.unlocked = assignedDay <= 1;
      abState.counter = def.maxCounter;
    });

    if (era.id === "mid") {
      lab.promotedTier = 2;
      lab.perks = ["perk_tier2"];
      lab.player.maxHp += 18; lab.player.hp = lab.player.maxHp;
      lab.player.maxSp += 14; lab.player.sp = lab.player.maxSp;
      lab.quotaTarget = 24;
      Object.values(lab.squad).forEach((cw) => {
        Object.keys(cw.attrs).forEach((k) => { cw.attrs[k] = Math.min(88, cw.attrs[k] + 12); });
        cw.maxHp += 14; cw.hp = cw.maxHp;
        cw.maxSp += 12; cw.sp = cw.maxSp;
        cw.bond += 10;
      });
    }

    const ch = lab.challenges || [];
    if (!ch.includes("blind_containment") && lab.abnos.one_sin) {
      lab.abnos.one_sin.revealedPrefs = true;
    }
    if (ch.includes("quota_overdrive")) {
      lab.quotaTarget = Math.round(lab.quotaTarget * 1.25);
    }
    if (ch.includes("ironman_no_rewind")) {
      lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 2);
      lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 2);
      Object.values(lab.squad).forEach((cw) => {
        cw.attrs.fortitude = Math.min(99, cw.attrs.fortitude + 2);
        cw.attrs.justice = Math.min(99, cw.attrs.justice + 2);
      });
    }

    // 应用捏人身世、随机过往经历与自由专长微调（克制均衡）
    const prof = lab.profile || {};
    const originDef = (D.PLAYER_ORIGINS || []).find((o) => o.id === prof.originId);
    const expDefs = (prof.expIds || []).map((eid) => (D.PLAYER_EXPERIENCES || []).find((e) => e.id === eid)).filter(Boolean);
    const allTraits = [originDef, ...expDefs].filter(Boolean);
    if (allTraits.length) {
      let hpBonus = 0, spBonus = 0, peBonus = 0, ampBonus = 0, sandBonus = 0, bondBonus = 0;
      allTraits.forEach((tr) => {
        Object.entries(tr.attrs || {}).forEach(([k, v]) => {
          if (lab.player.attrs[k] !== undefined) lab.player.attrs[k] = Math.max(15, Math.min(99, lab.player.attrs[k] + v));
        });
        hpBonus += tr.hpDelta || 0;
        spBonus += tr.spDelta || 0;
        peBonus += tr.peDelta || 0;
        ampBonus += tr.ampouleDelta || 0;
        sandBonus += tr.sandwichDelta || 0;
        bondBonus += tr.bondAllDelta || 0;
      });
      if (prof.focusAttr && lab.player.attrs[prof.focusAttr] !== undefined) {
        lab.player.attrs[prof.focusAttr] = Math.min(99, lab.player.attrs[prof.focusAttr] + 2);
      }
      lab.player.maxHp = Math.max(24, lab.player.maxHp + hpBonus);
      lab.player.hp = lab.player.maxHp;
      lab.player.maxSp = Math.max(22, lab.player.maxSp + spBonus);
      lab.player.sp = lab.player.maxSp;
      lab.peBank = Math.max(0, lab.peBank + peBonus);
      lab.combatTools.ampoule += ampBonus;
      lab.combatTools.sandwich += sandBonus;
      if (bondBonus !== 0) {
        Object.values(lab.squad).forEach((cw) => {
          cw.bond = Math.max(10, Math.min(100, cw.bond + bondBonus));
        });
      }
      const traitNames = [originDef ? `身世【${originDef.name}】` : "", expDefs.length ? `经历【${expDefs.map((e) => e.name).join(" / ")}】` : ""].filter(Boolean).join(" · ");
      addLog(lab, `🪪 个人档案核验完毕：${traitNames}。`);
    }

    addLog(lab, `🕰 已确认入职起步配置：【${era.badge}】— ${era.eraNote}`);
    snapshotDayState(lab);
    openMorningStory(s);
  }

  // 把内部核心血量/精神/名字同步回外层 `state`，保证快速存档/外框顶部显示兼容
  function syncOuterState(s) {
    const lab = s.flags.lab;
    if (!lab) return;
    const grade = D.getAgentGrade(lab.player.attrs);
    s.day = lab.day;
    s.hp = Math.max(0, Math.round(lab.player.hp));
    s.maxHp = lab.player.maxHp;
    s.san = Math.max(0, Math.round(lab.player.sp));
    s.maxSan = lab.player.maxSp;
    s.rank = `员工等级 ${grade.roman} · 第${lab.day}班`;
    s.quest = D.DAYS_CONFIG[lab.day]?.title || "控制部中枢值守";
    // 同步同事关系分到 `relations`
    s.relations = s.relations || {};
    Object.keys(lab.squad).forEach((cid) => {
      const cw = lab.squad[cid];
      s.relations[`lab_${cid}`] = (cw.recruited === false || cw.status === "dead") ? 0 : Math.max(0, Math.min(100, cw.bond));
    });
    window.UF.LobotomyAchievements?.evaluate(s);
  }

  function addLog(lab, msg, isBad = false) {
    lab.logs.unshift({ msg, isBad, time: `D${lab.day}` });
    if (lab.logs.length > 40) lab.logs.length = 40;
  }

  function bindHelpers(s) {
    const lab = s.flags.lab;
    lab.log = (msg, isBad = false) => addLog(lab, msg, isBad);
    return lab;
  }

  function openMorningStory(s) {
    const lab = bindHelpers(s);
    lab.phase = "STORY";
    lab.currentScene = S.buildMorningScene(lab, s.name);
    syncOuterState(s);
  }

  function advanceTutorialStep(lab, key) {
    const tut = lab.tutorial;
    if (!tut || tut.dismissed || tut[key]) return;
    tut[key] = true;
    const rewards = { unlock: 2, work: 3, patrol: 2, armory: 3 };
    const names = { unlock: "解密收容档案", work: "完成首次入室收容", patrol: "处理巡检/日常工单", armory: "换装或强化特训" };
    const pe = rewards[key] || 2;
    lab.peBank += pe;
    addLog(lab, `🎓 【新人实战指引完成：${names[key]}】控制部发放专项补助 +${pe} PE-BOX！`);
    if (tut.unlock && tut.work && tut.patrol && tut.armory && !tut.bonusClaimed) {
      tut.bonusClaimed = true;
      lab.peBank += 5;
      addLog(lab, "🏅 【控制部新人上岗考核全数达标！】额外颁发毕业嘉奖 +5 PE-BOX，注意盯紧逆卡巴拉警报吧！");
    }
  }

  function dismissTutorial(s) {
    const lab = bindHelpers(s);
    if (lab.tutorial) lab.tutorial.dismissed = true;
    syncOuterState(s);
  }

  // 解锁今天应该出现的异想体与全员微小恢复 + 随机每日异常词条
  function prepareDayStart(s, nextDay) {
    const lab = bindHelpers(s);
    const cfg = D.getDayConfig ? D.getDayConfig(nextDay) : D.DAYS_CONFIG[nextDay];
    const mod = rollShiftModifier(nextDay);
    lab.day = nextDay;
    lab.quota = 0;
    lab.quotaTarget = (lab.challenges || []).includes("quota_overdrive") ? Math.round(cfg.quota * 1.25) : cfg.quota;
    lab.shiftModifier = mod;
    lab.corridorEncountersToday = 0;
    lab.activeCorridorEvent = null;
    lab.dailyBounty = rollDailyBounty(nextDay);
    lab.bountyProgress = 0;
    lab.bountyClaimed = false;
    lab.bountyGoodStreak = true;
    lab.workSlotsUsed = 0;
    lab.workSlotsMax = 6 + (mod?.slotBonus || 0);
    lab.overtimeUsed = 0;
    lab.maxOvertime = 1;
    lab.trainCountToday = 0;
    lab.maxTrainPerDay = 2;
    lab.quizDoneToday = false;
    lab.dailyQuizzesUsed = 0;
    lab.stabilizerUsedToday = false;
    lab.blackboxUsedToday = false;
    lab.cameraPeeksToday = 0;
    lab.dontTouchCount = 0;
    lab.dontTouchExplodedToday = false;
    lab.suppressedAbnosToday = [];
    lab.socialAp = 2;
    lab.charInteractedToday = {};
    lab.lastTeddyActorId = null;
    lab.fairyBlessActorId = null;
    lab.slimeCarrierId = null;
    Object.values(lab.squad || {}).forEach((c) => {
      c.moodToday = null;
      c.frozenToday = false;
    });
    lab.breachedTodayCount = 0;
    lab.meltdownGauge = 0;
    lab.meltdownLevel = 0;
    lab.ordealTriggeredToday = false;
    lab.dailyCalmCount = 0;
    lab.gutsUsedToday = false;
    lab.patrolAp = 3 + (mod?.extraPatrolAp || 0);
    if (mod?.startPe) lab.peBank += mod.startPe;
    if (mod?.startSandwich) lab.combatTools.sandwich = (lab.combatTools.sandwich || 0) + mod.startSandwich;
    lab.broadcastIdx = (nextDay + Math.floor(Math.random() * 4)) % D.COMPANY_BROADCASTS.length;
    lab.latestWorkBroadcast = null;
    checkCoworkerUnlocks(s, lab);
    lab.dailyErrand = pickDailyErrand(lab);
    lab.errandDoneToday = false;
    lab.heartBorrowedToday = false;
    lab.heartSatisfiedToday = false;
    lab.portraitActiveToday = false;
    lab.blessedAllyId = null;
    lab.toolsUsedToday = {};
    lab.activeWork = null;
    lab.activeCombat = null;
    lab.player.skillCooldown = 0;
    lab.player.apostleReviveUsed = false;

    const newUnlocks = [];
    Object.values(lab.abnos).forEach((abState) => {
      const def = D.ABNORMALITIES[abState.id];
      const uDay = abState.assignedDay || def.unlockDay || 1;
      if (!abState.unlocked && uDay <= nextDay) {
        abState.unlocked = true;
        newUnlocks.push(`${def.name}[${def.risk}]`);
      }
      abState.counter = def.maxCounter;
      abState.meltdown = false;
      abState.workedToday = 0;
    });

    if (lab.endlessMode && newUnlocks.length === 0) {
      const lockedPool = Object.values(lab.abnos).filter((a) => !a.unlocked);
      lockedPool.slice(0, 2).forEach((a) => {
        a.unlocked = true;
        newUnlocks.push(`${D.ABNORMALITIES[a.id].name}[${D.ABNORMALITIES[a.id].risk}]`);
      });
    }

    if (lab.abnos.punishing_bird?.unlocked && lab.abnos.big_bird?.unlocked && lab.abnos.judgement_bird?.unlocked) {
      lab.achFlags = lab.achFlags || {};
      if (!lab.achFlags.threeBirdsTogether) {
        lab.achFlags.threeBirdsTogether = true;
        addLog(lab, "🌲 【黑森林童话警告！】惩戒鸟、大鸟与审判鸟竟然同时出现在同一座设施！走廊深处响起令人毛骨悚然的三重鸟鸣……", true);
      }
    }

    if (lab.abnos.queen_of_hatred?.unlocked && lab.abnos.knight_despair?.unlocked && lab.abnos.king_of_greed?.unlocked) {
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 5);
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 5);
      getActiveSquadList(lab).forEach((c) => {
        c.hp = Math.min(c.maxHp, c.hp + 5);
        c.sp = Math.min(c.maxSp, c.sp + 5);
      });
      addLog(lab, "✨ 【魔法少女三姐妹共振】憎恶女王、绝望骑士与贪婪国王同时齐聚设施，流光微芒安抚了全队心神（全员 +5 HP/SP）！");
    }

    // 若为“封锁闸门微漏警报”词条，开局即有一间高危收容室亮起红灯！
    if (mod && mod.id === "high_alert_leak") {
      const candidates = Object.values(lab.abnos).filter((a) => a.unlocked && D.ABNORMALITIES[a.id].breachBoss);
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        pick.meltdown = true;
      }
    }

    // 日常换班休息小幅回复，清零技能CD
    lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 10);
    lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 10);
    getActiveSquadList(lab).forEach((cw) => {
      cw.hp = Math.min(cw.maxHp, cw.hp + 12);
      cw.sp = Math.min(cw.maxSp, cw.sp + 12);
      cw.skillCooldown = 0;
      cw.panicked = false;
      cw.charmed = false;
    });

    if (newUnlocks.length) {
      addLog(lab, `📦 第 ${nextDay} 班新增抽签收容：【${newUnlocks.join("、")}】已推入隔离区！`);
    }
    if (mod) {
      addLog(lab, `🎲 今日随机异常词条：【${mod.name}】— ${mod.desc}`);
    }

    snapshotDayState(lab);
    openMorningStory(s);
  }

  // 获取执行某异想体某工作时的真实成功率与预估信息
  function getActorObj(lab, actorId) {
    if (actorId === "player") {
      return {
        id: "player",
        name: lab._playerName || "你",
        ...lab.player,
        isPlayer: true
      };
    }
    return { ...lab.squad[actorId], name: D.COWORKERS[actorId].name, isPlayer: false };
  }

  function calcSuccessChance(lab, actorId, abnoId, workId, shyMood = null) {
    const actor = getActorObj(lab, actorId);
    const ab = D.ABNORMALITIES[abnoId];
    const workDef = D.WORK_TYPES.find((w) => w.id === workId);
    const basePref = ab.prefs[workId] || 50;
    const mod = lab.shiftModifier;
    const extraFort = (workDef.stat === "fortitude" && mod?.fortitudeBonus) ? mod.fortitudeBonus : 0;
    const attrVal = (actor.attrs[workDef.stat] || 20) + extraFort;
    const bonusFromAttr = Math.round((attrVal - 22) * 0.45);
    const giftBonus = (actor.gifts?.length || actor.gift ? 5 : 0);
    const perkBonus = (lab.perks || []).includes("perk_tier3") ? 6 : 0;
    const spPenalty = actor.sp < actor.maxSp * 0.3 ? -12 : 0;
    const forbiddenPenalty = (ab.forbiddenWorks || []).includes(workId) ? -18 : 0;
    let shyMod = 0;
    if (abnoId === "shy_look" && shyMood) {
      shyMod = shyMood === "happy" ? 25 : shyMood === "angry" ? -25 : 0;
    }
    const modBonus = mod?.workSuccessBonus || 0;
    const deptSuccessBonus = getDeptPerk(lab).workSuccessBonus || 0;
    const twilightBonus = lab.storyFlags?.threeBirdsResolved ? 4 : 0;
    const originObj = actor.isPlayer && lab.profile?.originId
      ? (D.PLAYER_ORIGINS || []).find((o) => o.id === lab.profile.originId)
      : null;
    const originAff = originObj?.workAffinity?.[workId] || 0;
    return Math.max(8, Math.min(96, basePref + bonusFromAttr + giftBonus + perkBonus + spPenalty + forbiddenPenalty + shyMod + modBonus + deptSuccessBonus + twilightBonus + originAff));
  }

  // 获取员工穿戴护甲的实时四色抗性
  function getResFor(actor, dmgType) {
    const suit = D.EGO_SUITS[actor.suit] || D.EGO_SUITS.ego_s_standard;
    return suit.res[dmgType] ?? 1.0;
  }

  // 步骤1：开启某间收容室的动态 3 步入室推演（受每日行动槽严格限制，防止无限刷箱）
  function startWork(s, actorId, abnoId, workId, isOvertime = false, shyMood = "neutral") {
    const lab = bindHelpers(s);
    lab._playerName = s.name;
    const abState = lab.abnos[abnoId];
    const ab = D.ABNORMALITIES[abnoId];
    const actor = getActorObj(lab, actorId);
    if (!abState || !abState.unlocked) return { ok: false, msg: "收容室尚未解封。" };
    if (actorId !== "player" && actor.frozenToday) {
      return { ok: false, msg: `❄️ ${actor.name} 正被【冰雪女王】冻在冰棺里！请改派未冻结的同事对冰雪女王执行【本能】决斗相救！` };
    }

    const slotsMax = lab.workSlotsMax || 6;
    const slotsUsed = lab.workSlotsUsed || 0;
    if (slotsUsed >= slotsMax) {
      if (!isOvertime || (lab.overtimeUsed || 0) >= (lab.maxOvertime || 1)) {
        const tip = (lab.overtimeUsed || 0) < (lab.maxOvertime || 1)
          ? "本班常规行动槽已用尽！若仍缺能源，可勾选「高危红灯加班」强行再加开 1 轮。"
          : "今日常规行动槽与加班上限均已耗尽！请点击【交班结算】迎接考验或进入休息！";
        addLog(lab, `⛔ ${tip}`, true);
        return { ok: false, msg: tip };
      }
      lab.overtimeUsed = (lab.overtimeUsed || 0) + 1;
    } else {
      lab.workSlotsUsed = slotsUsed + 1;
    }

    // 如果点亮了熔毁警报，处理即解除该警报
    const wasMeltdown = abState.meltdown;
    abState.meltdown = false;
    abState.workedCount += 1;
    abState.workedToday = (abState.workedToday || 0) + 1;

    const mod = lab.shiftModifier;
    const chance = calcSuccessChance(lab, actorId, abnoId, workId, shyMood);
    const halfCount = Math.floor(ab.maxBoxes / 2);
    let pe = 0;
    let ne = 0;
    const boxLogs = [];
    for (let i = 0; i < halfCount; i++) {
      if (Math.random() * 100 < chance) {
        pe += 1;
        boxLogs.push("P");
      } else {
        ne += 1;
        boxLogs.push("N");
      }
    }

    // 每日词条/加班精神损耗与禁忌工作即刻惩罚！
    const stepLog = [
      `${actorId === "player" ? "你" : D.COWORKERS[actorId].name}戴好呼吸阀推开【${ab.code} ${ab.name}】铁门，开始【${D.WORK_TYPES.find((w) => w.id === workId).name}】作业${isOvertime ? "（⚠高危加班）" : ""}。`
    ];

    if (abnoId === "shy_look") {
      if (shyMood === "happy") {
        pe += 2;
        lab.achFlags = lab.achFlags || {};
        lab.achFlags.shyHappyWin = true;
        stepLog.push("😊 【神级抓拍！】你恰好卡在微笑表情那零点几秒拉门！纸人高兴地直接多喷出 +2 PE-BOX！");
      } else if (shyMood === "angry") {
        applyWorkDamage(lab, actorId, "WHITE", 12);
        stepLog.push("😡 【完蛋，撞在怒脸上！】纸人怨毒地贴上观察窗瞪住你，精神剧震 SP -12！");
      }
    }

    // 趣味异想体联动：银河之子鹅卵石回血与冷落计数；蕾蒂希娅小蜘蛛恶搞
    const tgtObj = actorId === "player" ? lab.player : lab.squad[actorId];
    const hasGalaxyGift = actorId === "player" ? (lab.player.gifts || []).includes("gift_galaxy") : tgtObj.gift === "gift_galaxy";
    const hasLaetitiaGift = actorId === "player" ? (lab.player.gifts || []).includes("gift_laetitia") : tgtObj.gift === "gift_laetitia";

    if (abnoId === "galaxy_child") {
      lab.galaxyNeglect = 0;
      tgtObj.hp = Math.min(tgtObj.maxHp, tgtObj.hp + 8);
      tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + 6);
      stepLog.push("🌟 你特地回来探望银河之子，男孩开心地用星辉治愈了你的疲劳（HP +8 · SP +6）！");
    } else if (lab.abnos.galaxy_child?.unlocked) {
      if (hasGalaxyGift) {
        tgtObj.hp = Math.min(tgtObj.maxHp, tgtObj.hp + 6);
        tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + 5);
        stepLog.push("🌟 身上的【发光鹅卵石】发出温暖微光护住心脉（HP +6 · SP +5）！");
      }
      lab.galaxyNeglect = (lab.galaxyNeglect || 0) + 1;
      if (lab.galaxyNeglect >= 3 && lab.abnos.galaxy_child.counter > 0) {
        lab.galaxyNeglect = 0;
        lab.abnos.galaxy_child.counter -= 1;
        lab.achFlags = lab.achFlags || {};
        lab.achFlags.quirkyAbnoGag = true;
        stepLog.push("🌌 警告：连续冷落银河之子太久，孩子委屈落泪令其计数器跌落至 " + lab.abnos.galaxy_child.counter + "！");
      }
    }

    if (abnoId !== "laetitia" && hasLaetitiaGift && Math.random() < 0.3) {
      applyWorkDamage(lab, actorId, "BLACK", 8);
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.quirkyAbnoGag = true;
      stepLog.push("🎀 蕾蒂希娅醋意大发！‘不许抛下人家给别人干活！’你发饰里钻出一只小蜘蛛叮了你一口（8 黑伤）！");
    }

    // 精灵盛宴吃醋诅咒：带着精灵祝福进别家门立刻啃血！
    if (abnoId !== "fairy_festival" && lab.fairyBlessActorId === actorId) {
      lab.fairyBlessActorId = null;
      applyWorkDamage(lab, actorId, "RED", 24);
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.quirkyAbnoGag = true;
      stepLog.push(`🧚 【精灵吃醋惨案！】${actor.name} 竟敢带着【精灵照料】祝福去碰别的异想体！小精灵钻出撕咬防爆服造成 24 点红伤！`);
    }

    // 快乐泰迪连班死忠抱抱惩罚！
    if (abnoId === "happy_teddy") {
      if (lab.lastTeddyActorId === actorId) {
        lab.lastTeddyActorId = null;
        applyWorkDamage(lab, actorId, "RED", 28);
        lab.achFlags = lab.achFlags || {};
        lab.achFlags.quirkyAbnoGag = true;
        stepLog.push("🧸 【绝命熊抱！】同一名员工连续两次推开快乐泰迪房门！小熊幸福到浑身骨节紧勒窒息（-28 RED 重创）！请切记轮流换人！");
      } else {
        lab.lastTeddyActorId = actorId;
        tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + 10);
        stepLog.push("🧸 你换了个新面孔来看快乐泰迪，小熊开心地拍了拍毛绒小爪（恢复 +10 SP · 切记下一轮换别人来）！");
      }
    }

    // 碧蓝新星硬核信仰门槛：自律/谨慎不足直接引爆脑壳脉冲
    if (abnoId === "blue_star" && ((tgtObj.attrs.temperance || 0) < 50 || (tgtObj.attrs.prudence || 0) < 48)) {
      applyWorkDamage(lab, actorId, "WHITE", 28);
      if (abState.counter > 0) abState.counter -= 1;
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.quirkyAbnoGag = true;
      stepLog.push(`💙 【碧蓝信仰排斥！】自律/谨慎未达标强闯星门，灵魂险些被苍蓝漩涡吸干（-28 WHITE · 计数器 -1）！`);
    }

    // 冰雪女王勇气决斗破冰救援！
    if (abnoId === "snow_queen" && workId === "instinct") {
      const frozenMates = Object.values(lab.squad || {}).filter((c) => c.status === "alive" && c.frozenToday);
      if (frozenMates.length > 0) {
        frozenMates.forEach((c) => { c.frozenToday = false; c.sp = Math.min(c.maxSp, c.sp + 12); });
        pe += 5;
        tgtObj.attrs.fortitude = Math.min(99, (tgtObj.attrs.fortitude || 20) + 2);
        stepLog.push(`❄️⚔️ 【勇气单挑胜出！】你挑落了女王手里的霜刃，当场劈碎冰棺救出【${frozenMates.map((c) => D.COWORKERS[c.id].name).join("、")}】（全员解冻 · +5 PE · 勇气 +2）！`);
      }
    }

    if (isOvertime) {
      applyWorkDamage(lab, actorId, "WHITE", 7);
      stepLog.push("⚠ 强行加班导致神经剧痛（额外 SP -7），全廊能源线超负荷啸叫！");
    }
    if (mod?.workSpPenalty) {
      applyWorkDamage(lab, actorId, "WHITE", mod.workSpPenalty);
      stepLog.push(`🕒 设施词条【${mod.name}】生效：作业者精神承受额外消耗 -${mod.workSpPenalty}。`);
    }
    if (mod?.workHpPenalty) {
      applyWorkDamage(lab, actorId, "RED", mod.workHpPenalty);
      stepLog.push(`📋 极限排班消耗：进出防爆室擦碰消耗 -${mod.workHpPenalty} HP。`);
    }

    // 禁忌工作惩罚！直接掉 1 格逆卡巴拉计数器！
    if ((ab.forbiddenWorks || []).includes(workId)) {
      abState.counter = Math.max(0, abState.counter - 1);
      stepLog.push(`🚫 触犯收容禁忌！！【${ab.name}】极度排斥【${D.WORK_TYPES.find((w) => w.id === workId).name}】，逆卡巴拉计数器当场 -1（剩余 ${abState.counter}）！`);
      addLog(lab, `🚫 ${actor.name} 对【${ab.name}】执行了禁忌作业！计数器急跌至 ${abState.counter}！`, true);
    }

    // 第一阶段承受的伤害（由NE箱触发）
    const res = getResFor(actor, ab.dmgType);
    const avgDmg = Math.round(((ab.dmgRange[0] + ab.dmgRange[1]) / 2) * res);
    const rawTotalDmg = ne > 0 ? Math.max(1, Math.round(avgDmg * (0.4 + ne * 0.28))) : 0;
    applyWorkDamage(lab, actorId, ab.dmgType, rawTotalDmg);

    stepLog.push(`前半程结算：提取 ${pe} 格 PE-BOX，产生 ${ne} 格红黑异常排斥 NE-BOX${rawTotalDmg > 0 ? `（受到 ${rawTotalDmg} 点 ${D.DAMAGE_TYPES[ab.dmgType].short} 伤）` : "（毫发无伤！）"}。`);

    const pickedMid = D.getAbnoMidEvent(ab);
    const enterBroadcast = D.pickWorkBroadcast ? D.pickWorkBroadcast(abnoId, workId, "enter") : "📻【控制部即时播报】收容室作业监测已就绪。";
    stepLog.push(enterBroadcast);
    lab.latestWorkBroadcast = enterBroadcast;

    lab.phase = "WORK_STEP";
    lab.activeWork = {
      step: 1,
      actorId,
      actorName: actorId === "player" ? s.name : D.COWORKERS[actorId].name,
      abnoId,
      workId,
      chance,
      wasMeltdown,
      isOvertime,
      midEvent: pickedMid,
      broadcastLine: enterBroadcast,
      peSoFar: pe,
      neSoFar: ne,
      boxHistory: boxLogs,
      stepLog
    };

    addLog(lab, `工作开始：${lab.activeWork.actorName} 对【${ab.name}】执行 ${D.WORK_TYPES.find((w) => w.id === workId).name}，初段产箱 +${pe}。`);
    addLog(lab, enterBroadcast);
    syncOuterState(s);
    return { ok: true };
  }

  function applyWorkDamage(lab, actorId, dmgType, dmg) {
    if (dmg <= 0) return;
    const target = actorId === "player" ? lab.player : lab.squad[actorId];
    if (!target || (target.status && target.status === "dead")) return;

    const paleWard = (lab.perks || []).includes("perk_tier5") && dmgType !== "RED" ? 0.8 : 1.0;
    const effDmg = Math.max(1, Math.round(dmg * paleWard));

    if (dmgType === "RED") {
      target.hp = Math.max(0, target.hp - effDmg);
    } else if (dmgType === "WHITE") {
      target.sp = Math.max(0, target.sp - effDmg);
    } else if (dmgType === "BLACK") {
      target.hp = Math.max(0, target.hp - Math.round(effDmg * 0.7));
      target.sp = Math.max(0, target.sp - Math.round(effDmg * 0.7));
    } else if (dmgType === "PALE") {
      const pctDmg = Math.max(effDmg, Math.round(target.maxHp * (effDmg / 100)));
      target.hp = Math.max(0, target.hp - pctDmg);
      target.sp = Math.max(0, target.sp - Math.round(effDmg * 0.4));
    }

    if (actorId === "player" && target.hp <= 0 && (lab.perks || []).includes("perk_tier2") && !lab.gutsUsedToday) {
      target.hp = 1;
      lab.gutsUsedToday = true;
      addLog(lab, "🔥 【挺立的意志】触发！Malkuth 的共鸣替你锁住最后 1 点生命底线！", false);
    }
  }

  // 步骤2：处理作业中途的临场事件选择，并结算下半程 & 检查是否引发出逃/触发熔毁！
  function resolveWorkMidOption(s, optIdx) {
    const lab = bindHelpers(s);
    const wk = lab.activeWork;
    if (!wk || wk.step !== 1) return;
    const ab = D.ABNORMALITIES[wk.abnoId];
    const abState = lab.abnos[wk.abnoId];
    const midEv = wk.midEvent || ab.midEvent;
    const opt = midEv.options[optIdx] || midEv.options[0];
    const actor = getActorObj(lab, wk.actorId);

    // 若需要花库存PE-BOX / 判定 / 特殊效果
    let bonusBoxes = 0;
    let rollSucceeded = true;
    const tgtObj = wk.actorId === "player" ? lab.player : lab.squad[wk.actorId];
    const applyMidHpDelta = (delta) => {
      if (!delta) return;
      if (delta > 0 && tgtObj) {
        tgtObj.hp = Math.min(tgtObj.maxHp, tgtObj.hp + delta);
      } else if (delta < 0) {
        applyWorkDamage(lab, wk.actorId, "RED", Math.abs(delta));
      }
    };
    const applyMidSpDelta = (delta) => {
      if (!delta || !tgtObj) return;
      if (delta > 0) {
        tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + delta);
      } else {
        tgtObj.sp = Math.max(0, tgtObj.sp + delta);
      }
    };

    if (opt.spendBoxes) {
      if (lab.peBank >= opt.spendBoxes) {
        lab.peBank -= opt.spendBoxes;
        bonusBoxes += opt.bonusBoxes || 0;
        wk.stepLog.push(`消耗 ${opt.spendBoxes} 库藏 PE-BOX 稳住异想体：${opt.note}`);
      } else {
        rollSucceeded = false;
        wk.stepLog.push(`库存 PE-BOX 不足 ${opt.spendBoxes}，强行应对导致门内失控！`);
        applyWorkDamage(lab, wk.actorId, ab.dmgType, 14);
      }
    } else if (opt.reqAbnoDone) {
      if (lab.abnos[opt.reqAbnoDone]?.workedCount > 0) {
        bonusBoxes += opt.bonusBoxes || 0;
        applyMidHpDelta(opt.hpDelta);
        applyMidSpDelta(opt.spDelta);
        wk.stepLog.push(opt.note);
      } else {
        rollSucceeded = false;
        applyWorkDamage(lab, wk.actorId, ab.dmgType, 18);
        wk.stepLog.push("未建立前置共鸣记忆，苍白光芒灼烧了你的神经！");
      }
    } else if (opt.stat) {
      const val = actor.attrs[opt.stat] || 20;
      const rollOk = val >= opt.threshold || Math.random() < 0.35;
      if (rollOk) {
        bonusBoxes += opt.bonusBoxes || 0;
        applyMidHpDelta(opt.hpDelta);
        applyMidSpDelta(opt.spDelta);
        wk.stepLog.push(`【判定通过 · ${val}/${opt.threshold}】${opt.note}`);
      } else {
        rollSucceeded = false;
        if (opt.failHp) applyWorkDamage(lab, wk.actorId, "RED", Math.abs(opt.failHp));
        if (opt.failSp) applyWorkDamage(lab, wk.actorId, "WHITE", Math.abs(opt.failSp));
        if (opt.failCounter) abState.counter = Math.max(0, abState.counter + opt.failCounter);
        wk.stepLog.push(`【判定惊险失误 · ${val}/${opt.threshold}】操作慢了半拍！受到了猛烈反扑与失衡代价！`);
      }
    } else {
      bonusBoxes += opt.bonusBoxes || 0;
      applyMidHpDelta(opt.hpDelta);
      applyMidSpDelta(opt.spDelta);
      if (opt.counterRisk && Math.random() < 0.4) {
        abState.counter = Math.max(0, abState.counter - 1);
        wk.stepLog.push(`${opt.note}（对方气鼓鼓记了你一笔，计数器 -1）`);
      } else {
        wk.stepLog.push(opt.note);
      }
    }

    // 累加安吉拉信赖 / 恶作剧 / 物资 / 羁绊 / 计数器与属性微成长
    if (rollSucceeded) {
      if (opt.angelaTrust) {
        lab.angelaTrust = (lab.angelaTrust || 0) + opt.angelaTrust;
        wk.stepLog.push(`🖥 （安吉拉内部信任度悄悄上升 +${opt.angelaTrust}）`);
      }
      if (opt.prankDelta) {
        lab.prankScore = (lab.prankScore || 0) + opt.prankDelta;
        wk.stepLog.push(`🎭 （整活荒诞度 +${opt.prankDelta}）`);
      }
      if (opt.peBankDelta) {
        lab.peBank = Math.max(0, (lab.peBank || 0) + opt.peBankDelta);
        wk.stepLog.push(`📦 （额外摸到储备能源 +${opt.peBankDelta} PE-BOX！）`);
      }
      if (opt.ampouleDelta) {
        lab.combatTools.ampoule = (lab.combatTools.ampoule || 0) + opt.ampouleDelta;
        wk.stepLog.push(`💉 （顺走战地物资：禁断再生安瓿 +${opt.ampouleDelta}！）`);
      }
      if (opt.sandwichDelta) {
        lab.combatTools.sandwich = (lab.combatTools.sandwich || 0) + opt.sandwichDelta;
        wk.stepLog.push(`🥪 （搜出隐蔽零食：能量三明治 +${opt.sandwichDelta}！）`);
      }
      if (opt.bondDelta) {
        if (wk.actorId !== "player" && tgtObj) {
          tgtObj.bond = Math.min(100, (tgtObj.bond || 0) + opt.bondDelta);
          wk.stepLog.push(`💓 （${wk.actorName} 羁绊 +${opt.bondDelta}）`);
        } else {
          const activeList = getActiveSquadList(lab);
          if (activeList.length) {
            const luckyMate = activeList[Math.floor(Math.random() * activeList.length)];
            luckyMate.bond = Math.min(100, (luckyMate.bond || 0) + opt.bondDelta);
            const mateName = D.COWORKERS[luckyMate.id]?.name || luckyMate.id;
            wk.stepLog.push(`💓 （隔窗围观的【${mateName}】差点笑出声，羁绊 +${opt.bondDelta}）`);
          }
        }
      }
      if (opt.bondAllDelta) {
        getActiveSquadList(lab).forEach((m) => {
          m.bond = Math.min(100, (m.bond || 0) + opt.bondAllDelta);
        });
        wk.stepLog.push(`✨ （全体在编同僚羁绊同步 +${opt.bondAllDelta}！）`);
      }
      if (opt.attrDelta && tgtObj && tgtObj.attrs[opt.attrDelta.stat] !== undefined) {
        const sKey = opt.attrDelta.stat;
        const sName = { fortitude: "勇气", prudence: "谨慎", temperance: "自律", justice: "正义" }[sKey] || sKey;
        tgtObj.attrs[sKey] = Math.min(99, tgtObj.attrs[sKey] + (opt.attrDelta.val || 1));
        wk.stepLog.push(`📈 （临场历练生效：${sName} +${opt.attrDelta.val || 1}！）`);
      }
      if (opt.counterDelta) {
        const prevC = abState.counter;
        abState.counter = Math.max(0, Math.min(ab.maxCounter, abState.counter + opt.counterDelta));
        if (abState.counter !== prevC) {
          wk.stepLog.push(`🕯 （【${ab.name}】逆卡巴拉计数器变更为 ${abState.counter}/${ab.maxCounter}）`);
        }
      }
      if (opt.managerTrustDelta) {
        lab.managerTrust = (lab.managerTrust || 0) + opt.managerTrustDelta;
        wk.stepLog.push(`👁 （主管 X 默默点赞：主管信赖 +${opt.managerTrustDelta}）`);
      }
    }

    const mod = lab.shiftModifier;
    if (mod?.peBonus) bonusBoxes += mod.peBonus;
    if (mod?.oppressionPeBonus && wk.workId === "repression") bonusBoxes += mod.oppressionPeBonus;
    if ((lab.challenges || []).includes("quota_overdrive")) bonusBoxes += 2;

    // 跑下半程剩余格数
    const remainCount = ab.maxBoxes - Math.floor(ab.maxBoxes / 2);
    let pe2 = bonusBoxes;
    let ne2 = 0;
    for (let i = 0; i < remainCount; i++) {
      if (Math.random() * 100 < wk.chance) {
        pe2 += 1;
        wk.boxHistory.push("P");
      } else {
        ne2 += 1;
        wk.boxHistory.push("N");
      }
    }

    const totalPe = wk.peSoFar + pe2;
    const totalNe = wk.neSoFar + ne2;
    wk.peSoFar = totalPe;
    wk.neSoFar = totalNe;

    const ratio = totalPe / (ab.maxBoxes + 3);
    const rating = ratio >= 0.72 ? "优" : ratio >= 0.44 ? "良" : "差";

    // 若“一罪与百善”产出“优”，温和回血/回SP；精灵盛宴回复挂祝福；溶爱沟通传染标记
    if (ab.id === "one_sin" && rating === "优" && tgtObj.hp > 0) {
      tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + 6);
      wk.stepLog.push("✨ 一罪与百善散发出怜悯圣光：工作结算为【优】，恢复 6 点精神值 SP。");
    } else if (ab.id === "fairy_festival" && rating !== "差" && tgtObj.hp > 0) {
      tgtObj.hp = Math.min(tgtObj.maxHp, tgtObj.hp + 16);
      lab.fairyBlessActorId = wk.actorId;
      wk.stepLog.push(`🧚 小精灵用绿色磷粉治愈了 ${wk.actorName}（+16 HP）并挂上【精灵照料】——今天绝对别再去碰其他异想体！`);
    } else if (ab.id === "melting_love" && wk.workId === "attachment" && rating !== "差" && tgtObj.hp > 0) {
      lab.slimeCarrierId = wk.actorId;
      wk.stepLog.push(`🫧 【溶爱警告】${wk.actorName} 已被贴上闪亮红心【粘液携带者】标签！今天绝对不要去茶水间或与同事贴身互动！`);
    } else if (ab.id === "snow_queen" && rating === "差" && wk.actorId !== "player" && tgtObj.hp > 0) {
      tgtObj.frozenToday = true;
      wk.stepLog.push(`❄️ 糟糕！${wk.actorName} 被冰雪女王封进冰棺冻结了（本日无法出勤，需让队友去冰雪女王选【本能】决斗相救）！`);
    }

    // 结算能源与档案进度（自律高有几率触发完美萃取双倍爆发！）
    const deptPerk = getDeptPerk(lab);
    let extraCraftPe = 0;
    const tempVal = tgtObj.attrs.temperance || 20;
    if (rating !== "差" && Math.random() < tempVal / 200) {
      extraCraftPe = 2 + (tempVal >= 60 ? 1 : 0);
      wk.peSoFar += extraCraftPe;
      wk.stepLog.push(`💎 【自律爆发 · 完美压榨】高自律技巧精准剥离出额外 +${extraCraftPe} PE-BOX！`);
    }
    const deptPeBonus = (rating !== "差" && deptPerk.workPeBonus) ? deptPerk.workPeBonus : 0;
    if (deptPeBonus > 0) {
      wk.peSoFar += deptPeBonus;
      wk.stepLog.push(`🏛 【${deptPerk.name}】部门调度增效额外入账 +${deptPeBonus} PE-BOX！`);
    }
    const finalPe = totalPe + extraCraftPe + deptPeBonus;
    lab.quota += finalPe;
    lab.peBank += finalPe;
    abState.peCollected += finalPe;
    abState.obsLevel = Math.min(3, Math.floor(abState.peCollected / (ab.maxBoxes * 0.9)));
    const reqLv = (lab.challenges || []).includes("blind_containment") ? 2 : 1;
    if (abState.obsLevel >= reqLv) abState.revealedPrefs = true;
    tryUnlockGijinka(s, lab, wk.abnoId);

    const mGain = (ab.risk === "ALEPH" || ab.risk === "WAW") ? (ab.risk === "ALEPH" ? 4 : 3) : 2;
    if (rating === "优" && ["HE", "WAW", "ALEPH"].includes(ab.risk)) {
      const modExtra = lab.shiftModifier?.id === "binah_tea_mist" ? 3 : 0;
      const deptTrust = deptPerk.trustBonus || 0;
      lab.managerTrust = (lab.managerTrust || 0) + mGain + modExtra + deptTrust;
      wk.stepLog.push(`👁 主管对你在【${ab.risk} 级】收容室的出色表现暗自满意（主管王牌信赖 +${mGain + modExtra + deptTrust}）。`);
    } else if (rating === "优" && deptPerk.trustBonus) {
      lab.managerTrust = (lab.managerTrust || 0) + deptPerk.trustBonus;
      wk.stepLog.push(`⏳ 【${deptPerk.name}】高效收容记入档案（主管信赖 +${deptPerk.trustBonus}）。`);
    }

    if (deptPerk.postWorkHeal && tgtObj.hp > 0) {
      tgtObj.hp = Math.min(tgtObj.maxHp, tgtObj.hp + deptPerk.postWorkHeal);
      tgtObj.sp = Math.min(tgtObj.maxSp, tgtObj.sp + deptPerk.postWorkHeal);
      wk.stepLog.push(`🩺 【${deptPerk.name}】出室急救包扎：${wk.actorName} 稳回 +${deptPerk.postWorkHeal} HP/SP。`);
    }

    // 每日悬赏任务进度追踪
    if (opt.blessKnight) {
      lab.blessedAllyId = wk.actorId;
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.knightBlessedWin = true;
      wk.stepLog.push(`🗡 【绝望骑士加护系身】深蓝丝带轻轻环绕 ${wk.actorName}（今日战斗承伤 -25%！切忌阵亡）。`);
    }

    const advanceBounty = (kind, step = 1) => {
      const b = lab.dailyBounty;
      if (!b || lab.bountyClaimed || b.kind !== kind) return;
      if (kind === "good_works" && !lab.bountyGoodStreak) return;
      lab.bountyProgress = Math.min(b.target, (lab.bountyProgress || 0) + step);
      if (lab.bountyProgress >= b.target) {
        lab.bountyClaimed = true;
        lab.peBank += b.rewardPe;
        lab.managerTrust = (lab.managerTrust || 0) + b.rewardTrust;
        wk.stepLog.push(`🏅 【部长悬赏完成 · ${b.title}】额外发放 +${b.rewardPe} PE-BOX · 主管信赖 +${b.rewardTrust}！`);
      }
    };
    if (rating === "差") lab.bountyGoodStreak = false;
    else advanceBounty("good_works", 1);
    if (wk.wasMeltdown) advanceBounty("melts_cleared", 1);
    if (["HE", "WAW", "ALEPH"].includes(ab.risk)) advanceBounty("high_risk_works", 1);

    // 增长对应属性！
    const wDef = D.WORK_TYPES.find((w) => w.id === wk.workId);
    const statGain = (rating === "优" ? 3 : rating === "良" ? 2 : 1) + (deptPerk.statExpBonus || 0);
    tgtObj.attrs[wDef.stat] = Math.min(99, tgtObj.attrs[wDef.stat] + statGain);
    if (wk.actorId !== "player") {
      tgtObj.bond = Math.min(100, tgtObj.bond + 3);
    }

    // 概率掉落专属 E.G.O 饰品 Gift（实装属性词条增益！）
    if (rating === "优" && Math.random() < 0.3) {
      const gift = D.EGO_GIFTS[ab.giftId];
      if (gift) {
        if (wk.actorId === "player" && !lab.player.gifts.includes(gift.id)) {
          lab.player.gifts.push(gift.id);
          applyGiftBonusToUnit(lab.player, gift.id);
          wk.stepLog.push(`🌟 灵魂共鸣！你的面颊/肩头浮现了 E.G.O 饰品【${gift.name}】（${gift.bonusText}）！`);
        } else if (wk.actorId !== "player" && !tgtObj.gift) {
          tgtObj.gift = gift.id;
          applyGiftBonusToUnit(tgtObj, gift.id);
          wk.stepLog.push(`🌟 同事【${wk.actorName}】在这次完美交涉中觉醒了饰品【${gift.name}】（${gift.bonusText}）！`);
        }
      }
    }

    // 若评定为“差”或特殊过激掉落逆卡巴拉计数器
    let counterDropped = false;
    if (rating === "差" && abState.counter > 0) {
      abState.counter -= 1;
      counterDropped = true;
      wk.stepLog.push(`⚠ 作业评定为【差】！【${ab.name}】逆卡巴拉计数器下降至 ${abState.counter}！`);
    } else if (ab.id === "alriune" && rating === "优" && abState.counter > 0 && Math.random() < 0.65) {
      abState.counter -= 1;
      counterDropped = true;
      wk.stepLog.push("🌸 警告！【爱娜温】反感过分完美的【优】级惊扰，瓷冠微裂导致计数器 -1！");
    } else if (ab.id === "silent_orchestra" && rating === "优" && abState.counter > 0 && Math.random() < 0.55) {
      abState.counter -= 1;
      counterDropped = true;
      wk.stepLog.push("🎼 危险！【沉默乐团】认为你表现得过于刺耳完美，无面指挥家敲动乐谱——乐章计数 -1！");
    }

    // 惩戒鸟出逃小趣味判定
    if (ab.id === "punishing_bird" && rating === "优" && abState.counter > 0 && Math.random() < 0.35) {
      abState.counter -= 1;
      wk.stepLog.push("🐣 惩戒鸟心情大好，自己用小尖喙咔哒顶开了门锁跳出走廊散步！（若出逃记住：千万别打它！）");
    }

    // 若别室计数器下跌且已收容小红帽或大坏狼，宿敌杀意共振；粉红军团听到骚动偷降计数器
    if (counterDropped && ab.id !== "little_red" && lab.abnos.little_red?.unlocked && lab.abnos.little_red.counter > 0 && Math.random() < 0.45) {
      lab.abnos.little_red.counter -= 1;
      wk.stepLog.push(`🐺 走廊骚动唤醒了猎手本能——【小红帽雇佣兵】计数器连带下滑至 ${lab.abnos.little_red.counter}！`);
    }
    if (counterDropped && ab.id !== "big_bad_wolf" && lab.abnos.big_bad_wolf?.unlocked && lab.abnos.big_bad_wolf.counter > 0 && (ab.id === "little_red" || Math.random() < 0.4)) {
      lab.abnos.big_bad_wolf.counter -= 1;
      wk.stepLog.push(`🐺 血腥味传进隔壁铁笼——宿敌【大坏狼】低吼撞门，计数器下滑至 ${lab.abnos.big_bad_wolf.counter}！`);
    }
    if (counterDropped && ab.id !== "army_in_black" && lab.abnos.army_in_black?.unlocked && lab.abnos.army_in_black.counter > 0 && Math.random() < 0.5) {
      lab.abnos.army_in_black.counter -= 1;
      wk.stepLog.push(`💗 粉色泡沫小兵脸上的笑意凝固了一瞬——【粉红军团】悄悄掉至 ${lab.abnos.army_in_black.counter} 格！`);
    }

    // 每日词条 qlipoth_surge 额外动摇
    if (mod?.unstableChance && Math.random() < mod.unstableChance) {
      const highList = Object.values(lab.abnos).filter((a) => a.unlocked && a.counter > 0 && D.ABNORMALITIES[a.id].breachBoss);
      if (highList.length) {
        const picked = highList[Math.floor(Math.random() * highList.length)];
        picked.counter -= 1;
        wk.stepLog.push(`⚡ 逆卡巴拉动荡波袭来！【${D.ABNORMALITIES[picked.id].name}】计数器被迫晃落至 ${picked.counter}！`);
      }
    }

    // 检查刚才去工作的人是不是死了 / 疯了！
    if (tgtObj.hp <= 0) {
      if (wk.actorId === "player") {
        lab.player.hp = 0;
        // 死于特定异想体可能解锁独特鬼畜结局
        if (ab.id === "nothing_there") {
          triggerEnding(s, S.buildSpecialEnding("lab_mimic", lab, s.name));
          return;
        }
        if (ab.id === "red_shoes" || ab.id === "singing_machine") {
          triggerEnding(s, S.buildSpecialEnding("lab_melody", lab, s.name));
          return;
        }
        triggerPlayerDeath(s, `在【${ab.name}】收容室内耗尽生命体征。`);
        return;
      } else {
        tgtObj.status = "dead";
        tgtObj.deathDay = lab.day;
        tgtObj.deathReason = `第 ${lab.day} 班死于【${ab.name}】收容作业事故`;
        lab.player.sp = Math.max(2, lab.player.sp - 12);
        wk.stepLog.push(`🩸 噩耗：观察窗内喷满浓血——【${wk.actorName}】没能从 ${ab.name} 门里走出来！【确认阵亡】`);
        addLog(lab, `惨剧：${wk.actorName} 在作业 ${ab.name} 时当场死亡！`, true);
        // 有人死了，尸山与粉红军团当场兴奋破笼！
        if (lab.abnos.smiling_bodies?.unlocked) {
          lab.abnos.smiling_bodies.counter = 0;
          wk.stepLog.push("💀 血腥气彻底惊醒了【微笑的尸山】！收容警报瞬间归零！");
        }
        if (lab.abnos.army_in_black?.unlocked && lab.abnos.army_in_black.counter > 0) {
          lab.abnos.army_in_black.counter = 0;
          wk.stepLog.push("💗💣 警报爆响！员工倒下的那一刻，ZAYIN 级【粉红军团】扯碎粉皮露出黑化自爆核，瞬间越狱！！");
        }
      }
    } else if (tgtObj.sp <= 0) {
      tgtObj.sp = 8;
      tgtObj.hp = Math.max(1, tgtObj.hp - 8);
      if (abState.counter > 0) abState.counter -= 1;
      wk.stepLog.push(`🧠 【${wk.actorName}】精神崩溃陷入短暂恐慌乱撞，惊吓到门内存在并摔伤了自己！`);
    }

    // 检查未及时处理的上一波熔毁警报
    const expiredMelts = [];
    Object.values(lab.abnos).forEach((other) => {
      if (other.id !== wk.abnoId && other.meltdown) {
        other.meltdown = false;
        other.counter = Math.max(0, other.counter - 1);
        expiredMelts.push(D.ABNORMALITIES[other.id].name);
      }
    });
    if (expiredMelts.length > 0) {
      wk.stepLog.push(`🚨 熔毁逾期爆雷！未能及时接手的收容室【${expiredMelts.join("、")}】警报炸响，计数器 -1！`);
    }

    // 推进设施总熔毁计量条
    lab.meltdownGauge += (wk.isOvertime ? 2 : 1);
    lab.dailyCalmCount += 1;
    if (lab.abnos.queen_of_hatred?.unlocked) {
      if (lab.dailyCalmCount >= 3 && lab.abnos.queen_of_hatred.counter > 0 && Math.random() < 0.65) {
        lab.abnos.queen_of_hatred.counter -= 1;
        wk.stepLog.push("💔 警告：【憎恶女王】抱怨设施实在太枯燥和平，没有人需要被拯救……她的计数器自己跌了 1 格！");
      }
    }

    const meltLimit = deptPerk.meltLimit || 2;
    if (lab.meltdownGauge >= meltLimit) {
      lab.meltdownGauge = 0;
      lab.meltdownLevel += 1;
      const unlockedList = Object.values(lab.abnos).filter((a) => a.unlocked && D.ABNORMALITIES[a.id].breachBoss);
      if (unlockedList.length > 0) {
        const shuffled = unlockedList.sort(() => Math.random() - 0.5).slice(0, lab.day >= 5 ? 2 : 1);
        shuffled.forEach((t) => { t.meltdown = true; });
        wk.stepLog.push(`⚡ 逆卡巴拉熔毁等级升至 Lv.${lab.meltdownLevel}！报警红灯已锁定：【${shuffled.map((t) => D.ABNORMALITIES[t.id].name).join("、")}】——请务必在下次行动中优先处理！`);
      }
    }

    // 黑森林三鸟双室失控震荡警告
    const threeBirdsIds = ["punishing_bird", "big_bird", "judgement_bird"];
    if (threeBirdsIds.every((id) => lab.abnos[id]?.unlocked) && !lab.storyFlags?.threeBirdsResolved) {
      const zeroBirds = threeBirdsIds.filter((id) => lab.abnos[id].counter <= 0).length;
      if (zeroBirds >= 2) {
        lab.player.sp = Math.max(2, lab.player.sp - 8);
        wk.stepLog.push("🌲🚨 【黑森林薄暮震颤！】多只黑森林鸟类计数器同时归零，恐怖童谣顺着通风管压垮心神（SP -8）！请速去总控台安抚暮色共鸣！");
      }
    }

    const finalBroadcast = (rollSucceeded && opt.broadcast)
      ? opt.broadcast
      : (!rollSucceeded && opt.failBroadcast)
        ? opt.failBroadcast
        : (D.pickWorkBroadcast ? D.pickWorkBroadcast(ab.id, wk.workId, "complete") : "");
    if (finalBroadcast) {
      wk.broadcastLine = finalBroadcast;
      wk.stepLog.push(finalBroadcast);
      lab.latestWorkBroadcast = finalBroadcast;
      addLog(lab, finalBroadcast, !rollSucceeded || rating === "差");
    }

    wk.rating = rating;
    wk.step = 2;
    addLog(lab, `${wk.actorName} 完成【${ab.name}】作业：评定【${rating}】+${totalPe} PE-BOX（${wDef.statName} +${statGain}）。`, rating === "差");
    checkCoworkerUnlocks(s, lab);
    syncOuterState(s);
    window.UF.Achievements?.evaluate(s);
  }

  // 防同日重复触发越狱刷战斗属性/PE 漏洞：非考验战中同一只异想体当日仅首轮镇压发放战利品与属性成长
  function claimCombatVictorySpoils(lab, cmb) {
    if (cmb.isOrdeal) return true;
    lab.suppressedAbnosToday = lab.suppressedAbnosToday || [];
    const abIds = [...new Set((cmb.enemies || []).map((e) => e.sourceAbnoId).filter(Boolean))];
    const hasFresh = abIds.some((id) => !lab.suppressedAbnosToday.includes(id));
    if (!hasFresh) return false;
    abIds.forEach((id) => {
      if (!lab.suppressedAbnosToday.includes(id)) lab.suppressedAbnosToday.push(id);
    });
    return true;
  }

  function applyStandardCombatRewards(lab, cmb, labelPrefix) {
    if (!claimCombatVictorySpoils(lab, cmb)) {
      addLog(lab, `${labelPrefix}（同日重复镇压收容室已无额外 PE 与属性产出，仅完成防线清理）。`);
      return;
    }
    const peBonus = cmb.isOrdeal ? 12 + lab.day * 2 : 8;
    lab.peBank += peBonus;
    lab.dailyCalmCount = 0;
    const mGain = cmb.enemies.some((e) => e.risk === "ALEPH") ? 8 : cmb.enemies.some((e) => e.risk === "WAW") ? 5 : 3;
    lab.managerTrust = (lab.managerTrust || 0) + mGain;
    lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 2);
    lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 2);
    getActiveSquadList(lab).forEach((cw) => {
      cw.attrs.fortitude = Math.min(99, cw.attrs.fortitude + 2);
      cw.attrs.justice = Math.min(99, cw.attrs.justice + 2);
      cw.bond = Math.min(100, cw.bond + 3);
    });
    addLog(lab, `${labelPrefix}回收 +${peBonus} PE-BOX（全员 勇/正 +2 · 主管信赖 +${mGain}）。`);
  }

  // 完成步骤2回到设施主盘（若有任何计数器=0的出逃单位，立刻爆发镇压战！）
  function finishWorkAndCheckBreach(s) {
    const lab = bindHelpers(s);
    lab.activeWork = null;

    const breachingAbnos = Object.values(lab.abnos).filter(
      (a) => a.unlocked && a.counter <= 0 && D.ABNORMALITIES[a.id].breachBoss
    );

    advanceTutorialStep(lab, "work");

    if (breachingAbnos.length > 0) {
      lab.breachedTodayCount = (lab.breachedTodayCount || 0) + breachingAbnos.length;
      startBreachCombat(s, breachingAbnos.map((a) => a.id), null);
      return;
    }

    const encPool = D.CORRIDOR_ENCOUNTERS || [];
    if (
      encPool.length > 0 &&
      (lab.workSlotsUsed || 0) >= 2 &&
      (lab.corridorEncountersToday || 0) < 2 &&
      !lab.activeCorridorEvent &&
      Math.random() < 0.42
    ) {
      lab.corridorEncountersToday = (lab.corridorEncountersToday || 0) + 1;
      lab.activeCorridorEvent = encPool[Math.floor(Math.random() * encPool.length)].id;
    }

    lab.phase = "FACILITY";
    syncOuterState(s);
  }

  function resolveCorridorEncounter(s, optKey) {
    const lab = bindHelpers(s);
    const encId = lab.activeCorridorEvent;
    if (!encId) return { ok: false };
    const enc = (D.CORRIDOR_ENCOUNTERS || []).find((e) => e.id === encId);
    lab.activeCorridorEvent = null;
    if (!enc) return { ok: false };
    const opt = optKey === "B" ? enc.optB : enc.optA;
    const msg = opt?.effect ? opt.effect(lab) : "已处理走廊突发事件。";
    lab.corridorCount = (lab.corridorCount || 0) + 1;
    addLog(lab, `⚡ 【走廊偶遇 · ${enc.title}】${msg}`);
    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true, msg };
  }

  // 点击“结算今日能源与收班”：如果本日配有官方考验且还没打过，先炸响考验战！打赢后进入夜班抉择/休息室
  function triggerDayEndOrOrdeal(s) {
    const lab = bindHelpers(s);
    if (lab.quota < lab.quotaTarget) {
      addLog(lab, `还差 ${lab.quotaTarget - lab.quota} 个 PE-BOX 才能交班！继续工作提取能源或启用加班！`, true);
      return;
    }
    const cfg = D.getDayConfig ? D.getDayConfig(lab.day) : D.DAYS_CONFIG[lab.day];
    if (lab.shiftModifier?.id === "high_alert_leak" && (lab.breachedTodayCount || 0) === 0 && !lab.errandPerfectPaid) {
      lab.errandPerfectPaid = true;
      lab.peBank += 10;
      addLog(lab, "✨ 完美守住微漏闸门！零出逃额外奖励 +10 PE-BOX！");
    }
    if (cfg.ordeal && !lab.ordealTriggeredToday) {
      lab.ordealTriggeredToday = true;
      if (cfg.ordeal === "final_whitenight") {
        startBreachCombat(s, ["whitenight_echo"], "whitenight_apostle");
      } else {
        startBreachCombat(s, [], cfg.ordeal);
      }
      return;
    }
    goEveningStory(s);
  }

  function goEveningStory(s) {
    const lab = bindHelpers(s);
    // 检查“渴望之心”反噬铁律！若借走心脏却一滴血都没见就直接收班，当场狂扣生命！
    if (lab.heartBorrowedToday && !lab.heartSatisfiedToday) {
      lab.player.hp = Math.max(1, lab.player.hp - 30);
      addLog(lab, "💔 【渴望之心】暴走反噬！全天未见镇压血战就想偷懒收班——胸腔差点被搏动红肉震碎（HP -30）！", true);
    }
    lab.passedDays += 1;
    // 判断第十二日大结局（无限加班模式则持续推演）
    if (!lab.endlessMode && lab.day >= 12) {
      lab.phase = "STORY";
      lab.currentScene = S.resolveFinalEnding(lab, s.name);
      syncOuterState(s);
      return;
    }
    lab.phase = "STORY";
    lab.currentScene = S.buildEveningEvent(lab, s.name);
    syncOuterState(s);
  }

  // 启动回合制镇压大战！
  function startBreachCombat(s, abnoIds, ordealId) {
    const lab = bindHelpers(s);
    const enemies = [];
    abnoIds.forEach((id) => {
      const def = D.ABNORMALITIES[id];
      const boss = def.breachBoss;
      if (!boss) return;
      enemies.push({
        uid: `ab_${id}`,
        sourceAbnoId: id,
        name: boss.name,
        risk: def.risk,
        dmgType: boss.dmgType,
        hp: boss.hp,
        maxHp: boss.maxHp,
        atk: [...boss.atk],
        weakness: boss.weakness,
        specialTurn: boss.specialTurn || 99,
        turnCount: 0,
        specialWarn: boss.specialWarn || "",
        specialDmg: boss.specialDmg || 25,
        pacifyTurns: boss.pacifyTurns || 0,
        enrageInstantDmg: boss.enrageInstantDmg || 0,
        shieldEvery: boss.shieldEvery || 0,
        summonsApostle: Boolean(boss.summonsApostle),
        phaseShift: Boolean(boss.phaseShift),
        shield: 0,
        bleed: 0,
        burn: 0,
        fragile: 0,
        atkDown: 0,
        immuneType: null,
        enraged: false,
        stunned: false,
        desc: boss.desc
      });
    });

    if (ordealId && D.ORDEAL_BOSSES[ordealId]) {
      const ob = D.ORDEAL_BOSSES[ordealId];
      enemies.push({
        uid: `ord_${ordealId}`,
        sourceOrdealId: ordealId,
        name: ob.name,
        risk: ob.risk,
        dmgType: ob.dmgType,
        hp: ob.hp,
        maxHp: ob.maxHp,
        atk: [...ob.atk],
        weakness: ob.weakness,
        specialTurn: ob.specialTurn || 3,
        turnCount: 0,
        specialWarn: ob.specialWarn || "",
        specialDmg: ob.specialDmg || 30,
        shieldEvery: ob.shieldEvery || 0,
        shield: 0,
        bleed: 0,
        burn: 0,
        fragile: 0,
        atkDown: 0,
        immuneType: null,
        stunned: false,
        desc: ob.desc
      });
    }

    // 把战场上能战的我方单位组建出来
    const allies = [
      { id: "player", name: s.name, isPlayer: true, retreated: false, guardTarget: null }
    ];
    getActiveSquadList(lab).forEach((cw) => {
      allies.push({ id: cw.id, name: D.COWORKERS[cw.id].name, isPlayer: false, retreated: false, guardTarget: null });
    });

    const combatInitLogs = [`🚨 警报拉响！红光彻底淹没走廊——迎战：【${enemies.map((e) => e.name).join(" + ")}】！`];
    if ((lab.perks || []).includes("perk_tier3")) {
      [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
        m.sp = Math.min(m.maxSp, m.sp + 8);
      });
      combatInitLogs.push("✨ 【血泪下的善意】共鸣护航：全队开战前精神稳定，立即回升 +8 SP！");
    }

    lab.phase = "COMBAT";
    lab.activeCombat = {
      round: 1,
      synergyCooldown: 0,
      isOrdeal: Boolean(ordealId),
      enemies,
      allies,
      selectedActions: {}, // allyId -> { type: 'attack'|'guard'|'heal'|'skill'|'retreat', targetUid }
      logs: combatInitLogs,
      victory: false
    };

    // 重置刚突破的计数器
    abnoIds.forEach((id) => {
      if (lab.abnos[id]) lab.abnos[id].counter = D.ABNORMALITIES[id].maxCounter;
    });

    addLog(lab, `紧急镇压：${enemies.map((e) => e.name).join("、")} 突破防线！`, true);
    syncOuterState(s);
  }

  // 一键/分角色指派战斗行动并结算完整一回合！
  function executeCombatRound(s, actionsMap) {
    const lab = bindHelpers(s);
    const cmb = lab.activeCombat;
    if (!cmb) return;

    const logs = [`━━ 第 ${cmb.round} 轮镇压交锋 ━━`];
    const guards = {}; // protectedAllyId -> protectorObj
    let teamDmgBuff = 1.0;

    // 先处理撤退、防御、三明治补给、主角王牌战技与队友安抚技能
    cmb.allies.forEach((al) => {
      if (al.retreated) return;
      const obj = al.isPlayer ? lab.player : lab.squad[al.id];
      if (!al.isPlayer && obj.status !== "alive") return;
      const act = actionsMap[al.id] || { type: "attack", targetUid: cmb.enemies.find((e) => e.hp > 0)?.uid };

      if (act.type === "retreat" && !al.isPlayer) {
        al.retreated = true;
        logs.push(`🏃 ${al.name} 在掩护下撤入医疗休整室保命。`);
      } else if (act.type === "guard") {
        const pTarget = act.guardId || "player";
        guards[pTarget] = al;
        logs.push(`🛡 ${al.name} 主动挡在【${pTarget === "player" ? s.name : D.COWORKERS[pTarget].name}】身前准备硬吃下一波主攻！`);
      } else if (act.type === "sandwich") {
        if ((lab.combatTools.sandwich || 0) > 0) {
          lab.combatTools.sandwich -= 1;
          lab.sandwichesUsedCount = (lab.sandwichesUsedCount || 0) + 1;
          lab.achFlags = lab.achFlags || {};
          lab.achFlags.sandwichSaved = true;
          [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
            m.hp = Math.min(m.maxHp, m.hp + 12);
            m.sp = Math.min(m.maxSp, m.sp + 24);
            m.panicked = false;
          });
          logs.push(`🥪 ${al.name} 拆开【食堂高能三明治】塞给全队每人半块（全体 HP +12 · SP +24 · 清除精神恐慌）！`);
        } else {
          obj.sp = Math.min(obj.maxSp, obj.sp + 10);
          logs.push(`💨 三明治已耗尽，${al.name} 只好原地深呼吸稳神（SP +10）。`);
        }
      } else if (act.type === "heal") {
        const prudBonus = 1 + Math.min(0.35, Math.max(0, ((obj.attrs.prudence || 22) - 20) * 0.006));
        if (lab.combatTools.ampoule > 0) {
          lab.combatTools.ampoule -= 1;
          const hTarget = act.healId ? (act.healId === "player" ? lab.player : lab.squad[act.healId]) : obj;
          const hName = act.healId ? (act.healId === "player" ? s.name : D.COWORKERS[act.healId].name) : al.name;
          const addHp = Math.round(36 * prudBonus);
          const addSp = Math.round(18 * prudBonus);
          hTarget.hp = Math.min(hTarget.maxHp, hTarget.hp + addHp);
          hTarget.sp = Math.min(hTarget.maxSp, hTarget.sp + addSp);
          logs.push(`💉 ${al.name} 凭谨慎医护素养给【${hName}】注射禁断安瓿（HP +${addHp} · SP +${addSp}）！`);
        } else {
          const rSp = Math.round(10 * prudBonus);
          obj.sp = Math.min(obj.maxSp, obj.sp + rSp);
          logs.push(`💨 ${al.name} 稳住呼吸调整阵脚（SP +${rSp}）。`);
        }
      } else if (act.type === "skill" && al.isPlayer && (obj.skillCooldown || 0) <= 0) {
        obj.skillCooldown = 2;
        const tEnemy = cmb.enemies.find((e) => e.uid === act.targetUid && e.hp > 0) || cmb.enemies.find((e) => e.hp > 0);
        const weap = D.EGO_WEAPONS[obj.weapon] || D.EGO_WEAPONS.ego_w_baton;
        const burstDmg = Math.round(((weap.minDmg + weap.maxDmg) * 0.72) + (obj.attrs.justice + obj.attrs.fortitude) * 0.35);
        teamDmgBuff = 1.25;
        if (tEnemy) {
          tEnemy.shield = 0;
          tEnemy.fragile = Math.max(tEnemy.fragile || 0, 2);
          tEnemy.hp = Math.max(0, tEnemy.hp - burstDmg);
        }
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.sp = Math.min(m.maxSp, m.sp + 8);
        });
        logs.push(`👑 【王牌绝决号令】你一记无视护盾的破阵猛击贯入【${tEnemy?.name || "目标"}】（${burstDmg} 破盾伤 + 脆弱 2 回合），同时鼓舞全队本回合伤害 +25% · SP +8！`);
      } else if (act.type === "skill" && !al.isPlayer && obj.skillCooldown <= 0) {
        obj.skillCooldown = 2;
        const upgraded = (lab.perks || []).includes("perk_tier4") || D.getAgentGrade(obj.attrs).num >= 4;
        if (al.id === "vespra") {
          guards["player"] = al;
          const tEnemy = cmb.enemies.find((e) => e.hp > 0);
          if (tEnemy) {
            const dmg = upgraded ? 48 : 30;
            tEnemy.shield = Math.max(0, (tEnemy.shield || 0) - dmg);
            tEnemy.hp = Math.max(0, tEnemy.hp - dmg);
            logs.push(`⚡ 洛琳${upgraded ? "（高阶觉醒！）" : ""}发动【贴身战术掩护】！护住你的同时精准反切【${tEnemy.name}】造成 ${dmg} 点破甲伤！`);
          }
        } else if (al.id === "mireille") {
          [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
            m.sp = Math.min(m.maxSp, m.sp + (upgraded ? 28 : 18));
            if (upgraded) m.hp = Math.min(m.maxHp, m.hp + 10);
          });
          logs.push(`🥪 米蕾高声分完糖果鼓舞全队${upgraded ? "（全体 SP +28 · HP +10！）" : "（全体 SP +18）"}！`);
        } else if (al.id === "rowan") {
          const tEnemy = cmb.enemies.find((e) => e.hp > 0);
          if (tEnemy) {
            tEnemy.stunned = true;
            tEnemy.shield = 0;
            const dmg = upgraded ? 40 : 24;
            tEnemy.hp = Math.max(0, tEnemy.hp - dmg);
            logs.push(`🔌 罗温甩出超载高压电弧击碎护盾并强行麻痹【${tEnemy.name}】，震出 ${dmg} 点伤害（打断蓄力）！`);
          }
        } else if (al.id === "celia") {
          const wounded = [
            { id: "player", name: s.name, obj: lab.player },
            ...getActiveSquadList(lab).map((c) => ({ id: c.id, name: D.COWORKERS[c.id].name, obj: c }))
          ].sort((a, b) => (a.obj.hp / a.obj.maxHp) - (b.obj.hp / b.obj.maxHp))[0];
          const hpAdd = upgraded ? 66 : 46;
          const spAdd = upgraded ? 26 : 18;
          wounded.obj.hp = Math.min(wounded.obj.maxHp, wounded.obj.hp + hpAdd);
          wounded.obj.sp = Math.min(wounded.obj.maxSp, wounded.obj.sp + spAdd);
          logs.push(`🧪 塞莉娅将禁断复方安瓿扎入最危险的【${wounded.name}】颈侧（HP +${hpAdd} · SP +${spAdd}）！`);
        } else if (al.id === "iris") {
          const tEnemy = cmb.enemies.find((e) => e.hp > 0);
          if (tEnemy) {
            tEnemy.shield = Math.max(0, (tEnemy.shield || 0) - (upgraded ? 35 : 20));
            tEnemy.fragile = Math.max(tEnemy.fragile || 0, 2);
          }
          teamDmgBuff = Math.max(teamDmgBuff, upgraded ? 1.24 : 1.18);
          const spAll = upgraded ? 22 : 14;
          [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
            m.sp = Math.min(m.maxSp, m.sp + spAll);
          });
          logs.push(`👓 艾莉丝展开【暗号破译与全频扰动】！压碎目标防线并施加脆弱 2 回合，全队 SP +${spAll} · 本回合伤害增幅！`);
        } else if (al.id === "camilla") {
          const tEnemy = cmb.enemies.find((e) => e.hp > 0);
          if (tEnemy) {
            const dmg = upgraded ? 64 : 42;
            const healSelf = upgraded ? 28 : 18;
            tEnemy.bleed = (tEnemy.bleed || 0) + (upgraded ? 3 : 2);
            tEnemy.hp = Math.max(0, tEnemy.hp - dmg);
            obj.hp = Math.min(obj.maxHp, obj.hp + healSelf);
            logs.push(`🔥 卡米拉狂笑劈出【惩戒过载处刑斩】！硬削【${tEnemy.name}】 ${dmg} 点红伤并挂流血，顺势恢复 ${healSelf} HP！`);
          }
        }
      }
    });

    // 再结算所有发动“攻击”的我方小队成员
    cmb.allies.forEach((al) => {
      if (al.retreated) return;
      const obj = al.isPlayer ? lab.player : lab.squad[al.id];
      if (!al.isPlayer && obj.status !== "alive") return;
      const act = actionsMap[al.id] || { type: "attack", targetUid: cmb.enemies.find((e) => e.hp > 0)?.uid };
      if (act.type !== "attack") return;

      const target = cmb.enemies.find((e) => e.uid === act.targetUid && e.hp > 0) || cmb.enemies.find((e) => e.hp > 0);
      if (!target) return;

      // 惩戒鸟铁律检查！
      if (target.sourceAbnoId === "punishing_bird" && !target.enraged) {
        target.enraged = true;
        target.hp = 999;
        target.maxHp = 999;
        lab.achFlags = lab.achFlags || {};
        lab.achFlags.punishingBitten = true;
        logs.push(`😱 致命失误！！${al.name} 竟然拿武器砍中了圆滚滚的惩戒鸟！！它的白色肚子骤然裂成一张血盆大口，一口吞掉攻击者（${target.enrageInstantDmg} 点红伤）！！`);
        applyCombatDmg(lab, al, "RED", target.enrageInstantDmg, logs);
        return;
      }

      const weap = D.EGO_WEAPONS[obj.weapon] || D.EGO_WEAPONS.ego_w_baton;
      const baseDmg = weap.minDmg + Math.floor(Math.random() * (weap.maxDmg - weap.minDmg + 1));
      const statBonus = 1 + (obj.attrs.fortitude + obj.attrs.justice) / 240;
      const weakMult = target.weakness === weap.dmgType ? 1.35 : 1.0;
      const fragileMult = (target.fragile || 0) > 0 ? 1.22 : 1.0;
      const perkMult = (lab.perks || []).includes("perk_tier4") ? 1.22 : 1.0;
      const heartMult = lab.heartBorrowedToday ? 1.3 : 1.0;
      const redMistMult = (weap.dmgType === "RED" && lab.shiftModifier?.redDmgMult) ? lab.shiftModifier.redDmgMult : 1.0;
      const deptDmgMult = getDeptPerk(lab).combatDmgMult || 1.0;
      const twilightDmgMult = lab.storyFlags?.threeBirdsResolved ? 1.08 : 1.0;
      const cobaltSuitRage = (obj.suit === "ego_s_cobalt_scar" && obj.hp <= obj.maxHp * 0.55) ? 1.15 : 1.0;

      // 饰品伤害增幅
      let giftDmgMult = 1.0;
      const unitGifts = al.isPlayer ? (obj.gifts || []) : (obj.gift ? [obj.gift] : []);
      unitGifts.forEach((gid) => {
        const g = D.EGO_GIFTS[gid];
        if (g?.dmgMult) giftDmgMult *= g.dmgMult;
      });

      let totalDmg = Math.round(baseDmg * statBonus * weakMult * fragileMult * perkMult * heartMult * redMistMult * deptDmgMult * twilightDmgMult * cobaltSuitRage * giftDmgMult * teamDmgBuff);

      // 沉默乐团乐章免疫检测
      if (target.immuneType && target.immuneType === weap.dmgType) {
        totalDmg = Math.max(1, Math.round(totalDmg * 0.12));
        logs.push(`🎼 ${al.name} 的【${D.DAMAGE_TYPES[weap.dmgType].short}伤】被沉默乐团当前乐章共鸣吸收！（伤害骤减）`);
      }

      let extraDesc = "";
      if (weap.id === "ego_w_solemn") {
        totalDmg = Math.round(totalDmg * 1.25);
        extraDesc = "（黑白双枪穿透！）";
      } else if (weap.id === "ego_w_penitence" && Math.random() < 0.6) {
        obj.sp = Math.min(obj.maxSp, obj.sp + 4);
      } else if (weap.id === "ego_w_beak" && Math.random() < 0.35) {
        totalDmg = Math.round(totalDmg * 1.6);
        extraDesc = "（极速连射！）";
      } else if (weap.id === "ego_w_match") {
        target.burn = (target.burn || 0) + 3;
        cmb.enemies.forEach((oe) => {
          if (oe.uid !== target.uid && oe.hp > 0) oe.hp = Math.max(0, oe.hp - Math.round(totalDmg * 0.35));
        });
        extraDesc = "（🔥 挂上灼烧 + 溅射全部敌军!）";
      } else if (weap.id === "ego_w_lamp" && Math.random() < 0.65) {
        target.stunned = true;
        extraDesc = "（金灯强光打断敌方蓄力！）";
      } else if (weap.id === "ego_w_love_hate") {
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.hp = Math.min(m.maxHp, m.hp + 6);
        });
        if (Math.random() < 0.4) target.fragile = Math.max(target.fragile || 0, 2);
        extraDesc = "（💖 全队 +6HP · 彩虹破防）";
      } else if (weap.id === "ego_w_red_shoes") {
        obj.sp = Math.max(2, obj.sp - 2);
        target.bleed = (target.bleed || 0) + 3;
        totalDmg = Math.round(totalDmg * 1.15);
        extraDesc = "（🩸 嗜血锯齿叠加流血！）";
      } else if (weap.id === "ego_w_faint_aroma") {
        target.atkDown = 1;
        extraDesc = "（🌸 白花粉尘削弱敌攻!）";
      } else if (weap.id === "ego_w_crimson_scar") {
        target.bleed = (target.bleed || 0) + 2;
        if (obj.hp <= obj.maxHp * 0.55) {
          totalDmg = Math.round(totalDmg * 1.35);
          extraDesc = "（🐺 残血红雾 +35% + 流血！）";
        } else {
          extraDesc = "（🐺 附加流血！）";
        }
      } else if (weap.id === "ego_w_smile") {
        obj.hp = Math.min(obj.maxHp, obj.hp + 10);
        target.fragile = Math.max(target.fragile || 0, 2);
        extraDesc = "（💀 笑靥吸魂 +10HP · 脆弱!）";
      } else if (weap.id === "ego_w_mimicry") {
        const healAmt = Math.max(4, Math.round(totalDmg * 0.22));
        obj.hp = Math.min(obj.maxHp, obj.hp + healAmt);
        extraDesc = `（拟态血肉回生 +${healAmt}HP！）`;
      } else if (weap.id === "ego_w_shy" && Math.random() < 0.35) {
        totalDmg = Math.round(totalDmg * 1.5);
        obj.sp = Math.min(obj.maxSp, obj.sp + 3);
        extraDesc = "（😊 笑脸暴击 1.5x + 稳神!）";
      } else if (weap.id === "ego_w_laetitia" && (obj.attrs.temperance || 0) >= 50) {
        totalDmg = Math.round(totalDmg * 1.25);
        extraDesc = "（🎀 自律破防彩蛋爆破!）";
      } else if (weap.id === "ego_w_galaxy") {
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.hp = Math.min(m.maxHp, m.hp + 4);
          m.sp = Math.min(m.maxSp, m.sp + 3);
        });
        extraDesc = "（🌟 星之声全员治愈 +4HP/+3SP）";
      } else if (weap.id === "ego_w_despair_sword") {
        target.fragile = Math.max(target.fragile || 0, 2);
        extraDesc = "（🗡 泪光脆弱破甲!）";
      } else if (weap.id === "ego_w_justitia") {
        target.shield = 0;
        extraDesc = "（⚖ 墨带破除圣盾！）";
      } else if (weap.id === "ego_w_da_capo") {
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.sp = Math.min(m.maxSp, m.sp + 6);
        });
        extraDesc = "（🎼 返始终曲汲取 +6 全队 SP!）";
      } else if (weap.id === "ego_w_rabbit_rifle" && (obj.attrs.justice || 0) >= 55) {
        totalDmg = Math.round(totalDmg * 1.35);
        extraDesc = "（🐇 正义超频兔子脉冲连射!）";
      } else if (weap.id === "ego_w_justitia_echo") {
        const bonusPct = Math.max(0, (obj.attrs.justice || 50) - 50) * 0.012;
        totalDmg = Math.round(totalDmg * (1 + bonusPct));
        if ((target.shield || 0) > 0) target.shield = Math.max(0, target.shield - Math.round(totalDmg * 0.6));
        extraDesc = `（⚖ 苍白穿盾裁决 +${Math.round(bonusPct * 100)}%!）`;
      } else if (weap.id === "ego_w_magic_bullet") {
        cmb.enemies.forEach((oe) => {
          if (oe.uid !== target.uid && oe.hp > 0) oe.hp = Math.max(0, oe.hp - Math.round(totalDmg * 0.4));
        });
        extraDesc = "（🔫 贯通全场敌军 40%！）";
      } else if (weap.id === "ego_w_harmony") {
        if (target.weakness === "WHITE") {
          totalDmg = Math.round(totalDmg * 1.4);
          extraDesc = "（🎵 血肉音浪 1.4x 震撼爆发!）";
        } else {
          target.shield = Math.max(0, (target.shield || 0) - 12);
          extraDesc = "（🎵 谐振冲击削盾！）";
        }
      } else if (weap.id === "ego_w_cobalt_scar") {
        if (Math.random() < 0.35) {
          target.bleed = (target.bleed || 0) + 3;
          extraDesc = "（🐺 恶狼撕咬 +3 流血！）";
        }
        if (obj.hp <= obj.maxHp * 0.6) {
          totalDmg = Math.round(totalDmg * 1.22);
          extraDesc += "（狂狼斗志 +22%！）";
        }
      } else if (weap.id === "ego_w_gold_rush") {
        if ((target.shield || 0) > 0) {
          totalDmg = Math.round(totalDmg * 1.35);
          target.shield = Math.max(0, target.shield - 30);
          extraDesc = "（👑 闪耀金拳 1.35x 碎盾!）";
        } else if (Math.random() < 0.25) {
          totalDmg = Math.round(totalDmg * 1.2);
          extraDesc = "（👑 贪欲连拳 +20%！）";
        }
      } else if (weap.id === "ego_w_bear_paws") {
        obj.hp = Math.min(obj.maxHp, obj.hp + 4);
        if (Math.random() < 0.3) target.atkDown = 1;
        extraDesc = "（🧸 熊抱窒息压制 · +4 HP！）";
      } else if (weap.id === "ego_w_wingbeat") {
        obj.hp = Math.min(obj.maxHp, obj.hp + 5);
        extraDesc = "（🧚 精灵啃食吮吸 +5 HP！）";
      } else if (weap.id === "ego_w_frost_shard") {
        target.atkDown = 1;
        if (Math.random() < 0.3) {
          target.stunned = true;
          extraDesc = "（❄️ 霜枪极寒冻结目标！）";
        } else {
          extraDesc = "（❄️ 霜寒压制敌攻！）";
        }
      } else if (weap.id === "ego_w_sound_star") {
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.sp = Math.min(m.maxSp, m.sp + 6);
        });
        extraDesc = "（🌌 苍蓝星律洗礼全员 +6 SP！）";
      } else if (weap.id === "ego_w_pink") {
        if (Math.random() < 0.45) {
          totalDmg = Math.round(totalDmg * 1.3);
          extraDesc = "（💗 粉红穿甲暴雨 1.3x!）";
        }
        [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
          m.sp = Math.min(m.maxSp, m.sp + 4);
        });
        extraDesc += "（+4 全队 SP）";
      } else if (weap.id === "ego_w_adoration") {
        if ((target.shield || 0) > 0) target.shield = Math.max(0, target.shield - 40);
        target.fragile = Math.max(target.fragile || 0, 2);
        extraDesc = "（🫧 绯红凝胶融盾 · 脆弱 2 轮!）";
      }

      // 正义属性核心被动：高正义触发迅捷二连击！
      const justVal = obj.attrs.justice || 20;
      const doubleChance = justVal >= 52 ? Math.min(0.35, (justVal - 40) * 0.008) : 0;
      if (doubleChance > 0 && Math.random() < doubleChance) {
        const followDmg = Math.max(5, Math.round(totalDmg * 0.45));
        totalDmg += followDmg;
        extraDesc += ` ⚡[正义二连斩 +${followDmg}]`;
      }

      // 护盾抵扣结算
      let hpLoss = totalDmg;
      if ((target.shield || 0) > 0) {
        const absorbed = Math.min(target.shield, hpLoss);
        target.shield -= absorbed;
        hpLoss -= absorbed;
        extraDesc += ` (破盾 ${absorbed})`;
      }

      target.hp = Math.max(0, target.hp - hpLoss);
      logs.push(`⚔ ${al.name} 持【${weap.name}】击中 ${target.name}，造成 ${totalDmg} 点 ${D.DAMAGE_TYPES[weap.dmgType].short}伤 ${extraDesc}`);

      // 魔弹第七发恶意诅咒判定！
      if (weap.id === "ego_w_magic_bullet") {
        lab.magicBulletCount = (lab.magicBulletCount || 0) + 1;
        if (lab.magicBulletCount >= 7) {
          lab.magicBulletCount = 0;
          lab.achFlags = lab.achFlags || {};
          lab.achFlags.magicBullet7th = true;
          const liveOthers = cmb.allies.filter((x) => !x.retreated && (x.isPlayer || lab.squad[x.id].status === "alive"));
          const victim = liveOthers[Math.floor(Math.random() * liveOthers.length)];
          if (victim) {
            logs.push(`💀 【魔弹第七发契约兑现】恶魔枪口突兀一偏——黑火魔弹无视立场狠狠贯穿了同伴【${victim.name}】！！`);
            applyCombatDmg(lab, victim, "BLACK", 38, logs);
          }
        } else {
          logs.push(`🕯 （魔弹枪口铭文亮起：${lab.magicBulletCount} / 7）`);
        }
      }
    });

    // 敌方回合反扑 + 异常流血灼烧清算！
    const spawnApostles = [];
    cmb.enemies.forEach((en) => {
      if (en.hp <= 0) return;

      // 结算异常流血 & 灼烧 DOT
      if ((en.bleed || 0) > 0) {
        const bDmg = en.bleed * 7;
        en.hp = Math.max(0, en.hp - bDmg);
        en.bleed -= 1;
        logs.push(`🩸 【${en.name}】流血不止（-${bDmg} HP）！`);
      }
      if (en.hp > 0 && (en.burn || 0) > 0) {
        const fDmg = en.burn * 8;
        en.hp = Math.max(0, en.hp - fDmg);
        en.burn -= 1;
        logs.push(`🔥 【${en.name}】体表余烬持续燃烧（-${fDmg} HP）！`);
      }
      if (en.hp <= 0) return;

      // 惩戒鸟不攻击则自愿回家机制
      if (en.sourceAbnoId === "punishing_bird" && !en.enraged) {
        en.turnCount += 1;
        if (en.turnCount >= en.pacifyTurns) {
          en.hp = 0;
          logs.push("🐣 没人理会圆滚滚的惩戒鸟，它无聊地啄了地板两下，啪嗒啪嗒飞回了自己的收容笼！");
          return;
        }
      }

      en.turnCount += 1;
      if ((en.fragile || 0) > 0) en.fragile -= 1;

      if (en.phaseShift) {
        const types = ["RED", "WHITE", "BLACK", "PALE"];
        en.immuneType = types[en.turnCount % types.length];
        logs.push(`🎼 【沉默乐团进入第 ${(en.turnCount % 4) + 1} 乐章】当前对【${D.DAMAGE_TYPES[en.immuneType].short}伤】产生强烈吸收抗性！`);
      }

      const liveTargets = cmb.allies.filter((x) => !x.retreated && (x.isPlayer || lab.squad[x.id].status === "alive"));
      if (!liveTargets.length) return;

      if (en.stunned) {
        en.stunned = false;
        logs.push(`⚡ 【${en.name}】被强光/电弧眩晕，这回合无法发动袭击！`);
        return;
      }

      const modEnemyAtk = lab.shiftModifier?.enemyAtkMult || 1.0;
      const atkFactor = (en.atkDown ? 0.82 : 1.0) * modEnemyAtk;
      en.atkDown = 0;

      // 蓄力大招 / 圣盾 / 使徒召唤回合！
      if (en.turnCount % en.specialTurn === 0 && en.specialDmg) {
        logs.push(`💥 【危险杀招爆发】${en.name} 释放绝技！全员遭受冲击！`);
        if (en.shieldEvery && en.turnCount % en.shieldEvery === 0) {
          en.shield = 160;
          logs.push(`🛡 【${en.name}】周身展开了 160 点高能圣壁护盾！用王牌战技或苍白斩击碎它！`);
        }
        if (en.summonsApostle && cmb.enemies.filter((x) => x.hp > 0).length < 2) {
          const apDef = D.ORDEAL_BOSSES.whitenight_apostle;
          if (apDef) {
            spawnApostles.push({
              uid: `ord_ap_${cmb.round}`,
              sourceOrdealId: "whitenight_apostle",
              name: apDef.name,
              risk: apDef.risk,
              dmgType: apDef.dmgType,
              hp: apDef.hp,
              maxHp: apDef.maxHp,
              atk: [...apDef.atk],
              weakness: apDef.weakness,
              specialTurn: apDef.specialTurn,
              turnCount: 0,
              specialWarn: apDef.specialWarn,
              specialDmg: apDef.specialDmg,
              shield: 0, bleed: 0, burn: 0, fragile: 0, atkDown: 0, stunned: false,
              desc: apDef.desc
            });
            logs.push("🔔 【第十二使徒响应钟声】白夜召唤了持镰圣约使徒加入战场防线！");
          }
        }
        if (en.sourceAbnoId === "smiling_bodies") {
          const regen = 50;
          en.hp = Math.min(en.maxHp, en.hp + regen);
          logs.push(`💀 【微笑的尸山】吞噬沿途碎片疯狂再生 +${regen} HP！！`);
        }
        if (en.sourceAbnoId === "silent_orchestra" && lab.peBank > 0) {
          const stolen = Math.min(lab.peBank, 18);
          lab.peBank -= stolen;
          logs.push(`🎼 【终曲谢幕窃能】沉默乐团狂奏夺走了库藏 ${stolen} PE-BOX！`);
        }
        liveTargets.forEach((t) => {
          const shareDmg = Math.round(en.specialDmg * atkFactor * (guards[t.id] ? 0.5 : 1));
          applyCombatDmg(lab, t, en.dmgType, shareDmg, logs);
        });
      } else {
        // 单体索敌
        const pick = liveTargets[Math.floor(Math.random() * liveTargets.length)];
        const rawAtk = Math.round((en.atk[0] + Math.floor(Math.random() * (en.atk[1] - en.atk[0] + 1))) * atkFactor);
        const guarder = guards[pick.id];
        if (guarder && guarder.id !== pick.id && (guarder.isPlayer || lab.squad[guarder.id].status === "alive")) {
          logs.push(`🛡 ${guarder.name} 横身替【${pick.name}】挡下了大部分重击！`);
          applyCombatDmg(lab, guarder, en.dmgType, Math.round(rawAtk * 0.65), logs);
        } else {
          applyCombatDmg(lab, pick, en.dmgType, rawAtk, logs);
        }
      }
    });

    if (spawnApostles.length) cmb.enemies.push(...spawnApostles);

    // 绝望骑士受护者若阵亡则当场心碎提示
    if (lab.blessedAllyId && lab.blessedAllyId !== "player" && lab.squad[lab.blessedAllyId]?.status === "dead") {
      logs.push("💔 【绝望骑士的绝望！】失去加护的同伴倒地阵亡，远方收容室的蓝丝带悄然渗出冰冷血光！");
      if (lab.abnos.knight_despair?.unlocked) lab.abnos.knight_despair.counter = 0;
      lab.blessedAllyId = null;
    }

    // 护甲、饰品、部门轮岗回合续航被动 & 冷却减 1
    const turnDeptSp = getDeptPerk(lab).spRegenTurn || 0;
    [
      { isPlayer: true, obj: lab.player, name: s.name },
      ...getActiveSquadList(lab).map((c) => ({ isPlayer: false, obj: c, name: D.COWORKERS[c.id].name }))
    ].forEach((u) => {
      if (u.obj.hp <= 0) return;
      if (u.obj.suit === "ego_s_galaxy") {
        u.obj.hp = Math.min(u.obj.maxHp, u.obj.hp + 4);
        u.obj.sp = Math.min(u.obj.maxSp, u.obj.sp + 3);
      } else if (u.obj.suit === "ego_s_wingbeat") {
        u.obj.hp = Math.min(u.obj.maxHp, u.obj.hp + 4);
      } else if (u.obj.suit === "ego_s_shy") {
        u.obj.sp = Math.min(u.obj.maxSp, u.obj.sp + 2);
      } else if (u.obj.suit === "ego_s_da_capo") {
        u.obj.sp = Math.min(u.obj.maxSp, u.obj.sp + 4);
      } else if (u.obj.suit === "ego_s_paradise") {
        u.obj.hp = Math.min(u.obj.maxHp, u.obj.hp + 5);
      }
      if (turnDeptSp > 0) {
        u.obj.sp = Math.min(u.obj.maxSp, u.obj.sp + turnDeptSp);
      }
      const hasGalaxyGift = u.isPlayer ? (u.obj.gifts || []).includes("gift_galaxy") : u.obj.gift === "gift_galaxy";
      if (hasGalaxyGift) {
        u.obj.hp = Math.min(u.obj.maxHp, u.obj.hp + 3);
        u.obj.sp = Math.min(u.obj.maxSp, u.obj.sp + 2);
      }
      if ((u.obj.skillCooldown || 0) > 0) u.obj.skillCooldown -= 1;
    });

    cmb.logs = logs.concat(cmb.logs).slice(0, 32);

    // 判定玩家本人有没有当场阵亡
    if (lab.player.hp <= 0) {
      cmb.defeat = true;
      cmb.defeatReason = `在镇压【${cmb.enemies.map((e) => e.name).join("、")}】的血战中全线溃败倒地！`;
      addLog(lab, `💀 惨烈战败！你可以在画面中选择让主管按下【记忆回溯】重来这一天（代价惨重），或接受死亡结局！`, true);
      syncOuterState(s);
      return;
    }

    // 判定全敌军是否肃清
    if (cmb.enemies.every((e) => e.hp <= 0)) {
      cmb.victory = true;
      lab.totalSuppressions = (lab.totalSuppressions || 0) + 1;
      if (lab.heartBorrowedToday) lab.heartSatisfiedToday = true;
      lab.achFlags = lab.achFlags || {};
      if (cmb.enemies.some((e) => e.sourceAbnoId === "silent_orchestra")) lab.achFlags.silentOrchestraCleared = true;
      if (cmb.enemies.some((e) => e.sourceOrdealId === "midnight_green")) lab.achFlags.midnightGreenCleared = true;
      if (lab.day >= 12 && cmb.enemies.some((e) => e.sourceAbnoId === "whitenight_echo")) lab.achFlags.day12WhiteNightCleared = true;
      applyStandardCombatRewards(lab, cmb, "镇压胜利！");
      checkCoworkerUnlocks(s, lab);
    } else {
      cmb.round += 1;
      if ((cmb.synergyCooldown || 0) > 0) cmb.synergyCooldown -= 1;
    }

    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
  }

  function getAvailableSynergies(lab) {
    const cmb = lab?.activeCombat;
    if (!cmb) return [];
    return (D.SYNERGY_COMBOS || []).map((combo) => {
      const [idA, idB] = combo.partners;
      const cwA = lab.squad[idA];
      const cwB = lab.squad[idB];
      const inFieldA = cmb.allies.some((a) => a.id === idA && !a.retreated);
      const inFieldB = cmb.allies.some((a) => a.id === idB && !a.retreated);
      const bothPresent = isCwAlive(lab, idA) && isCwAlive(lab, idB) && inFieldA && inFieldB;
      const bondOk = (cwA?.bond || 0) >= combo.minBond && (cwB?.bond || 0) >= combo.minBond;
      const cd = cmb.synergyCooldown || 0;
      return {
        ...combo,
        bothPresent,
        bondOk,
        cooldownLeft: cd,
        ready: bothPresent && bondOk && cd === 0,
        bondA: cwA?.bond || 0,
        bondB: cwB?.bond || 0
      };
    });
  }

  function executeSynergyCombo(s, comboId) {
    const lab = bindHelpers(s);
    const cmb = lab.activeCombat;
    if (!cmb || cmb.victory || cmb.defeat) return { ok: false, msg: "当前不在交战回合中。" };
    if ((cmb.synergyCooldown || 0) > 0) return { ok: false, msg: `双人连携正在调律冷却（还需 ${cmb.synergyCooldown} 轮）。` };

    const combo = (D.SYNERGY_COMBOS || []).find((c) => c.id === comboId);
    if (!combo) return { ok: false, msg: "未知的连携组合。" };

    const [idA, idB] = combo.partners;
    const cwA = lab.squad[idA];
    const cwB = lab.squad[idB];
    const inFieldA = cmb.allies.some((a) => a.id === idA && !a.retreated);
    const inFieldB = cmb.allies.some((a) => a.id === idB && !a.retreated);
    if (!isCwAlive(lab, idA) || !isCwAlive(lab, idB) || !inFieldA || !inFieldB) {
      return { ok: false, msg: "搭档尚未全员留在战场前线，无法发动连携。" };
    }
    if ((cwA.bond || 0) < combo.minBond || (cwB.bond || 0) < combo.minBond) {
      return { ok: false, msg: `双人羁绊需均达到 ${combo.minBond} 才可触发连携合击！` };
    }

    cmb.synergyCooldown = combo.cooldown || 3;
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.synergyUsed = true;

    const liveEnemies = cmb.enemies.filter((e) => e.hp > 0);
    const logs = [`🌟 【双人羁绊连携 · ${combo.name}】爆发！！`];

    if (combo.id === "syn_vespra_celia") {
      liveEnemies.forEach((en) => {
        en.shield = 0;
        en.fragile = Math.max(en.fragile || 0, 2);
        en.hp = Math.max(0, en.hp - 22);
      });
      [lab.player, ...getActiveSquadList(lab)].forEach((m) => {
        m.hp = Math.min(m.maxHp, m.hp + 16);
        m.sp = Math.min(m.maxSp, m.sp + 20);
        m.panicked = false;
      });
      logs.push("🛡 洛琳飞身跃盾震碎全体敌人防壁并震裂甲壳（22 穿透伤 + 2 轮脆弱），塞莉娅同步挥洒急救喷雾令全员 +16 HP / +20 SP 解除恐慌！");
    } else if (combo.id === "syn_mireille_rowan") {
      let stunnedNames = [];
      liveEnemies.forEach((en) => {
        en.fragile = Math.max(en.fragile || 0, 2);
        en.hp = Math.max(0, en.hp - 42);
        if (!en.stunned && Math.random() < (en.risk === "ALEPH" ? 0.45 : 0.78)) {
          en.stunned = true;
          stunnedNames.push(en.name);
        }
      });
      logs.push(`⚡ 米蕾直报死角破绽，罗温甩出高压电弧席卷全敌（42 群体穿透 + 全敌脆弱 2 轮${stunnedNames.length ? ` · 眩晕【${stunnedNames.join("、")}】` : ""}）！`);
    } else if (combo.id === "syn_iris_camilla") {
      liveEnemies.forEach((en) => {
        en.atkDown = 1;
        en.fragile = Math.max(en.fragile || 0, 2);
      });
      const target = liveEnemies.find((e) => e.sourceAbnoId !== "punishing_bird" || e.enraged) || liveEnemies[0];
      if (target) {
        target.shield = Math.max(0, (target.shield || 0) - 35);
        target.hp = Math.max(0, target.hp - 88);
        target.bleed = (target.bleed || 0) + 14;
        logs.push(`🗡 艾莉丝锁死全敌神经脉冲降攻破防，卡米拉双红刃顺势孤注突刺【${target.name}】狂削 88 点撕裂伤害并挂上 14 层剧痛流血！`);
      }
    }

    cmb.logs = logs.concat(cmb.logs).slice(0, 32);

    if (cmb.enemies.every((e) => e.hp <= 0)) {
      cmb.victory = true;
      lab.totalSuppressions = (lab.totalSuppressions || 0) + 1;
      if (lab.heartBorrowedToday) lab.heartSatisfiedToday = true;
      if (cmb.enemies.some((e) => e.sourceAbnoId === "silent_orchestra")) lab.achFlags.silentOrchestraCleared = true;
      if (cmb.enemies.some((e) => e.sourceOrdealId === "midnight_green")) lab.achFlags.midnightGreenCleared = true;
      if (lab.day >= 12 && cmb.enemies.some((e) => e.sourceAbnoId === "whitenight_echo")) lab.achFlags.day12WhiteNightCleared = true;
      applyStandardCombatRewards(lab, cmb, "羁绊绝杀肃清全场！");
      checkCoworkerUnlocks(s, lab);
    }

    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true, msg: `双人连携【${combo.name}】发动成功！` };
  }

  function applyCombatDmg(lab, targetAlly, dmgType, rawDmg, logs) {
    const obj = targetAlly.isPlayer ? lab.player : lab.squad[targetAlly.id];
    if (!targetAlly.isPlayer && obj.status !== "alive") return;
    const suit = D.EGO_SUITS[obj.suit] || D.EGO_SUITS.ego_s_standard;
    const modBonus = (lab.shiftModifier?.resistBonus && (dmgType === "WHITE" || dmgType === "BLACK")) ? (1 - lab.shiftModifier.resistBonus) : 1.0;
    const fortRedShield = dmgType === "RED" ? Math.max(0.8, 1 - Math.max(0, (obj.attrs.fortitude || 20) - 20) * 0.0028) : 1.0;
    const blessWard = lab.blessedAllyId === targetAlly.id ? 0.75 : 1.0;
    const portraitWard = lab.portraitActiveToday ? 0.78 : 1.0;
    const paradiseWard = obj.weapon === "ego_w_paradise" ? 0.55 : 1.0;
    const slimeWard = lab.slimeCarrierId === targetAlly.id ? 0.78 : 1.0;
    const twilightWard = lab.storyFlags?.threeBirdsResolved ? 0.90 : 1.0;
    const goldSuitWard = (obj.suit === "ego_s_gold_rush" && rawDmg >= 24) ? 0.85 : 1.0;
    const cobaltSuitWard = (obj.suit === "ego_s_cobalt_scar" && obj.hp <= obj.maxHp * 0.55) ? 0.88 : 1.0;
    const res = (suit.res[dmgType] ?? 1.0) * modBonus * fortRedShield * blessWard * portraitWard * paradiseWard * slimeWard * twilightWard * goldSuitWard * cobaltSuitWard;
    const paleWard = (lab.perks || []).includes("perk_tier5") && dmgType !== "RED" ? 0.8 : 1.0;
    const finalDmg = Math.max(1, Math.round(rawDmg * res * paleWard));

    if (dmgType === "RED") obj.hp = Math.max(0, obj.hp - finalDmg);
    else if (dmgType === "WHITE") obj.sp = Math.max(0, obj.sp - finalDmg);
    else if (dmgType === "BLACK") {
      obj.hp = Math.max(0, obj.hp - Math.round(finalDmg * 0.65));
      obj.sp = Math.max(0, obj.sp - Math.round(finalDmg * 0.65));
    } else if (dmgType === "PALE") {
      const pDmg = Math.max(finalDmg, Math.round(obj.maxHp * (finalDmg / 100)));
      obj.hp = Math.max(0, obj.hp - pDmg);
      obj.sp = Math.max(0, obj.sp - Math.round(finalDmg * 0.35));
    }

    if (obj.suit === "ego_s_laetitia" && obj.sp > 0 && obj.sp <= 6) {
      obj.sp = Math.min(obj.maxSp, obj.sp + 10);
      logs.push(`🎀 ${targetAlly.name} 的礼服【蕾蒂希娅】自动稳神拉回 +10 SP！`);
    }

    if (targetAlly.isPlayer && obj.hp <= 0 && (obj.gifts || []).includes("gift_apostle") && !obj.apostleReviveUsed) {
      obj.hp = 8;
      obj.apostleReviveUsed = true;
      logs.push(`🕊 【纯白羽印显灵】圣白羽翎挡下了你的致命死亡判定（保底留命 8 HP）！`);
    }

    if (targetAlly.isPlayer && obj.hp <= 0 && (lab.perks || []).includes("perk_tier2") && !lab.gutsUsedToday) {
      obj.hp = 1;
      lab.gutsUsedToday = true;
      logs.push(`🔥 【挺立的意志】爆发！控制部共鸣替你强行死锁住最后 1 点生命（HP = 1）！`);
    }

    if (obj.hp <= 0 && !targetAlly.isPlayer) {
      obj.status = "dead";
      obj.deathDay = lab.day;
      obj.deathReason = `第 ${lab.day} 日镇压血战中为了保护阵线确认战死`;
      lab.player.sp = Math.max(2, lab.player.sp - 16);
      logs.push(`💔 阵亡噩耗：${targetAlly.name} 的身躯重重倒在了血泊之中……（SP -16）`);
    } else if (obj.sp <= 0) {
      obj.sp = 6;
      obj.hp = Math.max(1, obj.hp - 10);
      logs.push(`🤯 ${targetAlly.name} 理智线崩溃陷入剧烈惊厥（HP -10）！`);
    }
  }

  function leaveVictoryCombat(s) {
    const lab = bindHelpers(s);
    const wasOrdeal = lab.activeCombat?.isOrdeal;
    lab.activeCombat = null;
    if (wasOrdeal) {
      goEveningStory(s);
    } else {
      lab.phase = "FACILITY";
      syncOuterState(s);
    }
  }

  // 锻造 & 穿戴 E.G.O 装备 + 限购配额校验 + 属性训练（全部真正消耗 PE-BOX）
  function craftEgo(s, kind, egoId) {
    const lab = bindHelpers(s);
    ensureGearStock(lab);
    const catalog = kind === "weapon" ? D.EGO_WEAPONS : D.EGO_SUITS;
    const item = catalog[egoId];
    if (!item) return { ok: false, msg: "未知装备" };
    const ownedArr = kind === "weapon" ? lab.ownedWeapons : lab.ownedSuits;
    const stockMap = kind === "weapon" ? lab.weaponCounts : lab.suitCounts;
    const curCount = getItemCount(lab, kind, egoId);
    const maxCount = item.maxCount || 1;
    if (curCount >= maxCount) {
      return { ok: false, msg: `【${item.name}】已达全设施制作配额上限（${curCount}/${maxCount}）！` };
    }
    if (item.abno && !lab.abnos[item.abno]?.unlocked) {
      return { ok: false, msg: `尚未收容【${D.ABNORMALITIES[item.abno].name}】！` };
    }
    if (item.reqManagerTrust && (lab.managerTrust || 0) < item.reqManagerTrust) {
      return { ok: false, msg: `需要【主管王牌信赖 ≥ ${item.reqManagerTrust}】方可解封特许军火（当前 ${lab.managerTrust || 0}）！` };
    }
    const actualCost = getCraftCost(lab, item);
    if (lab.peBank < actualCost) return { ok: false, msg: `PE-BOX 不足，需 ${actualCost}（当前 ${lab.peBank}）` };

    lab.peBank -= actualCost;
    if (!ownedArr.includes(egoId)) ownedArr.push(egoId);
    stockMap[egoId] = curCount + 1;

    if (lab.dailyBounty && !lab.bountyClaimed && lab.dailyBounty.kind === "armory_spend") {
      lab.bountyProgress = (lab.bountyProgress || 0) + 1;
      if (lab.bountyProgress >= lab.dailyBounty.target) {
        lab.bountyClaimed = true;
        lab.peBank += lab.dailyBounty.rewardPe;
        lab.managerTrust = (lab.managerTrust || 0) + lab.dailyBounty.rewardTrust;
        addLog(lab, `🏅 【部长悬赏完成 · ${lab.dailyBounty.title}】额外发放 +${lab.dailyBounty.rewardPe} PE-BOX · 主管信赖 +${lab.dailyBounty.rewardTrust}！`);
      }
    }

    addLog(lab, `🔧 E.G.O 提取完成！已锻造出【${item.name}】（持仓 ${stockMap[egoId]}/${maxCount} · 花费 ${actualCost} PE-BOX）。`);
    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true };
  }

  function equipEgo(s, targetId, kind, egoId) {
    const lab = bindHelpers(s);
    ensureGearStock(lab);
    const item = (kind === "weapon" ? D.EGO_WEAPONS : D.EGO_SUITS)[egoId];
    const target = targetId === "player" ? lab.player : lab.squad[targetId];
    if (!item || !target) return { ok: false, msg: "无效目标" };
    for (const [attrKey, minVal] of Object.entries(item.req || {})) {
      if ((target.attrs[attrKey] || 0) < minVal) {
        const cn = { fortitude: "勇气", prudence: "谨慎", temperance: "自律", justice: "正义" }[attrKey];
        return { ok: false, msg: `无法驾驭该 E.G.O：需要【${cn} ≥ ${minVal}】（当前 ${target.attrs[attrKey]}）` };
      }
    }

    const totalStock = getItemCount(lab, kind, egoId);
    const holders = getItemHolders(lab, kind, egoId, s.name).filter((h) => h.id !== targetId);
    let swapMsg = "";
    if (holders.length >= totalStock && holders.length > 0) {
      // 超出库存上限时，自动将原穿戴者的该装备卸下回默认标准配装（真·唯一件不可克隆共享！）
      const prevHolder = holders[0];
      const prevUnit = prevHolder.id === "player" ? lab.player : lab.squad[prevHolder.id];
      const fallbackId = kind === "weapon" ? "ego_w_baton" : "ego_s_standard";
      if (kind === "weapon") prevUnit.weapon = fallbackId;
      else prevUnit.suit = fallbackId;
      swapMsg = `（已从【${prevHolder.name}】身上调拨卸下）`;
    }

    if (kind === "weapon") target.weapon = egoId;
    else target.suit = egoId;
    advanceTutorialStep(lab, "armory");
    addLog(lab, `${targetId === "player" ? s.name : D.COWORKERS[targetId].name} 换装了 E.G.O【${item.name}】${swapMsg}。`);
    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true, swapMsg };
  }

  function trainAttribute(s, targetId, attrKey) {
    const lab = bindHelpers(s);
    if ((lab.trainCountToday || 0) >= (lab.maxTrainPerDay || 2)) {
      return { ok: false, msg: "今日部门强化训练器械过载（每班限特训 2 次）。" };
    }
    const target = targetId === "player" ? lab.player : lab.squad[targetId];
    if (!target || target.attrs[attrKey] >= 99) return { ok: false, msg: "属性已达人类上限" };

    const curVal = target.attrs[attrKey] || 20;
    const tierStep = Math.max(0, Math.floor((curVal - 20) / 15));
    const tax = lab.shiftModifier?.trainTax || 0;
    const cost = 10 + tierStep * 6 + (lab.trainCountToday || 0) * 4 + tax;
    if (lab.peBank < cost) return { ok: false, msg: `PE-BOX 不足（当前阶梯特训需 ${cost}，现有 ${lab.peBank}）` };

    lab.peBank -= cost;
    lab.trainCountToday = (lab.trainCountToday || 0) + 1;
    const gain = 5 + (lab.shiftModifier?.trainBonus || 0) + (getDeptPerk(lab).statExpBonus || 0);
    target.attrs[attrKey] = Math.min(99, target.attrs[attrKey] + gain);
    if (attrKey === "fortitude") { target.maxHp += 6; target.hp += 6; }
    if (attrKey === "prudence") { target.maxSp += 5; target.sp += 5; }
    if (targetId !== "player") target.bond = Math.min(100, target.bond + 4);
    if (lab.dailyBounty && !lab.bountyClaimed && lab.dailyBounty.kind === "armory_spend") {
      lab.bountyProgress = (lab.bountyProgress || 0) + 1;
      if (lab.bountyProgress >= lab.dailyBounty.target) {
        lab.bountyClaimed = true;
        lab.peBank += lab.dailyBounty.rewardPe;
        lab.managerTrust = (lab.managerTrust || 0) + lab.dailyBounty.rewardTrust;
        addLog(lab, `🏅 【部长悬赏完成 · ${lab.dailyBounty.title}】额外发放 +${lab.dailyBounty.rewardPe} PE-BOX · 主管信赖 +${lab.dailyBounty.rewardTrust}！`);
      }
    }
    advanceTutorialStep(lab, "armory");
    addLog(lab, `📈 强化训练完毕（消耗 ${cost} PE · 今日第 ${lab.trainCountToday}/${lab.maxTrainPerDay || 2} 次）：${targetId === "player" ? s.name : D.COWORKERS[targetId].name} 四维增长 +${gain}！`);
    syncOuterState(s);
    return { ok: true };
  }

  function tryUnlockGijinka(s, lab, abnoId, silent = false) {
    const st = lab?.abnos?.[abnoId];
    const gj = D.ABNO_GIJINKA?.[abnoId];
    if (!st || !gj || (st.obsLevel || 0) < 3) return false;
    lab.unlockedGijinkas = lab.unlockedGijinkas || [];
    lab.pendingGijinkaPopups = lab.pendingGijinkaPopups || [];
    s?.unlockGallery?.(gj.img);
    if (lab.unlockedGijinkas.includes(abnoId)) return false;
    lab.unlockedGijinkas.push(abnoId);
    if (!silent) {
      lab.pendingGijinkaPopups.push(abnoId);
      const abName = D.ABNORMALITIES?.[abnoId]?.name || abnoId;
      addLog(lab, `🎀 【观察 Lv.3 满级突破】已解锁【${abName}】认知拟态 CG，已直接收录至图鉴与回忆画廊！`);
    }
    return true;
  }

  function dismissGijinkaPopup(s) {
    if (!s?.flags?.lab) return;
    const lab = bindHelpers(s);
    if (Array.isArray(lab.pendingGijinkaPopups) && lab.pendingGijinkaPopups.length > 0) {
      lab.pendingGijinkaPopups.shift();
    }
    syncOuterState(s);
  }

  function unlockAbnoTip(s, abnoId) {
    const lab = bindHelpers(s);
    const st = lab.abnos[abnoId];
    if (!st || st.obsLevel >= 3) return;
    const unlockCost = getUnlockCost(lab);
    if (lab.peBank < unlockCost) {
      addLog(lab, `解密档案需要 ${unlockCost} 个 PE-BOX。`, true);
      return;
    }
    lab.peBank -= unlockCost;
    st.obsLevel = Math.min(3, st.obsLevel + 1);
    st.revealedPrefs = true;
    advanceTutorialStep(lab, "unlock");
    addLog(lab, `📘 情报部解封了【${D.ABNORMALITIES[abnoId].name}】Lv.${st.obsLevel} 完整作业偏好与规程。`);
    tryUnlockGijinka(s, lab, abnoId);
    checkCoworkerUnlocks(s, lab);
    syncOuterState(s);
  }

  // 使用工具型异想体（高收益高反噬风险！）
  function useToolAbnormality(s, toolId) {
    const lab = bindHelpers(s);
    lab.toolsUsedToday = lab.toolsUsedToday || {};
    if (lab.toolsUsedToday[toolId]) return { ok: false, msg: "此工具异想体今日已使用过一次，过度接触将彻底失去控制。" };
    const tDef = D.TOOL_ABNORMALITIES[toolId];
    if (!tDef || lab.day < tDef.unlockDay) return { ok: false, msg: "尚未解封该设施单位。" };

    lab.toolsUsedToday[toolId] = true;
    if (toolId === "tool_heart") {
      lab.heartBorrowedToday = true;
      lab.player.hp = Math.min(lab.player.maxHp + 20, lab.player.hp + 20);
      addLog(lab, "❤ 穿戴了【渴望之心】！本班全攻击伤害 +30%、临时体魄猛增！记住：今天必须打至少一场硬仗！");
    } else if (toolId === "tool_iron_maiden") {
      lab.peBank += 14;
      lab.quota += 10;
      lab.player.sp = Math.max(2, lab.player.sp - 12);
      getActiveSquadList(lab).forEach((cw) => {
        cw.bond = Math.max(0, cw.bond - 8);
      });
      addLog(lab, "⚙ 【我们可以改变一切】闭合挤压！瞬间榨出 +14 库藏 PE 与 +10 今日指标，代价是理智暴跌与全队信赖感寒心下降！", true);
    } else if (toolId === "tool_adjustment") {
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 32);
      lab.player.hp = Math.max(1, lab.player.hp - 10);
      lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 3);
      addLog(lab, "⚡ 经受【行为矫正仪】四万伏脑波冲击！SP 恢复 +32、正义 +3，神经灼伤 HP -10。");
    } else if (toolId === "tool_portrait") {
      lab.portraitActiveToday = true;
      lab.player.sp = Math.max(1, lab.player.sp - 6);
      addLog(lab, "🖼 启用【异界肖像】：本日战阵全员获得损伤分摊护幕（承伤 -22%），代价为你感到阵阵眩晕（SP -6）。");
    } else if (toolId === "tool_shelter") {
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 18);
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 20);
      getActiveSquadList(lab).forEach((cw) => {
        cw.hp = Math.min(cw.maxHp, cw.hp + 18);
        cw.sp = Math.min(cw.maxSp, cw.sp + 20);
      });
      const highList = Object.values(lab.abnos).filter((a) => a.unlocked && a.counter > 0 && D.ABNORMALITIES[a.id].breachBoss);
      highList.sort(() => Math.random() - 0.5).slice(0, 2).forEach((p) => { p.counter -= 1; });
      addLog(lab, "🛡 缩进【3月27日的避难所】喘息片刻！全队回复 +18 HP / +20 SP，但外界 2 间收容室计数器下跌！", true);
    }
    syncOuterState(s);
    return { ok: true };
  }

  // 在设施运营状态直接使用【能量三明治】回复全队 SP/HP
  function useSandwichInFacility(s) {
    const lab = bindHelpers(s);
    if ((lab.combatTools?.sandwich || 0) <= 0) return { ok: false, msg: "背包里已经没有能量三明治了，可以在军械库补给站购买！" };
    lab.combatTools.sandwich -= 1;
    lab.sandwichesUsedCount = (lab.sandwichesUsedCount || 0) + 1;
    lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 10);
    lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 22);
    getActiveSquadList(lab).forEach((cw) => {
      cw.hp = Math.min(cw.maxHp, cw.hp + 10);
      cw.sp = Math.min(cw.maxSp, cw.sp + 22);
    });
    const msg = "🥪 你拆开塑料袋分完三明治，培根和热奶酪香味瞬间救活了整条走廊（全员 HP +10 · SP +22）！";
    addLog(lab, msg);
    syncOuterState(s);
    return { ok: true, msg };
  }

  // 军需补给商店购买战地道具或给指定女同事送礼物
  function buySupplyItem(s, itemId, targetCwId = null) {
    const lab = bindHelpers(s);
    const spec = (D.SUPPLY_SHOP_ITEMS || []).find((x) => x.id === itemId);
    if (!spec) return { ok: false, msg: "未知补给商品。" };
    const actualCost = getSupplyCost(lab, spec);
    if (lab.peBank < actualCost) return { ok: false, msg: `PE-BOX 不足，需要 ${actualCost} PE（现有 ${lab.peBank}）` };

    if (spec.kind === "tool") {
      lab.peBank -= actualCost;
      if (itemId === "sup_ampoule") lab.combatTools.ampoule += 1;
      else if (itemId === "sup_sandwich") lab.combatTools.sandwich += 1;
      const msg = `🛒 补给已入包：【${spec.name}】（花费 ${actualCost} PE）。`;
      addLog(lab, msg);
      syncOuterState(s);
      return { ok: true, msg };
    }

    const cwId = targetCwId || spec.pref;
    const cw = lab.squad[cwId];
    if (!isCwAlive(lab, cwId)) return { ok: false, msg: "该同事目前尚未编入或已不在队列中。" };
    lab.peBank -= actualCost;
    lab.giftsGivenCount = (lab.giftsGivenCount || 0) + 1;
    const isFav = cwId === spec.pref;
    const bondGain = spec.bond + (isFav ? 5 : 0);
    cw.bond = Math.min(100, cw.bond + bondGain);
    if (spec.sp) cw.sp = Math.min(cw.maxSp, cw.sp + spec.sp + (isFav ? 4 : 0));
    if (spec.hp) cw.hp = Math.min(cw.maxHp, cw.hp + spec.hp + (isFav ? 4 : 0));
    lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 4);
    const cwName = D.COWORKERS[cwId].name;
    const favHint = isFav ? "（🌟 正中她的心头好！羁绊额外猛涨！）" : "";
    const msg = `🎁 你把【${spec.name}】塞到【${cwName}】手里${favHint}（羁绊 +${bondGain} · 全身轻松不少）！`;
    addLog(lab, msg);
    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true, msg };
  }

  // 每日茶水间黑市盲盒机（8 PE 抽取随机彩蛋补给）
  function rollBlackboxMachine(s) {
    const lab = bindHelpers(s);
    if (lab.blackboxUsedToday) return { ok: false, msg: "自动售货机今日配额已售罄，明天换班再来看看！" };
    if (lab.peBank < 8) return { ok: false, msg: "投入盲盒贩卖机需要 8 PE-BOX！" };
    lab.peBank -= 8;
    lab.blackboxUsedToday = true;
    const pool = D.BLACKBOX_LOOT || [];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick.ampoule) lab.combatTools.ampoule += pick.ampoule;
    if (pick.sandwich) lab.combatTools.sandwich += pick.sandwich;
    if (pick.pe) lab.peBank += pick.pe;
    if (pick.sp) lab.player.sp = Math.max(1, Math.min(lab.player.maxSp, lab.player.sp + pick.sp));
    if (pick.hp) lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + pick.hp);
    if (pick.prank) lab.prankScore = (lab.prankScore || 0) + pick.prank;
    if (pick.angelaTrust) lab.angelaTrust = (lab.angelaTrust || 0) + pick.angelaTrust;
    if (pick.attrAll2) {
      lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 2);
      lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 2);
    }
    addLog(lab, pick.msg, (pick.sp || 0) < 0);
    syncOuterState(s);
    return { ok: true, msg: pick.msg };
  }

  // 通关第 12 班胜利后，选择留在深渊进入第 13+ 班无限加班轮班模式！
  function startEndlessShift(s) {
    const lab = bindHelpers(s);
    lab.endlessMode = true;
    lab.endingResult = null;
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.enteredEndless = true;
    addLog(lab, "♾ 【已启动第 13+ 班无尽深渊轮班模式】未解封的异想体与午夜试炼将继续轮番降临！");
    prepareDayStart(s, lab.day + 1);
  }

  // 自由设施巡检行动（每班 3 点 AP，增进女伴私人接触、拆熔毁雷或补血换药）
  function doPatrolAction(s, spotId, targetCwId = null) {
    const lab = bindHelpers(s);
    if ((lab.patrolAp || 0) <= 0) return { ok: false, msg: "本班自由巡检体力已耗尽，专心完成收容指标吧！" };
    lab.patrolAp -= 1;
    let feedback = "";
    lab.lastPatrolMeta = null;

    if (spotId === "spot_cafeteria") {
      const aliveList = getActiveSquadList(lab);
      const pick = (targetCwId && isCwAlive(lab, targetCwId))
        ? lab.squad[targetCwId]
        : aliveList[Math.floor(Math.random() * aliveList.length)];
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 8);
      if (pick) {
        if (lab.slimeCarrierId && (lab.slimeCarrierId === "player" || lab.slimeCarrierId === pick.id)) {
          lab.slimeCarrierId = null;
          lab.player.sp = Math.max(1, lab.player.sp - 10);
          getActiveSquadList(lab).forEach((c) => {
            c.hp = Math.max(1, c.hp - 10);
            c.sp = Math.max(1, c.sp - 10);
          });
          if (lab.abnos.melting_love?.unlocked && lab.abnos.melting_love.counter > 0) {
            lab.abnos.melting_love.counter -= 1;
          }
          feedback = `🫧🚨 【溶爱粘液传染大爆发！】携带红色粘液竟跑来茶水间贴贴摸鱼，全屋爆发凝胶传染（全队 HP/SP -10 · 溶爱计数器警报下跌）！`;
          addLog(lab, feedback, true);
          syncOuterState(s);
          return { ok: true, msg: feedback, bad: true };
        }
        pick.bond = Math.min(100, pick.bond + 6);
        pick.sp = Math.min(pick.maxSp, pick.sp + 8);
        const cwDef = D.COWORKERS[pick.id];
        const resP = D.resolveCoworkerPortrait ? D.resolveCoworkerPortrait(cwDef, null, pick) : { src: cwDef?.portrait };
        lab.lastPatrolMeta = {
          name: cwDef?.name || pick.id,
          badge: cwDef?.codename || "同僚",
          img: resP.src || cwDef?.portrait,
          color: "#4ac26b"
        };
        const snippets = {
          vespra: "你在茶水角角落撞见刚卸下肩甲的【洛琳】。递去一块温热湿巾替她擦拭颈侧汗痕时，她嘴上冷冷嘀咕着‘别多事’，耳根却悄悄泛红（羁绊 +6 · 双方 SP +8）。",
          mireille: "【米蕾】惊喜地举起手里的牛皮纸包，非要掰一半带橘子皮香味的水果软糖塞进你嘴里，压低声音笑问今晚还能不能还挨在同一排柜边（羁绊 +6 · 双方 SP +8）。",
          rowan: "【罗温】正踩着配电凳扯着领口扇风，见你摸过来竟直接伸手把你歪斜的工牌扯正，顺口调笑着把私藏冰汽水丢进了你怀里（羁绊 +6 · 双方 SP +8）。",
          celia: "【塞莉娅】顺势用指腹轻扣住你的脉门，凑近得连微苦玫瑰药水香气都贴上衣领：‘跳得比早上稳一点了嘛……再靠过来半步我也不会收费的。’（羁绊 +6 · 双方 SP +8）",
          iris: "【艾莉丝】摘下金丝眼镜揉着鼻梁，顺手把手里半杯加了三块方糖的冰咖啡推到你唇边：‘只准喝一口。情报部外头的摄像头我切掉三分钟。’（羁绊 +6 · 双方 SP +8）",
          camilla: "【卡米拉】正单脚踩在长凳上重新缠紧吊带护腿绷带，见你进来嘴角一扬丢过一罐冰可乐：‘哟，正好拿你练练传接球——今晚镇压要是敢慢半拍我就踹你啊。’（羁绊 +6 · 双方 SP +8）"
        };
        feedback = `☕ ${snippets[pick.id] || `和【${cwDef?.name || "同事"}】在茶水角偷闲闲聊了十分钟（羁绊 +6 · 双方 SP +8）。`}`;
        addLog(lab, feedback);
      } else {
        feedback = "☕ 在空荡得只剩下咖啡机低鸣的茶水角坐了一会儿，理智悄然恢复 +8 SP。";
        addLog(lab, feedback);
      }
    } else if (spotId === "spot_maintenance") {
      const melted = Object.values(lab.abnos).find((a) => a.meltdown);
      if (melted) {
        melted.meltdown = false;
        feedback = `🔧 顺着机油气味钻进烫手的配电夹层强切跳线，【${D.ABNORMALITIES[melted.id].name}】门前的熔毁红灯应声熄灭！`;
        addLog(lab, feedback);
      } else {
        lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 1);
        lab.player.attrs.prudence = Math.min(99, lab.player.attrs.prudence + 1);
        feedback = "🔧 沿着通风夹道巡查了一遍备用泄压门栓，熟悉了险境逃生路径（勇气/谨慎各 +1）。";
        addLog(lab, feedback);
      }
    } else if (spotId === "spot_infirmary") {
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 18);
      if (Math.random() < 0.72) {
        lab.combatTools.ampoule += 1;
        feedback = "💉 在弥漫淡绿药雾的隔帘后清理好新添的划口（HP +18），临走前还顺手多摸了一支急救安瓿！";
      } else {
        feedback = "💉 在安保病床上闭眼躺了半刻钟，绷带重新缠紧（HP +18）。";
      }
      addLog(lab, feedback);
    } else if (spotId === "spot_head_office") {
      const cfg = D.getDayConfig ? D.getDayConfig(lab.day) : (D.DAYS_CONFIG[lab.day] || D.DAYS_CONFIG[1]);
      const head = window.UF.DEPARTMENT_PORTRAITS.find((p) => p.id === cfg.deptHead) || window.UF.DEPARTMENT_PORTRAITS[1];
      const headPools = {
        malkuth: [
          { txt: "Malkuth 一手按着堆满红字的统计单抬头笑：‘干得不错嘛！继续保持这个效率，别让记录漏掉任何一格！’（研究经费 +8 PE · 自律+1）", bonus: () => { lab.player.attrs.temperance = Math.min(99, lab.player.attrs.temperance + 1); } },
          { txt: "Malkuth 把一根新削的红铅笔塞给你：‘控制部的人就算快撑不住了，鞋带也必须系得笔直哦！’（研究经费 +8 PE · SP+4）", bonus: () => { lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 4); } }
        ],
        yesod: [
          { txt: "Yesod 甚至没有多看你半眼，只把修正后的参数卡从桌边推过来：‘把衣服整理整齐再工作，这是最低限度的体面。’（研究经费 +8 PE · 谨慎+1）", bonus: () => { lab.player.attrs.prudence = Math.min(99, lab.player.attrs.prudence + 1); } },
          { txt: "Yesod 推了下镜片冷冷道：‘若再有人乱敲二倍速冲进未解密房间，我就直接封掉茶水机。’（研究经费 +9 PE）", bonus: () => { lab.peBank += 1; } }
        ],
        hod: [
          { txt: "Hod 眼睛亮了一瞬，轻手轻脚塞来一张额外补贴条：‘那个……如果累了千万别硬撑哦，这批点算算是我私下申领的。’（研究经费 +8 PE · SP+5）", bonus: () => { lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 5); } },
          { txt: "Hod 递来两颗草莓口味神经糖：‘谢谢你们一直在照顾米蕾她们……一定要全员活着下班呀。’（研究经费 +8 PE · 全员羁绊+2）", bonus: () => { getActiveSquadList(lab).forEach((c) => { c.bond = Math.min(100, c.bond + 2); }); } }
        ],
        netzach: [
          { txt: "Netzach 连头都没从沙发枕垫里抬起来，胡乱指了指桌上写着审批章的小盒子：‘要就拿走吧，别吵着我睡觉就行。’（研究经费 +8 PE · HP+6）", bonus: () => { lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 6); } },
          { txt: "Netzach 丢过来一卷无菌纳米绷带：‘能省一条命是一条……实在扛不住了就跑吧。’（研究经费 +8 PE · 勇气+1）", bonus: () => { lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 1); } }
        ],
        tiphereth: [
          { txt: "Tiphereth 抱着手臂用审视的目光打量了你半秒：‘勉强算顺眼了一点。拿了能源补给，就别给我丢中央本部的脸。’（研究经费 +8 PE）" },
          { txt: "Tiphereth 撇过头往桌边丢下一盒方糖：‘……中央本部的配额最难凑，省着点花！’（研究经费 +10 PE）", bonus: () => { lab.peBank += 2; } }
        ],
        gebura: [
          { txt: "Gebura 把重刃擦出一声冷响，干脆拍了一箱能源配额过来：‘少废话，用这点数多换身结实点的新家伙再冲到前面去。’（研究经费 +8 PE · 勇气+1）", bonus: () => { lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 1); } },
          { txt: "Gebura 指了指卡米拉那把双刃：‘惩戒部的人绝不当孬种。下次见红直接往怪脸上劈！’（研究经费 +8 PE · 正义+1）", bonus: () => { lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 1); } }
        ],
        chesed: [
          { txt: "Chesed 笑眯眯地用白瓷杯朝你一举：‘咖啡就不分你了，这点多余的配额点数倒是可以顺手划到你名下，加油哦？’（研究经费 +8 PE · SP+5）", bonus: () => { lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 5); } },
          { txt: "Chesed 垂眸搅动杯中冰块：‘如果上面又签发奇怪的断电公文……记得保护好你身后的小家伙们。’（研究经费 +8 PE · 信赖+2）", bonus: () => { lab.managerTrust = (lab.managerTrust || 0) + 2; } }
        ],
        binah: [
          { txt: "Binah 挑眉轻啜一口红茶：‘竟敢主动来这间屋子讨赏……也罢，拿去看看自己能用微末火焰照出几步路。’（研究经费 +8 PE · 谨慎+1）", bonus: () => { lab.player.attrs.prudence = Math.min(99, lab.player.attrs.prudence + 1); } },
          { txt: "Binah 指尖一弹金锁链：‘深渊与光柱并无仁慈可言，能接下我的茶才算够格。’（研究经费 +10 PE）", bonus: () => { lab.peBank += 2; } }
        ],
        hokma: [
          { txt: "Hokma 静静在表壳前写下一行数字：‘每一点积累终会抵达终点。收下吧，愿时间不会亏待你的坚持。’（研究经费 +8 PE · 自律+1）", bonus: () => { lab.player.attrs.temperance = Math.min(99, lab.player.attrs.temperance + 1); } }
        ],
        angela: [
          { txt: "Angela 的电子微笑无懈可击：‘未曾想到底层编号会有闲心来敲中枢门扉。按规程拨付额外算力配额。’（研究经费 +8 PE · AI信赖+2）", bonus: () => { lab.angelaTrust = (lab.angelaTrust || 0) + 2; } }
        ]
      };
      const pool = headPools[cfg.deptHead] || [{ txt: `敲开了【${head?.name || "部长"}】办公室门禁，领走额外研究配额（+8 PE）。` }];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      lab.peBank += 8;
      if (chosen.bonus) chosen.bonus();
      if (head) {
        lab.lastPatrolMeta = {
          name: `${head.name} · ${head.cnName}`,
          badge: head.department,
          img: head.img,
          color: head.color
        };
      }
      feedback = `🏛 ${chosen.txt}`;
      addLog(lab, feedback);
    }

    advanceTutorialStep(lab, "patrol");
    lab.lastPatrolFeedback = feedback;
    if (lab.dailyBounty && !lab.bountyClaimed && lab.dailyBounty.kind === "social_and_patrol") {
      lab.bountyProgress = (lab.bountyProgress || 0) + 1;
      if (lab.bountyProgress >= lab.dailyBounty.target) {
        lab.bountyClaimed = true;
        lab.peBank += lab.dailyBounty.rewardPe;
        lab.managerTrust = (lab.managerTrust || 0) + lab.dailyBounty.rewardTrust;
        addLog(lab, `🏅 【部长悬赏完成 · ${lab.dailyBounty.title}】额外发放 +${lab.dailyBounty.rewardPe} PE-BOX · 主管信赖 +${lab.dailyBounty.rewardTrust}！`);
      }
    }
    syncOuterState(s);
    return { ok: true };
  }

  // 处理每日突发公司黑活工单
  function resolveDailyErrand(s, optKey) {
    const lab = bindHelpers(s);
    if (lab.errandDoneToday || !lab.dailyErrand) return;
    const err = lab.dailyErrand;
    const opt = optKey === "A" ? err.optA : err.optB;
    lab.errandDoneToday = true;

    if (opt.pe) lab.peBank += opt.pe;
    if (opt.sp) lab.player.sp = Math.max(1, Math.min(lab.player.maxSp, lab.player.sp + opt.sp));
    if (opt.ampoule) lab.combatTools.ampoule += opt.ampoule;
    if (opt.attr) lab.player.attrs[opt.attr] = Math.min(99, lab.player.attrs[opt.attr] + (opt.attrVal || 1));
    if (opt.teamHeal) {
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + opt.teamHeal);
      getActiveSquadList(lab).forEach((c) => {
        c.hp = Math.min(c.maxHp, c.hp + opt.teamHeal);
        c.sp = Math.min(c.maxSp, c.sp + opt.teamHeal);
      });
    }
    if (opt.bondAll) {
      getActiveSquadList(lab).forEach((c) => {
        c.bond = Math.max(0, Math.min(100, c.bond + opt.bondAll));
      });
    }
    if (opt.targetBond && isCwAlive(lab, opt.targetBond.id)) {
      lab.squad[opt.targetBond.id].bond = Math.min(100, lab.squad[opt.targetBond.id].bond + opt.targetBond.val);
    }

    advanceTutorialStep(lab, "patrol");
    const noteText = `📋 工单回执【${err.title}】：${opt.note}`;
    lab.lastPatrolFeedback = noteText;
    addLog(lab, noteText);
    syncOuterState(s);
  }

  // 判断玩家是否具备触发下一档【阶位晋升 & 核心抑制共鸣剧场】的资格
  function getPendingPromotion(lab) {
    if (!lab || !lab.player) return null;
    const curGrade = D.getAgentGrade(lab.player.attrs).num;
    const promoted = lab.promotedTier || 1;
    if (curGrade > promoted) return promoted + 1;
    return null;
  }

  function startPromotionResonance(s) {
    const lab = bindHelpers(s);
    const nextTier = getPendingPromotion(lab);
    if (!nextTier) return;
    lab.phase = "STORY";
    lab.currentScene = S.buildPromotionScene(nextTier, lab, s.name);
    syncOuterState(s);
  }

  function applyPromotionPerk(s, targetTier) {
    const lab = bindHelpers(s);
    lab.perks = lab.perks || [];
    lab.promotedTier = Math.max(lab.promotedTier || 1, targetTier);
    const tierInfo = D.PROMOTION_TIERS[targetTier];
    if (targetTier === 2 && !lab.perks.includes("perk_tier2")) {
      lab.perks.push("perk_tier2");
      lab.player.maxHp += 10;
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 10);
      lab.player.attrs.fortitude += 3;
    } else if (targetTier === 3 && !lab.perks.includes("perk_tier3")) {
      lab.perks.push("perk_tier3");
      lab.player.maxSp += 12;
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 12);
      lab.player.attrs.prudence += 3;
      lab.player.attrs.temperance += 3;
    } else if (targetTier === 4 && !lab.perks.includes("perk_tier4")) {
      lab.perks.push("perk_tier4");
      lab.player.maxHp += 12;
      lab.player.maxSp += 12;
      lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 12);
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 12);
    } else if (targetTier === 5 && !lab.perks.includes("perk_tier5")) {
      lab.perks.push("perk_tier5");
      ["fortitude", "prudence", "temperance", "justice"].forEach((k) => {
        lab.player.attrs[k] = Math.min(99, lab.player.attrs[k] + 5);
      });
    }
    // 升阶全队小幅士气与羁绊激励 + 主管信赖提升！
    lab.managerTrust = (lab.managerTrust || 0) + 6;
    getActiveSquadList(lab).forEach((cw) => {
      cw.bond = Math.min(100, cw.bond + 5);
    });
    addLog(lab, `🌟 阶位正式晋升至【${tierInfo.roman}级 · ${tierInfo.title}】！觉醒共鸣：【${tierInfo.perkName}】（主管信赖 +6）。`);
    checkCoworkerUnlocks(s, lab);
  }

  // 处理剧情按钮选择
  function handleSceneChoice(s, choiceIndex) {
    const lab = bindHelpers(s);
    lab._playerName = s.name;
    const sc = lab.currentScene;
    if (!sc || !sc.choices || !sc.choices[choiceIndex]) return;
    const res = sc.choices[choiceIndex].next(s, lab);

    if (res && res.startsWith("SELECT_ERA_")) {
      applyStartEra(s, res.replace("SELECT_ERA_", ""));
      return;
    }

    if (res && res.startsWith("FINISH_PROMO_")) {
      const tierNum = Number(res.replace("FINISH_PROMO_", ""));
      applyPromotionPerk(s, tierNum);
      lab.phase = "FACILITY";
      lab.currentScene = null;
      syncOuterState(s);
      window.UF.Achievements?.evaluate(s);
      return;
    }

    if (res === "START_WORK") {
      lab.phase = "FACILITY";
      lab.currentScene = null;
      syncOuterState(s);
      return;
    }
    if (res === "OPEN_FINAL_ENDING") {
      lab.phase = "STORY";
      lab.currentScene = S.resolveFinalEnding(lab, s.name);
      syncOuterState(s);
      return;
    }
    if (res === "DAY_COMPLETE") {
      prepareDayStart(s, lab.day + 1);
      return;
    }
    if (res && res.startsWith("ending_")) {
      const endObj = S.buildEndingNode(res, lab, s.name);
      triggerEnding(s, endObj);
      return;
    }
    if (S.EXTRA_SCENES[res]) {
      lab.currentScene = S.EXTRA_SCENES[res](lab, s.name);
      syncOuterState(s);
      return;
    }
    if (S.REST_DETAIL_SCENES[res]) {
      lab.currentScene = S.REST_DETAIL_SCENES[res](lab, s.name);
      syncOuterState(s);
      return;
    }
  }

  function triggerThreeBirdsEvent(s) {
    const lab = bindHelpers(s);
    const ready = lab.abnos.punishing_bird?.unlocked && lab.abnos.big_bird?.unlocked && lab.abnos.judgement_bird?.unlocked;
    if (!ready) return { ok: false, msg: "尚未同时收容黑森林三只鸟。" };
    if (lab.storyFlags?.threeBirdsResolved) return { ok: false, msg: "本轮森林异象已妥善处理。" };
    if (!S.EXTRA_SCENES?.three_birds_omen) return { ok: false, msg: "剧场未就绪。" };
    lab.phase = "STORY";
    lab.currentScene = S.EXTRA_SCENES.three_birds_omen(lab, s.name);
    syncOuterState(s);
    return { ok: true };
  }

  // ===== 战斗支援 / 失败回溯 / 高自由度互动玩法 =====
  function hireLittleRedInCombat(s, targetUid) {
    const lab = bindHelpers(s);
    const cmb = lab.activeCombat;
    if (!cmb || cmb.victory || cmb.defeat) return { ok: false, msg: "当前不在镇压交锋中。" };
    const lr = lab.abnos.little_red;
    if (!lr || !lr.unlocked || lr.counter <= 0) return { ok: false, msg: "小红帽尚未收容或当前正处于躁动/出逃状态！" };
    if (cmb.enemies.some((e) => e.sourceAbnoId === "little_red")) return { ok: false, msg: "她本人就在对面朝你们开枪呢！" };
    const wolfTarget = cmb.enemies.find((e) => e.sourceAbnoId === "big_bad_wolf" && e.hp > 0);
    const cost = wolfTarget ? 0 : 14;
    if (lab.peBank < cost) return { ok: false, msg: `雇佣小红帽需要 ${cost} PE-BOX！` };

    lab.peBank -= cost;
    lr.counter = Math.max(0, lr.counter - 1);
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.hiredRed = true;
    const target = wolfTarget || cmb.enemies.find((e) => e.uid === targetUid && e.hp > 0) || cmb.enemies.find((e) => e.hp > 0);
    if (!target) return { ok: false, msg: "没有存活目标。" };

    const dmg = wolfTarget ? (175 + Math.floor(Math.random() * 45)) : (90 + Math.floor(Math.random() * 35));
    target.hp = Math.max(0, target.hp - dmg);
    target.stunned = true;
    const msg = wolfTarget
      ? `🐺🩸 【宿敌死斗！小红帽 0 PE 免单白嫖参战！！】看见大坏狼的瞬间她笑得像个疯子，猩红镰刀直接砍出 ${dmg} 点狂暴撕裂暴击并打断蓄力！`
      : `🐺 【小红帽雇佣兵应约参战（-${cost} PE）】猩红锁链甩出瞬间贯穿【${target.name}】造成 ${dmg} 点破甲红伤并强行打断蓄力！‘记住，赏金只保这一枪。’`;
    cmb.logs.unshift(msg);
    addLog(lab, msg);

    if (cmb.enemies.every((e) => e.hp <= 0)) {
      cmb.victory = true;
      lab.totalSuppressions = (lab.totalSuppressions || 0) + 1;
      if (lab.heartBorrowedToday) lab.heartSatisfiedToday = true;
      if (claimCombatVictorySpoils(lab, cmb)) {
        const peBonus = cmb.isOrdeal ? 12 + lab.day * 2 : 8;
        lab.peBank += peBonus;
        cmb.logs.unshift(`🏆 强援清场！回收战利品 +${peBonus} PE-BOX！`);
      } else {
        cmb.logs.unshift("🏆 强援清场！（同日重复越狱单位不重复发放战利品）");
      }
      checkCoworkerUnlocks(s, lab);
    }
    syncOuterState(s);
    return { ok: true, msg };
  }

  function callRabbitTeam(s, actionsMap = null) {
    const lab = bindHelpers(s);
    const cmb = lab.activeCombat;
    if (!cmb || cmb.victory || cmb.defeat) return { ok: false, msg: "当前不在战斗中。" };
    if (cmb.rabbitCalled) return { ok: false, msg: "本场镇压已实施过 R 公司封锁打击！" };
    const cost = lab.shiftModifier?.rabbitCost || 30;
    if (lab.peBank < cost) return { ok: false, msg: `呼叫 R 公司兔子小队需要 ${cost} PE-BOX！` };

    lab.peBank -= cost;
    cmb.rabbitCalled = true;
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.rabbitCalled = true;
    const logs = [`🐇 【R公司·第四集团军兔子小队空降封锁】“把草地啃得寸草不生！”全廊陷入震耳欲聋的密集弹雨！`];

    // 先顺位执行本回合在草案里已经选择“撤回后方”的同事，防止误伤已勾选撤退的玩家！
    if (actionsMap) {
      cmb.allies.forEach((al) => {
        if (!al.isPlayer && !al.retreated && actionsMap[al.id]?.type === "retreat" && lab.squad[al.id]?.status === "alive") {
          al.retreated = true;
          logs.push(`🏃 ${al.name} 赶在防爆门封锁死前一秒抢先滚进了安全门后方！`);
        }
      });
    }

    cmb.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (en.sourceAbnoId === "punishing_bird") {
        logs.push("🐇 兔子队长避开了小鸟：‘我们只清理协议目标，不碰那只小东西。’");
        return;
      }
      const dmg = 115 + Math.floor(Math.random() * 45);
      en.hp = Math.max(0, en.hp - dmg);
      en.stunned = true;
      logs.push(`🔫 兔子乱射命中【${en.name}】造成 ${dmg} 点清场重创！`);
    });

    // 无差别友军误伤判定（穿戴 R 社兔子识别防弹甲者免疫误伤！）
    cmb.allies.forEach((al) => {
      if (al.retreated) return;
      const obj = al.isPlayer ? lab.player : lab.squad[al.id];
      if (!al.isPlayer && obj.status !== "alive") return;
      if (obj.suit === "ego_s_rabbit_suit") {
        lab.achFlags.rabbitImmune = true;
        logs.push(`🐇 【兔子识别码生效】${al.name} 身着 R 社防护甲，完美避开了队友的弹雨扫射！`);
        return;
      }
      if (Math.random() < 0.52) {
        const ff = 16 + Math.floor(Math.random() * 14);
        logs.push(`⚠ 【友军流弹误伤】没来得及撤离隔离门的 ${al.name} 被兔子队流弹扫中！`);
        applyCombatDmg(lab, al, "RED", ff, logs);
      }
    });

    cmb.logs = logs.concat(cmb.logs).slice(0, 26);

    if (lab.player.hp <= 0) {
      cmb.defeat = true;
      cmb.defeatReason = "在 R 公司兔子小队的无差别火力清理中不幸被流弹击穿！";
    } else if (cmb.enemies.every((e) => e.hp <= 0)) {
      cmb.victory = true;
      lab.totalSuppressions = (lab.totalSuppressions || 0) + 1;
      if (lab.heartBorrowedToday) lab.heartSatisfiedToday = true;
      if (claimCombatVictorySpoils(lab, cmb)) {
        const peBonus = cmb.isOrdeal ? 12 + lab.day * 2 : 8;
        lab.peBank += peBonus;
        cmb.logs.unshift(`🏆 兔子小队清场撤离！回收战利品 +${peBonus} PE-BOX。`);
      } else {
        cmb.logs.unshift("🏆 兔子小队清场撤离！（同日重复越狱单位不重复发放战利品）");
      }
      checkCoworkerUnlocks(s, lab);
    }
    syncOuterState(s);
    return { ok: true };
  }

  function rewindCurrentDay(s) {
    const lab = bindHelpers(s);
    if ((lab.challenges || []).includes("ironman_no_rewind")) {
      return { ok: false, msg: "⏳ 本周目已签署【铁人零回溯协议】，时间线锁定不可撤回！" };
    }
    if (lab.shiftModifier?.noRewindToday) {
      return { ok: false, msg: "⏳ 受今日词条【霍克玛的静止沙漏】制约，本班禁止触发记忆回溯！" };
    }
    const prevRewinds = (lab.rewindsUsed || 0) + 1;
    const prevTrust = lab.angelaTrust || 0;
    const prevPrank = lab.prankScore || 0;
    const prevMemories = [...(lab.angelaMemories || [])];
    const prevCameraPeeks = lab.cameraPeeksToday || 0;
    const prevDontTouchExploded = Boolean(lab.dontTouchExplodedToday);

    if (prevRewinds >= 4) {
      triggerEnding(s, S.buildSpecialEnding("lab_rewind_loop", lab, s.name));
      return { ok: true, ended: true };
    }

    if (!lab.daySnapshot) {
      return { ok: false, msg: "暂无当日初记忆切片可供回溯。" };
    }

    const snap = JSON.parse(JSON.stringify(lab.daySnapshot));
    lab.day = snap.day;
    lab.peBank = Math.max(0, snap.peBank - Math.max(6, Math.round(snap.peBank * 0.25)));
    lab.player = snap.player;
    lab.squad = snap.squad;
    lab.abnos = snap.abnos;
    lab.ownedWeapons = snap.ownedWeapons;
    lab.ownedSuits = snap.ownedSuits;
    lab.combatTools = snap.combatTools;
    lab.perks = snap.perks;
    lab.promotedTier = snap.promotedTier;
    lab.storyFlags = snap.storyFlags;

    // 保留跨轮记忆累计与回溯惩罚！
    lab.rewindsUsed = prevRewinds;
    lab.angelaTrust = prevTrust;
    lab.prankScore = prevPrank;
    lab.angelaMemories = prevMemories;

    lab.player.sp = Math.max(6, lab.player.sp - 10);
    Object.values(lab.squad).forEach((cw) => {
      if (cw.status === "alive") cw.sp = Math.max(6, cw.sp - 8);
    });

    lab.quota = 0;
    lab.workSlotsUsed = 0;
    lab.overtimeUsed = 0;
    lab.trainCountToday = 0;
    lab.quizDoneToday = false;
    lab.stabilizerUsedToday = false;
    lab.cameraPeeksToday = prevCameraPeeks;
    lab.dontTouchCount = 0;
    lab.dontTouchExplodedToday = prevDontTouchExploded;
    lab.suppressedAbnosToday = [];
    lab.socialAp = 2;
    lab.charInteractedToday = {};
    lab.lastTeddyActorId = null;
    lab.fairyBlessActorId = null;
    lab.slimeCarrierId = null;
    Object.values(lab.squad || {}).forEach((c) => {
      c.moodToday = null;
      c.frozenToday = false;
    });
    lab.breachedTodayCount = 0;
    lab.meltdownGauge = 0;
    lab.meltdownLevel = 0;
    lab.ordealTriggeredToday = false;
    lab.activeWork = null;
    lab.activeCombat = null;
    lab.phase = "FACILITY";

    addLog(lab, `⏪ 【主管按下了「记忆回溯」键（第 ${prevRewinds} 次）】！墙壁时钟猛然倒卷至第 ${lab.day} 班清晨——所有人太阳穴狂跳（SP -10，库存 PE -25%），可死去的感觉依然卡在喉咙里。`, true);
    syncOuterState(s);
    return { ok: true };
  }

  function acceptDefeatEnding(s) {
    const lab = bindHelpers(s);
    const cmb = lab.activeCombat;
    const enemies = cmb?.enemies || [];
    if (enemies.some((e) => e.sourceAbnoId === "nothing_there")) {
      triggerEnding(s, S.buildSpecialEnding("lab_mimic", lab, s.name));
      return;
    }
    if (enemies.some((e) => e.sourceAbnoId === "red_shoes" || e.sourceAbnoId === "singing_machine")) {
      triggerEnding(s, S.buildSpecialEnding("lab_melody", lab, s.name));
      return;
    }
    triggerPlayerDeath(s, cmb?.defeatReason || "在收容区灾难性失控中彻底阵亡。");
  }

  function observeManagerCamera(s) {
    const lab = bindHelpers(s);
    lab.cameraPeeksToday = lab.cameraPeeksToday || 0;
    const item = D.EASTER_EGG_LOGS[Math.floor(Math.random() * D.EASTER_EGG_LOGS.length)];
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.sawManagerGaze = true;
    if (lab.cameraPeeksToday < 2) {
      lab.cameraPeeksToday += 1;
      if (item.sp) lab.player.sp = Math.max(1, Math.min(lab.player.maxSp, lab.player.sp + item.sp));
      if (item.angelaTrust) lab.angelaTrust = (lab.angelaTrust || 0) + item.angelaTrust;
      const text = `${item.text}（今日窥视 ${lab.cameraPeeksToday}/2）`;
      addLog(lab, text, item.sp < 0);
      syncOuterState(s);
      return { ...item, text };
    }
    const mutedText = `${item.text}（今日 2/2 次监控窥视收益已领完，仅作日常观察）`;
    addLog(lab, mutedText, false);
    syncOuterState(s);
    return { ...item, sp: 0, angelaTrust: 0, text: mutedText, capped: true };
  }

  function submitStabilizerGame(s, tier) {
    const lab = bindHelpers(s);
    if (lab.stabilizerUsedToday) return { ok: false, msg: "今日设施逆卡巴拉稳压仪已完成校准。" };
    lab.stabilizerUsedToday = true;

    if (tier === "perfect") {
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.stabPerfect = true;
      lab.peBank += 6;
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 6);
      const hurtAbno = Object.values(lab.abnos).find((a) => a.unlocked && (a.meltdown || a.counter < D.ABNORMALITIES[a.id].maxCounter));
      let extra = "";
      if (hurtAbno) {
        hurtAbno.meltdown = false;
        hurtAbno.counter = Math.min(D.ABNORMALITIES[hurtAbno.id].maxCounter, hurtAbno.counter + 1);
        extra = `并顺手稳住了【${D.ABNORMALITIES[hurtAbno.id].name}】的逆卡巴拉计数器！`;
      }
      const msg = `🎯 【完美卡准共振核心！】提取溢出绿方块 +6 PE-BOX、全心定神 SP +6，${extra}`;
      addLog(lab, msg);
      syncOuterState(s);
      return { ok: true, msg };
    }
    if (tier === "good") {
      lab.peBank += 3;
      const melt = Object.values(lab.abnos).find((a) => a.unlocked && a.meltdown);
      if (melt) melt.meltdown = false;
      const msg = `✨ 【稳压合格】消除残余静电并获取 +3 PE-BOX${melt ? `，顺带灭掉了【${D.ABNORMALITIES[melt.id].name}】的警报红灯` : ""}。`;
      addLog(lab, msg);
      syncOuterState(s);
      return { ok: true, msg };
    }

    // miss 惩罚
    lab.player.sp = Math.max(1, lab.player.sp - 6);
    const list = Object.values(lab.abnos).filter((a) => a.unlocked && a.counter > 0 && D.ABNORMALITIES[a.id].breachBoss);
    let shakeName = "";
    if (list.length) {
      const p = list[Math.floor(Math.random() * list.length)];
      p.counter -= 1;
      shakeName = D.ABNORMALITIES[p.id].name;
    }
    const msg = `💥 【稳压过载跳闸！】火花炸了你一脸（SP -6）${shakeName ? `，还吓坏了隔壁的【${shakeName}】（计数器 -1）` : ""}！`;
    addLog(lab, msg, true);
    syncOuterState(s);
    return { ok: true, msg, missed: true };
  }

  function submitLabQuiz(s, quizId, optIdx) {
    const lab = bindHelpers(s);
    const qObj = D.LAB_QUIZZES.find((q) => q.id === quizId);
    if (!qObj) return { ok: false, msg: "题库异常" };
    const isCorrect = Number(optIdx) === qObj.correct;
    lab.dailyQuizzesUsed = lab.dailyQuizzesUsed || 0;
    const canClaim = lab.dailyQuizzesUsed < 2;
    if (canClaim) {
      lab.dailyQuizzesUsed += 1;
      lab.quizDoneToday = lab.dailyQuizzesUsed >= 2;
    }

    let resultMsg = "";
    if (isCorrect) {
      lab.achFlags = lab.achFlags || {};
      lab.achFlags.quizWon = true;
      lab.quizStreak = (lab.quizStreak || 0) + 1;
      if (canClaim) {
        const streakBonus = lab.quizStreak >= 3 ? 3 : 0;
        if (qObj.reward?.pe) lab.peBank += qObj.reward.pe + streakBonus;
        if (qObj.reward?.sp) lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + qObj.reward.sp);
        if (qObj.reward?.angelaTrust) lab.angelaTrust = (lab.angelaTrust || 0) + qObj.reward.angelaTrust;
        resultMsg = `✅ 回答正确（今日第 ${lab.dailyQuizzesUsed}/2 题 · 连胜 ${lab.quizStreak}）！【${qObj.dept}加薪核准】PE +${(qObj.reward?.pe || 0) + streakBonus}${streakBonus ? "(含连胜+3)" : ""}、SP +${qObj.reward?.sp || 0}！解析：${qObj.explain}`;
      } else {
        resultMsg = `✅ 回答正确！（今日 2 题加薪指标已领完，权当复习巩固！）解析：${qObj.explain}`;
      }
      addLog(lab, resultMsg);
    } else {
      lab.quizStreak = 0;
      if (canClaim) lab.player.sp = Math.max(1, lab.player.sp - 4);
      resultMsg = `❌ 答错了！部长用冷冰冰的眼神退回了你的答题卡${canClaim ? "（SP -4）" : ""}。正确答案解释：${qObj.explain}`;
      addLog(lab, resultMsg, true);
    }
    syncOuterState(s);
    return { ok: true, isCorrect, explain: qObj.explain, resultMsg };
  }

  function interactCharacter(s, charId, optIdx) {
    const lab = bindHelpers(s);
    const charSpec = D.CHARACTER_INTERACTIONS[charId];
    if (!charSpec) return { ok: false, msg: "未找到交互对象。" };
    const opt = charSpec.options[optIdx];
    if (!opt) return { ok: false, msg: "无效互动选项。" };
    if (opt.reqDay && lab.day < opt.reqDay) {
      return { ok: false, msg: `该深度对话需至少挺过第 ${opt.reqDay} 班才可解封问出口！` };
    }
    const key = `${charId}_${opt.id}`;
    lab.charInteractedToday = lab.charInteractedToday || {};
    if (lab.charInteractedToday[key]) {
      return { ok: false, msg: "今天已经对她耍过这一招了，换个人或明天再来恶作剧吧！" };
    }
    if ((lab.socialAp || 0) <= 0) {
      return { ok: false, msg: "本班私人互动精力已耗尽，等明天换班再聚！" };
    }
    if (charId !== "angela" && !isCwAlive(lab, charId)) {
      return { ok: false, msg: "……该同僚当前不在现役队列中。" };
    }

    lab.socialAp -= 1;
    lab.charInteractedToday[key] = true;
    const out = opt.outcomes[Math.floor(Math.random() * opt.outcomes.length)];

    if (out.hpSelf) lab.player.hp = Math.max(1, Math.min(lab.player.maxHp, lab.player.hp + out.hpSelf));
    if (out.spSelf) lab.player.sp = Math.max(1, Math.min(lab.player.maxSp, lab.player.sp + out.spSelf));
    if (out.peBonus) lab.peBank += out.peBonus;
    if (out.prank) lab.prankScore = (lab.prankScore || 0) + out.prank;
    if (out.angelaTrust) lab.angelaTrust = (lab.angelaTrust || 0) + out.angelaTrust;

    if (out.memoryShard) {
      lab.angelaMemories = lab.angelaMemories || [];
      if (!lab.angelaMemories.includes(out.memoryShard)) {
        lab.angelaMemories.push(out.memoryShard);
      }
    }

    if (charId !== "angela" && lab.squad[charId]) {
      const cw = lab.squad[charId];
      if (out.bond) cw.bond = Math.max(0, Math.min(100, cw.bond + out.bond));
      if ((out.bond || 0) > 0) cw.moodToday = "blush";
      if (out.hpTarget) cw.hp = Math.max(1, Math.min(cw.maxHp, cw.hp + out.hpTarget));
      if (out.spTarget) cw.sp = Math.max(1, Math.min(cw.maxSp, cw.sp + out.spTarget));
      if (out.fortitudeBonus) cw.attrs.fortitude = Math.min(99, cw.attrs.fortitude + out.fortitudeBonus);
      if (out.prudenceBonus) cw.attrs.prudence = Math.min(99, cw.attrs.prudence + out.prudenceBonus);
      if (out.temperanceBonus) cw.attrs.temperance = Math.min(99, cw.attrs.temperance + out.temperanceBonus);
    }

    if (out.spAll) {
      lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + out.spAll);
      getActiveSquadList(lab).forEach((c) => {
        c.sp = Math.min(c.maxSp, c.sp + out.spAll);
      });
    }

    addLog(lab, `🎭 【自由互动·${charSpec.name}】${out.text}`);
    if (lab.dailyBounty && !lab.bountyClaimed && lab.dailyBounty.kind === "social_and_patrol") {
      lab.bountyProgress = (lab.bountyProgress || 0) + 1;
      if (lab.bountyProgress >= lab.dailyBounty.target) {
        lab.bountyClaimed = true;
        lab.peBank += lab.dailyBounty.rewardPe;
        lab.managerTrust = (lab.managerTrust || 0) + lab.dailyBounty.rewardTrust;
        addLog(lab, `🏅 【部长悬赏完成 · ${lab.dailyBounty.title}】额外发放 +${lab.dailyBounty.rewardPe} PE-BOX · 主管信赖 +${lab.dailyBounty.rewardTrust}！`);
      }
    }
    syncOuterState(s);
    window.UF.LobotomyAchievements?.evaluate(s);
    return { ok: true, outcome: out };
  }

  function getAvailableManagerComm(lab) {
    if (!lab) return null;
    const answered = lab.answeredComms || [];
    const trust = lab.managerTrust || 0;
    return (D.MANAGER_COMMS || []).find((c) => !answered.includes(c.id) && lab.day >= c.minDay && trust >= c.minTrust) || null;
  }

  function respondManagerComm(s, commId, optKey) {
    const lab = bindHelpers(s);
    const comm = (D.MANAGER_COMMS || []).find((c) => c.id === commId);
    if (!comm) return { ok: false, msg: "通讯频段已过期。" };
    lab.answeredComms = lab.answeredComms || [];
    if (lab.answeredComms.includes(commId)) return { ok: false, msg: "此密电已回复过。" };

    const opt = optKey === "B" ? comm.optB : comm.optA;
    lab.answeredComms.push(commId);
    if (opt.trust) lab.managerTrust = (lab.managerTrust || 0) + opt.trust;
    if (opt.angelaTrust) lab.angelaTrust = (lab.angelaTrust || 0) + opt.angelaTrust;
    if (opt.prank) lab.prankScore = (lab.prankScore || 0) + opt.prank;
    if (opt.pe) lab.peBank += opt.pe;
    if (opt.sp) lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + opt.sp);
    if (opt.fortitude) lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + opt.fortitude);
    if (opt.ampoule) lab.combatTools.ampoule += opt.ampoule;
    if (opt.bondAll) {
      getActiveSquadList(lab).forEach((c) => {
        c.bond = Math.min(100, c.bond + opt.bondAll);
      });
    }

    addLog(lab, `📡 【主管(X)密电回执】${opt.note}`);
    checkCoworkerUnlocks(s, lab);
    syncOuterState(s);
    return { ok: true, note: opt.note };
  }

  function triggerNpcLifeEvent(s) {
    const lab = bindHelpers(s);
    const seen = lab.seenLifeIds || [];
    const eligible = (D.NPC_LIFE_EPISODES || []).filter((ep) => {
      if (ep.minDay && (lab.day || 1) < ep.minDay) return false;
      if (ep.reqCws && !ep.reqCws.every((id) => isCwAlive(lab, id))) return false;
      return true;
    });
    const unseen = eligible.filter((ep) => !seen.includes(ep.id));
    const pool = unseen.length ? unseen : (eligible.length ? eligible : D.NPC_LIFE_EPISODES);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick && !seen.includes(pick.id)) {
      lab.seenLifeIds = [...seen, pick.id];
      if (pick.sp) lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + pick.sp);
      if (pick.managerTrust) lab.managerTrust = (lab.managerTrust || 0) + pick.managerTrust;
      if (pick.bondTarget && isCwAlive(lab, pick.bondTarget)) {
        lab.squad[pick.bondTarget].bond = Math.min(100, lab.squad[pick.bondTarget].bond + (pick.bond || 4));
      }
      if (pick.bondAll) {
        getActiveSquadList(lab).forEach((c) => {
          c.bond = Math.min(100, c.bond + pick.bondAll);
        });
      }
      addLog(lab, `☕ 【茶水室生活切片 · ${pick.who}】${pick.text}`);
    }
    syncOuterState(s);
    return pick;
  }

  function pressDontTouchMe(s) {
    const lab = bindHelpers(s);
    if (lab.dontTouchExplodedToday) {
      const lockedMsg = "🔒 【安全防护盖已焊死】主管已下令锁死本班 O-05-47 红色按钮（本班次内不可再启用）。";
      addLog(lab, lockedMsg);
      syncOuterState(s);
      return { ok: false, exploded: false, msg: lockedMsg };
    }
    lab.dontTouchCount = (lab.dontTouchCount || 0) + 1;
    const cnt = lab.dontTouchCount;
    if (cnt === 1) {
      lab.prankScore = (lab.prankScore || 0) + 8;
      lab.player.sp = Math.max(1, lab.player.sp - 3);
      const msg = "🔘 【别碰我 (O-05-47)】屏幕闪出一行鲜红大字：‘手真欠啊！都说了别碰我！’——整座大厅发出两秒假警报，吓得你掉了一点理智（SP -3 · 整活值 +8）。";
      addLog(lab, msg, true);
      syncOuterState(s);
      return { ok: true, exploded: false, msg };
    }
    if (cnt === 2) {
      lab.prankScore = (lab.prankScore || 0) + 12;
      lab.player.sp = Math.max(1, lab.player.sp - 5);
      const msg = "🔘 【最终警告！！】按钮发出刺耳尖叫：‘你再戳一下试试看？！信不信我当场把隔壁全放出来陪你玩？！’（SP -5 · 整活值 +12）";
      addLog(lab, msg, true);
      syncOuterState(s);
      return { ok: true, exploded: false, msg };
    }
    // 第三次手贱：全设施收容大崩溃！引爆后当日封盖防止重复刷战
    lab.dontTouchCount = 0;
    lab.dontTouchExplodedToday = true;
    lab.achFlags = lab.achFlags || {};
    lab.achFlags.dontTouchExploded = true;
    const breachIds = [];
    Object.values(lab.abnos).forEach((a) => {
      if (a.unlocked && D.ABNORMALITIES[a.id].breachBoss) {
        a.counter = 0;
        breachIds.push(a.id);
      }
    });
    const msg = "💥💥💥 【别碰我 · 彻底引爆】‘叫你不听！！祝你今天下班愉快！’所有已收容异想体的防爆门同时弹开了！！";
    addLog(lab, msg, true);
    if (breachIds.length) {
      startBreachCombat(s, breachIds, null);
    }
    syncOuterState(s);
    return { ok: true, exploded: true, msg };
  }

  function triggerPlayerDeath(s, causeText) {
    const lab = bindHelpers(s);
    const endObj = S.buildEndingNode("ending_loss", lab, s.name);
    endObj.paragraphs = [causeText, ...endObj.paragraphs];
    triggerEnding(s, endObj);
  }

  function triggerEnding(s, endObj) {
    const lab = bindHelpers(s);
    lab.phase = "ENDING";
    lab.endingResult = endObj;
    lab.currentScene = endObj;
    s.unlockEnding(endObj.endingId);
    window.UF.Achievements?.evaluate(s);
    syncOuterState(s);
  }

  function rehydrateScene(s) {
    if (!inside(s)) return;
    const lab = bindHelpers(s);
    if (!lab.version || lab.version < 2) {
      initialize(s);
      return;
    }
    if (lab.version && lab.version < 4) {
      lab.version = 4;
      if (lab.workSlotsMax == null) lab.workSlotsMax = 6;
      if (lab.workSlotsUsed == null) lab.workSlotsUsed = 0;
      if (lab.overtimeUsed == null) lab.overtimeUsed = 0;
      if (lab.maxOvertime == null) lab.maxOvertime = 1;
      if (lab.trainCountToday == null) lab.trainCountToday = 0;
      if (lab.maxTrainPerDay == null) lab.maxTrainPerDay = 2;
      if (lab.socialAp == null) lab.socialAp = 2;
      if (lab.angelaTrust == null) lab.angelaTrust = 0;
      if (lab.prankScore == null) lab.prankScore = 0;
      if (!lab.angelaMemories) lab.angelaMemories = [];
      if (!lab.charInteractedToday) lab.charInteractedToday = {};
      if (!lab.dailyBounty) lab.dailyBounty = rollDailyBounty(lab.day || 1);
      if (lab.dailyQuizzesUsed == null) lab.dailyQuizzesUsed = lab.quizDoneToday ? 2 : 0;
      if (lab.player.skillCooldown == null) lab.player.skillCooldown = 0;
      ensureGearStock(lab);
      // 补齐新加异想体档案槽（如旧存档自动分批安排进后续轮班）
      Object.values(D.ABNORMALITIES).forEach((ab) => {
        if (!lab.abnos[ab.id]) {
          const curDay = lab.day || 1;
          const targetDay = lab.endlessMode ? curDay : Math.max(curDay + 1, ab.unlockDay || curDay + 1);
          lab.abnos[ab.id] = {
            id: ab.id, assignedDay: targetDay, unlocked: targetDay <= curDay,
            counter: ab.maxCounter, obsLevel: 0, peCollected: 0, meltdown: false, workedCount: 0, workedToday: 0, revealedPrefs: false
          };
        }
      });
    }
    ensureGearStock(lab);
    lab.unlockedGijinkas = lab.unlockedGijinkas || [];
    lab.pendingGijinkaPopups = lab.pendingGijinkaPopups || [];
    Object.values(lab.abnos || {}).forEach((a) => {
      if ((a.obsLevel || 0) >= 3) tryUnlockGijinka(s, lab, a.id, true);
    });
    lab.totalSuppressions = lab.totalSuppressions || 0;
    lab.usedErrandIds = lab.usedErrandIds || [];
    Object.values(D.COWORKERS).forEach((cw) => {
      if (!lab.squad[cw.id]) {
        lab.squad[cw.id] = {
          id: cw.id,
          recruited: cw.startRecruited !== false,
          status: "alive",
          hp: cw.baseHp,
          maxHp: cw.baseHp,
          sp: cw.baseSan,
          maxSp: cw.baseSan,
          bond: 40,
          attrs: { ...cw.attrs },
          weapon: cw.weapon,
          suit: cw.suit,
          gift: null,
          skillCooldown: 0,
          charmed: false,
          panicked: false,
          deathDay: null,
          deathReason: ""
        };
      }
      const st = lab.squad[cw.id];
      if (st.recruited === undefined) {
        st.recruited = cw.startRecruited !== false;
        const prog = getCoworkerUnlockProgress(s, lab, cw.id);
        if (prog.eligible) st.recruited = true;
      }
    });
    checkCoworkerUnlocks(s, lab);
    if (!lab.dailyErrand || (lab.dailyErrand.minDay && (lab.day || 1) < lab.dailyErrand.minDay) || (lab.dailyErrand.reqCws && !lab.dailyErrand.reqCws.every((id) => isCwAlive(lab, id)))) {
      lab.dailyErrand = pickDailyErrand(lab);
    }
    if (lab.era === "late") lab.era = "mid";
    if (lab.phase === "STORY" && lab.currentScene) {
      const sid = lab.currentScene.id || "";
      if (sid === "era_select" && S.buildEraSelectScene) {
        lab.currentScene = S.buildEraSelectScene(lab, s.name);
      } else if (S.EXTRA_SCENES?.[sid]) {
        lab.currentScene = S.EXTRA_SCENES[sid](lab, s.name);
      } else if (sid.startsWith("morning_")) {
        lab.currentScene = S.buildMorningScene(lab, s.name);
      } else if (sid.startsWith("evening_")) {
        lab.currentScene = S.buildEveningEvent(lab, s.name);
      } else if (sid.startsWith("rest_hub_")) {
        lab.currentScene = S.buildRestRoomScene(lab, s.name);
      } else if (S.REST_DETAIL_SCENES[sid]) {
        lab.currentScene = S.REST_DETAIL_SCENES[sid](lab, s.name);
      } else if (sid.startsWith("promo_")) {
        const t = Number(sid.replace("promo_", ""));
        lab.currentScene = S.buildPromotionScene(t, lab, s.name);
      } else if (sid === "final_choice") {
        lab.currentScene = S.resolveFinalEnding(lab, s.name);
      }
    }
    syncOuterState(s);
  }

  // 向旧版接口暴露兼容空桩，防止 `story.js` 或 `main.js` 调用报错
  return {
    origin,
    initialize,
    inside,
    rehydrateScene,
    syncOuterState,
    openMorningStory,
    startWork,
    resolveWorkMidOption,
    finishWorkAndCheckBreach,
    triggerDayEndOrOrdeal,
    executeCombatRound,
    leaveVictoryCombat,
    hireLittleRedInCombat,
    callRabbitTeam,
    rewindCurrentDay,
    acceptDefeatEnding,
    observeManagerCamera,
    submitStabilizerGame,
    submitLabQuiz,
    interactCharacter,
    getAvailableManagerComm,
    respondManagerComm,
    triggerNpcLifeEvent,
    pressDontTouchMe,
    applyStartEra,
    craftEgo,
    equipEgo,
    getItemCount,
    getItemHolders,
    useSandwichInFacility,
    buySupplyItem,
    rollBlackboxMachine,
    startEndlessShift,
    trainAttribute,
    unlockAbnoTip,
    dismissGijinkaPopup,
    dismissTutorial,
    resolveCorridorEncounter,
    getAvailableSynergies,
    executeSynergyCombo,
    useToolAbnormality,
    doPatrolAction,
    resolveDailyErrand,
    getPendingPromotion,
    startPromotionResonance,
    triggerThreeBirdsEvent,
    getDeptPerk,
    getUnlockCost,
    getCraftCost,
    getSupplyCost,
    handleSceneChoice,
    calcSuccessChance,
    isCwRecruited,
    isCwAlive,
    getCoworkerUnlockProgress,
    tryRecruitCoworker,
    readouts: (s) => {
      const lab = s.flags.lab || {};
      return {
        shift: lab.day || 1,
        energy: lab.quota || 0,
        target: lab.quotaTarget || 16,
        counter: 2,
        status: lab.phase === "COMBAT" ? "红色收容警报" : "总部运营中",
        alarm: lab.phase === "COMBAT"
      };
    },
    snapshotLabel: (s) => `第 ${s.flags.lab?.day || 1} 班 · ${s.flags.lab?.quota || 0}/${s.flags.lab?.quotaTarget || 16} PE-BOX`,
    workTypes: D.WORK_TYPES.map((w) => ({ id: w.id, label: w.name, attribute: w.statName, text: w.desc })),
    nodes: {}
  };
})();
