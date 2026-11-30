// 脑叶公司独立重构剧本 & 核心数据底座：异想体档案、E.G.O 军械库、美女同事群像、十日战役编年表
window.UF = window.UF || {};

window.UF.LobotomyData = (() => {
  const DAMAGE_TYPES = {
    RED: { id: "RED", name: "物理红伤", short: "红", color: "#e04f4f", desc: "撕裂、灼烧与物理击打，直接削减生命值 HP。" },
    WHITE: { id: "WHITE", name: "精神白伤", short: "白", color: "#e8ecf2", desc: "耳语、恐惧与精神撕裂，直接侵蚀理智值 SP。" },
    BLACK: { id: "BLACK", name: "侵蚀黑伤", short: "黑", color: "#a56ce6", desc: "污染与概念侵蚀，同时撕咬 HP 与 SP。" },
    PALE: { id: "PALE", name: "灵魂苍白", short: "苍白", color: "#58d6d8", desc: "按百分比抹除存在感与生命极限的高危灵魂伤害。" }
  };

  const WORK_TYPES = [
    { id: "instinct", name: "本能", stat: "fortitude", statName: "勇气", color: "#d9534f", desc: "以体能、生理供给与直接身体接触照料或压制异想体。" },
    { id: "insight", name: "洞察", stat: "prudence", statName: "谨慎", color: "#f0ad4e", desc: "观察收容环境、调节仪器、解析文字规律与行为偏好。" },
    { id: "attachment", name: "沟通", stat: "temperance", statName: "自律", color: "#5bc0de", desc: "用语言、共情、安抚或克制回应建立情感与精神契约。" },
    { id: "repression", name: "压迫", stat: "justice", statName: "正义", color: "#9b6be0", desc: "以冰冷规程、武力威慑与剥夺手段强行遏制冲动与危险。" }
  ];

  const RISK_META = {
    ZAYIN: { label: "ZAYIN", color: "#4ac26b", bg: "rgba(74, 194, 107, 0.14)", desc: "极少主动伤人，适合新人熟悉产箱流程。" },
    TETH: { label: "TETH", color: "#459bf5", bg: "rgba(69, 155, 245, 0.14)", desc: "失误时会致人伤亡或爆炸，但尚可通过规程控制。" },
    HE: { label: "HE", color: "#ebc246", bg: "rgba(235, 194, 70, 0.15)", desc: "收容失误必酿成多名员工惨死，需二至三级装备应对。" },
    WAW: { label: "WAW", color: "#a864e8", bg: "rgba(168, 100, 232, 0.16)", desc: "高度致命，一旦出逃足以屠戮整层部门。" },
    ALEPH: { label: "ALEPH", color: "#f04848", bg: "rgba(240, 72, 72, 0.18)", desc: "天灾级终末实体，直视其存在本身即是代价。" }
  };

  const SCENES = {
    gate: "assets/bg_lab_outer_gate.webp",
    checkin: "assets/bg_lab_checkin.webp",
    vestibule: "assets/bg_lab_vestibule.webp",
    cell: "assets/bg_lab_waiting_seat.webp",
    terminal: "assets/bg_lab_training_terminal.webp",
    fitting: "assets/bg_lab_ego_fitting.webp",
    corridor: "assets/cg_enkephalin_corridor.webp",
    mireilleNight: "assets/cg_lab_mireille_training.webp",
    departmentsSheet: "assets/concept_lab_departments.webp"
  };

  // 已实际生成并存在于 assets/ 中的脑叶剧情 CG 清单（全部 14 张名场面 CG 已点亮！）
  const READY_CGS = new Set([
    "assets/cg_lab_locker_meet.webp",
    "assets/cg_lab_celia_triage.webp",
    "assets/cg_lab_mireille_training.webp",
    "assets/cg_lab_vespra_rest.webp",
    "assets/cg_lab_rowan_duct.webp",
    "assets/cg_lab_celia_night.webp",
    "assets/cg_lab_blackout_gate.webp",
    "assets/cg_lab_angela_dawn.webp",
    "assets/cg_lab_escape_sunlight.webp",
    "assets/cg_lab_iris_archive.webp",
    "assets/cg_lab_camilla_locker.webp",
    "assets/cg_lab_night_tea.webp",
    "assets/cg_lab_whitenight_stand.webp",
    "assets/cg_enkephalin_corridor.webp",
    "assets/cg_secret_angela_terminal.webp",
    "assets/cg_secret_iris_camilla.webp",
    "assets/cg_secret_all_sleepover.webp"
  ]);

  const EVENT_CGS = {
    cg_locker_meet: {
      path: "assets/cg_lab_locker_meet.webp",
      fallback: SCENES.checkin,
      title: "CG · 更衣室里的微温三明治与冷刃"
    },
    cg_celia_triage: {
      path: "assets/cg_lab_celia_triage.webp",
      fallback: SCENES.fitting,
      title: "CG · 试衣间呼吸与塞莉娅的颈侧脉诊"
    },
    cg_mireille_training: {
      path: SCENES.mireilleNight,
      fallback: SCENES.mireilleNight,
      title: "CG · 米蕾夜间培训与牛皮纸折痕"
    },
    cg_enkephalin_corridor: {
      path: SCENES.corridor,
      fallback: SCENES.corridor,
      title: "CG · 脑啡肽幽绿走廊中的死线突围"
    },
    cg_vespra_rest: {
      path: "assets/cg_lab_vespra_rest.webp",
      fallback: SCENES.fitting,
      title: "CG · 卸下护肩后的汗湿黑衬与银环耳垂"
    },
    cg_rowan_duct: {
      path: "assets/cg_lab_rowan_duct.webp",
      fallback: SCENES.terminal,
      title: "CG · 机油微醺配电室与罗温的亲密拉近"
    },
    cg_celia_night: {
      path: "assets/cg_lab_celia_night.webp",
      fallback: SCENES.vestibule,
      title: "CG · 单向玻璃后的深夜脉诊与偏执私语"
    },
    cg_blackout_gate: {
      path: "assets/cg_lab_blackout_gate.webp",
      fallback: SCENES.cell,
      title: "CG · 第七日黑森林大停电强锁生还！"
    },
    cg_angela_dawn: {
      path: "assets/cg_lab_angela_dawn.webp",
      fallback: SCENES.gate,
      title: "CG · 撕碎百万年剧本，光海救赎安吉拉"
    },
    cg_escape_sunlight: {
      path: "assets/cg_lab_escape_sunlight.webp",
      fallback: SCENES.gate,
      title: "CG · 三日白昼下，全员踏出地下黑箱"
    },
    cg_iris_archive: {
      path: "assets/cg_lab_iris_archive.webp",
      fallback: SCENES.terminal,
      title: "CG · 午夜监控暗房与艾莉丝的同步校准"
    },
    cg_camilla_locker: {
      path: "assets/cg_lab_camilla_locker.webp",
      fallback: SCENES.fitting,
      title: "CG · 蒸汽兵器库里半解的束腰与红刃处刑官"
    },
    cg_night_tea: {
      path: "assets/cg_lab_night_tea.webp",
      fallback: SCENES.vestibule,
      title: "CG · 休息室微醺夜话与黑丝夹击"
    },
    cg_whitenight_stand: {
      path: "assets/cg_lab_whitenight_stand.webp",
      fallback: SCENES.gate,
      title: "CG · 第50日白夜降临：十二翼钟声下的背水死战"
    },
    // 特殊条件解锁隐藏 CG 槽位（各自拥有精致兜底场景，后续直接替换独立高清图）
    cg_secret_angela_terminal: {
      path: "assets/cg_secret_angela_terminal.webp",
      fallback: SCENES.terminal,
      title: "隐藏 CG · 凌晨三点的绿光中枢禁区私会"
    },
    cg_secret_iris_camilla: {
      path: "assets/cg_secret_iris_camilla.webp",
      fallback: SCENES.fitting,
      title: "隐藏 CG · 暗房与红刃的停电换衣间修罗场"
    },
    cg_secret_all_sleepover: {
      path: "assets/cg_secret_all_sleepover.webp",
      fallback: SCENES.vestibule,
      title: "隐藏 CG · 终战前夜：全员挤在休息室的通宵誓言"
    }
  };

  function resolveEventCg(cgKey, defaultScene) {
    const def = EVENT_CGS[cgKey];
    if (!def) return { scene: defaultScene || SCENES.checkin, isCg: false, cgTitle: "" };
    const ready = READY_CGS.has(def.path);
    const fbReady = READY_CGS.has(def.fallback);
    return {
      scene: ready ? def.path : (def.fallback || defaultScene || SCENES.checkin),
      isCg: ready || fbReady,
      cgTitle: def.title || ""
    };
  }

  // 六位美女同事初始定义（逐日与条件渐进加入，高阶强援需条件或二周目解锁，防止前期剧透与串戏）
  const COWORKERS = {
    vespra: {
      id: "vespra",
      name: "洛琳",
      codename: "C-07",
      title: "控制部 · 资深收容员工",
      startRecruited: true,
      unlockDay: 1,
      portrait: "assets/npc_lab_vespra.webp",
      fallbackPortrait: "assets/npc_lab_vespra.webp",
      moods: { normal: "assets/npc_lab_vespra.webp", blush: "assets/npc_lab_vespra_blush.webp", hurt: "assets/npc_lab_vespra_hurt.webp" },
      quote: "“少拿交情糊弄门禁。想活到领完三年津贴出去，就把背贴在护甲厚的门框上。”",
      visualDetail: "齐肩偏分黑发里藏着一缕银灰挑染，左耳戴三枚细银耳环，唇下点着一颗小美人痣；束腰黑色双排扣控制部短制服半落露香肩，内搭深V黑色蕾丝边吊带、开衩超短包臀裙与泛光黑丝吊带长袜。",
      baseHp: 62,
      baseSan: 54,
      attrs: { fortitude: 56, prudence: 48, temperance: 42, justice: 62 },
      weapon: "ego_w_beak",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "vespra_cover",
        name: "贴身战术掩护",
        desc: "在镇压或危险工作中为你硬吃 60% 致命伤害并打出一轮高额反击。",
        spCost: 0
      }
    },
    mireille: {
      id: "mireille",
      name: "米蕾",
      codename: "C-14",
      title: "同批入职 · Ⅰ级收容新人",
      startRecruited: true,
      unlockDay: 1,
      portrait: "assets/npc_lab_mireille.webp",
      fallbackPortrait: "assets/npc_lab_mireille.webp",
      moods: { normal: "assets/npc_lab_mireille.webp", blush: "assets/npc_lab_mireille_blush.webp" },
      quote: "“喂喂，别板着脸啦！今天食堂的辣肉三明治多给了一片番茄，分你一半压压惊！”",
      visualDetail: "琥珀棕微卷发挽成松软低丸子头，白皙脸颊撒着淡雀斑；半落橄榄绿短西装里搭着微解白衬衫、深绯红蕾丝内衬与细丝带，百褶超短裙下是吊带黑丝长袜。",
      baseHp: 38,
      baseSan: 42,
      attrs: { fortitude: 28, prudence: 32, temperance: 44, justice: 26 },
      weapon: "ego_w_baton",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "mireille_cheer",
        name: "油纸包与冷笑话",
        desc: "恢复指定一名同事（含你）20 点精神值 SP，并清退些许恐惧抖动。",
        spCost: 0
      }
    },
    rowan: {
      id: "rowan",
      name: "罗温",
      codename: "T-03",
      title: "设备外勤 · 维修与镇压技师",
      startRecruited: false,
      unlockDay: 2,
      portrait: "assets/npc_lab_rowan.webp",
      fallbackPortrait: "assets/npc_lab_rowan.webp",
      moods: { normal: "assets/npc_lab_rowan.webp", blush: "assets/npc_lab_rowan_blush.webp" },
      quote: "“看什么看，胸口锁孔领的散热设计不错吧？可惜焦化少女不吃这一套——让开，老娘去剪线。”",
      visualDetail: "火红蓬松短卷发上架着复古黄铜双片护目镜与金发卡，脸颊沾着浅灰机油印；做旧深棕长风衣豪爽滑落臂弯，内搭极贴身的军绿高领锁孔露脐背心与黑皮热裤、蕾丝吊带丝袜。",
      baseHp: 58,
      baseSan: 48,
      attrs: { fortitude: 52, prudence: 54, temperance: 36, justice: 50 },
      weapon: "ego_w_baton",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "rowan_bypass",
        name: "带电强切电路",
        desc: "在工作台强制重置一只异想体的熔毁警报，或在镇压中轰出一记麻痹重击。",
        spCost: 0
      }
    },
    celia: {
      id: "celia",
      name: "塞莉娅",
      codename: "S-02",
      title: "安保部 · E.G.O 适配与创伤医官",
      startRecruited: false,
      unlockDay: 4,
      portrait: "assets/npc_lab_celia.webp",
      fallbackPortrait: "assets/npc_lab_celia.webp",
      moods: { normal: "assets/npc_lab_celia.webp", blush: "assets/npc_lab_celia_blush.webp" },
      quote: "“来，领口稍微扯松一点，让我按按颈侧的脉搏……别紧张，你的心跳声我可是记得最清楚的。”",
      visualDetail: "乌棕蓬松微卷发半遮香肩，嘴角下方一点小痣衬着深栗红唇色；深灰蓝安保长西装微褪，内着紧身深V黑竖纹针织与包臀短裙、泛丝光过膝黑丝长袜。",
      baseHp: 50,
      baseSan: 64,
      attrs: { fortitude: 38, prudence: 66, temperance: 62, justice: 44 },
      weapon: "ego_w_penitence",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "celia_triage",
        name: "禁断脑啡肽安瓿",
        desc: "当场拉回一名濒死/崩毁员工 45 点 HP 与 18 点 SP，无视常理的救命秘药。",
        spCost: 0
      }
    },
    iris: {
      id: "iris",
      name: "艾莉丝",
      codename: "I-04",
      title: "情报深层 · 首席加密王牌",
      startRecruited: false,
      unlockDay: 7,
      ngPlusDay: 4,
      unlockRule: "codex_or_trust",
      isElite: true,
      portrait: "assets/npc_lab_iris.webp",
      fallbackPortrait: "assets/npc_lab_iris.webp",
      moods: { normal: "assets/npc_lab_iris.webp", blush: "assets/npc_lab_iris_blush.webp" },
      quote: "“别乱动，领带再往下扯两厘米刚好够贴紧传感器——放心，这段心跳记录不会传给主管。”",
      visualDetail: "银紫色长卷发半挽，鼻梁上架着无框金丝细框眼镜，紫眸透出清冷反差妩媚；黑缎芯片项圈搭配滑落单肩的紫黑短西装、半透丝绸灰衬衫、开衩铅笔窄裙与泛光黑丝长袜。",
      baseHp: 64,
      baseSan: 86,
      attrs: { fortitude: 44, prudence: 78, temperance: 74, justice: 58 },
      weapon: "ego_w_penitence",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "iris_decrypt",
        name: "暗号破译与全频扰动",
        desc: "使目标陷入【脆弱】2回合并削去护盾，同时恢复全队 14 SP 与全队 +18% 伤害增幅。",
        spCost: 0
      }
    },
    camilla: {
      id: "camilla",
      name: "卡米拉",
      codename: "D-01",
      title: "惩戒机动 · 红刃高阶处刑官",
      startRecruited: false,
      unlockDay: 6,
      ngPlusDay: 3,
      unlockRule: "suppress_or_tier3",
      isElite: true,
      portrait: "assets/npc_lab_camilla.webp",
      fallbackPortrait: "assets/npc_lab_camilla.webp",
      moods: { normal: "assets/npc_lab_camilla.webp", blush: "assets/npc_lab_camilla_blush.webp" },
      quote: "“哈？嫌背后拉链松了不好砍怪物？笨蛋，那就把你的爪子伸过来帮我拉紧啊！”",
      visualDetail: "深酒红长发束起高傲马尾，赤红锐眸自带掠食压迫感，左锁骨贴着一枚小创可贴；红金短皮夹克滑落至双肘，显出交叉绑带黑皮革束腰、超短皮热裤与破洞吊带黑丝袜。",
      baseHp: 88,
      baseSan: 58,
      attrs: { fortitude: 74, prudence: 44, temperance: 44, justice: 76 },
      weapon: "ego_w_beak",
      suit: "ego_s_standard",
      gift: null,
      skill: {
        id: "camilla_execute",
        name: "惩戒过载处刑斩",
        desc: "对主目标劈出高额近战破防红伤斩击并叠加流血，同时自身吸收回血 18~28 HP。",
        spCost: 0
      }
    }
  };

  // E.G.O 武器、护甲与饰品（Gifts）全库
  const EGO_WEAPONS = {
    ego_w_baton: {
      id: "ego_w_baton", name: "制式镇压电棍", abno: null, risk: "ZAYIN", maxCount: 5,
      dmgType: "RED", minDmg: 5, maxDmg: 8, speed: "普通", range: "近战",
      req: {}, cost: 0,
      desc: "公司统一配发的防暴电击棍。面对真正出逃的异常几乎跟拿牙签敲坦克没两样。"
    },
    ego_w_penitence: {
      id: "ego_w_penitence", name: "忏悔（Penitence）", abno: "one_sin", risk: "ZAYIN", maxCount: 4,
      dmgType: "WHITE", minDmg: 9, maxDmg: 14, speed: "普通", range: "近战",
      req: {}, cost: 12,
      effectTag: "命中高几率回复攻击者 4 点精神 SP",
      desc: "荆棘缠绕的白骨念珠重锤。每一次敲击都在向听者灌输平静的赎罪圣咏。"
    },
    ego_w_beak: {
      id: "ego_w_beak", name: "喙（Beak）", abno: "punishing_bird", risk: "TETH", maxCount: 3,
      dmgType: "RED", minDmg: 10, maxDmg: 16, speed: "极快", range: "中程手枪",
      req: { justice: 28 }, cost: 16,
      effectTag: "双连射机制：有 35% 概率额外追击 1 次",
      desc: "小巧却极其残忍的白色连发手铳。扣动扳机时仿佛能听见清脆的啄骨声。"
    },
    ego_w_match: {
      id: "ego_w_match", name: "余烬之火（Fourth Match Flame）", abno: "scorched_girl", risk: "TETH", maxCount: 3,
      dmgType: "RED", minDmg: 16, maxDmg: 26, speed: "缓慢", range: "重型炮击",
      req: { fortitude: 34 }, cost: 20,
      effectTag: "挂上【灼烧】持续烫伤敌人，并对全部敌人溅射 35% 红伤",
      desc: "像燃烧殆尽的火柴棍般漆黑滚烫的肩扛火炮，喷吐的火星里裹着女孩最后的心跳。"
    },
    ego_w_solemn: {
      id: "ego_w_solemn", name: "圣宣（Solemn Lament）", abno: "funeral_butterflies", risk: "HE", maxCount: 2,
      dmgType: "BLACK", minDmg: 19, maxDmg: 30, speed: "极快", range: "双持仪枪",
      req: { temperance: 44, justice: 44 }, cost: 34,
      effectTag: "一白一黑双枪齐射！同时击穿目标护甲与精神防线（实际 WAW 级战力）",
      desc: "刻着安魂祈祷文的黑白双持手枪。其中一柄为死者送行，另一柄为仍在喘息的生者悼念。"
    },
    ego_w_magic_bullet: {
      id: "ego_w_magic_bullet", name: "魔弹（Magic Bullet）", abno: "magic_bullet", risk: "HE", maxCount: 2,
      dmgType: "BLACK", minDmg: 28, maxDmg: 42, speed: "普通", range: "全廊贯穿狙击",
      req: { fortitude: 40, justice: 48 }, cost: 40,
      effectTag: "威力毁天灭地且贯穿全部敌军 40% 溅射；但每累计开火至【第 7 发】必贯通一名友军！",
      desc: "黑烟缭绕的修长猎枪。恶魔从不收费，它只是安静地把第七颗子弹留给你最在乎的人。"
    },
    ego_w_love_hate: {
      id: "ego_w_love_hate", name: "以爱与恨之名（Love & Hate）", abno: "queen_of_hatred", risk: "WAW", maxCount: 2,
      dmgType: "BLACK", minDmg: 26, maxDmg: 40, speed: "较快", range: "虹光法杖",
      req: { prudence: 56, temperance: 56 }, cost: 54,
      effectTag: "每次攻击治愈全体友军 6 HP 并有 40% 几率击穿目标抗性（脆弱 +20%）",
      desc: "闪耀着近乎病态少女粉红的光束长杖。在爱彻底腐烂之前，请握紧这份绚丽的暴怒。"
    },
    ego_w_lamp: {
      id: "ego_w_lamp", name: "目灯（Lamp）", abno: "big_bird", risk: "WAW", maxCount: 2,
      dmgType: "BLACK", minDmg: 30, maxDmg: 46, speed: "缓慢", range: "巨型灯锤",
      req: { fortitude: 62, prudence: 54 }, cost: 58,
      effectTag: "强光眩晕可打断敌方致命蓄力大招！",
      desc: "沉重如森林古树的巨锤，顶端挂着一只永远睁着金色瞳孔的长明提灯。"
    },
    ego_w_despair_sword: {
      id: "ego_w_despair_sword", name: "以泪淬炼之剑（Sword Sharpened with Tears）", abno: "knight_despair", risk: "WAW", maxCount: 2,
      dmgType: "PALE", minDmg: 28, maxDmg: 44, speed: "极快", range: "虚空悬浮泪剑",
      req: { prudence: 54, justice: 56 }, cost: 60,
      effectTag: "赋予目标【脆弱】印记（下两回合受全伤 +22%），专破高甲目标！",
      desc: "由绝望骑士脱落的冰蓝骑士剑化形而成，剑锋悬停半空如坠落的泪滴。"
    },
    ego_w_justitia: {
      id: "ego_w_justitia", name: "天平审判（Justitia）", abno: "judgement_bird", risk: "ALEPH", maxCount: 1,
      dmgType: "PALE", minDmg: 38, maxDmg: 58, speed: "极快", range: "苍白大剑",
      req: { fortitude: 66, prudence: 64, temperance: 64, justice: 68 }, cost: 88,
      effectTag: "真 ALEPH 唯一神器：高概率斩碎 Boss 圣盾并触发苍白绝斩！",
      desc: "漆黑绷带缠绕的正义大剑。天平虽已倾斜，它却依然替生者量下最后一道生门。"
    },
    ego_w_da_capo: {
      id: "ego_w_da_capo", name: "返始（Da Capo）", abno: "silent_orchestra", risk: "ALEPH", maxCount: 1,
      dmgType: "WHITE", minDmg: 42, maxDmg: 66, speed: "极快", range: "无声指挥镰剑",
      req: { fortitude: 64, prudence: 72, temperance: 68, justice: 68 }, cost: 92,
      effectTag: "真 ALEPH 唯一神器：奏响终章白伤狂想并汲取 14 点 SP 回复全队士气！",
      desc: "如燕尾服指挥棒般纤长优雅的黑白双色镰刀。“从最绝望的寂静之中，奏出一切毁灭的返始序曲。”"
    },
    ego_w_paradise: {
      id: "ego_w_paradise", name: "失乐园·终末残响（Paradise Echo）", abno: "whitenight_echo", risk: "ALEPH", maxCount: 1,
      dmgType: "PALE", minDmg: 44, maxDmg: 68, speed: "普通", range: "圣域神杖",
      req: { fortitude: 72, prudence: 72, temperance: 72, justice: 72 }, cost: 96,
      effectTag: "真 ALEPH 唯一神器：苍白重击并在每轮为穿戴者展开免疫 45% 伤害的圣光壁垒！",
      desc: "从纯白绝望深渊里硬生生剥下的一缕残响权杖。“不要害怕，你的罪与伤都将归于我。”"
    },
    ego_w_red_shoes: {
      id: "ego_w_red_shoes", name: "血之欲望（Sanguine Desire）", abno: "red_shoes", risk: "HE", maxCount: 2,
      dmgType: "RED", minDmg: 22, maxDmg: 35, speed: "极快", range: "狂舞战斧",
      req: { fortitude: 42, temperance: 36 }, cost: 34,
      effectTag: "每次砍击真实叠加【流血】持续掉血，但暴走嗜血会轻微消耗使用者 2 SP。",
      desc: "涂着耀眼漆红的高跟舞鞋幻化而成的锯齿战斧，挥动时能听见优雅的华尔兹节拍与骨骼碎裂声。"
    },
    ego_w_harmony: {
      id: "ego_w_harmony", name: "和谐（Harmony）", abno: "singing_machine", risk: "HE", maxCount: 2,
      dmgType: "WHITE", minDmg: 20, maxDmg: 34, speed: "普通", range: "声波重炮",
      req: { prudence: 44, justice: 38 }, cost: 36,
      effectTag: "发射令人发疯的血肉谐振音浪，对白伤弱点目标造成 1.4x 震撼效果。",
      desc: "由金属齿轮与人类声带共振强行铸就的音炮。“最美妙的乐章，永远要拿活人的哀嚎作共鸣箱。”"
    },
    ego_w_faint_aroma: {
      id: "ego_w_faint_aroma", name: "幽微芳香（Faint Aroma）", abno: "alriune", risk: "WAW", maxCount: 2,
      dmgType: "WHITE", minDmg: 28, maxDmg: 42, speed: "较快", range: "白瓷荆棘鞭",
      req: { prudence: 54, temperance: 52 }, cost: 52,
      effectTag: "抽打敌人的同时绽放白花粉尘，降低目标下回合 18% 攻击力。",
      desc: "由渴望成为人类的羊头瓷偶脱落的瓷瓣编织而成，香气恬淡得让人忘记它正勒紧咽喉。"
    },
    ego_w_crimson_scar: {
      id: "ego_w_crimson_scar", name: "猩红创痕（Crimson Scar）", abno: "little_red", risk: "WAW", maxCount: 2,
      dmgType: "RED", minDmg: 32, maxDmg: 48, speed: "极快", range: "双持镰刀与猎枪",
      req: { fortitude: 56, justice: 56 }, cost: 58,
      effectTag: "血量低于 55% 时爆发【复仇红雾】伤害 +35% 并附加深度【流血】！",
      desc: "那位把‘大灰狼’皮囊剥下来披在肩上的赏金猎人所留下的猎具，刀刃永远滚烫。"
    },
    ego_w_smile: {
      id: "ego_w_smile", name: "笑靥（Smile）", abno: "smiling_bodies", risk: "ALEPH", maxCount: 1,
      dmgType: "BLACK", minDmg: 38, maxDmg: 58, speed: "缓慢", range: "尸骸巨锤",
      req: { fortitude: 68, justice: 62 }, cost: 82,
      effectTag: "真 ALEPH 唯一神器：击中敌人后撕咬吸魂回复 10 HP，并施加【脆弱】压碎黑抗。",
      desc: "无数张粘连在一起、嘴角咧到耳根的惨白面孔凝成的大锤。“他们终于不再哭泣，而是一同微笑着吞下一切。”"
    },
    ego_w_mimicry: {
      id: "ego_w_mimicry", name: "拟态（Mimicry）", abno: "nothing_there", risk: "ALEPH", maxCount: 1,
      dmgType: "RED", minDmg: 42, maxDmg: 64, speed: "普通", range: "活体肉刃巨剑",
      req: { fortitude: 70, temperance: 66, justice: 66 }, cost: 88,
      effectTag: "真 ALEPH 唯一神器：斩击吸取 22% 伤害转为自身生命值！",
      desc: "不断眨动金色眼球、淌着温热鲜血的畸形重剑。握住剑柄时，它会模仿你的心跳声说：‘你好，我是员工。’"
    },
    ego_w_shy: {
      id: "ego_w_shy", name: "今日的表情（Today's Expression）", abno: "shy_look", risk: "TETH", maxCount: 3,
      dmgType: "WHITE", minDmg: 12, maxDmg: 22, speed: "较快", range: "裂口拳套",
      req: { prudence: 26 }, cost: 16,
      effectTag: "看心情打拳：35% 概率触发【笑脸暴击】轰出 1.5 倍精神伤害并回复 3 SP！",
      desc: "缝在牛皮纸袋上的滑稽皮笑套爪。戴上时指节处总像有人在替你憋笑。"
    },
    ego_w_laetitia: {
      id: "ego_w_laetitia", name: "蕾蒂希娅（Laetitia）", abno: "laetitia", risk: "HE", maxCount: 2,
      dmgType: "BLACK", minDmg: 22, maxDmg: 36, speed: "极快", range: "巫女洋伞魔铳",
      req: { prudence: 42, temperance: 44 }, cost: 34,
      effectTag: "每次射击塞入恶作剧彩蛋炸弹（自律 ≥ 50 时额外造成 25% 黑伤爆炸）！",
      desc: "缀满黑色蝴蝶结与红心蕾丝的小洋伞猎枪。‘送给好朋友的礼物，一定要亲手拆开才算开心哦！’"
    },
    ego_w_galaxy: {
      id: "ego_w_galaxy", name: "星之声（Our Galaxy）", abno: "galaxy_child", risk: "HE", maxCount: 2,
      dmgType: "WHITE", minDmg: 18, maxDmg: 30, speed: "普通", range: "微光星辰法杖",
      req: { temperance: 40, prudence: 40 }, cost: 32,
      effectTag: "每次击中敌人都会让全员沐浴微光恢复 4 点 HP 与 3 点 SP！团队神级续航武器。",
      desc: "杖头嵌着一颗永远不会坠落的温热蓝星。“只要你不忘记我，无论多黑的夜里我都会牵着你。”"
    },
    ego_w_rabbit_rifle: {
      id: "ego_w_rabbit_rifle", name: "R社四军·兔子脉冲突击步枪", abno: null, reqManagerTrust: 15, risk: "WAW", maxCount: 2,
      dmgType: "RED", minDmg: 29, maxDmg: 45, speed: "极快", range: "高射速军用霰弹步枪",
      req: { fortitude: 46, justice: 50 }, cost: 48,
      effectTag: "正义 ≥ 55 时触发【兔子清场连射】轰出 1.35 倍碎甲火力！",
      desc: "主管通过秘密军火协约直接从 R 公司第四集团军仓库划拨给王牌的实弹兵器——专打硬茬子。"
    },
    ego_w_justitia_echo: {
      id: "ego_w_justitia_echo", name: "裁决余响·苍白天平剑", abno: null, reqManagerTrust: 30, risk: "ALEPH", maxCount: 1,
      dmgType: "PALE", minDmg: 40, maxDmg: 60, speed: "极快", range: "无视防线圣裁巨剑",
      req: { fortitude: 60, prudence: 58, temperance: 58, justice: 66 }, cost: 80,
      effectTag: "主管亲批 1/1 唯一王牌刀：正义每高于 50 一点苍白伤 +1.2%，且可穿透白夜圣盾！",
      desc: "以失衡天平锻出的沉重黑带大剑。它不问对错，只斩断挡在总控光之种之前的一切罪孽。"
    },
    ego_w_cobalt_scar: {
      id: "ego_w_cobalt_scar", name: "啮齿狼嚎（Cobalt Scar）", abno: "big_bad_wolf", risk: "WAW", maxCount: 2,
      dmgType: "RED", minDmg: 28, maxDmg: 42, speed: "极快", range: "裂肉狼爪拳刃",
      req: { fortitude: 48, justice: 46 }, cost: 48,
      effectTag: "野性撕裂：35% 概率撕开伤口附带流血，越打越狂暴！",
      desc: "以黑暗森林恶狼血爪锻出的成对指虎利刃，挥动时会响起沉闷的胃袋轰鸣。"
    },
    ego_w_gold_rush: {
      id: "ego_w_gold_rush", name: "闪耀金芒（Gold Rush）", abno: "king_of_greed", risk: "ALEPH", maxCount: 1,
      dmgType: "RED", minDmg: 36, maxDmg: 54, speed: "极快", range: "黄金琥珀突击拳套",
      req: { fortitude: 56, justice: 52 }, cost: 68,
      effectTag: "纯粹暴击冲拳：对带护盾目标瞬间轰出 1.35 倍破甲金击！",
      desc: "由凝固贪欲琥珀锻出的重拳甲，挥拳时会迸裂出令人窒息的碎金风暴。"
    },
    ego_w_bear_paws: {
      id: "ego_w_bear_paws", name: "熊抱（Bear Paws）", abno: "happy_teddy", risk: "HE", maxCount: 2,
      dmgType: "RED", minDmg: 19, maxDmg: 30, speed: "较快", range: "毛绒钢爪手套",
      req: { fortitude: 34 }, cost: 26,
      effectTag: "温暖窒息：命中后有概率震慑目标并偷吸 +4 HP。",
      desc: "别被表面软绵绵的棕熊爪骗了——内衬藏着能轻易勒断脊椎的钢索。"
    },
    ego_w_wingbeat: {
      id: "ego_w_wingbeat", name: "振翼（Wingbeat）", abno: "fairy_festival", risk: "HE", maxCount: 2,
      dmgType: "RED", minDmg: 16, maxDmg: 26, speed: "极快", range: "精灵脆骨细刺剑",
      req: { fortitude: 24, temperance: 26 }, cost: 20,
      effectTag: "每一次命中都替持握者啃食吸收 5 点 HP 鲜血回复！",
      desc: "轻盈得像林间薄雾的浅绿剑刃，只要切开皮肉就会发出满足的吮吸声。"
    },
    ego_w_frost_shard: {
      id: "ego_w_frost_shard", name: "霜之碎片（Frost Shard）", abno: "snow_queen", risk: "HE", maxCount: 2,
      dmgType: "WHITE", minDmg: 20, maxDmg: 32, speed: "普通", range: "寒冰礼仪骑枪",
      req: { prudence: 38, justice: 34 }, cost: 30,
      effectTag: "极寒刺穿：压制狂躁情绪并有概率短暂冻结减速敌方！",
      desc: "比冬季更沉默的冷彻冰锥。持枪者的掌心会凝出永不融化的霜花。"
    },
    ego_w_sound_star: {
      id: "ego_w_sound_star", name: "拟态星辰（Sound of a Star）", abno: "blue_star", risk: "ALEPH", maxCount: 1,
      dmgType: "WHITE", minDmg: 42, maxDmg: 62, speed: "较快", range: "苍蓝脉冲星髓巨锤",
      req: { prudence: 64, temperance: 64 }, cost: 86,
      effectTag: "ALEPH 至高星律：轰击敌阵并同时为全员洗礼恢复 6 点 SP 理智！",
      desc: "回荡着宇宙深处呼唤的蓝芯圣锤。“当那颗星星坠落，所有迷失者都会回到母亲怀里。”"
    },
    ego_w_pink: {
      id: "ego_w_pink", name: "粉红之星（Pink）", abno: "army_in_black", risk: "ALEPH", maxCount: 1,
      dmgType: "WHITE", minDmg: 40, maxDmg: 58, speed: "极快", range: "特战心形脉冲霰弹步枪",
      req: { fortitude: 58, prudence: 58, temperance: 58, justice: 58 }, cost: 84,
      effectTag: "伪善的粉色暴雨：高概率穿透防御轰出 1.3 倍强击并顺带稳神全队！",
      desc: "枪身涂成粉嫩少女色，但扣动扳机时射出的全能撕碎 ALEPH 外壳的超音速穿甲心弹。"
    },
    ego_w_adoration: {
      id: "ego_w_adoration", name: "崇敬（Adoration）", abno: "melting_love", risk: "ALEPH", maxCount: 1,
      dmgType: "BLACK", minDmg: 42, maxDmg: 64, speed: "普通", range: "溶蚀粘液巨杖",
      req: { fortitude: 62, temperance: 62 }, cost: 86,
      effectTag: "浓稠酸蚀：重锤砸下同时撕裂敌人 HP 与理智并大幅降低目标护盾！",
      desc: "裹满鲜红凝胶的恐怖重锤。“只要融化在一起，就再也不会寂寞了吧？”"
    }
  };

  const EGO_SUITS = {
    ego_s_standard: {
      id: "ego_s_standard", name: "员工制式西装", abno: null, risk: "ZAYIN", maxCount: 5,
      res: { RED: 1.0, WHITE: 1.0, BLACK: 1.2, PALE: 2.0 },
      req: {}, cost: 0,
      desc: "最廉价的收容区工作服。袖口和领带随时可以换新的，就像穿它的人一样。"
    },
    ego_s_penitence: {
      id: "ego_s_penitence", name: "忏悔（Penitence）", abno: "one_sin", risk: "ZAYIN", maxCount: 4,
      res: { RED: 0.9, WHITE: 0.6, BLACK: 1.0, PALE: 2.0 },
      req: {}, cost: 10,
      desc: "纯黑肃穆的神职修身大衣，大幅缓解面对精神污染与哭嚎时的理智剥落。"
    },
    ego_s_beak: {
      id: "ego_s_beak", name: "喙（Beak）", abno: "punishing_bird", risk: "TETH", maxCount: 3,
      res: { RED: 0.7, WHITE: 1.1, BLACK: 1.0, PALE: 2.0 },
      req: {}, cost: 14,
      desc: "洁白轻盈的绒羽短风衣，胸前缝着小鸟的朱红羽翎，极适合高机动闪避物理撕咬。"
    },
    ego_s_match: {
      id: "ego_s_match", name: "余烬之火（Fourth Match）", abno: "scorched_girl", risk: "TETH", maxCount: 3,
      res: { RED: 0.6, WHITE: 1.0, BLACK: 0.9, PALE: 1.8 },
      req: { fortitude: 30 }, cost: 18,
      desc: "泛着余温与焦灰感的隔热大衣，穿在身上能听到微弱的火柴擦响声。"
    },
    ego_s_solemn: {
      id: "ego_s_solemn", name: "圣宣（Solemn Lament）", abno: "funeral_butterflies", risk: "HE", maxCount: 2,
      res: { RED: 0.8, WHITE: 0.6, BLACK: 0.6, PALE: 1.6 },
      req: { temperance: 42 }, cost: 32,
      desc: "剪裁极尽利落的黑白礼服西装，蝴蝶仿佛随时要从纽扣缝隙里飞出。在 HE 级里拥有犯规般的双抗。"
    },
    ego_s_magic_bullet: {
      id: "ego_s_magic_bullet", name: "魔弹（Magic Bullet）", abno: "magic_bullet", risk: "HE", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.8, BLACK: 0.5, PALE: 1.5 },
      req: { justice: 45 }, cost: 38,
      desc: "深海蓝镶银边猎装大衣，连同恶魔的冷静与疯狂一并穿进肩线之中。"
    },
    ego_s_love_hate: {
      id: "ego_s_love_hate", name: "以爱与恨之名（Love & Hate）", abno: "queen_of_hatred", risk: "WAW", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.6, BLACK: 0.6, PALE: 1.2 },
      req: { prudence: 52, temperance: 52 }, cost: 50,
      desc: "带着反差美感的蓝粉星芒战裙礼服。谁规定身披少女色泽就不能挥出摧毁怪物的斩击？"
    },
    ego_s_lamp: {
      id: "ego_s_lamp", name: "目灯（Lamp）", abno: "big_bird", risk: "WAW", maxCount: 2,
      res: { RED: 0.5, WHITE: 0.7, BLACK: 0.6, PALE: 1.2 },
      req: { fortitude: 56 }, cost: 54,
      desc: "缀满黄金眼纹的暗黑大氅。在伸手不见五指的黑夜里，唯有眼睛替你盯着走廊。"
    },
    ego_s_despair_suit: {
      id: "ego_s_despair_suit", name: "绝望之蓝（The Sword Sharpened with Tears）", abno: "knight_despair", risk: "WAW", maxCount: 2,
      res: { RED: 0.8, WHITE: 0.6, BLACK: 0.6, PALE: 0.8 },
      req: { prudence: 54, justice: 52 }, cost: 58,
      effectTag: "极罕见 WAW 级 0.8 苍白抗性！宛如深海蓝骑士甲。",
      desc: "缀着银蓝色丝带的深海礼装长外套，能把苍白灵魂斩波折射偏离半分。"
    },
    ego_s_justitia: {
      id: "ego_s_justitia", name: "审判长袍（Justitia）", abno: "judgement_bird", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.5, WHITE: 0.5, BLACK: 0.5, PALE: 0.5 },
      req: { fortitude: 66, prudence: 64, temperance: 64, justice: 66 }, cost: 86,
      effectTag: "真 ALEPH 唯一护衣：全四色均 0.5 极致平衡防护！",
      desc: "垂落两条厚重墨色布带的审判大衣，在黑暗天平前令一切惩罚折半。"
    },
    ego_s_da_capo: {
      id: "ego_s_da_capo", name: "返始礼服（Da Capo）", abno: "silent_orchestra", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.6, WHITE: 0.2, BLACK: 0.5, PALE: 0.8 },
      req: { prudence: 70, temperance: 66 }, cost: 88,
      effectTag: "真 ALEPH 唯一礼服：白伤 0.2 近乎免疫！每轮回复 +4 SP。",
      desc: "纯白与深黑拼接的古典指挥燕尾服，耳畔的疯狂噪声都将被驯服成优雅慢板。"
    },
    ego_s_paradise: {
      id: "ego_s_paradise", name: "失乐园·终末护衣（Paradise）", abno: "whitenight_echo", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.4, WHITE: 0.4, BLACK: 0.4, PALE: 0.5 },
      req: { fortitude: 68, prudence: 68, temperance: 68, justice: 68 }, cost: 92,
      effectTag: "真 ALEPH 唯一圣衣：近乎全能抗性并每回合轻缓修复 5 HP！",
      desc: "缀满炽天使羽翼的终极圣衣。穿上它意味着你已经不再仅仅是“会死掉的新人”。"
    },
    ego_s_red_shoes: {
      id: "ego_s_red_shoes", name: "血之欲望（Sanguine Desire）", abno: "red_shoes", risk: "HE", maxCount: 2,
      res: { RED: 0.6, WHITE: 1.0, BLACK: 0.8, PALE: 1.5 },
      req: { fortitude: 40 }, cost: 32,
      desc: "腥红丝绸衬里的束身舞衣。它总是在提醒穿戴者：停下脚步的人，脚踝就该被斧刃亲吻。"
    },
    ego_s_harmony: {
      id: "ego_s_harmony", name: "和谐（Harmony）", abno: "singing_machine", risk: "HE", maxCount: 2,
      res: { RED: 0.8, WHITE: 0.6, BLACK: 0.8, PALE: 1.5 },
      req: { prudence: 42 }, cost: 34,
      desc: "镀镍吸音内衬的礼服风衣，胸口嵌着一只正缓慢旋转的微型音叉。"
    },
    ego_s_faint_aroma: {
      id: "ego_s_faint_aroma", name: "幽微芳香（Faint Aroma）", abno: "alriune", risk: "WAW", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.5, BLACK: 0.7, PALE: 1.2 },
      req: { prudence: 52, temperance: 50 }, cost: 50,
      desc: "洁白瓷片拼接的礼服肩甲，微风拂过时会落下一层不会枯萎的干花。"
    },
    ego_s_crimson_scar: {
      id: "ego_s_crimson_scar", name: "猩红创痕（Crimson Scar）", abno: "little_red", risk: "WAW", maxCount: 2,
      res: { RED: 0.5, WHITE: 0.7, BLACK: 0.7, PALE: 1.2 },
      req: { fortitude: 54, justice: 50 }, cost: 56,
      desc: "血红色带兜帽防弹风衣，披上后眼里再也容不下“退缩”两个字。"
    },
    ego_s_smile: {
      id: "ego_s_smile", name: "笑靥（Smile）", abno: "smiling_bodies", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.5, WHITE: 0.6, BLACK: 0.3, PALE: 0.9 },
      req: { fortitude: 66, prudence: 60 }, cost: 78,
      desc: "由无数笑容碎片缝合的厚重黑衣，穿上时能听见整条走廊在为你鼓掌。"
    },
    ego_s_mimicry: {
      id: "ego_s_mimicry", name: "拟态（Mimicry）", abno: "nothing_there", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.2, WHITE: 0.5, BLACK: 0.4, PALE: 0.8 },
      req: { fortitude: 68, temperance: 64 }, cost: 86,
      effectTag: "真 ALEPH 唯一血肉甲：极高物理近乎免疫（RED 0.2）",
      desc: "几乎能吞噬一切物理斩击的血肉外骨骼护甲。“别害怕，我们现在长得很像人类了。”"
    },
    ego_s_shy: {
      id: "ego_s_shy", name: "今日的表情（Today's Expression）", abno: "shy_look", risk: "TETH", maxCount: 3,
      res: { RED: 0.9, WHITE: 0.5, BLACK: 0.9, PALE: 1.8 },
      req: { prudence: 26 }, cost: 16,
      effectTag: "高白抗过渡神衣 · 每回合微弱稳神 +2 SP",
      desc: "用厚牛皮袋与微笑丝带缝出的舒适防风短装，遮住脸色后反而安心了许多。"
    },
    ego_s_laetitia: {
      id: "ego_s_laetitia", name: "蕾蒂希娅（Laetitia）", abno: "laetitia", risk: "HE", maxCount: 2,
      res: { RED: 0.8, WHITE: 0.5, BLACK: 0.5, PALE: 1.4 },
      req: { temperance: 40 }, cost: 34,
      effectTag: "极强精神护盾：战斗中濒临狂乱时自动拉回 10 SP！",
      desc: "精致得像要去参加地下茶会的哥特黑裙大衣，袖口藏着防割内衬。"
    },
    ego_s_galaxy: {
      id: "ego_s_galaxy", name: "星之声（Our Galaxy）", abno: "galaxy_child", risk: "HE", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.6, BLACK: 0.7, PALE: 1.3 },
      req: { fortitude: 38, prudence: 38 }, cost: 36,
      effectTag: "星尘续航：镇压战斗每轮自动回复自身 4 HP 与 3 SP！",
      desc: "夜晚会浮现银河点点微光的披肩大衣，穿过它的员工总说夜班没有那么冷了。"
    },
    ego_s_rabbit_suit: {
      id: "ego_s_rabbit_suit", name: "R社四军·兔子突击防护甲", abno: null, reqManagerTrust: 15, risk: "WAW", maxCount: 2,
      res: { RED: 0.4, WHITE: 0.7, BLACK: 0.6, PALE: 1.2 },
      req: { fortitude: 44, justice: 44 }, cost: 48,
      effectTag: "★ 兔子认证识别码：完全免疫呼叫 R 社兔子小队时的友军流弹误伤！",
      desc: "印着兔子耳廓涂装与军用敌我识别码的重装防弹甲。缪亲自丢过来的东西，穿稳了别丢她的脸。"
    },
    ego_s_justitia_echo: {
      id: "ego_s_justitia_echo", name: "裁决余响·黑绸圣裁披风", abno: null, reqManagerTrust: 30, risk: "ALEPH", maxCount: 1,
      res: { RED: 0.5, WHITE: 0.5, BLACK: 0.5, PALE: 0.6 },
      req: { fortitude: 56, prudence: 56, temperance: 56, justice: 56 }, cost: 78,
      effectTag: "主管亲批 1/1 唯一披风：全四色至高护抗（苍白 PALE 仅吃 0.6 倍！）",
      desc: "主管从记忆库深处提取调配给唯一王牌的裁决法衣，缠裹黑绸处连灵魂裁决都会滑开三分。"
    },
    ego_s_cobalt_scar: {
      id: "ego_s_cobalt_scar", name: "啮齿狼嚎（Cobalt Scar）", abno: "big_bad_wolf", risk: "WAW", maxCount: 2,
      res: { RED: 0.4, WHITE: 0.8, BLACK: 0.7, PALE: 1.5 },
      req: { fortitude: 48 }, cost: 46,
      effectTag: "极高物理防线（RED 0.4）· 血量偏低时斗志更盛！",
      desc: "用厚实狼皮与染血腹带缝成的野战披风，在乱战血泊里格外耐操。"
    },
    ego_s_gold_rush: {
      id: "ego_s_gold_rush", name: "闪耀金芒（Gold Rush）", abno: "king_of_greed", risk: "WAW", maxCount: 1,
      res: { RED: 0.4, WHITE: 0.8, BLACK: 0.8, PALE: 1.0 },
      req: { fortitude: 52, justice: 48 }, cost: 64,
      effectTag: "黄金护盾加护：受猛击减伤且苍白仅吃 1.0 倍。",
      desc: "闪耀到刺眼的贵金属制华丽战裙大衣，穿在女同事身上别有一番昂贵诱惑。"
    },
    ego_s_bear_paws: {
      id: "ego_s_bear_paws", name: "熊抱（Bear Paws）", abno: "happy_teddy", risk: "HE", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.8, BLACK: 0.8, PALE: 1.5 },
      req: { fortitude: 32 }, cost: 24,
      effectTag: "结实毛绒衬垫 · 均衡缓冲三色冲击",
      desc: "手感毛茸茸的棕色工装大衣，胸口歪歪扭扭缝着一枚绿领结。"
    },
    ego_s_wingbeat: {
      id: "ego_s_wingbeat", name: "振翼（Wingbeat）", abno: "fairy_festival", risk: "HE", maxCount: 2,
      res: { RED: 0.7, WHITE: 0.7, BLACK: 1.0, PALE: 1.5 },
      req: { temperance: 24 }, cost: 20,
      effectTag: "每轮战后自然回暖 +4 HP · 极佳开局过度护甲！",
      desc: "散发着青草与薄荷清香的淡绿风衣，破口处总像在自行愈合。"
    },
    ego_s_frost_shard: {
      id: "ego_s_frost_shard", name: "霜之碎片（Frost Shard）", abno: "snow_queen", risk: "HE", maxCount: 2,
      res: { RED: 1.2, WHITE: 0.4, BLACK: 0.8, PALE: 1.5 },
      req: { prudence: 36 }, cost: 30,
      effectTag: "极佳精神寒障（WHITE 0.4）· 免疫惊慌冻伤！",
      desc: "绣满雪花几何纹样的冷蓝斗篷，穿上后会彻底忘记恐惧的温度。"
    },
    ego_s_sound_star: {
      id: "ego_s_sound_star", name: "拟态星辰（Sound of a Star）", abno: "blue_star", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.6, WHITE: 0.2, BLACK: 0.5, PALE: 0.8 },
      req: { prudence: 60, temperance: 60 }, cost: 82,
      effectTag: "真 ALEPH 神佑：极强精神绝对屏障（WHITE 0.2）+ 苍白高抗！",
      desc: "深渊星海织就的长袍，哪怕在白夜与沉默乐团的啸叫前也不会崩溃发疯。"
    },
    ego_s_pink: {
      id: "ego_s_pink", name: "粉红之星（Pink）", abno: "army_in_black", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.4, WHITE: 0.4, BLACK: 0.6, PALE: 0.9 },
      req: { fortitude: 56, prudence: 56 }, cost: 80,
      effectTag: "伪 ZAYIN 真 ALEPH 军工防弹套装：红/白双抗均达 0.4！",
      desc: "披上这件粉色战术风衣，连你自己都会产生‘我只是个普通善良后勤员’的错觉。"
    },
    ego_s_adoration: {
      id: "ego_s_adoration", name: "崇敬（Adoration）", abno: "melting_love", risk: "ALEPH", maxCount: 1,
      res: { RED: 0.5, WHITE: 0.5, BLACK: 0.2, PALE: 0.8 },
      req: { fortitude: 60, temperance: 58 }, cost: 84,
      effectTag: "真 ALEPH 极强黑伤免疫（BLACK 0.2）· 溶蚀护心",
      desc: "半透明凝胶裹覆的重甲外套，虽然黏糊糊的，却能完美挡住最恶毒的污染黑伤。"
    }
  };

  const EGO_GIFTS = {
    gift_penitence: { id: "gift_penitence", name: "棘冠", abno: "one_sin", statMods: { prudence: 3 }, maxSpBonus: 8, bonusText: "SP上限 +8 · 谨慎 +3 · 白伤工作更稳" },
    gift_match: { id: "gift_match", name: "熄灭的红火柴", abno: "scorched_girl", statMods: { fortitude: 5 }, maxHpBonus: 6, dmgMult: 1.06, bonusText: "勇气 +5 · HP上限 +6 · 红伤伤害 +6%" },
    gift_beak: { id: "gift_beak", name: "朱红小羽", abno: "punishing_bird", statMods: { justice: 5 }, bonusText: "正义 +5 · 加快出手暴击连斩几率" },
    gift_butterfly: { id: "gift_butterfly", name: "白蝶胸针", abno: "funeral_butterflies", statMods: { temperance: 6 }, maxSpBonus: 6, bonusText: "自律 +6 · SP上限 +6 · 爆箱更稳" },
    gift_bullet: { id: "gift_bullet", name: "黑烟斗", abno: "magic_bullet", statMods: { justice: 4 }, maxSpBonus: -4, dmgMult: 1.18, bonusText: "全攻击伤害 +18% · 正义 +4 · SP上限 -4" },
    gift_queen: { id: "gift_queen", name: "魔法心形发卡", abno: "queen_of_hatred", statMods: { prudence: 3, temperance: 3 }, maxHpBonus: 10, maxSpBonus: 10, bonusText: "最大HP/SP +10 · 谨慎/自律 +3" },
    gift_bird: { id: "gift_bird", name: "黄金多眼", abno: "big_bird", statMods: { fortitude: 5, prudence: 5 }, bonusText: "勇气/谨慎 +5 · 难被大鸟提灯魅惑" },
    gift_despair: { id: "gift_despair", name: "蓝丝带剑坠", abno: "knight_despair", statMods: { prudence: 6, justice: 6 }, maxSpBonus: 8, bonusText: "谨慎/正义 +6 · SP上限 +8" },
    gift_justitia: { id: "gift_justitia", name: "眼罩绷带", abno: "judgement_bird", statMods: { justice: 8, temperance: 6 }, maxHpBonus: 8, dmgMult: 1.1, bonusText: "正义 +8 · 自律 +6 · 伤害 +10%" },
    gift_da_capo: { id: "gift_da_capo", name: "无声白乐谱", abno: "silent_orchestra", statMods: { prudence: 8, temperance: 8 }, maxSpBonus: 14, bonusText: "谨慎/自律 +8 · SP上限 +14" },
    gift_apostle: { id: "gift_apostle", name: "纯白羽印", abno: "whitenight_echo", statMods: { fortitude: 6, prudence: 6, temperance: 6, justice: 6 }, maxHpBonus: 14, maxSpBonus: 14, deathSave: true, bonusText: "全属性 +6 · 生命/精神 +14 · 额外免死 1 次" },
    gift_red_shoes: { id: "gift_red_shoes", name: "鲜红缎带", abno: "red_shoes", statMods: { fortitude: 5, justice: 4 }, dmgMult: 1.08, bonusText: "勇气 +5 · 正义 +4 · 斩击伤害 +8%" },
    gift_harmony: { id: "gift_harmony", name: "血色音叉", abno: "singing_machine", statMods: { prudence: 5 }, maxSpBonus: 6, bonusText: "谨慎 +5 · SP上限 +6 · 白伤稳神" },
    gift_aroma: { id: "gift_aroma", name: "白瓷花冠", abno: "alriune", statMods: { temperance: 6 }, maxSpBonus: 8, bonusText: "自律 +6 · SP上限 +8" },
    gift_crimson_scar: { id: "gift_crimson_scar", name: "狼牙伤疤", abno: "little_red", statMods: { fortitude: 6, justice: 6 }, dmgMult: 1.1, bonusText: "勇气/正义 +6 · 全伤害 +10%" },
    gift_smile: { id: "gift_smile", name: "微笑面具碎片", abno: "smiling_bodies", statMods: { fortitude: 6 }, maxHpBonus: 16, bonusText: "最大HP +16 · 勇气 +6" },
    gift_mimicry: { id: "gift_mimicry", name: "赤红肉膜面甲", abno: "nothing_there", statMods: { fortitude: 6, temperance: 4 }, maxHpBonus: 18, bonusText: "最大HP +18 · 勇气 +6 · 自律 +4" },
    gift_shy: { id: "gift_shy", name: "笑脸遮罩贴纸", abno: "shy_look", statMods: { prudence: 5 }, maxSpBonus: 6, bonusText: "谨慎 +5 · SP上限 +6" },
    gift_laetitia: { id: "gift_laetitia", name: "巫女红心发饰", abno: "laetitia", statMods: { temperance: 6 }, bonusText: "自律 +6 · 爆箱与护心大幅增强" },
    gift_galaxy: { id: "gift_galaxy", name: "发光鹅卵石", abno: "galaxy_child", statMods: { prudence: 4, temperance: 4 }, maxHpBonus: 6, maxSpBonus: 6, bonusText: "每轮/每次作业恢复 HP/SP · 谨慎自律 +4" },
    gift_cobalt_scar: { id: "gift_cobalt_scar", name: "狼毛伤痕胸章", abno: "big_bad_wolf", statMods: { fortitude: 6, justice: 4 }, dmgMult: 1.1, bonusText: "勇气 +6 · 正义 +4 · 全攻击伤害 +10%" },
    gift_gold_rush: { id: "gift_gold_rush", name: "黄金琥珀发冠", abno: "king_of_greed", statMods: { fortitude: 5, temperance: 5 }, maxHpBonus: 12, dmgMult: 1.08, bonusText: "HP上限 +12 · 勇气/自律 +5 · 伤害 +8%" },
    gift_bear_paws: { id: "gift_bear_paws", name: "绿绸小熊领结", abno: "happy_teddy", statMods: { temperance: 5 }, maxSpBonus: 8, bonusText: "自律 +5 · SP上限 +8" },
    gift_wingbeat: { id: "gift_wingbeat", name: "精灵透明薄翼", abno: "fairy_festival", statMods: { temperance: 4 }, maxHpBonus: 8, bonusText: "自律 +4 · HP上限 +8" },
    gift_frost_shard: { id: "gift_frost_shard", name: "冰雪之吻发簪", abno: "snow_queen", statMods: { fortitude: 5, prudence: 5 }, maxSpBonus: 10, bonusText: "勇气/谨慎 +5 · SP上限 +10" },
    gift_sound_star: { id: "gift_sound_star", name: "苍蓝心脏碎片", abno: "blue_star", statMods: { prudence: 8, temperance: 8 }, maxSpBonus: 16, bonusText: "谨慎/自律 +8 · SP上限 +16" },
    gift_pink: { id: "gift_pink", name: "粉色特种耳麦", abno: "army_in_black", statMods: { fortitude: 5, justice: 7 }, maxHpBonus: 10, maxSpBonus: 10, bonusText: "勇气 +5 · 正义 +7 · HP/SP +10" },
    gift_adoration: { id: "gift_adoration", name: "史莱姆心形发卡", abno: "melting_love", statMods: { temperance: 7, prudence: 5 }, maxHpBonus: 14, maxSpBonus: 10, bonusText: "HP +14 · SP +10 · 自律 +7" }
  };

  // 正统 8 大异想体数据库（按 Day1~Day9 依次进驻控制部~研发部）
  const ABNORMALITIES = {
    one_sin: {
      id: "one_sin",
      img: "assets/abnos/one_sin.webp",
      code: "O-03-03",
      name: "一罪与百善",
      enName: "One Sin and Hundreds of Good Deeds",
      risk: "ZAYIN",
      unlockDay: 1,
      maxCounter: 2,
      maxBoxes: 10,
      dmgType: "WHITE",
      dmgRange: [2, 4],
      prefs: { instinct: 48, insight: 76, attachment: 86, repression: 42 },
      deptColor: "#4ac26b",
      flavor: "一颗漂浮在十字架上的巨大头骨，空洞的眼窝里只盛着沉寂得令人想落泪的怜悯。当你向它低声忏悔时，它的荆棘冠会微微发出白光。",
      tips: [
        "偏好【沟通】与【洞察】作业，是最适合Ⅰ级新人练手与恢复精神的神佑个体。",
        "只要不是极端恶劣地连续【压迫】，它几乎从不出逃；得出【优】等评价时甚至能温和抚平作业者的 6 点焦虑 SP。",
        "当它头顶荆棘完全亮起时，收集够 PE-BOX 可以为全组打造入门神盾 E.G.O『忏悔』。"
      ],
      midEvent: {
        prompt: "骷髅下颌微不可察地张开了一线。收容室里瞬间安静得只剩下你的心跳，你感觉自己藏在最心底的那点苟活念头正在被它无声听见。",
        options: [
          { text: "【坦白低语】老实承认今天你其实怕得要死，差点丢下同事逃跑", effect: "safe_sp", bonusBoxes: 2, spDelta: 6, note: "白光轻轻覆过额头，胸口的滞闷竟奇迹般散了一半。" },
          { text: "【按表加快采集】现在没工夫忏悔，抢在钟鸣前多撬出两箱能量", effect: "rush", bonusBoxes: 3, spDelta: -4, note: "骷髅阖上眼窝，仪器加快旋转，指尖却渗出了冰水般的刺痛。" }
        ]
      },
      breachBoss: null, // ZAYIN 极少主动突破
      giftId: "gift_penitence"
    },

    scorched_girl: {
      id: "scorched_girl",
      img: "assets/abnos/scorched_girl.webp",
      code: "F-01-02",
      name: "焦化少女",
      enName: "Scorched Girl",
      risk: "TETH",
      unlockDay: 1,
      maxCounter: 2,
      maxBoxes: 12,
      dmgType: "RED",
      dmgRange: [4, 7],
      prefs: { instinct: 42, insight: 72, attachment: 58, repression: 24 },
      deptColor: "#e05a47",
      flavor: "仿佛随时会随风散成黑灰的小小焦炭身影。她怀里永远抱着一根比手臂还长的粗大火柴，眼里烧着绝望又脆弱的光。",
      tips: [
        "【洞察】作业安抚火灾环境最有效；切忌对她使用【压迫】，哪怕一次极差工作也会直接扣光计数器。",
        "一旦逆卡巴拉计数器归零，她会擦亮第四根火柴破门冲向最近的部门并引爆自身——足以把无防备的 I~II 级员工直接炸成焦炭！"
      ],
      midEvent: {
        prompt: "焦化少女突然剧烈颤抖起来，手里那根巨型火柴头发出“嗤啦”一声火星，炽热气浪瞬间扑焦了你的面罩边沿！",
        options: [
          { text: "【冷静压低通风】迅速调节喷淋阀与温度读数，温柔隔开她周围的氧气", stat: "prudence", threshold: 26, bonusBoxes: 3, hpDelta: 0, failHp: -14, failCounter: -1, note: "火星在临界点前温顺熄灭，少女垂下烧黑的手臂。" },
          { text: "【抱起火柴筒强行拉灭】用护手硬摁住那截滚烫木杆！", stat: "fortitude", threshold: 30, bonusBoxes: 2, hpDelta: -4, failHp: -18, failCounter: -1, note: "掌心焦黑脱皮，但至少保全了这间收容室没有当场炸飞。" }
        ]
      },
      breachBoss: {
        name: "燃尽出逃的焦化少女",
        hp: 110,
        maxHp: 110,
        dmgType: "RED",
        atk: [13, 21],
        weakness: "WHITE",
        specialTurn: 2,
        specialWarn: "⚠ 焦化少女正在疯狂划动第四根火柴——若下回合不被击溃或打断，她将在全小队中间当场自爆（32+ 范围红伤）！",
        specialDmg: 34,
        desc: "浑身冒着刺目橙红火柱奔向人群的焦炭体，每一步都在把走廊铁板烤得发红。"
      },
      giftId: "gift_match"
    },

    punishing_bird: {
      id: "punishing_bird",
      img: "assets/abnos/punishing_bird.webp",
      code: "O-02-56",
      name: "惩戒鸟",
      enName: "Punishing Bird",
      risk: "TETH",
      unlockDay: 2,
      maxCounter: 3,
      maxBoxes: 12,
      dmgType: "RED",
      dmgRange: [3, 6],
      prefs: { instinct: 66, insight: 60, attachment: 72, repression: 38 },
      deptColor: "#63b3ed",
      flavor: "圆滚滚雪白像团棉花糖的小鸟，胸口一点鲜红。它总歪着头用黑豆小眼看你——直到你决定惩罚它，那圆肚子才会突然从中间裂开一只长满锯齿利牙的血盆大口。",
      tips: [
        "喜欢【本能】与【沟通】，但工作太顺利有时它会手痒溜出笼子在走廊转一圈。",
        "【血条铁律】在镇压战中如果遇到这只白团子，绝对别派人傻傻地去主动砍它！不打它它啄你几下（2~4血）很快就会无聊飞回笼子；一旦动手攻击，它会瞬间暴走咬死攻击者！"
      ],
      midEvent: {
        prompt: "“啾。”白色小鸟跳到收容记录仪上，趁你低头签字的时候伸出小尖喙啄了一下你的护目镜，好像非常想玩追逐游戏。",
        options: [
          { text: "【摊开手掌喂点果仁】顺着它的毛轻轻挠两下就走", bonusBoxes: 2, spDelta: 4, hpDelta: -3, note: "它轻快地啄破了你的手套背，留下一滴血珠后心满意足地飞回栖木。" },
          { text: "【拿记录板严肃敲桌吓走它】守好安全距离迅速结算", bonusBoxes: 1, counterRisk: true, spDelta: -4, note: "它歪头眯起了眼睛，似乎有点不爽你扫了它的兴致。" }
        ]
      },
      breachBoss: {
        name: "逛街啄人的惩戒鸟（别攻击它！）",
        hp: 85,
        maxHp: 85,
        dmgType: "RED",
        atk: [3, 6],
        weakness: "BLACK",
        pacifyTurns: 2,
        enrageInstantDmg: 75,
        specialWarn: "🐣 警告：惩戒鸟只是溜出来散步啄人！只要不主动攻击它，2回合后就会自己飞回笼子；一旦攻击会立刻激怒巨口秒杀！！！",
        desc: "在走廊里一蹦一跳的小白鸟。千万忍住扣动扳机的冲动！"
      },
      giftId: "gift_beak"
    },

    funeral_butterflies: {
      id: "funeral_butterflies",
      img: "assets/abnos/funeral_butterflies.webp",
      code: "T-01-68",
      name: "亡蝶葬仪",
      enName: "The Funeral of the Dead Butterflies",
      risk: "HE",
      unlockDay: 4,
      maxCounter: 2,
      maxBoxes: 16,
      dmgType: "WHITE",
      dmgRange: [7, 12],
      prefs: { instinct: 42, insight: 64, attachment: 54, repression: 78 },
      deptColor: "#9f7aea",
      flavor: "身着严谨漆黑燕尾礼服、肩扛一口庞大花纹棺椁的高挑存在。它的六条手臂各执葬仪礼器，无数死去同事化作的黑白蝴蝶正悄无声息围绕那张苍白无面的礼帽盘旋。",
      tips: [
        "少数极度偏爱【压迫】与【洞察】的高风险 HE 异想体。但注意：绝对不能让勇气高于正义过多、或让过于冲动的蛮汉进室，否则棺盖开启瞬间便是满屋蝶影屠杀！",
        "其产出 E.G.O【圣宣】拥有整个中前期最无解的白/黑双枪爆发与高抗礼服，绝对值得顶着心跳去刷。"
      ],
      midEvent: {
        prompt: "沉重棺椁底部的搭扣“咔嗒”松开一寸。数十只雪白和墨黑的纸片蝴蝶振翅飞出，停在了你的衣领与脖子动脉上，冰凉刺骨，像在替你提前量好寿衣尺寸。",
        options: [
          { text: "【屏息立正】维持肃穆仪态，冷酷下达闭合祈祷与强封指令", stat: "justice", threshold: 40, bonusBoxes: 4, spDelta: -4, failHp: -18, failSp: -18, note: "六只黑手套收回了棺材扣环，向你行了一记沉重的礼。" },
          { text: "【轻声念出昨天牺牲者的工号】为死去的同事送上一句无声悼词", stat: "temperance", threshold: 38, bonusBoxes: 3, spDelta: 6, failSp: -22, note: "几只白蝴蝶绕着你的指尖飞了一圈，轻轻落回漆黑大棺之上。" }
        ]
      },
      breachBoss: {
        name: "亡蝶葬仪 · 游行开启",
        hp: 195,
        maxHp: 195,
        dmgType: "WHITE",
        atk: [16, 24],
        weakness: "RED",
        specialTurn: 3,
        specialWarn: "🦋 棺盖正在彻底敞开！亡蝶葬仪将对全体小队喷出大量黑白蝶潮（高额白/黑双色混合轰炸）！",
        specialDmg: 26,
        desc: "每一步都有百蝶开道的优雅葬仪官，要把活人的名字一同锁入黑棺之中。"
      },
      giftId: "gift_butterfly"
    },

    magic_bullet: {
      id: "magic_bullet",
      img: "assets/abnos/magic_bullet.webp",
      code: "F-01-69",
      name: "魔弹射手",
      enName: "Der Freischütz",
      risk: "HE",
      unlockDay: 4,
      maxCounter: 3,
      maxBoxes: 18,
      dmgType: "BLACK",
      dmgRange: [8, 13],
      prefs: { instinct: 45, insight: 60, attachment: 30, repression: 80 },
      deptColor: "#4299e1",
      flavor: "裹着黑蓝猎装大衣、嘴里始终叼着冷烟斗的高挑恶魔契约者。他脸上唯一耀眼的，是那对仿佛能穿透百道合金防爆门锁定任何猎物心脏的蓝火眼瞳。",
      tips: [
        "极为冷酷高傲：越是尝试跟他【沟通】套近乎，计数器掉得越快！请严格用【压迫】或【洞察】像签冷冰冰的生意契约一样与他打交道。",
        "【魔弹契约】：拥有全游戏唯一能够横跨楼层、必中并打出巨额黑伤的武器【魔弹】；但你和同伴开火每满 7 枪，第 7 颗诅咒之弹必定贯穿一名在场自己人！"
      ],
      midEvent: {
        prompt: "魔弹射手缓步走到单向玻璃前，修长的黑枪管轻轻隔空点在你——或刚好从门外走廊经过的那位女伴胸口位置。蓝焰一跳一跳地倒数着什么。",
        options: [
          { text: "【冷着脸拍下靶位协议】“别拿自己人当练习靶，给我对着黑名单瞄准。”", stat: "justice", threshold: 42, bonusBoxes: 4, spDelta: -6, failHp: -16, failSp: -14, note: "恶魔发出一声愉悦的低笑，枪口略略抬高半寸收了回去。" },
          { text: "【花 6 枚库存 PE-BOX 买断本轮狙击弹道】", spendBoxes: 6, bonusBoxes: 5, spDelta: 0, note: "蓝焰吞下了精炼能量，安安静静在桌面上留下了几颗未上膛的黑子弹。" }
        ]
      },
      breachBoss: {
        name: "魔弹射手 · 恶魔狩猎",
        hp: 230,
        maxHp: 230,
        dmgType: "BLACK",
        atk: [19, 28],
        weakness: "RED",
        specialTurn: 3,
        specialWarn: "🔫 第七发黑火魔弹正在蓄能上膛！无视掩体与前排，将直接轰穿血量较低者与全员精神防线！",
        specialDmg: 38,
        desc: "在深蓝色弹道传送门之间瞬移的猎手，每一枪的回声都震裂神经。"
      },
      giftId: "gift_bullet"
    },

    queen_of_hatred: {
      id: "queen_of_hatred",
      img: "assets/abnos/queen_of_hatred.webp",
      code: "O-01-04",
      name: "憎恶女王",
      enName: "The Queen of Hatred",
      risk: "WAW",
      unlockDay: 6,
      maxCounter: 2,
      maxBoxes: 22,
      dmgType: "WHITE",
      dmgRange: [10, 16],
      prefs: { instinct: 46, insight: 68, attachment: 78, repression: 20 },
      deptColor: "#ed64a6",
      flavor: "穿着精致魔法少女服饰、留着水蓝色微卷长发的甜美少女。可当大厅太安静、没有“邪恶怪物”或“死亡”给她带来英雄的自我证明时，她的眼神会一点点黑成疯狂嫉妒的空洞。",
      tips: [
        "最棘手的 WAW 巨雷：绝不可压迫！需要高【沟通】与【洞察】耐心地夸奖和顺从她的“正义剧本”。",
        "【致命机制】：如果设施当日死伤或战斗太少、过度平稳，她会在第 2 次熔毁期间自己狂躁掉计数器，化身粉色巨蛇【憎恶之龙】横扫整层！只有足够高压、或者及时派高自律选手安抚，才能让她维持少女形态。"
      ],
      midEvent: {
        prompt: "魔法少女揪着心口魔杖的丝带蹲在墙角，声音突然带上了撕裂的哭腔：“如果这里已经不需要保护任何人了……那我是不是也是多余的垃圾？是不是应该由我自己来当一次必须被讨伐的反派？！”",
        options: [
          { text: "【迅速握住传呼机温柔喊她“英雄小姐”】哪怕是谎言，也先肯定她刚救过很多人", stat: "temperance", threshold: 52, bonusBoxes: 5, spDelta: -6, failSp: -25, note: "少女眼角泪水倏地一亮，心形发卡重新闪烁起温暖却仍嫌病态的粉光。" },
          { text: "【冷着脸直接上报异常警报准备压制】绝不向疯子的勒索低头", stat: "prudence", threshold: 54, bonusBoxes: 3, hpDelta: -10, failCounter: -1, note: "她狠狠咬破了嘴唇，没有变身，但仇恨已埋进心底。" }
        ]
      },
      breachBoss: {
        name: "憎恶女王 · 粉红毒蛇形态",
        hp: 340,
        maxHp: 340,
        dmgType: "BLACK",
        atk: [24, 34],
        weakness: "PALE",
        specialTurn: 3,
        specialWarn: "💖 憎恶女王张开深渊蛇口准备吐出贯穿全廊的【阿尔卡那光束】！下回合若不靠重创/目灯打断，全员必遭毁灭性轰击！",
        specialDmg: 48,
        desc: "在疯狂嫉妒与爱意中扭曲成百米巨蛇的粉色噩梦，一边落泪一边轰碎所有活物。"
      },
      giftId: "gift_queen"
    },

    big_bird: {
      id: "big_bird",
      img: "assets/abnos/big_bird.webp",
      code: "O-02-40",
      name: "大鸟",
      enName: "Big Bird",
      risk: "WAW",
      unlockDay: 7,
      maxCounter: 3,
      maxBoxes: 24,
      dmgType: "BLACK",
      dmgRange: [11, 17],
      prefs: { instinct: 76, insight: 58, attachment: 62, repression: 42 },
      deptColor: "#ecc94b",
      flavor: "浑身覆满无数金色与漆黑眼睛羽毛、提着一盏永不熄灭的长明古灯徘徊的巨鸟。它坚信自己只要趁怪兽来之前先把所有人类一口口“安安全全地藏进肚子里”，森林就不会再有人受伤了。",
      tips: [
        "极度青睐高勇气【本能】与【沟通】作业。不要因为它是怪鸟就盲目【压迫】，否则会彻底惹怒黑森林守望者。",
        "一旦大鸟破笼而出，全楼层照明会全部熄灭！被它提灯黄瞳【魅惑】的同事会像梦游一样笑着走近它——若不及时用高白伤唤醒或强行拦截，当场被咬掉脑袋！"
      ],
      midEvent: {
        prompt: "咔嚓！收容室里所有顶灯在一秒内灭成死黑，唯有门角落那盏金黄古灯缓缓漂到你鼻尖前三厘米处。几十只睁大的眼睛在羽绒里温柔地注视着你的喉咙。",
        options: [
          { text: "【用袖口死死捂住眉眼，稳扎稳打完成本能投喂】", stat: "fortitude", threshold: 56, bonusBoxes: 5, spDelta: -8, failSp: -26, note: "沉重的鸟喙擦过肩甲合拢，只在护肩上留下两道深沟。" },
          { text: "【靠直觉摸索着贴着墙根摸回观察线】", stat: "prudence", threshold: 56, bonusBoxes: 3, hpDelta: -8, failHp: -24, note: "你在黑暗里听见一声沉重的叹息，金灯又静静退回了笼深处。" }
        ]
      },
      breachBoss: {
        name: "大鸟 · 永夜提灯巡狩",
        hp: 390,
        maxHp: 390,
        dmgType: "BLACK",
        atk: [25, 36],
        weakness: "RED",
        specialTurn: 2,
        specialWarn: "🏮 大鸟点亮了夺魂金灯！正在魅惑随机一名重伤/低SP员工自行走向它的巨喙——必须立刻掩护或强行唤醒！",
        specialDmg: 56,
        desc: "在熄灭走廊尽头晃动金灯的黑毛巨怪，它的“救赎”是把头颅整颗吞下。"
      },
      giftId: "gift_bird"
    },

    whitenight_echo: {
      id: "whitenight_echo",
      img: "assets/abnos/whitenight_echo.webp",
      code: "T-03-46",
      name: "白夜终末残响",
      enName: "Echo of WhiteNight",
      risk: "ALEPH",
      unlockDay: 9,
      maxCounter: 2,
      maxBoxes: 32,
      dmgType: "PALE",
      dmgRange: [15, 22],
      prefs: { instinct: 60, insight: 64, attachment: 72, repression: 58 },
      deptColor: "#ffd166",
      flavor: "从“第十二使徒降临与光之种暴走”之中切出的一块纯白圣骸核心。六只纯粹发光的雪白天使翼垂落四壁，每一个直视核心的人都会听见“所有痛苦都将到此为止”的完美诱惑。",
      tips: [
        "【天灾警戒 ALEPH】：每一次入室都在抽取灵魂苍白伤害！绝对不要派没有穿上 HE 以上（最好 WAW 级）高抗护甲、四维不足 Ⅲ 级的员工送死！",
        "唯有积累够多苍白观测与光之种共鸣，才可在终局前铸就终极神装『失乐园·终末残响』直面第 50 日的决战。"
      ],
      midEvent: {
        prompt: "刺目的圣洁白光毫无阻碍地灌穿防辐射服与头骨。你听见所有已死之人和还在呼吸的战友同时在你耳边叫出你的真实名字——不是工号，而是你生而为人的名字。",
        options: [
          { text: "【咬破舌尖，把你的本名死死压进牙缝里完成高强度采集】", stat: "temperance", threshold: 66, bonusBoxes: 8, hpDelta: -10, spDelta: -10, failHp: -30, failSp: -28, note: "鲜血溅在了白金十字器壁上，容器却史无前例吐出了刺眼的金箱。" },
          { text: "【借“一罪与百善”共鸣回忆抵消白光圣咏】", reqAbnoDone: "one_sin", bonusBoxes: 6, hpDelta: -6, spDelta: -4, note: "古老的头骨在记忆深处轻轻敲响了一记回音，拉住了即将滑向彼岸的你。" }
        ]
      },
      breachBoss: {
        name: "白夜降临 · 十二使徒完全体",
        hp: 1080,
        maxHp: 1080,
        dmgType: "PALE",
        atk: [30, 46],
        weakness: "BLACK",
        specialTurn: 3,
        shieldEvery: 3,
        summonsApostle: true,
        specialWarn: "☀ 纯白涟漪与【神圣圣壁】即将在 1 回合后爆发！削减全员最大生命并召唤持镰护卫使徒！",
        specialDmg: 48,
        desc: "不再是被切割出的残影，而是完整垂下十二双光翼的救世主伪像——连时间在它面前都要停摆。"
      },
      giftId: "gift_apostle"
    },

    red_shoes: {
      id: "red_shoes",
      img: "assets/abnos/red_shoes.webp",
      svgBadge: { symbol: "👠", label: "O-04-08", accent: "#e83b52", glow: "rgba(232,59,82,0.32)" },
      code: "O-04-08",
      name: "红舞鞋",
      enName: "The Red Shoes",
      risk: "HE",
      unlockDay: 3,
      maxCounter: 2,
      maxBoxes: 16,
      dmgType: "RED",
      dmgRange: [7, 13],
      prefs: { instinct: 76, insight: 38, attachment: 58, repression: 64 },
      forbiddenWorks: ["insight"],
      deptColor: "#e83b52",
      flavor: "一双在聚光灯下泛着鲜血釉彩的红舞鞋。它并不只让人跳舞——当鞋跟叩响地板时，旁观者满脑子只剩下一件事：‘只要砍掉那双脚，鞋子就是我的了。’",
      tips: [
        "偏好【本能】与【压迫】。严禁对其执行【洞察】，自律不足的员工会在玻璃前陷入强迫性换鞋幻觉。",
        "计数器归零时，它不会独自跑出来——它会直接魅惑一名意志最薄弱的员工穿上舞鞋发狂挥斧！",
        "若能压制其 E.G.O，你将获得极高攻速的斩击神器『血之欲望』。"
      ],
      midEvent: {
        prompt: "红舞鞋忽然自行挪动了半寸，鞋尖正对着你的靴子。广播里莫名响起一段轻快的圆舞曲，你的脚踝竟然也跟着隐隐发痒。",
        options: [
          { text: "【死死把军靴鞋带踩进铁格栅】忍住律动完成本能采集", stat: "temperance", threshold: 40, bonusBoxes: 4, spDelta: -6, failHp: -18, failSp: -14, note: "你的理智压住了那股想砍断同事脚踝的冲动，顺利榨出了能量。" },
          { text: "【恶作剧试探：用镇压棍把舞鞋挑成一左一右反着摆】看看它会怎么反应", effect: "prank", bonusBoxes: 3, hpDelta: -4, spDelta: 6, note: "舞鞋尴尬地原地转了半圈卡住，你憋着笑顺手多拆了两盒 PE-BOX。" }
        ]
      },
      breachBoss: {
        name: "红舞鞋附身狂徒 · 血舞失控体",
        hp: 195, maxHp: 195, dmgType: "RED", atk: [16, 26], weakness: "WHITE", specialTurn: 2,
        specialWarn: "👠 狂舞高潮！下回合目标将伴随华尔兹旋转劈出双倍暴击斩击！", specialDmg: 34,
        desc: "脚踩艳红高跟、双手拖着锯齿巨斧在走廊狂笑飞舞的被控者。"
      },
      giftId: "gift_red_shoes"
    },

    singing_machine: {
      id: "singing_machine",
      img: "assets/abnos/singing_machine.webp",
      svgBadge: { symbol: "🎵", label: "O-05-30", accent: "#c77dff", glow: "rgba(199,125,255,0.32)" },
      code: "O-05-30",
      name: "歌唱机",
      enName: "Singing Machine",
      risk: "HE",
      unlockDay: 4,
      maxCounter: 2,
      maxBoxes: 17,
      dmgType: "WHITE",
      dmgRange: [8, 14],
      prefs: { instinct: 68, insight: 62, attachment: 28, repression: 64 },
      forbiddenWorks: ["attachment"],
      deptColor: "#c77dff",
      flavor: "一台表面沾着干涸暗红铁锈的工业碎肉兼演奏机。盖子闭合时，它会把活生生的人体绞成带有节奏的弦乐，而听众只会流泪鼓掌。",
      tips: [
        "极度排斥【沟通】！对一台机器谈感情只会唤醒它‘再添一个演奏者’的食欲。",
        "高勇气的鲁莽员工反而最容易被旋律诱惑主动跳进盖板里，必须用冷静的【本能】或【洞察】操作。",
        "一旦出逃，全廊员工都会遭受剧烈的精神音爆侵蚀。"
      ],
      midEvent: {
        prompt: "钢铁盖板咔哒弹开了一道缝隙，里面传出的不是惨叫，而是像大提琴一样沉醉到让人想跟着轻哼的美妙旋律。",
        options: [
          { text: "【捂紧耳麦，用螺丝刀强行撬紧箱盖】只采集外部谐振能量", stat: "prudence", threshold: 44, bonusBoxes: 4, spDelta: -8, failHp: -22, failSp: -18, note: "齿轮愤怒地咬碎了一半工具，好在整只手还留在腕上。" },
          { text: "【偷偷往投料口扔进一块同事落下的硬糖看它奏出什么怪音】", effect: "prank", bonusBoxes: 3, spDelta: 5, note: "机器卡壳般发出‘滋嘎——咚！’的一声走调怪响，竟多震落了三块绿方块。" }
        ]
      },
      breachBoss: {
        name: "歌唱机 · 血肉交响暴走体",
        hp: 215, maxHp: 215, dmgType: "WHITE", atk: [15, 24], weakness: "RED", specialTurn: 3,
        specialWarn: "🎼 终章休止符准备完毕！下回合引爆全走廊震耳欲聋的致命声浪！", specialDmg: 36,
        desc: "敞开血盆金属大口拖行在走廊的畸形音箱怪物，每个音符都沾着脑脊液。"
      },
      giftId: "gift_harmony"
    },

    alriune: {
      id: "alriune",
      img: "assets/abnos/alriune.webp",
      svgBadge: { symbol: "🌸", label: "T-04-53", accent: "#d8dee9", glow: "rgba(216,222,233,0.3)" },
      code: "T-04-53",
      name: "爱娜温",
      enName: "Alriune",
      risk: "WAW",
      unlockDay: 5,
      maxCounter: 1,
      maxBoxes: 22,
      dmgType: "WHITE",
      dmgRange: [11, 18],
      prefs: { instinct: 44, insight: 76, attachment: 66, repression: 48 },
      forbiddenWorks: ["instinct"],
      deptColor: "#d8dee9",
      flavor: "诞生于泥土与人类渴望之中的白瓷山羊人偶。它想成为有体温的人，可无论怎么装扮，裂开的瓷缝里掉出来的永远只有冰冷花瓣与枯灰。",
      tips: [
        "【WAW 高危】逆卡巴拉计数器极脆（仅 1 点！），严禁粗暴的【本能】接触！",
        "奇特的是，它不仅在工作结果【差】时失控，如果产出完美【优】过度惊动了它虚幻的梦，同样极易瞬移出逃！"
      ],
      midEvent: {
        prompt: "瓷偶盲眼转了过来，空气中弥漫起几乎令人窒息的白花冷香。它轻声问你：‘我也像你们一样……算活着的吗？’",
        options: [
          { text: "【放柔呼吸，用白丝帕替它擦净脸颊裂缝的花粉】保持【洞察】节奏", stat: "prudence", threshold: 52, bonusBoxes: 5, spDelta: -6, failSp: -24, note: "白瓷微微颔首，空气中的香粉没有凝聚成致命毒刺。" },
          { text: "【故意把自己的温热手指贴在它瓷额上三秒】让它感受真正的体温", stat: "temperance", threshold: 54, bonusBoxes: 6, hpDelta: -8, spDelta: 6, note: "爱娜温的羊角剧烈一颤，像人类少女一样退了半步。" }
        ]
      },
      breachBoss: {
        name: "爱娜温 · 凋零瓷葬花域",
        hp: 310, maxHp: 310, dmgType: "WHITE", atk: [20, 31], weakness: "RED", specialTurn: 2,
        specialWarn: "🌸 瞬间传送至小队后方！下回合在众人脚下盛放绝望粉尘爆炸！", specialDmg: 42,
        desc: "会在全设施部门之间瞬移绽放的苍白瓷偶，所过之处尽是落花与失去灵魂的躯壳。"
      },
      giftId: "gift_aroma"
    },

    little_red: {
      id: "little_red",
      img: "assets/abnos/little_red.webp",
      svgBadge: { symbol: "🐺", label: "F-01-57", accent: "#ef4444", glow: "rgba(239,68,68,0.34)" },
      code: "F-01-57",
      name: "小红帽雇佣兵",
      enName: "Little Red Riding Hooded Mercenary",
      risk: "WAW",
      unlockDay: 6,
      maxCounter: 3,
      maxBoxes: 23,
      dmgType: "RED",
      dmgRange: [12, 20],
      prefs: { instinct: 66, insight: 58, attachment: 22, repression: 78 },
      forbiddenWorks: ["attachment"],
      deptColor: "#ef4444",
      flavor: "兜帽下遮着大半张烧伤疤痕的赏金杀手。她从不摘下染血的红色披肩，唯一活着的目的就是把那头无处不在的大灰狼再大卸八块一次。",
      tips: [
        "极度厌恶【沟通】！别像哄小孩一样同情她，直接以【压迫】或干脆利落的【本能】对赌交锋。",
        "特殊雇佣机制：收容她后，每当发生镇压战时可在战斗界面花费 PE-BOX 雇佣她开枪协助轰击敌人（前提是她当下没在暴走）！",
        "但当设施里连续发生其他异想体出逃时，她的计数器会迅速掉光并在走廊无差别扫射！"
      ],
      midEvent: {
        prompt: "小红帽正坐在弹药箱上慢条斯理地把银弹一发发压进转轮左轮，冷眼瞥着门口的你：‘如果没带够赏金或狼头，滚出去。’",
        options: [
          { text: "【拔出武器直接与她对峙切磋三招】用纯粹的【压迫】赢取同行敬意", stat: "justice", threshold: 54, bonusBoxes: 6, hpDelta: -10, failHp: -26, note: "枪口擦着你的耳郭炸响，小红帽冷哼一声甩过来一盒金光闪闪的 PE-BOX。" },
          { text: "【把刚才从自动贩卖机抢到的最后一杯热黑咖塞给她】什么也不问转身走", effect: "cool", bonusBoxes: 4, spDelta: 6, note: "她面罩下的嘴角似乎抽动了一下：‘……算欠你半发子弹。’" }
        ]
      },
      breachBoss: {
        name: "小红帽雇佣兵 · 猩红狩猎失控",
        hp: 340, maxHp: 340, dmgType: "RED", atk: [23, 35], weakness: "BLACK", specialTurn: 2,
        specialWarn: "🔫 锁链飞镰横扫整条长廊！下回合引发无差别散弹轰炸！", specialDmg: 45,
        desc: "陷入纯粹复仇狂怒的猩红猎手，任何挡在枪线前的人都一律当作狼崽处理。"
      },
      giftId: "gift_crimson_scar"
    },

    smiling_bodies: {
      id: "smiling_bodies",
      img: "assets/abnos/smiling_bodies.webp",
      svgBadge: { symbol: "💀", label: "T-01-75", accent: "#4b5563", glow: "rgba(107,114,128,0.38)" },
      code: "T-01-75",
      name: "微笑的尸山",
      enName: "The Mountain of Smiling Bodies",
      risk: "ALEPH",
      unlockDay: 8,
      maxCounter: 2,
      maxBoxes: 30,
      dmgType: "BLACK",
      dmgRange: [15, 26],
      prefs: { instinct: 74, insight: 40, attachment: 20, repression: 76 },
      forbiddenWorks: ["insight", "attachment"],
      deptColor: "#64748b",
      flavor: "由无数坠落血肉、断裂脊椎与僵硬笑脸粘合成的滚滚肉山。每当设施里有人死去，它都会兴奋地撞破收容室大门去‘享用甜点’。",
      tips: [
        "【ALEPH 级灾厄】仅能接受【本能】与【压迫】。绝对禁止【洞察】与【沟通】！",
        "恐怖特性：如果有员工在当日死去或昏迷倒地，它会立刻感应到血腥味；在镇压战中每吞噬一具倒地躯体或延宕回合就会疯狂回血进化！"
      ],
      midEvent: {
        prompt: "收容室角落里那座黑白肉山忽然齐刷刷转过几十张苍白人脸，用一模一样僵硬的声线朝你喊出：‘欢迎回家……再多躺下来几个吧……’",
        options: [
          { text: "【强忍胃部翻涌，挥动器械狠狠压制最先张嘴的几颗头颅】", stat: "fortitude", threshold: 66, bonusBoxes: 8, hpDelta: -14, spDelta: -10, failHp: -34, failSp: -24, note: "黑血四溅中肉山发出满足的呜咽，勉强缩回阴影里。" },
          { text: "【冷汗直流地把一枚随身口香糖踢进黑液口器看能不能堵住一张嘴】", effect: "prank", bonusBoxes: 5, spDelta: -8, note: "几十张嘴居然真的停顿了一秒一起嚼起了薄荷糖，随后又恢复诡笑。" }
        ]
      },
      breachBoss: {
        name: "微笑的尸山 · 三阶完全吞噬体",
        hp: 520, maxHp: 520, dmgType: "BLACK", atk: [26, 40], weakness: "RED", specialTurn: 3,
        specialWarn: "🖤 尸山张开深渊巨口！下回合不仅造成黑伤呕吐吐息，还会吞噬周围残骸回血！", specialDmg: 50,
        desc: "在走廊里轰隆隆碾压一切的粘稠笑脸肉山，连地板都已经被黑血融化。"
      },
      giftId: "gift_smile"
    },

    nothing_there: {
      id: "nothing_there",
      img: "assets/abnos/nothing_there.webp",
      svgBadge: { symbol: "👁", label: "O-06-20", accent: "#dc2626", glow: "rgba(220,38,38,0.42)" },
      code: "O-06-20",
      name: "一无所有",
      enName: "Nothing There",
      risk: "ALEPH",
      unlockDay: 8,
      maxCounter: 2,
      maxBoxes: 34,
      dmgType: "RED",
      dmgRange: [17, 29],
      prefs: { instinct: 42, insight: 66, attachment: 62, repression: 78 },
      forbiddenWorks: ["instinct"],
      deptColor: "#dc2626",
      flavor: "披着不规则人皮外壳的血肉畸形体。它拼命模仿人类的骨架、声音和问候语，却总是在关节多折出几道弯。它最常说的一句话是：‘主管……救救我……’",
      tips: [
        "【ALEPH 顶级杀器】绝对不可执行【本能】接触！员工的勇气越高越不能轻信它的呼救！",
        "它会完美模仿女同事或主管的语音欺骗作业员靠近——一旦在突发抉择里心软开门，后果就是被它直接披上你的皮走出去！"
      ],
      midEvent: {
        prompt: "黑暗里突然响起你最熟悉的女同事的哭喊声——‘主管！救救我……门锁住了！’可余光里，你分明看见她的‘膝盖’正在反方向拧转咔咔作响。",
        options: [
          { text: "【闭上耳朵不看它的脸，直接扣下高压锁扣强行压迫】", stat: "justice", threshold: 68, bonusBoxes: 9, hpDelta: -14, spDelta: -12, failHp: -38, failSp: -26, note: "‘你……不……爱……我……’人皮猛地裂开露出百只金瞳，随即被电弧狠狠逼退！" },
          { text: "【用对讲机反问一句只有你们俩知道的傻瓜暗号】验证真假", stat: "prudence", threshold: 64, bonusBoxes: 7, spDelta: -6, failSp: -30, note: "对面的声音明显卡顿成滋滋机械音：‘……暗……暗号……错……误……’你死死守住了门！" }
        ]
      },
      breachBoss: {
        name: "一无所有 · 三形态完全体『Goodbye』",
        hp: 580, maxHp: 580, dmgType: "RED", atk: [30, 46], weakness: "PALE", specialTurn: 3,
        specialWarn: "🩸 畸形肉臂正在疯狂膨胀成巨型肉锤！下一拍它将用‘Goodbye’一击粉碎无红抗的前排！", specialDmg: 58,
        desc: "彻底撕碎人形外壳后在长廊狂奔的血肉灾厄，物理抗性极高，几乎免疫低阶武器！"
      },
      giftId: "gift_mimicry"
    },

    shy_look: {
      id: "shy_look",
      img: "assets/abnos/shy_look.webp",
      svgBadge: { symbol: "😶", label: "O-01-92", accent: "#f59e0b", glow: "rgba(245,158,11,0.3)" },
      code: "O-01-92",
      name: "我们今天也很害羞",
      enName: "Today's Shy Look",
      risk: "TETH",
      unlockDay: 1,
      maxCounter: 3,
      maxBoxes: 14,
      dmgType: "WHITE",
      dmgRange: [3, 12],
      prefs: { instinct: 60, insight: 64, attachment: 66, repression: 46 },
      forbiddenWorks: [],
      deptColor: "#f59e0b",
      flavor: "一颗羞涩地缩在干瘪皮袋后面的小人头，窗口上的贴纸表情每几秒就会在‘温柔笑脸 → 呆滞苦笑 → 阴森怒脸’之间来回变换。",
      tips: [
        "【超经典趣味机制】一定要看准玻璃窗上闪烁的实时表情再推门！",
        "抓准【😊 微笑表情】瞬间进入工作，成功率飙升 +25% 且几乎无伤产满金箱；若是撞在【😡 怒脸】上推门，立刻吃一记重击反咬！",
        "虽然它很少自己跑出来破坏走廊，却极其考验主管与员工的默契眼力。"
      ],
      midEvent: {
        prompt: "你刚举起记事板，玻璃后面那层皱巴巴的皮肤忽然‘嘶啦’拉扯开，在面具后偷偷瞄着你今天有没有按时笑出来。",
        options: [
          { text: "【也对玻璃做个搞笑斗鸡眼鬼脸逗它开心】", effect: "prank", bonusBoxes: 3, spDelta: 6, prankDelta: 5, note: "面具背后的纸人‘噗’地发出类似塑料袋摩擦的憋笑声，乖乖塞出额外三格绿箱！" },
          { text: "【维持标准职业微笑，端正写完心情记录】", stat: "prudence", threshold: 26, bonusBoxes: 2, spDelta: 4, note: "端庄的微笑令害羞脸感到莫大安心。" }
        ]
      },
      breachBoss: null,
      giftId: "gift_shy"
    },

    laetitia: {
      id: "laetitia",
      img: "assets/abnos/laetitia.webp",
      svgBadge: { symbol: "🎀", label: "O-01-67", accent: "#ec4899", glow: "rgba(236,72,153,0.34)" },
      code: "O-01-67",
      name: "蕾蒂希娅",
      enName: "Laetitia",
      risk: "HE",
      unlockDay: 3,
      maxCounter: 2,
      maxBoxes: 17,
      dmgType: "BLACK",
      dmgRange: [6, 11],
      prefs: { instinct: 34, insight: 60, attachment: 82, repression: 24 },
      forbiddenWorks: ["repression"],
      deptColor: "#ec4899",
      flavor: "金发碧眼、抱着黑丝洋伞在玩偶屋里转圈圈的哥特小萝莉。她最喜欢交新朋友并送出亲手包扎的‘小爱心惊喜礼物盒’——唯一的问题是盒子里面住着小蜘蛛。",
      tips: [
        "极度喜爱【沟通】作业！严禁【压迫】这位小公主！",
        "获得她的发饰或礼物后，如果在接下来当天马上跑去给【别的异想体】打工，她会吃醋地让你身上的礼物炸出一只恶心小蜘蛛吓坏别人！记得多来陪她玩一会儿。"
      ],
      midEvent: {
        prompt: "蕾蒂希娅拎着蓬松黑裙摆跑到铁门前，仰起亮晶晶的眼睛递给你一只系着红蝴蝶结的心形小礼盒：‘这是今天唯一的朋友费！要保证先陪人家玩再去找别的坏家伙哦！’",
        options: [
          { text: "【爽快收下发饰并保证今天优先来看她】", stat: "temperance", threshold: 38, bonusBoxes: 5, spDelta: 8, note: "小少女欢呼雀跃着原地转了两圈，收容槽叮咚吐出大量甜美能量！" },
          { text: "【偷偷拿出一颗橘子味硬糖回礼跟她交换巫女小玩笑】", effect: "prank", bonusBoxes: 4, spDelta: 6, prankDelta: 5, note: "她眯起眼睛一口咬碎糖果，悄悄替你消除了部分黑伤余波。" }
        ]
      },
      breachBoss: {
        name: "小巫女的蜘蛛恶作剧暴走体",
        hp: 185, maxHp: 185, dmgType: "BLACK", atk: [15, 22], weakness: "WHITE", specialTurn: 3,
        specialWarn: "🕷 小蜘蛛礼盒全廊引爆倒计时！下回合对所有队员造成黑伤爆破与恐慌！", specialDmg: 30,
        desc: "在走廊里四处乱爬吐丝的巨型礼盒小蜘蛛，带着蕾蒂希娅满满的醋意笑声。"
      },
      giftId: "gift_laetitia"
    },

    galaxy_child: {
      id: "galaxy_child",
      img: "assets/abnos/galaxy_child.webp",
      svgBadge: { symbol: "🌟", label: "O-01-55", accent: "#38bdf8", glow: "rgba(56,189,248,0.36)" },
      code: "O-01-55",
      name: "银河之子",
      enName: "Child of the Galaxy",
      risk: "HE",
      unlockDay: 4,
      maxCounter: 3,
      maxBoxes: 18,
      dmgType: "WHITE",
      dmgRange: [5, 10],
      prefs: { instinct: 68, insight: 62, attachment: 78, repression: 30 },
      forbiddenWorks: ["repression"],
      deptColor: "#38bdf8",
      flavor: "皮肤如夜空般深邃、眨着漫天星光泪眼的小男孩。只要拿到他送出的【发光鹅卵石】，每次走进危险收容室都能感受到如同母亲摇篮曲般的伤口愈合。",
      tips: [
        "【全能辅助趣味个体】高好感状态下能提供极其舒爽的回血回蓝光环！",
        "但千万要注意——当你拿到他的鹅卵石后，如果去给【其他异想体】做太多轮工作却忘了回来看一眼这个爱哭鬼，他的逆卡巴拉计数器会一边抽泣一边直接掉光！"
      ],
      midEvent: {
        prompt: "星海小男孩紧紧抱住你的袖口，指着天顶摄像头小声哭诉：‘……上面的那位大人，也像爸爸一样只顾着看数字，很久不来看我了吗？’",
        options: [
          { text: "【蹲下来摸摸他的星屑头发，让他握住发光鹅卵石放心】", effect: "safe_sp", bonusBoxes: 5, spDelta: 10, note: "柔和的星辉涌入全身，原本生疼的伤痕迅速愈合了大半！" },
          { text: "【教他在地板上用粉笔画出今天在走廊认识的洛琳和米蕾简笔画】", effect: "prank", bonusBoxes: 4, spDelta: 8, prankDelta: 5, angelaTrust: 3, note: "男孩破涕为笑，连监控玻璃后面的屏幕闪烁都似乎软化了一瞬。" }
        ]
      },
      breachBoss: {
        name: "银河之子 · 星辰哭啸风暴",
        hp: 205, maxHp: 205, dmgType: "WHITE", atk: [14, 24], weakness: "BLACK", specialTurn: 3,
        specialWarn: "🌌 鹅卵石碎裂预警！下回合释放全走廊绝望星潮（强力精神打击）！", specialDmg: 34,
        desc: "被彻底抛弃后在宇宙级哭泣里坍缩暴走的星辰孩子，整个扇区都被泪水星云淹没。"
      },
      giftId: "gift_galaxy"
    },

    knight_despair: {
      id: "knight_despair",
      img: "assets/abnos/knight_despair.webp",
      svgBadge: { symbol: "🗡", label: "O-01-73", accent: "#60a5fa", glow: "rgba(96,165,250,0.4)" },
      code: "O-01-73",
      name: "绝望骑士",
      enName: "The Knight of Despair",
      risk: "WAW",
      unlockDay: 5,
      maxCounter: 1,
      maxBoxes: 22,
      dmgType: "BLACK",
      dmgRange: [11, 17],
      prefs: { instinct: 42, insight: 70, attachment: 78, repression: 24 },
      forbiddenWorks: ["repression"],
      deptColor: "#3b82f6",
      flavor: "漂浮在收容室幽蓝微光中落泪的深海少女骑士。她仍渴望保护这层楼里仅存的正义之人，可一旦被她赐福的员工在战斗或工作中倒下——她就会因没能护住任何人的绝望而彻底发狂。",
      tips: [
        "【双刃剑加护】：对绝望骑士完成『沟通』并顺应她的守望时，可为本班一名成员披上减少 25% 伤害的深蓝泪光加护！",
        "但绝不能对她使用『压迫』，且若工作评定为『差』会立刻抽剑斩穿整条走廊。"
      ],
      midEvent: {
        prompt: "绝望骑士缓缓抬起冰凉幽蓝的双眸望向你，周身悬浮的三十六把苍白骑士剑轻轻嗡鸣：‘告诉我，若我把最后的守护丝带系在你或同伴的腕上……你会不会也像过去所有人一样碎在我眼前？’",
        options: [
          { text: "【单膝跪地请求她赐予队伍『绝望骑士的加护』，承诺绝不倒下】", stat: "temperance", threshold: 46, bonusBoxes: 5, blessKnight: true, note: "一缕幽蓝星尘丝带落在了守卫身上（获得绝望骑士加护：本班承伤 -25%！）" },
          { text: "【用冷静的洞察记录剑阵轨迹而不扰动她的悲伤】", stat: "prudence", threshold: 44, bonusBoxes: 4, spDelta: 6, note: "骑士剑静静退回她身侧，收容槽顺利吐出清澈能源。" }
        ]
      },
      breachBoss: {
        name: "绝望骑士 · 三十六苍白剑阵",
        hp: 420, maxHp: 420, dmgType: "PALE", atk: [22, 34], weakness: "BLACK", specialTurn: 2,
        specialWarn: "🗡 三十六道幽蓝泪剑高悬！下回合降下无视护甲的苍白剑雨穿刺！", specialDmg: 42,
        desc: "泪水化作冰冷杀意在走廊穿梭的亡魂骑士。“既然连一个人都保不住，那这世界还有什么存在的必要？”"
      },
      giftId: "gift_despair"
    },

    judgement_bird: {
      id: "judgement_bird",
      img: "assets/abnos/judgement_bird.webp",
      svgBadge: { symbol: "⚖", label: "O-02-62", accent: "#e2e8f0", glow: "rgba(226,232,240,0.35)" },
      code: "O-02-62",
      name: "审判鸟",
      enName: "Judgement Bird",
      risk: "WAW",
      unlockDay: 7,
      maxCounter: 2,
      maxBoxes: 24,
      dmgType: "PALE",
      dmgRange: [12, 19],
      prefs: { instinct: 48, insight: 76, attachment: 52, repression: 46 },
      forbiddenWorks: ["instinct"],
      deptColor: "#cbd5e1",
      flavor: "用发黄绷带缠住双眼、脖颈细长、提着一杆永远向一侧倾斜的金黄天平的怪鸟。与『惩戒鸟』『大鸟』本出自同一片黑森林；一旦三只鸟在同层收容室齐聚，走廊温度就会莫名骤降。",
      tips: [
        "【苍白威胁预警】：即使是 WAW 级，它的普通攻击也是极其危险的苍白伤害（PALE）！请穿好圣宣或绝望套以上护甲入室。",
        "偏好【洞察】与温和校对天平；若与惩戒鸟、大鸟同时在场将触发特殊『黑森林三鸟共鸣』彩蛋！"
      ],
      midEvent: {
        prompt: "瘦长的白鸟侧过缠满绷带的头，它手里那杆永远偏向一侧的古铜天平发出咯吱惨叫，正缓缓对准你的胸口。",
        options: [
          { text: "【以绝对公正与冷静帮它拨正生锈的天平刻度】", stat: "justice", threshold: 52, bonusBoxes: 6, spDelta: -4, note: "铜秤咔哒静止了一秒，它似乎认可了你比这层大多数罪人更坦荡。" },
          { text: "【以老练洞察稳稳避开秤盘垂落阴影完成采集】", stat: "prudence", threshold: 50, bonusBoxes: 5, note: "无形绞绳从头顶三寸掠过，没有伤到你的脖颈。" }
        ]
      },
      breachBoss: {
        name: "审判鸟 · 倾斜死刑天平",
        hp: 460, maxHp: 460, dmgType: "PALE", atk: [24, 38], weakness: "RED", specialTurn: 3,
        specialWarn: "⚖ 天平彻底倾向死亡一侧！下回合对全体施放绞刑台苍白处决！", specialDmg: 46,
        desc: "蒙住双眼的怪鸟自以为在衡量善恶，实则那杆早就被铁锈卡死的天平永远只判有罪。"
      },
      giftId: "gift_justitia"
    },

    silent_orchestra: {
      id: "silent_orchestra",
      img: "assets/abnos/silent_orchestra.webp",
      svgBadge: { symbol: "🎼", label: "T-01-31", accent: "#f8fafc", glow: "rgba(248,250,252,0.4)" },
      code: "T-01-31",
      name: "沉默乐团",
      enName: "The Silent Orchestra",
      risk: "ALEPH",
      unlockDay: 8,
      maxCounter: 2,
      maxBoxes: 34,
      dmgType: "WHITE",
      dmgRange: [15, 23],
      prefs: { instinct: 46, insight: 64, attachment: 62, repression: 66 },
      forbiddenWorks: ["instinct"],
      deptColor: "#e2e8f0",
      flavor: "从废墟交响曲诞生的苍白无面指挥家与乐手阵列。“最美妙的音乐是连呼吸都无法发出的毁灭。”——不论你把它的工作搞砸（差），还是做得过于耀眼惹人注目（优），它都可能擅自拉起第一乐章的帷幕。",
      tips: [
        "【ALEPH 级双极端陷阱】：工作评定必须尽可能控制在稳妥中段，评定过‘差’或过‘优’都会有几率推进乐章倒数！",
        "镇压时它会轮换吸收免疫特定颜色攻击，需多色武器配合并在终章白伤狂奏前强行压制；但回报是全游最强白伤神装『返始 Da Capo』！"
      ],
      midEvent: {
        prompt: "无面指挥家优雅地举起漆黑指挥棒悬在半空。如果这一棒落下，整条走廊的玻璃都会被寂静震碎——你的选择将决定今天奏响的乐章分贝。",
        options: [
          { text: "【以极高自律强行按住乐谱架，只摘取不多不少的【良】等能量】", stat: "temperance", threshold: 62, bonusBoxes: 6, spDelta: -8, note: "指挥棒停在了半空零点五秒，乐手们不满地拉出低沉弦音后退回暗影。" },
          { text: "【听凭黑洞乐章灌耳，强顶理智侵蚀榨干全部 34 箱底槽】", stat: "prudence", threshold: 68, bonusBoxes: 9, failSp: -26, failCounter: -1, note: "惊人的白色音波挤出了耀眼能耗，但鼓膜边缘已经渗出血丝。" }
        ]
      },
      breachBoss: {
        name: "沉默乐团 · 四乐章终焉狂奏",
        hp: 760, maxHp: 760, dmgType: "WHITE", atk: [24, 38], weakness: "RED", specialTurn: 2,
        phaseShift: true,
        specialWarn: "🎼 终章·第四乐章倒数！下一轮全廊爆发灵魂撕裂级白伤音浪并盗取库藏 PE！！", specialDmg: 52,
        desc: "在纯白舞台中央鞠躬致意的无面交响团，“请安安静静地死在你们自己的掌声里吧。”"
      },
      giftId: "gift_da_capo"
    },

    // ===== 增补 8 只高人气原版遗珠异想体 =====
    fairy_festival: {
      id: "fairy_festival",
      img: "assets/abnos/fairy_festival.webp",
      svgBadge: { symbol: "🧚", label: "F-04-83", accent: "#4ade80", glow: "rgba(74,222,128,0.34)" },
      code: "F-04-83",
      name: "精灵盛宴",
      enName: "Fairy Festival",
      risk: "ZAYIN",
      unlockDay: 1,
      maxCounter: 1,
      maxBoxes: 11,
      dmgType: "RED",
      dmgRange: [4, 7],
      prefs: { instinct: 76, insight: 72, attachment: 58, repression: 24 },
      forbiddenWorks: ["repression"],
      deptColor: "#4ade80",
      flavor: "扇动着淡绿薄翼的林间小精灵群，看起来像最温柔的童话妖精。“在你被我们照料期间，可千万不许去别的门前多看一眼哦……否则这口鲜肉就只能我们自己享用了。”",
      tips: [
        "【原版吃醋特质】：只要较好完成工作，精灵会温柔替该员回复 +16 HP 并赋予【精灵照料】祝福。",
        "【绝对禁令】：带着【精灵照料】同一天内再去碰其它异想体，嫉妒的小精灵会立刻钻出啃穿肚皮（-24 红伤）！"
      ],
      midEvent: {
        prompt: "三只淡绿小精灵嘻嘻笑着围着你的袖口打转，悄悄在指尖抹了一小撮亮晶晶的愈合花粉。",
        options: [
          { text: "【乖乖摊开手心任它们拍脸洒粉，并承诺今天不进别家大门】", stat: "temperance", threshold: 26, bonusBoxes: 3, hpDelta: 10, note: "精灵满意地点点头，把今天产箱的甜头都塞进了传输槽！" },
          { text: "【憋笑悄悄把手套塞进兜里多摸两箱能源再撤】", effect: "prank", bonusBoxes: 4, hpDelta: -4, note: "小精灵气呼呼啃了一口你的袖边，但箱子数还是爆棚了。" }
        ]
      },
      breachBoss: null,
      giftId: "gift_wingbeat"
    },

    happy_teddy: {
      id: "happy_teddy",
      img: "assets/abnos/happy_teddy.webp",
      svgBadge: { symbol: "🧸", label: "T-04-06", accent: "#d97706", glow: "rgba(217,119,6,0.32)" },
      code: "T-04-06",
      name: "快乐泰迪",
      enName: "Happy Teddy Bear",
      risk: "HE",
      unlockDay: 3,
      maxCounter: 2,
      maxBoxes: 16,
      dmgType: "WHITE",
      dmgRange: [6, 11],
      prefs: { instinct: 42, insight: 54, attachment: 78, repression: 46 },
      forbiddenWorks: ["instinct"],
      deptColor: "#d97706",
      flavor: "一只挂着绿色缎带、缺了一只耳朵的破旧大泰迪熊。它记忆力好得可怕，也最讨厌被忘掉——所以要是同一个人连着推门进来抱它两次，它一定会开心到把你的肋骨一并抱碎。",
      tips: [
        "【原版禁止连班机制】：每次由‘不同的同事或你’轮流进入【沟通】作业，简直是最乖的 HE 级高产稳神福利房！",
        "【致命抱抱】：绝对禁止同一个人连续两次进去对它工作！第二次连班推门当场必吃 28 点极痛抱摔重创！"
      ],
      midEvent: {
        prompt: "破旧泰迪熊歪过空洞的一只纽扣眼望向你，毛绒双臂微微张开，嘴角缝线仿佛上扬了几分。",
        options: [
          { text: "【记住上一班刚进来过谁！安全拍拍头顶递上一块曲奇后撤离】", stat: "prudence", threshold: 34, bonusBoxes: 4, spDelta: 6, note: "小熊满足地咕噜了一声，下班前多吐出好几颗能量晶格。" },
          { text: "【用镊子轻拽它歪掉的绿领结逗它晃晃脑袋】", effect: "prank", bonusBoxes: 3, spDelta: 4, note: "小熊笨拙地晃了晃脖子，竟没有发脾气反而多产了箱。" }
        ]
      },
      breachBoss: null,
      giftId: "gift_bear_paws"
    },

    snow_queen: {
      id: "snow_queen",
      img: "assets/abnos/snow_queen.webp",
      svgBadge: { symbol: "❄", label: "F-01-37", accent: "#38bdf8", glow: "rgba(56,189,248,0.36)" },
      code: "F-01-37",
      name: "冰雪女王",
      enName: "The Snow Queen",
      risk: "HE",
      unlockDay: 4,
      maxCounter: 1,
      maxBoxes: 17,
      dmgType: "WHITE",
      dmgRange: [7, 13],
      prefs: { instinct: 66, insight: 72, attachment: 58, repression: 22 },
      forbiddenWorks: ["repression"],
      deptColor: "#38bdf8",
      flavor: "身披终冬长袍与冰霜皇冠的孤高剑士。“春天再美又如何，被冰封进我宫殿里的心才永远不会融化。”——如果工作搞砸，被挑中的灵魂会被直接冻进晶莹冰棺；唯有另一名同事提剑推门发起勇气【本能】决斗，方能斩碎冰棺相救！",
      tips: [
        "偏好【洞察】与【本能】，严禁执行【压迫】。一旦作业评价过差，女同事可能当场被冻入冰棺锁死当日出勤！",
        "【浪漫决斗救援】：只要有人被冰棺冻结，随便派另 1 位自由同事选择【本能】进入女王房间决斗，即可破冰救回队友并大赚 +5 PE 与勇气！"
      ],
      midEvent: {
        prompt: "观察室内骤降零下三十度，地面瞬间蔓起冰刺，女王缓缓抬起修长冰刃直指你的咽喉邀请对决。",
        options: [
          { text: "【正面亮出佩刀以勇气接下女王的决斗刺剑！】", stat: "fortitude", threshold: 42, bonusBoxes: 5, hpDelta: -6, note: "冰剑擦肩而过斩断半缕寒丝！女王微微颔首致意让出了满格能源。" },
          { text: "【收剑垂眸轻吻指背上的寒霜，温柔回应冬季的低语】", stat: "prudence", threshold: 46, bonusBoxes: 4, spDelta: 8, note: "女王眼帘下的霜花轻颤一瞬，周围刺骨冰锥瞬间化作温凉飘雪。" }
        ]
      },
      breachBoss: null,
      giftId: "gift_frost_shard"
    },

    big_bad_wolf: {
      id: "big_bad_wolf",
      img: "assets/abnos/big_bad_wolf.webp",
      svgBadge: { symbol: "🐺", label: "F-02-58", accent: "#64748b", glow: "rgba(148,163,184,0.36)" },
      code: "F-02-58",
      name: "大坏狼",
      enName: "Big and Will be Bad Wolf",
      risk: "WAW",
      unlockDay: 5,
      maxCounter: 2,
      maxBoxes: 22,
      dmgType: "RED",
      dmgRange: [11, 18],
      prefs: { instinct: 72, insight: 44, attachment: 62, repression: 52 },
      forbiddenWorks: ["insight"],
      deptColor: "#64748b",
      flavor: "眼角带着一道腥红爪疤、肚子上还留着歪歪扭扭针脚印的黑暗森林恶狼。“要是那该死的红披风又敢路过门口……老子这次连门带她一块啃碎吞下去！”",
      tips: [
        "【狼帽宿敌共振】：只要设施里同时存在【小红帽雇佣兵】，一方计数器下滑或暴走必然刺激另一方同时失控！",
        "【免单宿敌强援】：一旦大坏狼破笼出逃到走廊战场，直接点战场上方的‘🐺 雇佣小红帽’，她会免费不收 PE 直接冲锋撕咬它双倍伤害！"
      ],
      midEvent: {
        prompt: "黑毛大狼忽然压低脊背对着通风道发出一声沉闷低吼，肚子里的暗光仿佛还能吞进一整支小队。",
        options: [
          { text: "【扔进一大块带血生肉并敲击钢壁稳住这头大野狼】", stat: "fortitude", threshold: 52, bonusBoxes: 5, hpDelta: -8, note: "大坏狼哼唧着嚼碎生肉趴了回去，总算打消了顺着管道冲出去找小红帽单挑的念头。" },
          { text: "【趁它翻肚皮打盹偷偷从狼尾边摸走多余能量箱】", stat: "justice", threshold: 50, bonusBoxes: 6, failHp: -22, failCounter: -1, note: "你险之又险在狼牙合拢前缩回手指，大赚一笔外快！" }
        ]
      },
      breachBoss: {
        name: "暴走狼噬 · 黑林恶狼本尊",
        hp: 340, maxHp: 340, dmgType: "RED", atk: [22, 34], weakness: "WHITE", specialTurn: 2,
        specialWarn: "🐺 恶狼饥吼！下回合张开深渊巨口吞噬噬咬重创前排（快用小红帽零费撕咬或集火压制！）", specialDmg: 42,
        desc: "浑身竖起钢针般黑毛在走廊横冲直撞的巨狼——如果小红帽在场，走廊必成血肉绞杀场！"
      },
      giftId: "gift_cobalt_scar"
    },

    king_of_greed: {
      id: "king_of_greed",
      img: "assets/abnos/king_of_greed.webp",
      svgBadge: { symbol: "👑", label: "O-01-64", accent: "#eab308", glow: "rgba(234,179,8,0.4)" },
      code: "O-01-64",
      name: "贪婪国王",
      enName: "The King of Greed",
      risk: "WAW",
      unlockDay: 6,
      maxCounter: 2,
      maxBoxes: 24,
      dmgType: "RED",
      dmgRange: [12, 19],
      prefs: { instinct: 80, insight: 46, attachment: 44, repression: 48 },
      forbiddenWorks: ["attachment"],
      deptColor: "#eab308",
      flavor: "沉睡在克里姆特拼贴黄金巨琥珀里的黑皮金发魔法少女——曾经守护幸福的愿望发了酵，腐烂成了无底洞般的吞噬食欲。“还要更多……闪闪发光的、温热的、甜滋滋的一切全部都给我吞进来！”",
      tips: [
        "【魔法少女三巨头共振】：同时拥有【憎恶女王】【绝望骑士】【贪婪国王】且安分在室，每日清晨将触发神秘光之共振滋养全队！",
        "除了【本能】之外的工作都极其敷衍，且一旦出逃将化作巨大滚金裂口护盾向前方疯狂冲锋！"
      ],
      midEvent: {
        prompt: "金色琥珀表面忽然浮出裂痕，里面的人影慵懒睁开金眸向你伸出佩戴重戒的手掌索要供奉。",
        options: [
          { text: "【以最强本能稳住贪婪节奏，不喂过头也不让它饥饿】", stat: "fortitude", threshold: 52, bonusBoxes: 6, hpDelta: -6, note: "金色晶体重新闭合沉睡，高纯度金辉能源溢满收集箱。" },
          { text: "【掏出一枚亮片纸假装黄金丢进托盘糊弄过去趁乱抢箱】", stat: "temperance", threshold: 56, bonusBoxes: 7, failCounter: -1, failHp: -20, note: "等它嚼碎纸片反应过来时，收容室已经完成结算关门了！" }
        ]
      },
      breachBoss: {
        name: "贪婪国王 · 琥珀暴走滚球态",
        hp: 380, maxHp: 380, dmgType: "RED", atk: [24, 36], weakness: "PALE", specialTurn: 2, shield: 110,
        specialWarn: "👑 黄金吞噬滚冲！下回合展开重度护盾并对全体撞出毁灭红伤碾压！", specialDmg: 44,
        desc: "张开布满利齿的金箔巨口沿着长廊无情横扫碾压的堕落魔法少女。"
      },
      giftId: "gift_gold_rush"
    },

    army_in_black: {
      id: "army_in_black",
      img: "assets/abnos/army_in_black.webp",
      svgBadge: { symbol: "💗", label: "D-01-106", accent: "#f472b6", glow: "rgba(244,114,182,0.42)" },
      code: "D-01-106",
      name: "粉红军团",
      enName: "Army in Black",
      risk: "ZAYIN",
      trueRisk: "ALEPH",
      unlockDay: 5,
      maxCounter: 3,
      maxBoxes: 26,
      dmgType: "BLACK",
      dmgRange: [13, 21],
      prefs: { instinct: 62, insight: 64, attachment: 68, repression: 42 },
      forbiddenWorks: ["repression"],
      deptColor: "#f472b6",
      flavor: "收容铭牌写着最温驯的 ZAYIN 级，门内飘着四只粉嫩敬礼的小爱心娃娃——可那过于齐整甜腻的笑容背后，总让人莫名觉得哪里不对劲。",
      tips: [
        "【ZAYIN 级欺诈犯】：它的实际威力与爆箱全部是真 **ALEPH** 级（最多 26 箱且自带顶级粉红枪械《Pink》）！",
        "一旦同一班次里有任何员工死亡、疯癫或者别的怪物越狱，粉红军团计数器都会偷偷下跌！归零后化身全图粉红自爆煞星！"
      ],
      midEvent: {
        prompt: "收容室内的粉红小士兵排成一列朝你敬了个歪歪扭扭的可爱军礼，可身后的影子却漆黑扭曲得极不自然。",
        options: [
          { text: "【以绝对自律装作什么都没发现，温柔回敬一个标准军礼】", stat: "temperance", threshold: 56, bonusBoxes: 6, note: "粉色小人高兴地蹦了蹦，收住了露出漆黑尖牙的冲动。" },
          { text: "【冷静压住枪套，悄悄读取那颗粉红气泡背后真实的 ALEPH 黑箱读数】", stat: "prudence", threshold: 60, bonusBoxes: 8, failCounter: -1, failSp: -22, note: "整箱高达 26 格上限级高浓 PE 被你不动声色提了出来！" }
        ]
      },
      breachBoss: {
        name: "粉红军团（真实面貌：黑化自爆兵团）",
        hp: 460, maxHp: 460, dmgType: "BLACK", atk: [26, 40], weakness: "RED", specialTurn: 2,
        specialWarn: "💣 粉红心形核弹就位！下回合引爆全部四分体对全场造成毁灭黑伤与白伤！", specialDmg: 48,
        desc: "扯掉甜美粉色外壳后露出的终焉黑色特战队，“要爱惜每一个生命哦，砰——！”"
      },
      giftId: "gift_pink"
    },

    blue_star: {
      id: "blue_star",
      img: "assets/abnos/blue_star.webp",
      svgBadge: { symbol: "💙", label: "O-03-93", accent: "#38bdf8", glow: "rgba(56,189,248,0.48)" },
      code: "O-03-93",
      name: "碧蓝新星",
      enName: "Blue Star",
      risk: "ALEPH",
      unlockDay: 8,
      maxCounter: 2,
      maxBoxes: 28,
      dmgType: "WHITE",
      dmgRange: [15, 24],
      prefs: { instinct: 42, insight: 72, attachment: 64, repression: 60 },
      forbiddenWorks: ["instinct"],
      deptColor: "#38bdf8",
      flavor: "数十条惨白僵硬的人类双腿交叠着把一颗发光的苍蓝心脏托在中央。那是宇宙的召唤，也是信仰的坟墓——凡是不够清醒纯粹的人推开这扇门，只会甘之如饴地把自己的双腿献进中心漩涡。",
      tips: [
        "【硬核 ALEPH 信仰门槛】：推门员工的【自律 < 50】或【谨慎 < 48】，门一开就会当场遭到宇宙强引力轰击 -28 白伤并扣计数器！",
        "出逃后全廊都会响起圣歌，每回合向全场辐射无视护盾的白伤脉冲！"
      ],
      midEvent: {
        prompt: "中央那颗深邃的苍蓝心脏仿佛发出了超越人类声带的柔和赞美诗，四周苍白大腿微微抽搐着让出通路。",
        options: [
          { text: "【以 V 级极高谨慎切断多余杂念，凝视星心完成高产洞察】", stat: "prudence", threshold: 62, bonusBoxes: 8, spDelta: -6, note: "苍蓝脉冲从你的耳边擦肩而过，海量能源顺利封存进盒中。" },
          { text: "【稳如磐石的自律护持本心，压住白光狂涌强夺超额箱】", stat: "temperance", threshold: 66, bonusBoxes: 9, failSp: -30, failCounter: -1, note: "差点被吸进那片深蓝，好在意志足够坚韧拖回来了满盒 PE！" }
        ]
      },
      breachBoss: {
        name: "碧蓝新星 · 全图引力圣歌",
        hp: 580, maxHp: 580, dmgType: "WHITE", atk: [25, 39], weakness: "RED", specialTurn: 2,
        specialWarn: "💙 圣星脉动暴击！下回合全廊无差别爆发海量精神摧毁白伤脉冲！！", specialDmg: 50,
        desc: "在走廊中央绽放出冰冷苍蓝光环、呼唤所有灵魂融入其中的圣徒集合体。"
      },
      giftId: "gift_sound_star"
    },

    melting_love: {
      id: "melting_love",
      img: "assets/abnos/melting_love.webp",
      svgBadge: { symbol: "🫧", label: "D-03-109", accent: "#fb7185", glow: "rgba(251,113,133,0.44)" },
      code: "D-03-109",
      name: "溶爱",
      enName: "Melting Love",
      risk: "ALEPH",
      unlockDay: 9,
      maxCounter: 2,
      maxBoxes: 30,
      dmgType: "BLACK",
      dmgRange: [14, 22],
      prefs: { instinct: 46, insight: 58, attachment: 78, repression: 40 },
      forbiddenWorks: ["repression"],
      deptColor: "#fb7185",
      flavor: "通体如鲜红果冻凝胶般闪烁光泽的粘液少女。“只要和我贴贴在一起，我们就能变成世上最亲密无间的一个整体了对不对～”——千万别在她给你身上粘了亮晶晶的红粘液心形印记后，跑去茶水间或走廊凑热闹！",
      tips: [
        "【原版传染病源机制】：对它执行完美【沟通】可获高产 30 箱及护体黏膜（战时大幅加防），但员工会被标为【粘液携带者】！",
        "【绝对隔离】：带着【粘液携带者】状态再去【茶水间】或找【其他同僚私人互动】，当场引发全队粘液传染大爆炸（掉全员 SP 并随机啃血）！"
      ],
      midEvent: {
        prompt: "凝胶少女扑到防爆玻璃前留下一个湿润透红的小手印，声音甜腻得让人毛骨悚然：‘亲亲我好不好呀？’",
        options: [
          { text: "【以极高自律隔着检测手套柔声安抚回应（做好粘液隔离准备）】", stat: "temperance", threshold: 62, bonusBoxes: 8, spDelta: -6, note: "少女心满意足地吐出大片璀璨结晶能量箱。" },
          { text: "【借谨慎工具箱迅速抽取溢出红液样品即刻反锁铁门】", stat: "prudence", threshold: 66, bonusBoxes: 9, failHp: -22, failCounter: -1, note: "在红液涌上鞋面之前成功拉响隔离闸锁死收容！" }
        ]
      },
      breachBoss: {
        name: "溶爱 · 沸腾凝胶吞噬体",
        hp: 620, maxHp: 620, dmgType: "BLACK", atk: [26, 40], weakness: "WHITE", specialTurn: 2,
        specialWarn: "🫧 粘液海啸倾泻！下回合将泼出全场腐蚀黑伤酸性黏浆并狂吸自愈！", specialDmg: 46,
        desc: "在走廊里滚涌沸腾着、试图将一切活物融化成同类的绯红凝胶海。"
      },
      giftId: "gift_adoration"
    }
  };

  // 12 日完整深层战役编年配置（贴合原作 50 天日历：Shift 1..12 对应公司总第 39 日 → 第 50 日终局收敛；Day 51+ 为无尽深渊）
  function getCorpDay(shiftDay) {
    return 38 + Math.max(1, Number(shiftDay) || 1);
  }

  const DAYS_CONFIG = {
    1: {
      day: 1, corpDay: 39, title: "Day 39 · 第一班：替补点名与控制部残局",
      department: "控制部 (Malkuth)", deptHead: "malkuth",
      quota: 16, ordeal: null, ordealName: "入职演练（第 39 日晨间替补点名，警惕焦化少女）",
      unlocks: ["one_sin", "scorched_girl"],
      scene: SCENES.checkin,
      briefQuote: "控制部新人，别把记事本弄脏了！都熬到第 39 天了，只要盯紧门后数字，这最后十几天大家一定能一起挺过去！"
    },
    2: {
      day: 2, corpDay: 40, title: "Day 40 · 第二班：火柴味与白鸟的玩笑",
      department: "情报部 (Yesod)", deptHead: "yesod",
      quota: 22, ordeal: "dawn_green", ordealName: "⚠ 中班异常：【黎明降临 · 疑问】",
      unlocks: ["punishing_bird"],
      scene: SCENES.terminal,
      briefQuote: "第 39 天活下来不代表你有天赋，只是概率还没轮到你。今天第 40 天，情报部要求每一箱都有明确风险登记。"
    },
    3: {
      day: 3, corpDay: 41, title: "Day 41 · 第三班：第一次鲜血与熔毁警报",
      department: "培训部 / 安保交界 (Hod & Netzach)", deptHead: "hod",
      quota: 28, ordeal: "dawn_crimson", ordealName: "🔥 收班必发：【深红黎明 · 狂躁小丑】+ 熔毁危机",
      unlocks: [],
      scene: SCENES.mireilleNight,
      briefQuote: "求求你们……一定要注意看培训手册！我真的调了很多镇定药在里面……不要再减员了啊……"
    },
    4: {
      day: 4, corpDay: 42, title: "Day 42 · 第四班：黑白葬蝶与魔鬼的弹道",
      department: "安保部 (Netzach)", deptHead: "netzach",
      quota: 36, ordeal: "noon_violet", ordealName: "⚠ 午间异常：黑白蝶暴走征兆",
      unlocks: ["funeral_butterflies", "magic_bullet"],
      scene: SCENES.vestibule,
      briefQuote: "……啊，还活着啊。都第四十二天了，塞莉娅刚洗出几套 HE 装备，撑得住的话自己去套上。"
    },
    5: {
      day: 5, corpDay: 43, title: "Day 43 · 第五班：第七颗子弹留给谁",
      department: "中央本部 (Tiphereth)", deptHead: "tiphereth",
      quota: 44, ordeal: "noon_green", ordealName: "⚙ 【正午试炼 · 绿之清道夫阵列】+ 魔弹误伤危机",
      unlocks: [],
      scene: SCENES.fitting,
      briefQuote: "欢迎来到中央本部。上层那几个家伙总爱在走廊里掉眼泪，可这里连尸水都必须按两倍标准擦干。"
    },
    6: {
      day: 6, corpDay: 44, title: "Day 44 · 第六班：少女的眼泪与红雾之怒",
      department: "惩戒部 (Gebura)", deptHead: "gebura",
      quota: 54, ordeal: "noon_crimson", ordealName: "🔥 【憎恶少女歇斯底里】+ 惩戒部高压练兵",
      unlocks: ["queen_of_hatred"],
      scene: SCENES.corridor,
      briefQuote: "想带着那几个姑娘全须全尾地冲过最后几天？站起来，把你的武器捅进怪物咽喉里！"
    },
    7: {
      day: 7, corpDay: 45, title: "Day 45 · 第七班：黑森林熄灯夜",
      department: "福利部 (Chesed)", deptHead: "chesed",
      quota: 64, ordeal: "dusk_amber", ordealName: "🕯 【第四十五日大停电 · 死守隔离闸】生死分水岭",
      unlocks: ["big_bird"],
      scene: SCENES.cell,
      briefQuote: "喝口热咖啡暖暖胃吧。明天就是第 46 日构筑门槛了，今晚停电时上面会不会给这条走廊供电……全看你表现咯。"
    },
    8: {
      day: 8, corpDay: 46, title: "Day 46 · 第八班：构筑开启与调律者茶香",
      department: "研发提取部 (Binah)", deptHead: "binah",
      quota: 74, ordeal: "dusk_crimson", ordealName: "☠ 【血色黄昏 · 红色修道士狂潮】",
      unlocks: [],
      scene: SCENES.vestibule,
      briefQuote: "第四十六日——终幕的第一道门槛。就像明明知道水壶已经见底，还偏要伸手接最后那半滴茶水的蝼蚁。"
    },
    9: {
      day: 9, corpDay: 47, title: "Day 47 · 第九班：停滞的表针与苍白先驱",
      department: "记录部 (Hokma)", deptHead: "hokma",
      quota: 84, ordeal: "midnight_prep", ordealName: "☀ 【苍白降临 · 白翼先驱使徒】",
      unlocks: ["whitenight_echo"],
      scene: SCENES.outerGate || SCENES.gate,
      briefQuote: "我们已经把同样的这一周目重演了太多太多次。只剩最后三天——你想把名单带去门外，还是烧给光之种？"
    },
    10: {
      day: 10, corpDay: 48, title: "Day 48 · 第十班：构筑裂隙与深渊试金石",
      department: "记录 & 提取联防中枢 (Hokma & Binah)", deptHead: "hokma",
      quota: 90, ordeal: "dusk_crimson", ordealName: "⚔ 【中枢封锁清道 · 双斧修道士与先驱残响】",
      unlocks: [],
      scene: SCENES.corridor,
      briefQuote: "第四十八日，距离真正的第 50 日收敛只剩两步。把军械库的 ALEPH 唯一神兵分给最合适的人。"
    },
    11: {
      day: 11, corpDay: 49, title: "Day 49 · 第十一班：绿色午夜前夜大考",
      department: "构筑部边缘外廊 (Kether Frontline)", deptHead: "binah",
      quota: 98, ordeal: "midnight_green", ordealName: "🟢 【绿色午夜 · 恒星正电子肃清矩阵】",
      unlocks: [],
      scene: SCENES.terminal,
      briefQuote: "欢迎来到第 49 日的构筑外廊。只要挺过今天绿色午夜的死光横扫，明天就是见证一切终结的第 50 日！"
    },
    12: {
      day: 12, corpDay: 50, title: "Day 50 · 终章：第 50 日光之种与白夜完全体",
      department: "总控中枢 · 第50日终局 (Angela)", deptHead: "angela",
      quota: 108, ordeal: "final_whitenight", ordealName: "👑 终极决战：【白夜降临完全体 ＋ 十二使徒圣壁】",
      unlocks: [],
      scene: SCENES.gate,
      briefQuote: "一切剧本已经推进至第五十日正午。用活着的人、流尽的血与不肯低头的 E.G.O，亲自把光之种拉出地狱吧。"
    }
  };

  // 九大部门轮岗当班专属增益（让第 1~12 班每次轮换部门都产生真实玩法变化）
  const DEPT_PERKS = {
    malkuth: { name: "控制部 · 严谨调度", workPeBonus: 1, desc: "今日所有成功收容作业额外产出 +1 PE-BOX" },
    yesod: { name: "情报部 · 解析权限", codexDiscount: 2, workSuccessBonus: 4, desc: "档案解密仅需 4 PE，全员作业成功率 +4%" },
    hod: { name: "培训部 · 实战教案", statExpBonus: 1, desc: "每次收容作业与特训额外多成长 +1 点属性" },
    netzach: { name: "安保部 · 医务站护持", postWorkHeal: 3, desc: "每次完成收容作业且生还，额外回复 +3 HP / +3 SP" },
    tiphereth: { name: "中央本部 · 稳压中枢", meltLimit: 3, desc: "中枢减震：逆卡巴拉熔毁需蓄满 3 格才触发警报" },
    gebura: { name: "惩戒部 · 红雾战意", combatDmgMult: 1.12, desc: "镇压全员输出伤害 +12%" },
    chesed: { name: "福利部 · 咖啡配给券", supplyDiscount: 3, desc: "军需补给站与同事礼物全品立减 3 PE" },
    binah: { name: "提取部 · 奇点铸造", egoCraftMult: 0.85, desc: "E.G.O 兵器与护衣提取铸造享 85 折" },
    hokma: { name: "记录部 · 时之定力", spRegenTurn: 3, trustBonus: 1, desc: "战时每轮全员回稳 +3 SP，【优】评工作额外 +1 信赖" },
    angela: { name: "总控中枢 · 光之种终局", combatDmgMult: 1.10, postWorkHeal: 4, desc: "全员伤害 +10%，每次作业后稳回 +4 HP / +4 SP" }
  };

  function getDepartmentPerk(deptHead) {
    return DEPT_PERKS[deptHead] || DEPT_PERKS.malkuth;
  }

  function getDayConfig(day) {
    if (DAYS_CONFIG[day]) return DAYS_CONFIG[day];
    const extraRound = Math.max(1, day - 12);
    const corpDay = getCorpDay(day);
    const rotOrdeals = ["midnight_green", "midnight_prep", "dusk_crimson", "dusk_amber"];
    const rotHeads = ["gebura", "binah", "hokma", "chesed", "yesod"];
    const head = rotHeads[(day - 1) % rotHeads.length];
    return {
      day,
      corpDay,
      title: `Day ${corpDay} · 无限深渊轮班（第 +${extraRound} 巡回）`,
      department: `构筑外延深井 (${head.toUpperCase()})`,
      deptHead: head,
      quota: 118 + extraRound * 14,
      ordeal: rotOrdeals[(day - 1) % rotOrdeals.length],
      ordealName: `♾ 无限模式高压考验 · ${day % 2 === 0 ? "白夜/午夜混合清剿" : "午夜激光与异端浪潮"}`,
      unlocks: [],
      scene: SCENES.gate,
      briefQuote: `第 ${corpDay} 次清晨到来。所有收容单元与无尽深渊都在注视这支传奇小组能扛住多少轮疯狂轮回。`
    };
  }

  // 各类考验 & 紧急入侵怪物库
  const ORDEAL_BOSSES = {
    dawn_green: {
      id: "dawn_green", name: "绿色黎明 · 疑问机器人群", dmgType: "RED", risk: "TETH",
      hp: 105, maxHp: 105, atk: [11, 18], weakness: "RED", specialTurn: 3,
      specialWarn: "🤖 链锯核心即将超频！下回合对前排造成重度切割。", specialDmg: 26,
      desc: "从下水道焊接爬出的失控机械残骸，“我们为何而生？只有不停切开肉体才能听见回答。”"
    },
    dawn_crimson: {
      id: "dawn_crimson", name: "深红黎明 · 狂躁马戏小丑群", dmgType: "WHITE", risk: "TETH",
      hp: 135, maxHp: 135, atk: [13, 20], weakness: "WHITE", specialTurn: 2,
      specialWarn: "🤡 警告！深红小丑正在撬动附近收容室电源线，不立刻压制就会引爆【焦化少女】！", specialDmg: 28,
      desc: "一边把五彩手雷抛上天空一边怪笑的矮小疯子，专门袭击各部门最脆弱的电闸。"
    },
    noon_violet: {
      id: "noon_violet", name: "紫罗兰正午 · 理解石碑阵", dmgType: "BLACK", risk: "HE",
      hp: 210, maxHp: 210, atk: [17, 25], weakness: "BLACK", specialTurn: 3,
      specialWarn: "🗿 天花板降下巨大的紫晶尖碑，即将在走廊正中垂直砸落轰击全员！", specialDmg: 36,
      desc: "带着不可名状低语从虚空直接砸穿电梯井的重型石碑。"
    },
    noon_green: {
      id: "noon_green", name: "绿之正午 · 清道夫肃清机甲", dmgType: "RED", risk: "HE",
      hp: 260, maxHp: 260, atk: [20, 30], weakness: "BLACK", specialTurn: 3,
      specialWarn: "🔫 高能穿甲散弹枪管正在预热！前排无重甲支撑会被当场打成筛子。", specialDmg: 42,
      desc: "双管高射速激光机甲，“一切低等智慧样本均视为污染，现在执行清场。”"
    },
    noon_crimson: {
      id: "noon_crimson", name: "猩红正午 · 和谐血肉肉团", dmgType: "RED", risk: "WAW",
      hp: 320, maxHp: 320, atk: [22, 33], weakness: "WHITE", specialTurn: 2,
      specialWarn: "🩸 肉山撕开腹部裂口，即将把最脆弱的那名队员卷入消化液中！", specialDmg: 45,
      desc: "在狂热祷告中不断滚动增殖的恐怖血袋团块，一旦压垮就会分裂出更多小丑。"
    },
    dusk_amber: {
      id: "dusk_amber", name: "琥珀黄昏 · 饕餮食道巨虫", dmgType: "RED", risk: "WAW",
      hp: 400, maxHp: 400, atk: [25, 37], weakness: "WHITE", specialTurn: 3,
      specialWarn: "🪱 整条通道地板剧烈震颤！巨虫钻地冲撞即将连同隔离闸门一并撞穿！", specialDmg: 52,
      desc: "比地铁车厢还粗的橙黄色蠕动怪物，把钢板当成饼干一样嚼碎吞咽。"
    },
    dusk_crimson: {
      id: "dusk_crimson", name: "深红黄昏 · 双斧处刑修道士", dmgType: "RED", risk: "WAW",
      hp: 470, maxHp: 470, atk: [27, 40], weakness: "BLACK", specialTurn: 2,
      specialWarn: "🪓 重斧修道士高举染血巨镰，准备斩向血线危险者完成处刑！", specialDmg: 58,
      desc: "身披血衣狂笑的巨人，“来啊，用你们滚烫的血来给这台枯燥机器上油！”"
    },
    midnight_prep: {
      id: "midnight_prep", name: "苍白降临 · 白翼先驱使徒", dmgType: "PALE", risk: "ALEPH",
      hp: 540, maxHp: 540, atk: [28, 42], weakness: "BLACK", specialTurn: 3,
      specialWarn: "🕊 苍白圣剑悬空凝成十二道，即将贯穿全体员工的灵魂存在！", specialDmg: 52,
      desc: "戴着纯白鸟嘴面具、手握巨型白镰的狂信使徒，每一击都在按百分比剪断命脉。"
    },
    midnight_green: {
      id: "midnight_green", name: "绿色午夜 · 正电子恒星肃清矩阵", dmgType: "RED", risk: "ALEPH",
      hp: 780, maxHp: 780, atk: [30, 45], weakness: "PALE", specialTurn: 3,
      shieldEvery: 3,
      specialWarn: "🟢 四门超频高能死光正在聚能！下回合 360° 扫射全廊并在外壳覆上高能护盾！", specialDmg: 62,
      desc: "从主电梯井核心升起的巨型绿色方尖碑激光台，“为了抵达更高层级的理解，一切脆弱有机体均需汽化。”"
    },
    whitenight_apostle: {
      id: "whitenight_apostle", name: "白夜护卫 · 持镰圣约使徒", dmgType: "PALE", risk: "WAW",
      hp: 340, maxHp: 340, atk: [24, 34], weakness: "RED", specialTurn: 3,
      specialWarn: "⚔ 持镰使徒正在替白夜祈祷蓄力护主斩！", specialDmg: 38,
      desc: "听从第十二声钟响召唤现身的无瞳圣约狂热侍从，紧随白夜左右挡下致命输出。"
    }
  };

  // 员工 Ⅰ→Ⅴ 阶位晋升门槛与“原版核心抑制共鸣”天赋体系
  const PROMOTION_TIERS = {
    1: {
      grade: 1, roman: "Ⅰ", title: "新入职耗材", reqAvg: 0,
      sephirot: null, perkName: "初始工牌", perkDesc: "还没有弄明白自己为什么会签下这份合同。"
    },
    2: {
      grade: 2, roman: "Ⅱ", title: "控制部 · 二级幸存者", reqAvg: 28,
      sephirot: "malkuth",
      perkName: "挺立的意志（Malkuth 核心共鸣）",
      perkDesc: "生命上限 +10 · 勇气 +3；每班首次承受本该归零的致命打击时死战不退（锁死 1 点生命保底不死）！"
    },
    3: {
      grade: 3, roman: "Ⅲ", title: "深层察觉 · 三级专员", reqAvg: 42,
      sephirot: "hod",
      perkName: "血泪下的善意（Yesod & Hod 双核共鸣）",
      perkDesc: "精神上限 +12 · 谨慎/自律 +3；全队工作基础成功率 +6%，且每场镇压战开场回稳 8 SP！"
    },
    4: {
      grade: 4, roman: "Ⅳ", title: "猩红队长 · 不屈护卫者", reqAvg: 56,
      sephirot: "gebura",
      perkName: "殷红之韧（Netzach & Gebura 传承）",
      perkDesc: "HP/SP 上限 +12 · 全员 E.G.O 武器伤害 +22% · 全体存活女同事专长战技威力大幅进化！"
    },
    5: {
      grade: 5, roman: "Ⅴ", title: "光之种先驱 · 破晓者", reqAvg: 72,
      sephirot: "hokma",
      perkName: "破晓之种（Binah & Hokma 终极觉醒）",
      perkDesc: "全属性 +5 · 全队受白/黑/苍白伤害额外降低 20% · 第 50 日终极白夜可触发完美逆转判定！"
    }
  };

  function getAttrRank(val) {
    if (val >= 75) return { num: 5, roman: "Ⅴ", label: "极" };
    if (val >= 58) return { num: 4, roman: "Ⅳ", label: "高" };
    if (val >= 42) return { num: 3, roman: "Ⅲ", label: "中" };
    if (val >= 28) return { num: 2, roman: "Ⅱ", label: "低" };
    return { num: 1, roman: "Ⅰ", label: "初" };
  }

  function getAgentGrade(attrs) {
    const avg = (attrs.fortitude + attrs.prudence + attrs.temperance + attrs.justice) / 4;
    if (avg >= 72) return { num: 5, roman: "Ⅴ", avg: Math.round(avg) };
    if (avg >= 56) return { num: 4, roman: "Ⅳ", avg: Math.round(avg) };
    if (avg >= 42) return { num: 3, roman: "Ⅲ", avg: Math.round(avg) };
    if (avg >= 28) return { num: 2, roman: "Ⅱ", avg: Math.round(avg) };
    return { num: 1, roman: "Ⅰ", avg: Math.round(avg) };
  }

  // 工具型异想体（高风险双刃剑，突破单调运营循环）
  const TOOL_ABNORMALITIES = {
    tool_heart: {
      id: "tool_heart",
      code: "T-09-77",
      name: "渴望之心",
      risk: "TETH",
      unlockDay: 2,
      img: "assets/abnos/tool_heart.webp",
      effectSummary: "立刻进入【热血澎湃】：本班所有攻击伤害 +30% 且临时生命上限 +20。",
      curseSummary: "⚠ 脑叶铁律：借走这颗悸动的心后，若收班时今日竟未打过任何镇压血战，心脏会在你胸腔内反噬绞碎（-30 HP）！",
      flavor: "一只脱离躯干却仍砰砰剧烈跳动的深红心包组织。它渴求暴力、冲突与毫无保留的燃烧。"
    },
    tool_iron_maiden: {
      id: "tool_iron_maiden",
      code: "T-09-85",
      name: "我们可以改变一切",
      risk: "ZAYIN",
      unlockDay: 4,
      img: "assets/abnos/tool_iron_maiden.webp",
      effectSummary: "拉下铁柜闸门强行榨出【+14 PE-BOX】与当前配额进度 +10，瞬间渡过缺电危机！",
      curseSummary: "☠ 残酷代价：伴随金属棺盖合拢后的沉闷碾压声，本人精神狂降 -12 SP，全队存活同伴因冷血压榨对你的好感各 -8！",
      flavor: "外观漆成滑稽的明亮铁箱，门缝正不断往外渗着甜腻得作呕的绿色能源原浆。"
    },
    tool_adjustment: {
      id: "tool_adjustment",
      code: "T-09-97",
      name: "行为矫正仪",
      risk: "TETH",
      unlockDay: 6,
      img: "assets/abnos/tool_adjustment.webp",
      effectSummary: "强行电击重塑大脑皮层：立刻恢复 +32 SP 并永久提升【正义 +3】！",
      curseSummary: "⚡ 副作用：神经灼烧会扣除 10 点当前 HP，让你浑身麻痹发抖半小时。",
      flavor: "像极了古老理发店里用来套头的黄铜银环装置，只是上面连着四万伏高压电容。"
    },
    tool_portrait: {
      id: "tool_portrait",
      code: "O-09-91",
      name: "异界肖像",
      risk: "HE",
      unlockDay: 5,
      img: "assets/abnos/tool_portrait.webp",
      svgBadge: { symbol: "🖼", label: "O-09-91", accent: "#a855f7", glow: "rgba(168,85,247,0.34)" },
      effectSummary: "替身受过：今日战斗全队激活【损伤分摊护幕】，所有单次猛击伤害削减 22% 均摊防秒杀！",
      curseSummary: "🩸 代价：画布每次替你吞下苦痛都会回敬精神反噬（启用立刻消耗 6 SP）。",
      flavor: "一幅用干涸颜料画出的陌生人自画像——看着画框时，会觉得它正替你承受着什么。"
    },
    tool_shelter: {
      id: "tool_shelter",
      code: "T-09-82",
      name: "3月27日的避难所",
      risk: "HE",
      unlockDay: 8,
      img: "assets/abnos/tool_shelter.webp",
      svgBadge: { symbol: "🛡", label: "T-09-82", accent: "#38bdf8", glow: "rgba(56,189,248,0.34)" },
      effectSummary: "缩进最安全的旧世铁盒：全队瞬间恢复 +18 HP / +20 SP 并获得高抗喘息！",
      curseSummary: "⚠ 脑叶铁律：待在绝对安全的盒子里越久，外面就有随机 2 间收容室计数器直接 -1（慎防引爆连环出逃）！",
      flavor: "“外面的世界正在毁灭……可只要闭上铁门，这里面就是永恒安全的三月二十七日。”"
    }
  };

  // 每日部门部长悬赏委任（增强每日策略选择与 PE/信任产出多样性）
  const DEPARTMENT_BOUNTIES = [
    { id: "bounty_no_poor", title: "🎯 情报部零差评考核", desc: "今日所有收容作业保持零【差】评完成至少 3 轮工作", target: 3, kind: "good_works", rewardPe: 14, rewardTrust: 4 },
    { id: "bounty_calm_melt", title: "🚨 控制部灭火先锋", desc: "在红灯警报逾期爆雷前，亲手抢救处理至少 2 次熔毁亮灯", target: 2, kind: "melts_cleared", rewardPe: 15, rewardTrust: 4 },
    { id: "bounty_patrol_team", title: "☕ 安保部团队凝聚抽查", desc: "在巡检或私人通道累计和队友/安吉拉完成 3 次真实互动", target: 3, kind: "social_and_patrol", rewardPe: 12, rewardTrust: 3 },
    { id: "bounty_high_risk", title: "⚔ 惩戒部高危胆识奖章", desc: "迎难而上完成至少 2 次 HE / WAW / ALEPH 级高危收容室工作", target: 2, kind: "high_risk_works", rewardPe: 16, rewardTrust: 5 },
    { id: "bounty_craft_up", title: "🔧 军械库武装实装日", desc: "在今日进行至少 1 次 E.G.O 提取锻造或战备特训消费", target: 1, kind: "armory_spend", rewardPe: 12, rewardTrust: 3 }
  ];

  // 战地军需补给与生活送礼专柜（解决后期 PE-BOX 溢出并深化 NPC 活人感）
  const SUPPLY_SHOP_ITEMS = [
    { id: "sup_ampoule", kind: "tool", name: "💉 禁断再生安瓿 (+1)", cost: 14, desc: "战时应急大幅回复单名成员 HP 与 SP，高谨慎员工注射效果最高放大 1.35 倍。" },
    { id: "sup_sandwich", kind: "tool", name: "🥪 食堂能量三明治 (+1)", cost: 12, desc: "战斗与休整通用！吃下后让全队瞬间稳神 SP +22 并恢复 10 HP，拯救连环崩溃。" },
    { id: "gift_coffee", kind: "gift", name: "☕ 手冲黑咖啡礼罐", cost: 9, bond: 9, sp: 10, pref: "vespra", desc: "带微微苦香的烘培咖啡豆——送给洛琳最提神，其他女伴也会欣然收下。" },
    { id: "gift_cake", kind: "gift", name: "🍓 奶油草莓千层盒", cost: 9, bond: 9, sp: 10, pref: "mireille", desc: "控制部小食堂限量甜点——米蕾见到眼睛直接发光，全队见了心情都明媚起来。" },
    { id: "gift_wrench", kind: "gift", name: "🎧 复古磁带与便携贴纸", cost: 9, bond: 9, hp: 10, pref: "rowan", desc: "后巷淘来的摇滚卡带与工具箱贴纸——罗温会当场吹起口哨把你勒在臂弯里大笑。" },
    { id: "gift_candle", kind: "gift", name: "🌹 玫瑰舒缓香薰精油", cost: 9, bond: 9, hp: 10, sp: 6, pref: "celia", desc: "能盖过福尔马林与铁锈味道的温和精油——塞莉娅会笑眯眯凑近感谢你难得的细心。" }
  ];

  // 脑叶总部每日内部黑话广播（按天数与已入列同僚智能防剧透筛选，增添职场活人感与吐槽）
  const COMPANY_BROADCASTS = [
    { minDay: 1, text: "📢 控制部通告：今日午间三明治内馅替换为高蛋白合成纤维，请勿与地下三层停尸箱失踪事件联想。" },
    { minDay: 1, text: "📢 内部警示：在走廊遇到和你穿同一件制服、但工牌号倒着印的人时，请礼貌微笑后立刻跑向反方向。" },
    { minDay: 1, text: "📢 控制部备忘：严禁员工把《一罪与百善》的骷髅头拿来当桌面降噪耳机支架！" },
    { minDay: 1, text: "📢 监控值班提示：发现头顶黑球摄像头突然静止超过 5 秒，说明主管刚点开暂定或切去偷看档案了。" },
    { minDay: 1, text: "📢 总控台备忘：发现工作异常时请默念三遍「世界是一个巨大的草台班子」，若仍有效请继续打工。" },
    { minDay: 1, text: "📢 匿名便签广播：谁在总控摄像头外框用荧光笔画了猫耳朵？……算了，安吉拉居然没让机器人擦掉，留着吧。" },
    { minDay: 1, reqCws: ["vespra"], text: "📢 茶水间严正声明：最后那盒焦糖布丁被谁偷吃了请自行认领，洛琳正在用镇压电棍排查嫌疑人。" },
    { minDay: 1, reqCws: ["mireille"], text: "📢 控制部失物招领：谁把涂着草莓酱的《保命一百问》草稿掉在气闸门口了？米蕾正红着脸满楼找！" },
    { minDay: 1, text: "📢 防护服质检部声明：若发现手套内衬沾有不明荧光绿粉末，请务必确认今天有没有去过精灵房间。" },
    { minDay: 1, text: "📢 害羞脸观察站提醒：按门之前请深呼吸，对着怒脸推门的人本月绩效评定自动归入『勇气过剩奖』。" },
    { minDay: 2, text: "📢 情报部热心提醒：若看到只戴一只黑手套的黑西装男子翻垃圾桶找『HamHamPangPang 鸡排三明治』，请微笑绕行并告知这里还没建图书馆。" },
    { minDay: 2, text: "📢 惩戒条令预览：遇到《惩戒鸟》乱飞请原地立正装死。只要你表现得够像一块砖头，鸟嘴就琢不透你的精神状态。" },
    { minDay: 2, reqCws: ["rowan"], text: "📢 维修间投诉广播：请不要把配电箱当成冰汽水冷藏柜！罗温说下次再摸到冰水就给你工具箱接 220V！" },
    { minDay: 3, text: "📢 培训部广播：Hod 部长亲手泡制的草莓口味镇定糖浆已到货——注：严禁一次性干吞超过五颗。" },
    { minDay: 3, text: "📢 排班急救通知：谁再连续两次进去抱快乐泰迪导致肋骨骨折，安保医疗费请自理！" },
    { minDay: 3, text: "📢 服装管理条令：若在走廊听见无伴奏圆舞曲且自己的鞋跟突然开始敲拍子，请立刻原地脱鞋光脚跑路。" },
    { minDay: 4, reqCws: ["celia"], text: "📢 员工准则第 14 条：如果听到铁门里面传来塞莉娅、米蕾或你亲人的哭声，记住，她们现在只应该站在门外。" },
    { minDay: 4, text: "📢 安保部广播：Netzach 部长目前失踪于通风管道某处。如有发现其携带黑啤酒，请直接没收转交医务室。" },
    { minDay: 4, text: "📢 后勤玄学播报：本班次已经由赛博木鱼在线敲满一万功德，今日精神状态十分美丽，禁止在走廊突然赛博磕头。" },
    { minDay: 5, text: "📢 中央本部播报：请勿私下议论“上面的大人物究竟是不是活人”或“为什么昨天死的人今天又出现在电梯口”。" },
    { minDay: 6, text: "📢 惩戒部指令：别拿‘以前做文员的’当作在怪物前面软脚的借口。活着把报告交回来才有资格领加餐。" },
    { minDay: 6, text: "📢 R 公司友情提示：第四集团军兔子队只收硬通货 PE-BOX，拒收胡萝卜、草皮代金券及老板画的大饼！" },
    { minDay: 7, text: "📢 福利部通知：本周三楼咖啡机每续杯一次扣除个人月度生存津贴 0.8%，祝各位员工精神饱满！" },
    { minDay: 7, text: "📢 福利部狂喜通知：今日疯狂星期四！请向隔壁同事说出『v 我 50 PE 抽 E.G.O』即可收获一记白眼与免费精神降压！" },
    { minDay: 8, text: "📢 极端收容警告：谁再手贱狂按『二倍速』推进红灯 ALEPH 房间，工伤保险将以『主动体验超度』驳回。" }
  ];

  function getCompanyBroadcasts(lab) {
    const day = lab?.day || 1;
    const squad = lab?.squad || {};
    const list = COMPANY_BROADCASTS.filter((item) => {
      if (typeof item === "string") return true;
      if (item.minDay && day < item.minDay) return false;
      if (item.reqCws && !item.reqCws.every((id) => squad[id] && squad[id].recruited !== false && squad[id].status === "alive")) return false;
      return true;
    }).map((item) => (typeof item === "string" ? item : item.text));
    return list.length ? list : ["📢 控制部标准循环广播：请各位干员按规程稳妥提取 PE-BOX。"];
  }

  // 自由巡检：每班可使用 3 点自由行动点数（AP）探索已解封部门角落（随天数逐步开放，不剧透后续部门）
  const PATROL_SPOTS = [
    {
      id: "spot_cafeteria",
      minDay: 1,
      name: "控制部茶水角 · 偷闲闲聊",
      deptBg: "0% 100%",
      desc: "溜进飘着淡咖啡香的角落，和当前已入列的同事闲聊偷闲或修整状态（提升好感 +6 并回神 +8 SP）。"
    },
    {
      id: "spot_maintenance",
      minDay: 1,
      name: "地下管道井 · 偷偷降压拆雷",
      deptBg: "50% 0%",
      desc: "跟着机油味钻进散热管道协助强修（谨慎/勇气各 +1，直接清除设施内 1 间收容室的逆卡巴拉熔毁红灯！）。"
    },
    {
      id: "spot_infirmary",
      minDay: 3,
      name: "安保部医务角 · 暗夜换药复健",
      deptBg: "0% 50%",
      desc: "在散发绿光的病床帘后清理伤口（恢复 18 HP，且有极高概率顺走 1 支额外的战地急救安瓿！）。"
    },
    {
      id: "spot_head_office",
      minDay: 1,
      name: "拜访当班部门长办公室",
      deptBg: "50% 50%",
      desc: "主动敲开今日值守部门长的办公室门禁闲谈，打探当前区域线索与额外 E.G.O 研究点数（+8 PE）。"
    }
  ];

  // 每日随机突发公司工单（按 minDay 与 reqCws 严格匹配当前已登场角色，绝不剧透串戏）
  const CORPORATE_ERRANDS = [
    {
      id: "err_log_tamper",
      minDay: 1,
      reqCws: ["vespra"],
      title: "【机密派单】Angela 的‘失误擦除申请’",
      desc: "中枢 AI 发来一份匿名终端请求：把昨天隔壁班失踪新人的死亡时间往后拨 15 分钟，好让控制部的当日达标率完美保持 100%。",
      optA: { label: "照她说的盖下电子印章（得 +12 库藏 PE · 洛琳厌恶 -5 羁绊）", pe: 12, bondAll: -4, sp: -4, note: "终端叮地弹出满意的白光，你胃里却像吞了块冷水。" },
      optB: { label: "拒绝造假并记下真实工号（全队羁绊 +5 · 正义 +2 · SP +6）", bondAll: 5, attr: "justice", attrVal: 2, sp: 6, note: "洛琳在门外静静点头，虽然公司一分钱没给你加，但至少你还是个人。" }
    },
    {
      id: "err_control_badge",
      minDay: 1,
      reqCws: ["vespra", "mireille"],
      title: "【控制部备勤】被压在铁柜底的旧名牌",
      desc: "更衣室大扫除时从通风口扫出一枚刮花了一半的金属工牌，米蕾吓得差点拿抹布盖住，洛琳却只冷淡瞄了一眼：“收进废料箱，还是交回登记台？”",
      optA: { label: "拿回登记台换取合规微薄补助（库藏 +10 PE · 洛琳赞许 +4）", pe: 10, targetBond: { id: "vespra", val: 4 }, note: "洛琳难得多看了你一眼：‘少做无用感伤才能撑过第 39 天之后。’" },
      optB: { label: "悄悄收好并陪米蕾把柜角擦干净（米蕾好感 +6 · 全员 SP +8）", targetBond: { id: "mireille", val: 6 }, sp: 8, note: "米蕾小声松了口气，偷偷分了你两块薄荷奶糖压惊。" }
    },
    {
      id: "err_yesod_tape",
      minDay: 2,
      reqCws: ["rowan"],
      title: "【情报部黑料】前任主管删档失误的录像备份",
      desc: "Yesod 皱眉把一盘写着『Day 37 手滑开四倍速团灭实录』的磁盘推给你：“立刻粉碎这个污点，或者拿去当反面教材培训新人。”",
      optA: { label: "彻底物理销毁免得军心涣散（库藏 +12 PE · 谨慎 +2）", pe: 12, attr: "prudence", attrVal: 2, note: "Yesod 满意地点头给你批了十二方块设备维护补贴。" },
      optB: { label: "剪辑成《绝对不能手贱按快进》警示短片发全组（全员 SP +12 · 罗温好感 +5）", sp: 12, bondAll: 4, targetBond: { id: "rowan", val: 5 }, note: "罗温在茶水室笑得差点把扳手掉地上，但确实没人敢手滑进红灯门了。" }
    },
    {
      id: "err_hod_pills",
      minDay: 3,
      reqCws: ["mireille"],
      title: "【培训部私托】流出来的蓝色安瓿箱",
      desc: "Hod 红着眼圈把一盒没走公账的神经安瓿偷偷塞进你柜子里：“求你了……帮我发给走廊里快崩溃的新人们好不好？”",
      optA: { label: "自己私吞留作救命物资（战地安瓿 +2 · 谨慎 +2）", ampoule: 2, attr: "prudence", attrVal: 2, note: "冰凉的安瓿玻璃沉甸甸地滑进内兜——在这个地方，活着的人才有资格分药。" },
      optB: { label: "跑遍走廊发给快疯的同事并安慰米蕾（米蕾羁绊 +8 · 全体 HP/SP +8）", targetBond: { id: "mireille", val: 8 }, teamHeal: 8, note: "几个吓坏的新人抱住盒泣不成声，米蕾笑眼弯弯偷偷夸你比部长像天使。" }
    },
    {
      id: "err_locker_relic",
      minDay: 4,
      reqCws: ["celia"],
      title: "【残酷清理】昨日牺牲者的遗物储物柜",
      desc: "后勤组正在用撬棍砸开 D-209 号空柜，里面掉出一条手工织歪了一半的绒线围巾和半管润唇膏。",
      optA: { label: "悄悄收拢折好压进档案层底，并带大家去祭奠（全员 SP +12 · 羁绊 +5）", sp: 12, bondAll: 5, note: "塞莉娅停下手里擦拭试剂瓶的动作看了你一眼，唇角栗红少见地柔和半分。" },
      optB: { label: "按公司标准拿去置换 E.G.O 报废折算材料（库藏 PE +11 · 塞莉娅欣赏 +4）", pe: 11, targetBond: { id: "celia", val: 4 }, sp: -6, note: "金属回收口咔嚓吞掉了布料，吐出十一个冰冷的绿色方块。" }
    },
    {
      id: "err_netzach_beer",
      minDay: 7,
      title: "【安保摸鱼委托】帮 Netzach 顺走 Chesed 藏的真酒",
      desc: "绿色长发男人蹲在配电箱后朝你虚弱伸手：“咳……听说那个蓝毛笑面虎在福利部咖啡柜底层私藏了一打麦芽啤酒……搞两罐过来，医务室随你撬。”",
      optA: { label: "潜入福利部溜走两罐酒换取重伤急救包（全员 HP +14 · 自律/勇气各 +1）", teamHeal: 14, attr: "fortitude", attrVal: 1, note: "Netzach 眼底一亮把三卷顶级纳米急救绷带扔给你，顺手拧开易拉罐灌了一大口。" },
      optB: { label: "转头直接去 Chesed 处讨杯正规现磨黑咖啡（库藏 PE +10 · SP +10）", pe: 10, sp: 10, note: "Chesed 笑着替你拉花倒了杯热苦咖啡：“真是个懂规矩的乖员工呢。”" }
    },
    {
      id: "err_angela_archive",
      minDay: 5,
      title: "【盲区磁带】写着过去日期的黑胶备份带",
      desc: "你在废弃抽屉底层摸到一卷标注着『循环 #89,412 — Malkuth 销毁件』的磁带，安吉拉全息投影恰好在门边闪烁了一下。",
      optA: { label: "悄悄放进安吉拉传输口并附条‘旧物归还’（安吉拉信赖 +8 · SP -5）", sp: -5, angelaTrust: 8, note: "监控黑灯罕见地静了十秒钟。你隐约听到耳麦极轻极低地响起半声叹息。" },
      optB: { label: "直接拆开磁芯交给 Yesod 换取加密分析补贴（库藏 PE +13 · 谨慎 +2）", pe: 13, attr: "prudence", attrVal: 2, note: "Yesod 一眼扫过就调出了十六组冗余参数，毫不犹豫批了经费。" }
    },
    {
      id: "err_tiphereth_eulogy",
      minDay: 5,
      title: "【中央本部】为报废机械件拟写一份人道悼词",
      desc: "Tiphereth A 抱臂站在一只尚未运走的金属旧壳旁边，硬邦邦地丢来一张空白公文：“按规矩写三十个字走账。”",
      optA: { label: "一笔一划认真写下温柔却沉重的送别词（全员 SP +10 · 安吉拉信赖 +6 · 羁绊 +4）", sp: 10, angelaTrust: 6, bondAll: 4, note: "小姑娘红着眼圈把纸折好放进衣袋：‘……下不为例。’" },
      optB: { label: "按系统模板三秒套打交差（库藏 +13 PE · 自律 +1）", pe: 13, attr: "temperance", attrVal: 1, note: "冷冰冰的标准公章咔嚓落下，中枢账户马上打入经费。" }
    },
    {
      id: "err_rabbit_audit",
      minDay: 6,
      reqCws: ["rowan"],
      title: "【R社协约对账】第四集团军的草皮账单",
      desc: "缪（Myo）派人递来一盒浸着子弹火药味的对账单，附言只有一句话：‘把这周多轰碎的两面防爆门修墙费勾销掉，下次兔子入场打八折。’",
      optA: { label: "把修墙损耗并入异想体出逃维修款（库藏 PE +14 · 兔子对账好感，SP -4）", pe: 14, sp: -4, note: "总务科多出了十四个方块，只是罗温一边补焊铁门一边碎碎念了半天。" },
      optB: { label: "拉着罗温一锤一钉自修门框省下公款（全队羁绊 +5 · 勇气 +2 · 安瓿 +1）", bondAll: 5, attr: "fortitude", attrVal: 2, ampoule: 1, note: "罗温乐得拍桌子大赞：“老娘手艺哪用R社指手画脚！”" }
    },
    {
      id: "err_camilla_egg",
      minDay: 6,
      reqCws: ["camilla"],
      title: "【食堂大案】卡米拉试图用 E.G.O 刀面煎太阳蛋",
      desc: "半夜厨房烟雾报警差点狂响！原来是卡米拉嫌平底锅受热不均，直接抄起通红灼热的惩戒兵刃打鸡蛋。",
      optA: { label: "顺手帮她递上一把培根和盐（卡米拉好感 +8 · 全员 HP +10 · 三明治 +1）", targetBond: { id: "camilla", val: 8 }, teamHeal: 10, note: "卡米拉挑眉哼了一声，霸气地把最大那块焦脆煎蛋塞进了你的早餐盘。" },
      optB: { label: "冷面没收刀具并换回正经厨房补贴（库藏 +11 PE · 自律 +2）", pe: 11, attr: "temperance", attrVal: 2, note: "后勤组长热泪盈眶地握着你的手连夜拨出十一箱能量酬谢。" }
    },
    {
      id: "err_myo_hotpot",
      minDay: 6,
      title: "【通讯误发】R 社兔子队长发错频道的麻辣香锅订单",
      desc: "缪本打算发给后勤车的『特辣牛肚鸡爪全加』订单误传进了控制部公共接收器，外面刚好停着一箱刚送到的外送保温盒。",
      optA: { label: "趁缪没反应过来偷偷截胡分给姐妹们宵夜（全员 HP/SP +10 · 全员羁绊 +5）", teamHeal: 10, sp: 10, bondAll: 5, note: "后来频道里传来缪震天响的咆哮，但你们已经心满意足啃完鸭血了。" },
      optB: { label: "原封不动转交出去换取一次 R 社人情抵扣（库藏 +14 PE · 勇气 +2）", pe: 14, attr: "fortitude", attrVal: 2, note: "缪爽朗大笑回赠了十四块 PE 补偿外带一箱子弹壳。" }
    }
  ];

  // 女同事动态台词库（随阶位与羁绊度真实变化，不挂明面标签）
  function getCoworkerDynamicQuote(cwId, st) {
    const grade = getAgentGrade(st.attrs).num;
    if (st.status === "dead") return "……只剩下储物柜门内侧贴着的一张泛黄工号条。";
    if (cwId === "vespra") {
      if (st.bond >= 75) return "“别总往我前面挤。真到了必须拿命垫底的时刻……我的后背只交给你，听懂了吗，蠢货？”";
      if (grade >= 3) return "“动作干净了不少。照这个势头挺到第 50 天，说不定我们俩还真能活着去巢区喝一顿像样的酒。”";
      return COWORKERS.vespra.quote;
    }
    if (cwId === "mireille") {
      if (st.bond >= 75) return "“嘿嘿，以后不管什么怪物扑过来，我都不再把备用字条塞袜筒里了——因为你会拉住我的，对吧？”";
      if (grade >= 3) return "“别再拿我看待脆皮新人的眼神看我啦！现在我拎镇压棍敲东西可比切吐司还要利索呢！”";
      return COWORKERS.mireille.quote;
    }
    if (cwId === "rowan") {
      if (st.bond >= 75) return "“行了行了别凑这么近闻机油味，再往我这边挤……下班后我可真要拉你一起挤那张窄行军床蹭暖和了。”";
      if (grade >= 3) return "“穿这套新 E.G.O 以后气势顺眼多了嘛！待会儿走廊有重活尽管喊我，别一个人扛。”";
      return COWORKERS.rowan.quote;
    }
    if (cwId === "celia") {
      if (st.bond >= 75) return "“你的体温和神经纹路已经全记在我指腹里了……别想着逃出我的视线范围，哪怕走到地上的阳光里也一样。”";
      if (grade >= 3) return "“能活到这一步还真叫人刮目相看呢。记住，只有你的检查表不需要排队，也只有你才有资格用我的私人药箱。”";
      return COWORKERS.celia.quote;
    }
    if (cwId === "iris") {
      if (st.bond >= 75) return "“加密线路已经只绑定了你的心跳频段。外面那些吵闹的杂讯，我替你全切在防火墙外面。”";
      if (grade >= 4) return "“不愧是能把这团乱麻理到现在的家伙。把后背交给我吧，所有防空盲区我都扫清了。”";
      return COWORKERS.iris.quote;
    }
    if (cwId === "camilla") {
      if (st.bond >= 75) return "“哼……能跟上老娘红刃速度的人没几个，别在最紧要的关头先倒下啊，我的王牌搭档。”";
      if (grade >= 4) return "“不错嘛，这一身砍杀出来的血气终于像个样子了！下一间高危收容室让开，我打头阵！”";
      return COWORKERS.camilla.quote;
    }
    return "";
  }

  // ===== 异想体随机多事件池 & 禁忌工作补全 =====
  const ABNO_EXTRA_EVENTS = {
    one_sin: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "头骨空洞的眼眶突然映出玻璃墙外监控镜头的反光。一瞬间你强烈地意识到——那个坐在我们头顶屏幕后、永远不露脸的主管（X），此刻正用鼠标光标死死悬停在你的名字上。",
          options: [
            { text: "【在玻璃倒影里悄悄冲主管比个‘今天绝不掉链子’的赞】", effect: "manager_gaze", bonusBoxes: 2, spDelta: 8, note: "骷髅下颌微不可察地合拢。你莫名感觉头顶屏幕后的视线顿了顿，空气里的压抑减轻了不少。" },
            { text: "【鬼使神差地掏出圆珠笔在头骨下方的记录板上给它画了一副墨镜】", effect: "prank", bonusBoxes: 2, spDelta: 6, prankDelta: 4, note: "“一罪与百善”一动不动地顶着涂鸦微笑了三秒。洛琳路过玻璃窗差点当场喷出黑咖啡。" }
          ]
        },
        {
          prompt: "收容室角落的旧收音机忽然自己沙沙响了起来，传出一个冷静到没有温度的女声：‘编号未备案员工，你的心率超标 12%。建议不要对ZAYIN级个体产生多余共情。’",
          options: [
            { text: "【对着麦克风回一句：“安吉拉秘书，连头骨都在同情我们呢。”】", effect: "angela_ping", bonusBoxes: 2, spDelta: 4, angelaTrust: 4, note: "对讲机沉默了两秒，随后“咔哒”切断。头骨为你吐出了两箱格外温润的绿能量。" },
            { text: "【低头假装什么都没听见，专心记完工作表格】", effect: "safe_sp", bonusBoxes: 3, spDelta: 2, note: "平平稳稳结束了工作，没有招来任何多余注视。" }
          ]
        }
      ]
    },
    scorched_girl: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "焦化少女把一根烧黑了一半的木屑轻轻递向你，眼里映着走廊天花板上主管监控的红灯，小声呢喃：‘那个……一直看着我们的眼睛……暖和吗？’",
          options: [
            { text: "【蹲下来用自己的隔热袖套给她吹灭火星，留作冷掉的纪念品】", effect: "angela_clue", bonusBoxes: 3, spDelta: 6, angelaTrust: 5, note: "焦灰小手缩了回去。那截灭掉的温热灰烬，像是一段被焚毁前留下来的老回忆。" },
            { text: "【恶作剧：借着头顶红灯在墙上用手影捏出一只大灰狼吓唬她又马上散开】", effect: "prank", bonusBoxes: 2, hpDelta: -4, spDelta: 8, prankDelta: 5, note: "女孩愣了一下竟然发出一声细弱气泡般的轻笑，连火苗都缩小了一寸。" }
          ]
        }
      ]
    },
    punishing_bird: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "惩罚鸟歪着毛茸茸的小脑袋，忽然张开能吞下一整颗人头的恐怖巨嘴朝你飞扑过来——结果在距离你鼻尖一厘米的地方急刹车，只是‘啾！’地啄了你的工牌一下。",
          options: [
            { text: "【忍着冷汗用指腹轻轻弹一下它的小红肚皮（作死恶作剧）】", effect: "prank", bonusBoxes: 3, hpDelta: -6, spDelta: 8, prankDelta: 6, note: "小鸟气得炸成一团白毛球猛啄你手指三下，但居然没有突破收容！" },
            { text: "【老老实实撒下一把鸟食粉末顺便记录羽毛数据】", effect: "safe", bonusBoxes: 4, spDelta: 4, note: "清脆的啄食声里，收集盒稳稳跳到了上限。" }
          ]
        }
      ]
    },
    funeral_butterflies: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "黑衣悼亡者举起棺木，白蝶停在你的护目镜上拼出一行字：‘我们都要去往那里了。上面那个敲指令的人，会为你停下回溯钟表吗？’",
          options: [
            { text: "【向棺木致以标准葬礼躬身，然后冷静填完洞察报告】", stat: "prudence", threshold: 44, bonusBoxes: 5, spDelta: 4, failSp: -14, note: "白蝶静静散作飞灰，收容室维持着肃穆的平衡。" },
            { text: "【折了一只纸蝴蝶悄悄摆在棺木盖角陪它】", effect: "angela_kind", bonusBoxes: 4, spDelta: 8, angelaTrust: 4, note: "屏幕外的安吉拉监控读数似乎波动了一瞬，没有警告任何人。" }
          ]
        }
      ]
    },
    magic_bullet: {
      forbiddenWorks: ["attachment"],
      extraEvents: [
        {
          prompt: "黑衣射手把冒着幽蓝硝烟的枪口随手架在工作台上，似笑非笑地问：‘猜猜看，你那位坐在玻璃上面下命令的主管，会为了保住高阶员工把第几颗子弹瞄准同事？’",
          options: [
            { text: "【冷着脸拍开枪管：‘别挑拨离间，第七发由我自己接住。’】", stat: "justice", threshold: 48, bonusBoxes: 6, hpDelta: -6, failHp: -18, note: "射手大笑两声收起枪，往收集槽里弹进几盒泛蓝光的 PE-BOX。" },
            { text: "【反过来跟他打赌今天部门里会不会响起兔子队警报】", effect: "prank", bonusBoxes: 5, spDelta: 6, prankDelta: 5, note: "恶魔饶有兴致地吹了个口哨，大方吐出了额外能量。" }
          ]
        }
      ]
    },
    queen_of_hatred: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "绝望中的魔法少女突然揪住你的领口晃个不停：‘今天走廊这么和平，根本没有邪恶出现！是不是我就没用了？！是不是上面那个主管马上要让我下线了？！’",
          options: [
            { text: "【一本正经瞎编：‘刚刚主管自己偷偷打翻了咖啡，正在跟我们打游击战呢！’】", effect: "prank", bonusBoxes: 5, spDelta: 10, prankDelta: 6, note: "“什么？！可恶的咖啡怪！”憎恶女王双眼立刻重新冒出正义星光，开心得忘了变身黑龙！" },
            { text: "【温柔安慰她哪怕没有危机，守护平静的日常也是最强魔法】", stat: "temperance", threshold: 52, bonusBoxes: 6, spDelta: 6, failSp: -18, note: "少女吸了吸鼻子，粉色星芒重新安静下来。" }
          ]
        }
      ]
    },
    big_bird: {
      forbiddenWorks: ["attachment"],
      extraEvents: [
        {
          prompt: "大鸟圆滚滚的身躯几乎堵死整间屋子，它提着金色眼睛灯笼用悲伤的声音叹气：‘黑森林越来越暗了……如果把所有员工放进我肚子里，就不会死在怪物手里了吧？’",
          options: [
            { text: "【赶紧举起强光手电照歪它的灯笼焦点，大喊‘外面电工已经修好电闸了！’】", stat: "prudence", threshold: 54, bonusBoxes: 6, spDelta: -4, failSp: -20, note: "大鸟歪头盯着明亮走廊看了好一会儿，困惑地嘟囔着退回阴影里。" },
            { text: "【趁它眨眼的空档把一罪与百善的圣咏录音塞进门缝】", reqAbnoDone: "one_sin", bonusBoxes: 7, spDelta: 4, note: "三只鸟的古老回忆暂时安抚住了这座黄金灯塔。" }
          ]
        }
      ]
    },
    whitenight_echo: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "十二羽翼投下的光斑里，你竟然同时看见了两张脸——一张是纯白救世主悲悯的瞳孔，另一张则闪烁着安吉拉冰冷碧绿的全息投影碎片。",
          options: [
            { tag: "⚡ 纪律检定", text: "【无视诱惑，低头以绝对冷酷的纪律拆走能量盒】", stat: "justice", threshold: 66, bonusBoxes: 8, hpDelta: -10, spDelta: -10, failHp: -32, failSp: -26, broadcast: "📻【记录部观测广播】作业员全程未抬头直视光核，纪律表现已记入绝密观察录。", note: "你的意志像钢针一样刺穿圣咏幻觉。" },
            { tag: "👁 深层试探", text: "【试着朝那抹碧绿残影伸手问安吉拉：‘这也是你的牢笼吗？’】", effect: "angela_deep", bonusBoxes: 6, spDelta: -12, angelaTrust: 8, broadcast: "📻【中枢杂音播报】总控频道突然静音 0.9 秒，随即恢复标准电子音：‘……工作继续。’", note: "整个控制室骤然停顿了半拍。屏幕上闪过一行一闪而逝的绿色字符：‘……愚蠢的员工。’" },
            { tag: "🎭 反向离谱", text: "【掏出小本子严肃提问：‘白夜哥，加班算双倍工伤津贴吗？’】", effect: "prank", bonusBoxes: 5, spDelta: 6, hpDelta: -8, prankDelta: 8, managerTrustDelta: 1, broadcast: "📻【监控席喷茶播报】单向玻璃后传出微弱呛咳声——主管大概没想到真有人敢跟白夜讨薪。", note: "圣光竟莫名闪了两下仿佛被噎住了，你趁机多摸了一盒高纯能源。" }
          ]
        }
      ]
    },
    red_shoes: {
      forbiddenWorks: ["insight"],
      extraEvents: [
        {
          prompt: "红舞鞋自己跳上了检测台，鞋跟敲出一连串清脆急促的踢踏节奏，观察窗外竟然隐约映出你自己穿着它们狂笑起舞的幻影。",
          options: [
            { tag: "⚡ 自律对抗", text: "【咬牙踢翻铁凳制造刺耳噪音打断圆舞曲拍子】强行抽身", stat: "temperance", threshold: 42, bonusBoxes: 5, spDelta: -5, failHp: -18, failSp: -14, broadcast: "📻【廊道安全播报】04 号收容室传出猛烈踹凳声——还好，里面的人鞋还稳稳穿在脚上。", note: "噪音瞬间扯碎了幻听，红舞鞋气急败坏地歪倒在墙角。" },
            { tag: "🎭 整活换鞋", text: "【脱下自己一只臭工靴摆到红舞鞋旁边做‘时尚对比’】羞辱它的审美", effect: "prank", bonusBoxes: 4, spDelta: 8, prankDelta: 7, broadcast: "📻【全层围观播报】监控拍到有员工在用劳保胶靴跟红舞鞋比美……红舞鞋似乎嫌弃地往后挪了三寸。", note: "高傲的红舞鞋简直要被臭靴子气死，赌气似地吐出一堆能量箱催你快滚。" },
            { tag: "💓 战友接应", text: "【隔着对讲机让同伴哼一首走调的食堂午休铃】用生活气息锚定神智", effect: "bond", bonusBoxes: 3, bondDelta: 4, spDelta: 10, broadcast: "📻【频道串台播报】有人把走调的午饭打铃声接进了高危收容室广播，意外有效！", note: "熟悉又土味的旋律让你当场清醒，连同事都被逗乐了。" }
          ]
        }
      ]
    },
    singing_machine: {
      forbiddenWorks: ["attachment"],
      extraEvents: [
        {
          prompt: "碎肉机盖子缝里滴下一滴粘稠血珠，随后却飘出一段宛如顶级歌剧院女高音般的咏叹调，连走廊灯光都在跟着节拍呼吸。",
          options: [
            { tag: "⚡ 冷静封箱", text: "【戴上双层工业耳塞，卡死机械限位阀榨干余振】", stat: "prudence", threshold: 46, bonusBoxes: 5, spDelta: -6, failHp: -22, failSp: -16, broadcast: "📻【设备监测播报】歌唱机盖板锁死指数 100%，未发现作业员试图跳进投料口。", note: "你的耳膜保住了，顺带把机器最暴躁的共振转成了纯正 PE。" },
            { tag: "🎭 投喂冷笑话", text: "【拿空铁勺敲击外壳奏了一段《小星星》，强行毁掉它的高雅交响乐】", effect: "prank", bonusBoxes: 4, spDelta: 8, prankDelta: 8, broadcast: "📻【音乐灾难播报】谁在用不锈钢铁勺把歌唱机的安魂曲改奏成儿歌？！机器快卡壳了！", note: "歌唱机发出像被踩住尾巴似的走调惨叫，反震出四盒绿箱。" },
            { tag: "💊 拾荒摸宝", text: "【趁机器重新蓄调，火速摸走操作台角落落灰的急救针盒】", effect: "loot", bonusBoxes: 2, ampouleDelta: 1, hpDelta: -5, broadcast: "📻【后勤回收播报】作业员顺手从歌唱机台面抢救出一支未开封安瓿。", note: "手背被铁边刮了一道小口，但白捡一支战地安瓿赚翻了。" }
          ]
        }
      ]
    },
    alriune: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "瓷面裂隙里渗出细白干花，爱娜温低着空白羊首轻轻颤抖：‘为什么血肉会发烫……而花瓣只能一片片干枯着掉进尘土里？’",
          options: [
            { tag: "⚡ 精准微调", text: "【按微米级湿度调低喷雾，稳稳卡在不多不少的【良】档收手】", stat: "prudence", threshold: 54, bonusBoxes: 5, counterDelta: 1, failSp: -22, broadcast: "📻【WAW 防线播报】爱娜温湿度稳定！作业员克制了多刷箱子的贪念，瓷裂暂时愈合。", note: "恰到好处的疏离反而令瓷偶安静下来，计数器悄悄回稳了。" },
            { tag: "👁 中枢回声", text: "【轻声告诉她：‘就算没有心跳的造物，也会有别人记住你存在过的痕迹。’】", effect: "angela_deep", bonusBoxes: 5, spDelta: -4, angelaTrust: 6, broadcast: "📻【中枢静默播报】总控终端在记录这句话后多停留了三秒。", note: "话音落地时，不知为什么耳麦里的中枢电子音柔和了一丝。" },
            { tag: "🎭 整活插花", text: "【把胸口一只塑料小雏菊徽章别在它空白的手指间】", effect: "prank", bonusBoxes: 4, spDelta: 6, prankDelta: 6, note: "白瓷人偶歪着头盯了塑料花半天，竟然罕见地没有瞬移发飙。" }
          ]
        }
      ]
    },
    little_red: {
      forbiddenWorks: ["attachment"],
      extraEvents: [
        {
          prompt: "小红帽把双刃镰刀横架在工作台边缘，兜帽下那只独眼冷冷盯着你胸口：‘喂，外面那群只会躲在屏幕后面的胆小鬼——真遇见狼的时候，你腿会软吗？’",
          options: [
            { tag: "⚡ 锐气对线", text: "【迎着刀锋往前踏半步：‘遇上狼的时候，记得把尾款算便宜点。’】", stat: "justice", threshold: 54, bonusBoxes: 6, managerTrustDelta: 2, failHp: -24, broadcast: "📻【惩戒通道播报】小红帽居然哼笑了一声！全廊火药味下降两成。", note: "她眯眼拍了拍你的护肩：‘够狂，到时候别死得太早。’" },
            { tag: "🥪 请客充饥", text: "【把藏在口袋里还没拆封的能量三明治扔给这位独狼赏金客】", effect: "treat", bonusBoxes: 5, hpDelta: -4, peBankDelta: 4, broadcast: "📻【红帽契约播报】有人用三明治贿赂了 F-01-57，本轮佣兵好感度微微上扬。", note: "小红帽面无表情接住吞了两口，反手拍出四箱额外库藏能源抵账。" },
            { tag: "🎭 瞎喊暗号", text: "【压低嗓音神秘兮兮告诉她：‘刚才我好像看见隔壁笼子的大狼偷吃你烤饼干。’】", effect: "prank", bonusBoxes: 4, spDelta: 8, prankDelta: 6, failCounter: -1, note: "她差点掏枪冲出去，好在及时发现是玩笑后只是冷笑着瞪了你一眼。" }
          ]
        }
      ]
    },
    smiling_bodies: {
      forbiddenWorks: ["insight", "attachment"],
      extraEvents: [
        {
          prompt: "那团堆成小山的苍白笑脸忽然发出整齐划一的咀嚼声，地面渗出的黑油正一寸寸漫过你的防化鞋底。",
          options: [
            { tag: "⚡ 强压震慑", text: "【顶着恶臭狂砸高压镇压栓，强行把最外层的笑脸逼回深坑】", stat: "fortitude", threshold: 64, bonusBoxes: 8, hpDelta: -12, failHp: -34, failSp: -22, broadcast: "📻【ALEPH 重压播报】尸山收容室内爆出巨响，肉山被强行按回隔离线后方！", note: "血肉与黑油溅了一身，但高浓能量箱也随之哗啦涌出。" },
            { tag: "🎭 反胃骚操作", text: "【朝几张咧到耳根的嘴里齐齐塞进一排超辣薄荷泡腾片】", effect: "prank", bonusBoxes: 6, spDelta: -6, prankDelta: 8, broadcast: "📻【诡异静音播报】监控显示微笑的尸山正在集体冒泡流口水……发生了什么？", note: "几十张脸同时露出迷茫冒泡表情，混乱间你抓满袋 PE 跑路了。" },
            { tag: "🛡 保命优先", text: "【只抽半程稳妥能源箱，用便携喷火器封死门缝速退】", effect: "safe", bonusBoxes: 3, hpDelta: -4, spDelta: 4, note: "稳稳当当没触碰它饥饿的底线，全身而退。" }
          ]
        }
      ]
    },
    nothing_there: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "收容室内突然同时响起五个一模一样的你自己的声音：‘快开门呀……主管在看着呢……我真的变成好员工了……Help……’",
          options: [
            { tag: "⚡ 绝对冷血", text: "【反手关闭对讲外放，全程只看器械刻度完成压迫采集】", stat: "justice", threshold: 66, bonusBoxes: 9, spDelta: -10, failHp: -38, failSp: -26, broadcast: "📻【ALEPH 顶级核验播报】‘O-06-20 语音拟态诱骗失效！’——作业员心智硬如钢铁。", note: "里面的东西发出不甘的骨骼爆裂声，最终还是交出了最高级箱体。" },
            { tag: "🎭 以疯治疯", text: "【清清嗓子冲里面回喊一句：‘行啊，先把我这个月的加班报表替我抄一遍！’】", effect: "prank", bonusBoxes: 6, spDelta: 6, prankDelta: 9, broadcast: "📻【全层懵逼播报】O-06-20 停顿了整整五秒，好像真的在试图模仿敲键盘声……", note: "连毫无人类常识的血肉怪物都被职场怨气震慑得卡住了壳！" },
            { tag: "👁 洞察破绽", text: "【用紫外扫描灯照出关节反折处，精准反扣安全锁】", stat: "prudence", threshold: 64, bonusBoxes: 7, attrDelta: { stat: "prudence", val: 1 }, failSp: -28, note: "一次教科书级别的危机拆弹，你的冷静洞察又磨利了一分。" }
          ]
        }
      ]
    },
    shy_look: {
      forbiddenWorks: [],
      extraEvents: [
        {
          prompt: "玻璃窗上的纸人不知从哪儿扯来一张小纸条贴在脸上，用歪歪扭扭的字写着：‘今天……我的笑容还算标准吗？’",
          options: [
            { tag: "💓 暖心夸夸", text: "【比一个大大的拇指夸它今天笑得比控制部咖啡机还要灿烂】", effect: "safe_sp", bonusBoxes: 3, spDelta: 8, bondDelta: 3, broadcast: "📻【控制部暖心插播】监测到有人隔着玻璃给害羞脸比大拇指，精神状态全线回温！", note: "皮袋子轻轻抖了两下，欢天喜地塞出三盒清亮能源。" },
            { tag: "🎭 画蛇添足", text: "【用记号笔隔着玻璃帮它外框加了个闪亮亮女明星蝴蝶结】", effect: "prank", bonusBoxes: 3, prankDelta: 6, peBankDelta: 2, broadcast: "📻【监控室爆笑播报】01-92 号观察窗上多了一个大蝴蝶结——谁的审美这么离谱？！", note: "纸人好像挺喜欢这个新皮肤，偷偷额外多掉两块储备箱。" },
            { tag: "⚡ 抓拍定格", text: "【趁它害羞低头那 0.5 秒快速扫完数据撤离】", stat: "prudence", threshold: 26, bonusBoxes: 4, spDelta: 2, note: "快准狠，完美躲开一切翻脸风险。" }
          ]
        }
      ]
    },
    laetitia: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "蕾蒂希娅突然神秘兮兮地从哥特裙兜里掏出三只不同颜色的心形小盒摆在桌上：‘猜对哪一盒装的是真的甜糖果，人家就多送你好多闪光方块！’",
          options: [
            { tag: "⚡ 细心分辨", text: "【俯身贴近听清细微蜘蛛爬行声，精准挑出唯一没响的那只糖盒】", stat: "temperance", threshold: 40, bonusBoxes: 5, spDelta: 8, failHp: -12, failSp: -10, broadcast: "📻【小巫女茶会播报】猜谜完胜！蕾蒂希娅心满意足地拍手鼓掌。", note: "她惊呼着把一整盒草莓糖和能源箱推到你怀里。" },
            { tag: "🎭 全都要", text: "【笑眯眯端起三只盒子大喊：‘小孩才做选择，蜘蛛我也一起当宠物养了！’】", effect: "prank", bonusBoxes: 5, hpDelta: -5, prankDelta: 7, bondDelta: 4, broadcast: "📻【离谱宠粉播报】有人声称要把蕾蒂希娅的小蜘蛛带回茶水间当吉祥物，小巫女当场愣住！", note: "被你离谱的发言镇住，蕾蒂希娅 giggling 笑着直接送了你满额箱子！" },
            { tag: "🍬 递糖保平安", text: "【拿随身水果糖把蜘蛛盒悄悄掉包并哄她转圈】", effect: "safe_sp", bonusBoxes: 3, spDelta: 10, note: "小姑娘蹦蹦跳跳满意极了，精神放松了不少。" }
          ]
        }
      ]
    },
    galaxy_child: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "小男孩盘腿坐在漂浮的星云碎屑里，可怜巴巴举着那颗暗淡了一角的鹅卵石：‘外面大家都在跑来跑去……是不是很快又要把我一个人锁在黑箱子里了？’",
          options: [
            { tag: "🕯 温柔陪伴", text: "【把工作记录板放一边，认真听完他昨晚梦见的银河童话】", effect: "heal_bond", bonusBoxes: 5, spDelta: 12, hpDelta: 8, bondDelta: 4, broadcast: "📻【星光治愈播报】银河之子收容室正泛起温润蓝光，作业员体能与精神同步复苏！", note: "孩子眼里重新点亮了碎星光芒，连带你的伤口也一起收口了。" },
            { tag: "🎭 画饼画星", text: "【掏出手机手电筒在天花板转出假极光：‘你看，整个控制部都在替你看星星呢！’】", effect: "prank", bonusBoxes: 5, spDelta: 8, prankDelta: 6, counterDelta: 1, broadcast: "📻【人工极光播报】是谁拿手电筒和透明糖纸在收容室投屏假极光？孩子居然真信了！", note: "鹅卵石欢快地亮得像小灯泡，计数器稳稳加回一格！" },
            { tag: "🥪 分享点心", text: "【把随身备着的饼干掰一半留给他当夜宵，顺带摸完常规箱】", effect: "safe", bonusBoxes: 4, spDelta: 6, peBankDelta: 2, note: "暖呼呼的小男孩把 extra 能源塞进你手里。" }
          ]
        }
      ]
    },
    knight_despair: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "冰冷的水滴自悬浮圣剑刃尖落下，绝望骑士轻声叹息：‘曾经誓言守护的伙伴一个接一个破碎……握剑的手，真的还有勇气再伸出去一次吗？’",
          options: [
            { tag: "🛡 契约授勋", text: "【再次郑重请求加护：‘只要还没倒下，这把剑的重量我们分担。’】", stat: "temperance", threshold: 48, bonusBoxes: 6, blessKnight: true, broadcast: "📻【骑士守护播报】深蓝丝带再度降临！绝望骑士亲手织出护体泪光加护。", note: "三十六柄圣剑齐齐垂首致礼，温和力量环绕住你。" },
            { tag: "⚡ 剑轨校准", text: "【站在危险临界线内一寸不动，用沉稳呼吸帮她稳住颤抖的剑阵】", stat: "justice", threshold: 46, bonusBoxes: 5, counterDelta: 1, spDelta: 6, failHp: -22, broadcast: "📻【WAW 共振播报】剑鸣归于平静！骑士的绝望计数暂时回升。", note: "她看着你坚定的眼瞳，收起了两道濒临失控的冰剑。" },
            { tag: "🎭 笨拙安慰", text: "【把一张画着可爱笑脸的创可贴轻轻贴在最矮那柄骑士剑柄上】", effect: "prank", bonusBoxes: 4, spDelta: 8, prankDelta: 6, angelaTrust: 4, note: "冷清到发寒的收容室里，绝望骑士罕见地怔了两秒，默许了这份胡闹。" }
          ]
        }
      ]
    },
    judgement_bird: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "蒙眼高鸟把歪斜的古铜天平吊盘缓缓降到你掌心前，左边空着，右边却压着半页写满过往失误的员工考勤单。",
          options: [
            { tag: "⚖ 正义持平", text: "【坦然把今日已达标的工单放上左盘，以正气与它直面裁量】", stat: "justice", threshold: 54, bonusBoxes: 6, attrDelta: { stat: "justice", val: 1 }, failHp: -24, broadcast: "📻【苍白审判播报】天平居然在半空水平静止了！审判鸟收起了绞绳！", note: "难得看到天平两端持平，你的正义气魄也因此精进一截。" },
            { tag: "🎭 作弊配重", text: "【面不改色地偷偷把兜里一块吃剩的三明治压到轻的那边凑平衡】", effect: "prank", bonusBoxes: 5, spDelta: -6, prankDelta: 8, failCounter: -1, broadcast: "📻【审计灾难播报】有人在用培根三明治欺骗审判鸟的天平配重！！……关键它还看不见！", note: "蒙住双眼的怪鸟听见天平归零竟然信以为真满意点头……太离谱了。" },
            { tag: "⚡ 慎重绕行", text: "【用洞察仪校准平衡弹簧后快步撤出阴影圈】", stat: "prudence", threshold: 50, bonusBoxes: 4, spDelta: 4, note: "稳妥无伤地完成了这单极高危苍白作业。" }
          ]
        }
      ]
    },
    silent_orchestra: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "无面大提琴手突然齐齐转向你，指挥棒高扬——整间屋子的空气仿佛被抽成真空，只需半声破音就会彻底拉响灭世交响。",
          options: [
            { tag: "🎼 控分大师", text: "【精准切断第 20 箱后的多余输入，把结果稳死在最安全的中庸区间】", stat: "temperance", threshold: 64, bonusBoxes: 6, spDelta: -4, counterDelta: 1, broadcast: "📻【ALEPH 静音控制播报】乐团刚起势就被强行按停！指挥家悻悻收起指挥棒。", note: "极高自律精准掐灭了第二乐章的苗头，顺带拉回一格计数器！" },
            { tag: "🎭 塞博破音", text: "【对着内室麦小声吹了一段《葫芦娃》口哨带偏整个弦乐声部】", effect: "prank", bonusBoxes: 5, spDelta: 6, prankDelta: 9, failSp: -20, broadcast: "📻【乐坛地震播报】沉默乐团似乎因为节奏严重跑调卡带三秒！谁在麦里吹口哨？！", note: "优雅的无面乐手们明显手足无措地卡住了半拍，被你趁乱抱走一大堆能量！" },
            { tag: "⚡ 顶着耳鸣抢箱", text: "【无视白伤余震强开底箱，一口气抢满高额 PE 指标】", stat: "prudence", threshold: 68, bonusBoxes: 9, spDelta: -12, failSp: -28, failCounter: -1, note: "鼻血都快被震出来了，但三十四格满负荷能量实在太香了！" }
          ]
        }
      ]
    },
    fairy_festival: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "四五只小精灵抱着一根发光蘑菇飞到你肩头撒娇：‘外面那些怪物又臭又丑……今天下班前只许来看我们好不好？’",
          options: [
            { tag: "🧚 乖巧画押", text: "【满口答应‘今天只宠你们’，稳稳接住全套愈合磷粉】", effect: "safe_heal", bonusBoxes: 3, hpDelta: 12, spDelta: 6, broadcast: "📻【ZAYIN 温柔播报】精灵盛宴撒下双份荧光疗愈粉，作业员血线大幅回升！", note: "精灵们开心地替你把护甲擦得锃亮——记得千万别违约去别家哦！" },
            { tag: "🎭 摸鱼偷粮", text: "【用一根蘸了蜂蜜的棉签哄走它们注意力，顺手捞了一盒能源 + 糖果】", effect: "prank", bonusBoxes: 4, sandwichDelta: 1, hpDelta: -3, prankDelta: 6, broadcast: "📻【蜂蜜诱捕播报】精灵被棉签蜂蜜哄走，作业员居然顺出了一块食堂备用三明治！", note: "小精灵反应过来后气哼哼咬了你一下手套，但战利品已经揣兜了。" },
            { tag: "⚡ 冷静速收", text: "【保持安全礼貌距离快速抽箱，尽量避免被挂上吃醋追踪】", stat: "prudence", threshold: 28, bonusBoxes: 3, spDelta: 4, note: "不沾锅路线成功，安安全全退出房间。" }
          ]
        }
      ]
    },
    happy_teddy: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "破旧泰迪熊忽然用那只孤独的纽扣眼死死盯住你的胸口工牌，似乎正在核对‘这张脸昨天或上一轮有没有进来过’。",
          options: [
            { tag: "🧸 轮班规范", text: "【高举工牌大声自报家门，拿一块软饼干安抚后优雅撤退】", stat: "prudence", threshold: 36, bonusBoxes: 5, spDelta: 8, broadcast: "📻【轮换规范播报】T-04-06 确认非连班访客！泰迪熊乖乖拍手吐箱。", note: "小熊开心地晃了晃单只毛茸茸大耳朵。" },
            { tag: "🎭 换装糊弄", text: "【把工作帽反戴并贴上一撇假胡子跟它演‘我是新来的查水表大叔’】", effect: "prank", bonusBoxes: 4, spDelta: 6, prankDelta: 7, note: "单一纽扣眼的泰迪熊居然真的露出了憨厚困惑，信了你的邪！" },
            { tag: "💓 顺毛加餐", text: "【替它歪掉的绿领结系了个漂亮蝴蝶结并拍了拍肚皮】", effect: "bond", bonusBoxes: 4, bondDelta: 3, spDelta: 6, note: "连门外待命的同事都忍不住透过观察窗偷笑出声。" }
          ]
        }
      ]
    },
    snow_queen: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "寒风卷起晶莹雪花，冰雪女王提着冰晶细剑停在你三步前：‘连心都冻住的话，就再也听不见走廊那些绝望的尖叫了……要与我一战吗？’",
          options: [
            { tag: "⚔ 剑意直面", text: "【拔刀轻敲剑身接下邀战，用坦荡勇气令她认可你的温度】", stat: "fortitude", threshold: 44, bonusBoxes: 6, attrDelta: { stat: "fortitude", val: 1 }, failHp: -18, broadcast: "📻【冰雪决斗播报】隔离室内剑气四射！作业员成功击退霜刃并获得勇气历练！", note: "冰剑擦出的火花让你热血沸腾，勇气隐隐精进一筹。" },
            { tag: "🎭 暖茶融冰", text: "【掏出一罐刚捂热的温红茶隔空敬她：‘冰女王也试试热饮吧？’】", effect: "prank", bonusBoxes: 4, spDelta: 10, prankDelta: 6, broadcast: "📻【奇特温室播报】零下三十度冰室里冒出了一缕红茶白汽，女王似乎没生气！", note: "她冷眼盯着热气袅袅的易拉罐三秒，默默收剑退了一步。" },
            { tag: "⚡ 冷静破阵", text: "【以极高洞察避开地上暗刺轨迹，稳步收满冰晶能源】", stat: "prudence", threshold: 46, bonusBoxes: 5, spDelta: 4, note: "滴水不漏地完成了冬季女神的测验。" }
          ]
        }
      ]
    },
    big_bad_wolf: {
      forbiddenWorks: ["insight"],
      extraEvents: [
        {
          prompt: "大灰狼一屁股坐断了备用铁椅，歪着狰狞大嘴盯着你兜里若隐若现的零食角：‘哼哧……只要不是那个红披风疯女人过来，今天这门我姑且听话两分钟！’",
          options: [
            { tag: "🥩 硬气驯兽", text: "【用强壮体魄一手按住它鼻梁低喝‘老实趴着！’，顺势撸了两把狼颈】", stat: "fortitude", threshold: 52, bonusBoxes: 6, hpDelta: -6, failHp: -22, broadcast: "📻【驯狼实录播报】F-02-58 被员工单手按头乖乖伏地！走廊保安看傻了眼。", note: "这头凶狼喉咙里竟然发出像大狗似的满足低鸣。" },
            { tag: "🎭 摸鱼讲故事", text: "【掏出一包辣条扔过去并瞎吹隔壁小猪建的是防爆堡垒】", effect: "prank", bonusBoxes: 5, spDelta: 8, prankDelta: 7, peBankDelta: 2, broadcast: "📻【童话频道篡改播报】有人在跟大坏狼讲工程抗爆力学……它居然还听入迷了！", note: "恶狼一边嚼辣条一边陷入建筑学沉思，顺手多喷了两块储备 PE。" },
            { tag: "⚡ 灵巧偷箱", text: "【趁它舔爪打盹的空当飞速搬空收集盒并轻脚关门】", stat: "justice", threshold: 50, bonusBoxes: 6, failCounter: -1, note: "连它耳朵尖都没惊动一下，完美得手。" }
          ]
        }
      ]
    },
    king_of_greed: {
      forbiddenWorks: ["attachment"],
      extraEvents: [
        {
          prompt: "黄金巨珀嗡嗡震颤，黑皮金发的魔法少女伸出戴满宝石戒的手指懒洋洋点着能源槽：‘太慢了太慢了……连区区这一点点亮晶晶的方块都要吝啬吗？’",
          options: [
            { tag: "👑 爽快喂饱", text: "【砸下 5 点库藏 PE 换取双倍暴发提纯，满足这位吞金女王！】", spendBoxes: 5, bonusBoxes: 11, broadcast: "📻【黄金狂热播报】大量能源投入琥珀！贪婪国王当场返还双倍纯度结晶！！", note: "金辉轰然炸开，净赚六盒以上额外高纯 PE！" },
            { tag: "🎭 塞个金箔巧克力", text: "【剥出一颗金色锡纸包着的廉价巧克力球郑重献上】", effect: "prank", bonusBoxes: 5, spDelta: 8, prankDelta: 7, failHp: -18, broadcast: "📻【欺诈之王播报】谁拿五毛钱的金箔巧克力去骗贪婪国王了？！还好她今天心情不错！", note: "居然嚼得咔嚓直响……在她反应过来纯度不对前快撤！" },
            { tag: "⚡ 硬气本能", text: "【不卑不亢以最强本能稳住节奏，不喂过界也不惹怒】", stat: "fortitude", threshold: 54, bonusBoxes: 6, hpDelta: -4, note: "琥珀重新安静下来，保住了稳健产量。" }
          ]
        }
      ]
    },
    army_in_black: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "四只粉色小人排成可爱的心形方阵蹦蹦跳跳：‘只要保护好每一个伙伴，粉红小队就永远都是 ZAYIN 级好朋友对不对呀？’可墙角影子正裂成漆黑锯齿。",
          options: [
            { tag: "💗 稳住童话滤镜", text: "【微笑鼓掌夸赞它们的阵型比仪仗队还整齐，稳住粉红幻象】", stat: "temperance", threshold: 56, bonusBoxes: 7, spDelta: 6, counterDelta: 1, broadcast: "📻【滤镜稳定播报】D-01-106 保持甜美粉红模式，未露出真身，计数器回稳！", note: "小娃娃心花怒放地齐刷刷敬礼，一口气溢出超级大箱。" },
            { tag: "🎭 赛博比心", text: "【双手比一个超大夸张的粉红爱心回敬：‘全员都要贴贴过今天！’】", effect: "prank", bonusBoxes: 5, spDelta: 8, prankDelta: 7, bondAllDelta: 2, broadcast: "📻【猛男比心播报】监控里出现有人对粉红军团狂比爱心的离谱画面，但队伍莫名开心！", note: "连其他房间盯着监控的姐妹都被你土味满满的敬礼逗笑了。" },
            { tag: "⚡ 精准拆解", text: "【绷紧神经无视噪音，用极高洞察偷读真实 ALEPH 黑箱读数】", stat: "prudence", threshold: 60, bonusBoxes: 9, failSp: -22, failCounter: -1, note: "26 格上限级大收获稳稳进袋！" }
          ]
        }
      ]
    },
    blue_star: {
      forbiddenWorks: ["instinct"],
      extraEvents: [
        {
          prompt: "苍蓝心脏发出如同教堂管风琴般的浩瀚颤音，你的双腿竟然微微离地悬浮了一厘米，仿佛随时要被请进那片蔚蓝星空。",
          options: [
            { tag: "⚡ 灵魂锚定", text: "【默念今天还没发工资、没喝冰咖啡的俗人执念，强行踩实地板采满能源】", stat: "prudence", threshold: 64, bonusBoxes: 9, spDelta: -8, failSp: -30, failCounter: -1, broadcast: "📻【ALEPH 反引力播报】作业员凭借‘对下班与冰咖啡的俗气执念’抗住了苍蓝圣歌！！", note: "世俗的执念竟比圣歌更稳固，整整九箱额外 PE 到手！" },
            { tag: "🎭 离谱对唱", text: "【扯开嗓子大声唱起菜市场打折促销歌，硬生生污染神圣频段】", effect: "prank", bonusBoxes: 6, spDelta: 6, prankDelta: 9, broadcast: "📻【神圣频道遭劫播报】碧蓝新星的圣歌频道混入了《今夜特价大白菜》……星云都抖了抖！", note: "苍蓝脉冲像卡了痰一样瞬间缩水，让你轻松把能源全捞走。" },
            { tag: "💊 稳神苟住", text: "【狠掐虎口退回观察线边缘，只收稳健基础量保命为主】", effect: "safe", bonusBoxes: 4, spDelta: 4, note: "明智之举，理智条稳如老狗。" }
          ]
        }
      ]
    },
    melting_love: {
      forbiddenWorks: ["repression"],
      extraEvents: [
        {
          prompt: "粉红果冻少女双手化成柔滑粘液贴满玻璃，冲你眨着亮晶晶的爱心眼：‘今天也这么辛苦呀～不如干脆融进我怀里，永远一起粘在走廊上好不好？’",
          options: [
            { tag: "⚡ 隔绝满榨", text: "【套两层抗溶胶套，以绝对自律隔空提取 30 箱顶级果冻能源】", stat: "temperance", threshold: 64, bonusBoxes: 9, spDelta: -6, failHp: -26, failSp: -22, broadcast: "📻【ALEPH 防疫播报】高纯度粘液能源提取成功！请务必确认身上是否沾染爱心传染标！", note: "水晶般的能量箱叮咚落满，全屋闪着甜腻红光。" },
            { tag: "🎭 反向画大饼", text: "【严肃摆手拒绝：‘公司规定贴贴必须先填写《三级粘液传染报备表》，交完再聊！’】", effect: "prank", bonusBoxes: 6, spDelta: 10, prankDelta: 8, broadcast: "📻【行政逼退 ALEPH 播报】溶爱好像真被《三级粘液报备表》吓到低头算表格去了……", note: "官僚流程居然完美克制了粉色黏液女皇的撒娇进攻！" },
            { tag: "🧪 搜刮凝胶", text: "【刮取一管纯净备用凝胶补充护体，安全收工退出】", effect: "loot", bonusBoxes: 4, ampouleDelta: 1, spDelta: 2, broadcast: "📻【现场回收播报】作业员从溶爱外罩刮回了足量高纯度恢复凝胶（安瓿 +1）。", note: "顺了一管超好用的现场恢复剂进兜，稳赚不赔！" }
          ]
        }
      ]
    }
  };

  // 为所有 28 只异想体的基础 midEvent 也统一补齐“第 3 个创意/吐槽/福利选项”，保证每次进房必有 3 选 1！
  const THIRD_OPTION_BY_ABNO = {
    one_sin: { tag: "🎭 借机整活", text: "【轻轻合十双手默默许愿：‘希望今天别出事，顺便让老板多发两箱 PE。’】", effect: "prank", bonusBoxes: 2, peBankDelta: 2, prankDelta: 4, broadcast: "📻【玄学灵验播报】控制部有人对着一罪许愿涨薪——别说，储藏箱居然真多滚出两块！", note: "纯白光芒悄悄闪了一下，收集槽边果然多滚出两块备用能源。" },
    scorched_girl: { tag: "💊 稳态散热", text: "【拿出随身降温喷雾轻轻给火柴头降了二度，顺手摸出一支备用安瓿】", effect: "safe", bonusBoxes: 2, ampouleDelta: 1, hpDelta: -2, broadcast: "📻【防化台播报】焦化少女室内温度回落 2℃，作业员顺道清点出了备用急救箱。", note: "火苗安静了许多，你在角落箱里捡到一支没用过的安瓿。" },
    punishing_bird: { tag: "🎭 哄鸟一乐", text: "【拿亮晶晶的金属工牌晃出一道光斑在地板跳来跳去逗小鸟扑着玩】", effect: "prank", bonusBoxes: 3, spDelta: 7, prankDelta: 5, broadcast: "📻【全层吸鸟播报】监控显示有人把惩戒鸟当猫逗！……居然还挺管用，没咬人！", note: "小白鸟啾啾追了半分钟光斑，开心得忘了啄任何人。" },
    funeral_butterflies: { tag: "👁 默哀共振", text: "【替它掸去燕尾服肩上一粒并不存在的灰尘，静待最后一只白蝶归位】", effect: "safe_sp", bonusBoxes: 4, angelaTrust: 4, spDelta: 6, broadcast: "📻【礼仪部静默播报】亡蝶葬仪对本次作业表示罕见满意，仪仗安静闭合。", note: "燕尾服身影微微欠身，冰冷空气里多出一丝难得的宁静。" },
    magic_bullet: { tag: "🎭 套路魔鬼", text: "【随口问它：‘如果第七枪永远打不完六枪前的备用弹算不算卡BUG？’】", effect: "prank", bonusBoxes: 5, spDelta: 6, prankDelta: 6, managerTrustDelta: 1, broadcast: "📻【恶魔宕机播报】魔弹射手盯着自己的左轮鼓轮沉默了四秒，似乎在严肃演算规则漏洞。", note: "恶魔被你的清奇脑回路逗得冷哼大笑，弹匣顺便喷出五盒能量。" },
    queen_of_hatred: { tag: "🥪 英雄下午茶", text: "【递过去半块偷藏的草莓奶油糖：‘英雄救场前也要先补充糖分才对！’】", effect: "treat", bonusBoxes: 5, spDelta: 10, counterDelta: 1, broadcast: "📻【魔法少女稳态播报】糖分投喂生效！憎恶女王眼中黑气消退，恢复元气少女形态！", note: "少女眼底冒出闪亮粉光接过糖果，瞬间忘掉了变身毁灭世界这回事。" },
    big_bird: { tag: "🎭 糊弄灯王", text: "【打开战术手电对着角落墙壁照出一盏更亮的影：‘放心，大灯我替你举着！’】", effect: "prank", bonusBoxes: 5, spDelta: 6, prankDelta: 6, broadcast: "📻【黑森林照明播报】大鸟看着走廊新亮起的强力手电筒露出了安心又迷惑的五十双眼睛。", note: "几排黄眼睛齐刷刷眨了眨，好像觉得你说的非常有道理。" },
    whitenight_echo: { tag: "🕯 借同伴锚定", text: "【默念休息室里还在等你下班的战友名字，咬紧牙关顶回圣光浪潮】", effect: "bond", bonusBoxes: 6, hpDelta: -6, bondAllDelta: 2, broadcast: "📻【光暗抗衡播报】苍白核区作业者念出战友名字稳住精神，全组士气暗自共振！", note: "冰冷胸牌似乎也跟着烫了一下，你扛住了那道令人窒息的呼唤。" },
    red_shoes: { tag: "💊 收尾搜检", text: "【快速锁紧展示柜玻璃并踢开地上多余铁斧，稳妥抽出标准能源箱】", effect: "safe", bonusBoxes: 3, spDelta: 4, note: "防患未然，安全退出了红色诱惑圈。" },
    singing_machine: { tag: "👁 声波测绘", text: "【贴着防爆玻璃记下这段音阶频谱，转交情报分析换取研究点数】", stat: "temperance", threshold: 40, bonusBoxes: 4, peBankDelta: 2, note: "珍贵的声学数据立刻折算成了额外库存能量。" },
    alriune: { tag: "🎭 留下一行诗", text: "【在记录纸背随手画一朵不凋的铅笔小花留在玻璃槽前再离开】", effect: "prank", bonusBoxes: 4, spDelta: 6, prankDelta: 5, note: "白瓷人偶伸指触碰了那片虚影小花，没有再落下枯叶。" },
    little_red: { tag: "💊 弹药置换", text: "【帮她擦干净一颗卡壳的空弹壳并顺走台角多余急救止血剂】", effect: "loot", bonusBoxes: 3, ampouleDelta: 1, note: "她没抬头，默许你把那支用不上的急救剂揣走。" },
    smiling_bodies: { tag: "🥪 诱饵保命", text: "【甩出一份高蛋白合成三明治把最前头那几张大嘴暂时喂忙活过去】", effect: "safe", bonusBoxes: 5, spDelta: 4, note: "肉山咔嚓咔嚓嚼着合成饼，让你清净地搬走了大量能源。" },
    nothing_there: { tag: "👁 主管加密回执", text: "【对着观察口摄像头比了一个规范手势，由主管协同瞬间重锁外闸】", effect: "manager", bonusBoxes: 6, managerTrustDelta: 2, spDelta: -6, note: "头顶红灯迅速绿转，你们打了一次漂亮的跨屏幕配合。" },
    shy_look: { tag: "💓 早安比心", text: "【趁笑脸还在时温柔朝玻璃挥手道别，气氛暖洋洋的】", effect: "safe_sp", bonusBoxes: 3, spDelta: 6, bondDelta: 2, note: "纸人好像满意得扭了扭身子，今日份心情超好！" },
    laetitia: { tag: "💓 拍照留念", text: "【用部门老式拍立得咔嚓跟她比耶合了个影，答应明天还带来给同伴看】", effect: "bond", bonusBoxes: 4, bondDelta: 4, spDelta: 6, note: "小萝莉高兴地把相纸抱在胸前，今天的好感度简直爆表！" },
    galaxy_child: { tag: "👁 星光许愿", text: "【和男孩约好‘只要还在这座大楼，大家轮流都会来看你’，稳住计数器】", effect: "calm", bonusBoxes: 4, counterDelta: 1, spDelta: 8, note: "鹅卵石闪烁了温柔一秒，小男孩破涕为笑。" },
    knight_despair: { tag: "💓 汇报近况", text: "【轻声告诉她‘大家都还好好活着，没有一个人丢在走廊里’】", effect: "safe_sp", bonusBoxes: 4, spDelta: 10, bondAllDelta: 2, note: "深海骑士长呼一口气，剑锋上的冷霜柔和了些许。" },
    judgement_bird: { tag: "👁 蒙眼默契", text: "【轻手轻脚像空气一样绕过它的听觉半径，不惊动天平完结作业】", effect: "safe", bonusBoxes: 4, spDelta: 4, note: "没有发出一丁点鞋跟声，稳妥通关。" },
    silent_orchestra: { tag: "👁 鼓掌谢幕", text: "【在最后一箱跳满瞬间，恰如其分地替无面乐团献上三声克制掌声】", effect: "calm", bonusBoxes: 5, angelaTrust: 4, spDelta: 4, note: "指挥家竟然停住动作朝你微不可察地致了一记谢幕礼。" },
    fairy_festival: { tag: "💊 采摘蜜露", text: "【趁小精灵绕圈起舞，顺手把角落一盒甜食和额外能源一并带走】", effect: "loot", bonusBoxes: 3, sandwichDelta: 1, note: "背包莫名多了一块高能甜点，今天的糖分稳了。" },
    happy_teddy: { tag: "💓 留条备忘", text: "【亲自在门框外小黑板用大红笔写上‘本轮进过的是我！下一班快换人！’】", effect: "bond", bonusBoxes: 4, bondAllDelta: 2, spDelta: 6, note: "超贴心的防雷提示，队友在监控那头给你点了个大大的赞！" },
    snow_queen: { tag: "👁 凝视冰冠", text: "【静静欣赏冰宫折射的微蓝光华而不轻易靠前，平安带走满箱】", effect: "safe", bonusBoxes: 4, spDelta: 6, note: "连寒风都在最后温柔了三分。" },
    big_bad_wolf: { tag: "💓 隔门顺毛", text: "【塞一根磨牙骨头顺手记下狼毛长度，安全撤出】", effect: "safe", bonusBoxes: 4, bondDelta: 2, note: "狼尾巴似乎极敷衍地拍了一下地板。" },
    king_of_greed: { tag: "🎭 画饼赊账", text: "【拍胸脯吹牛‘下班给你搬整座 12 区金库过来’，先稳住她撤离！】", effect: "prank", bonusBoxes: 5, spDelta: 6, prankDelta: 7, note: "贪婪女王被大饼忽悠得两眼发光，高兴地让你提前走出了门！" },
    army_in_black: { tag: "💊 检视粉红罐", text: "【从伪装粉红补给箱里顺出一支未拆封急救剂，悄无声息退场】", effect: "loot", bonusBoxes: 5, ampouleDelta: 1, note: "甜美糖衣下的真好用物资，白嫖一支安瓿美滋滋。" },
    blue_star: { tag: "👁 凝望星海", text: "【将心率控制在绝对冷静水平完成采样，稳妥退出引力场】", stat: "temperance", threshold: 62, bonusBoxes: 6, spDelta: 4, failSp: -22, note: "宛如深海潜行者般克制完美，安全带回大量 PE。" },
    melting_love: { tag: "💓 先行消毒", text: "【出气闸前自觉在风淋口狂冲三十秒防止传染同伴，赢得一致好评】", effect: "bond", bonusBoxes: 5, bondAllDelta: 3, spDelta: 6, note: "模范防疫干员！同事们看你的眼神充满放心。" }
  };

  Object.entries(ABNO_EXTRA_EVENTS).forEach(([id, ext]) => {
    const ab = ABNORMALITIES[id];
    if (!ab) return;
    if (ext.forbiddenWorks) ab.forbiddenWorks = ext.forbiddenWorks;
    ab.midEvents = [ab.midEvent].concat(ext.extraEvents || []);
  });
  Object.values(ABNORMALITIES).forEach(ab => {
    if (!ab.midEvents) ab.midEvents = [ab.midEvent];
    if (!ab.forbiddenWorks) ab.forbiddenWorks = [];
    const extra3 = THIRD_OPTION_BY_ABNO[ab.id];
    if (extra3) {
      ab.midEvents.forEach((ev) => {
        if (ev && Array.isArray(ev.options) && ev.options.length < 3) {
          ev.options.push({ ...extra3 });
        }
      });
    }
  });

  function getAbnoMidEvent(ab) {
    const pool = ab.midEvents && ab.midEvents.length ? ab.midEvents : [ab.midEvent];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ===== 异想体实时作业播报库（入室监测广播 + 结案走廊无线电吐槽，防剧透） =====
  const WORK_LIVE_BROADCASTS = {
    byWork: {
      instinct: [
        "📻【作业无线电 · 本能】防护面罩已落锁——传感器提示收容室内原始体征剧烈波动，请随时做好撤步准备！",
        "📻【作业无线电 · 本能】正在进行直接生物接触与投喂校对……控制室屏住呼吸盯着生命曲线。",
        "📻【作业无线电 · 本能】气闸内传出沉重碰响，好像有什么东西被稳稳按回了隔离线后方。"
      ],
      insight: [
        "📻【作业无线电 · 洞察】环境温湿度校准波启动，监测员正在把收容室空气读数一格格抹平。",
        "📻【作业无线电 · 洞察】记录板笔尖沙沙作响——哪怕面对不可名状之物，规范条文依然是最好的盾牌。",
        "📻【作业无线电 · 洞察】观察窗内雾气微散，收容偏好曲线正在悄悄显现清晰的轮廓。"
      ],
      attachment: [
        "📻【作业无线电 · 沟通】单向麦克风打开：作业员正尝试建立温和情感共鸣，精神读数伴随剧烈起伏。",
        "📻【作业无线电 · 沟通】收容室里飘出断断续续的轻声交谈——记住，共情可以赢来高产，也别忘了它是怪物。",
        "📻【作业无线电 · 沟通】情绪频段同步中……如果对方眼神开始不对劲，请立刻抽身退回气闸！"
      ],
      repression: [
        "📻【作业无线电 · 压迫】高压镇压电极充能完毕！全廊警示灯亮起微红——用冷酷铁律逼出能源吧。",
        "📻【作业无线电 · 压迫】铁器敲击防爆门发出刺耳回响，这可不是在谈感情，这是纯正的压制对抗！",
        "📻【作业无线电 · 压迫】空气骤然紧绷如弦——面对顽固异想体，有时候必须比它更冷酷三倍。"
      ]
    },
    byAbno: {
      one_sin: {
        enter: [
          "📻【03号单线播报】十字头骨空洞的眼眶微微泛白——控制部老实人的练手舒适区已开门！",
          "📻【03号单线播报】今天也有人在门口先深呼吸准备忏悔了，Malkuth 记下了本次工号。"
        ],
        complete: [
          "📻【03号结案播报】“一罪与百善”荆棘微微亮起，走廊里的燥郁都淡去了三分。",
          "📻【03号结案播报】骷髅下颌安安静静合拢，连带着你的黑眼圈都仿佛轻了一点。"
        ]
      },
      scorched_girl: {
        enter: [
          "📻【02号火险播报】喷淋头压力已调至最高，火柴头刚刚亮了一丝火星，盯紧温度计！",
          "📻【02号火险播报】灰烬味顺着门缝钻出来了——记住，别跟抱着巨型火柴的小姑娘来硬的！"
        ],
        complete: [
          "📻【02号结案播报】火柴头乖乖熄灭成淡灰冷烟，整条走廊安全度过高温窗口。",
          "📻【02号结案播报】警报红灯转回幽绿，火警喷淋险些淋湿控制室记事本。"
        ]
      },
      punishing_bird: {
        enter: [
          "📻【白鸟观察播报】圆滚滚的小白团子正拿黑豆小眼偷瞄你的手套……管住手，别挑衅它！",
          "📻【白鸟观察播报】警告：如听到‘咔哒’开门声不要慌张，更不要抄起棍子去砸它！"
        ],
        complete: [
          "📻【白鸟结案播报】小白鸟满足地拍了拍红胸脯跳回栖木，手指少挨一口就是胜利。",
          "📻【白鸟结案播报】它今天难得挺乖……只要没人手欠去打它，它简直像只真宠物。"
        ]
      },
      shy_look: {
        enter: [
          "📻【表情抓拍播报】全控制部员工都在盯着观察窗倒数换脸节奏——千万别撞上那张阴森怒脸！",
          "📻【表情抓拍播报】纸袋后传出窸窸窣窣声，它好像正偷偷根据你的脚步声切表情。"
        ],
        complete: [
          "📻【表情结案播报】皮袋人发出一声心满意足的塑料袋搓响，收集箱清脆弹开。",
          "📻【表情结案播报】观察站记录完毕：今日的笑脸甜度比食堂咖啡机强上一百倍。"
        ]
      },
      fairy_festival: {
        enter: [
          "📻【精灵监控播报】淡绿翅粉在空气中飞舞——别忘了小精灵最痛恨脚踏两条船的坏员工！",
          "📻【精灵监控播报】温柔童话门扉开启……可门内藏着比猛兽还霸道的独占欲。"
        ],
        complete: [
          "📻【精灵结案播报】绿粉闪烁着愈合伤势——友情警告：今天下班前别再靠近别的怪兽门了！",
          "📻【精灵结案播报】小精灵哼着歌目送你离开，嘴角还挂着一丝危险又甜美的笑意。"
        ]
      },
      laetitia: {
        enter: [
          "📻【小巫女玩偶房播报】蕾蒂希娅拎着蓬松黑裙蹦到窗边！手里又多了一只包装可疑的心形盒子！",
          "📻【小巫女玩偶房播报】茶会模式开启——别忘了把对蜘蛛的尖叫吞回肚子里！"
        ],
        complete: [
          "📻【小巫女结案播报】心形礼盒安安稳稳放在一边，没人拆开检查里面到底藏了几条腿。",
          "📻【小巫女结案播报】哥特小公主欢呼转圈，能源收集效率一路狂飙！"
        ]
      },
      happy_teddy: {
        enter: [
          "📻【泰迪排班播报】门框人脸核验中——请务必确认不是同一个人连着抱了这只熊两班！",
          "📻【泰迪排班播报】毛绒绒的双臂已经敞开……记住，泰迪熊的爱太沉重了，一般肋骨扛不住。"
        ],
        complete: [
          "📻【泰迪结案播报】小熊拍拍布肚子打了个盹，肋骨完整度 100%，完美换班成功！",
          "📻【泰迪结案播报】单只纽扣眼满意地眯起来，收集箱稳稳跳满绿灯。"
        ]
      },
      snow_queen: {
        enter: [
          "📻【终冬冰室播报】门内气温瞬间跌破零下三十度！护盾不够暖的同事请赶紧裹紧领口！",
          "📻【终冬冰室播报】冰晶细剑出鞘清鸣——冰雪女王已经准备好检验入室者的意志与诚意。"
        ],
        complete: [
          "📻【终冬结案播报】风雪暂歇，空气中飘散着几缕清冷银霜与完好的呼吸白汽。",
          "📻【终冬结案播报】女王垂下冰刃目送你踏出气闸，冰棺今天没有添新主人。"
        ]
      },
      red_shoes: {
        enter: [
          "📻【红舞鞋魅惑播报】广播声隐约混进了无伴奏华尔兹……盯紧自己的脚尖，不许跟着拍子晃！",
          "📻【红舞鞋魅惑播报】艳红鞋跟又自己往门口挪了两寸——保持冷静，绝对别做多余洞察！"
        ],
        complete: [
          "📻【红舞鞋结案播报】锯齿巨斧没有被拔出展示架，双脚仍稳稳套在制式军靴里！",
          "📻【红舞鞋结案播报】音乐声停歇了，只留下一地被军靴跺得咚咚响的安全感。"
        ]
      },
      singing_machine: {
        enter: [
          "📻【歌唱机声波播报】金属投料口震动开始！无论听见多么天籁的弦音，绝对不许把脑袋凑过去看！",
          "📻【歌唱机声波播报】血肉共鸣机预热中——今天别拿机器当交心对象。"
        ],
        complete: [
          "📻【歌唱机结案播报】总算掐断了那段诡异悦耳的咏叹调，收集器全员完整离场。",
          "📻【歌唱机结案播报】铁盖咔哒死锁，今晚的歌剧缺了活人伴奏遗憾散场。"
        ]
      },
      galaxy_child: {
        enter: [
          "📻【银河星海播报】小小宇宙里响起轻柔星光声——鹅卵石持有人终于回来探望这位爱哭鬼了。",
          "📻【银河星海播报】不要让星海孩子等待太久，他落一滴泪整条走廊都会渗水。"
        ],
        complete: [
          "📻【银河星海结案播报】男孩擦干眼角碎星露出了笑意，鹅卵石温暖地亮了起来。",
          "📻【银河星海结案报】星尘光晕散过走廊，令人疲惫感瞬间削减半截。"
        ]
      },
      magic_bullet: {
        enter: [
          "📻【魔弹契约播报】蓝色烟斗雾气穿透铁门——跟恶魔谈交易记住只看条款，别跟他套近乎！",
          "📻【魔弹契约播报】狙击镜蓝火已经亮起，门外的走廊似乎也隐隐进了弹道线。"
        ],
        complete: [
          "📻【魔弹契约结案播报】黑火枪管轻轻收起，今天没人被写进恶魔的子弹账单。",
          "📻【魔弹契约结案播报】交易干脆利落完成，桌上多出一排闪着冷光的能量方块。"
        ]
      },
      funeral_butterflies: {
        enter: [
          "📻【黑棺礼仪播报】六臂葬仪官缓步抬起沉重黑棺，纸片蝴蝶正停在防护面罩前盘旋……",
          "📻【黑棺礼仪播报】保持极度肃穆与冷酷！别用冲动的鲁莽破坏这场葬礼节奏。"
        ],
        complete: [
          "📻【黑棺礼仪结案播报】棺木扣环严丝合缝重新落锁，黑白蝴蝶悄然归于寂静。",
          "📻【黑棺礼仪结案播报】没有多出一张名字写上名册，圣宣的余韵稳稳落入箱中。"
        ]
      },
      queen_of_hatred: {
        enter: [
          "📻【魔法少女急救播报】今天走廊实在太太平了……赶快顺着她的英雄剧本狠狠夸两句稳住场面！",
          "📻【魔法少女急救播报】憎恶女王正攥紧魔杖四处张望‘反派在哪儿’，注意精神冲击预警！"
        ],
        complete: [
          "📻【魔法少女结案播报】粉蓝星芒重新轻快地绕回发卡，一条粉红巨龙危机又被忽悠了过去。",
          "📻【魔法少女结案播报】‘和平世界也是需要英雄镇场的！’这套说辞又续命了一班。"
        ]
      },
      big_bad_wolf: {
        enter: [
          "📻【暗林巨狼播报】低沉兽吼震动通风铁皮！若小红帽也在隔壁楼层，小心两边别同时炸锅！",
          "📻【暗林巨狼播报】饥饿狼爪刮过防爆门——拿稳武器跟这头野狼硬气对线吧！"
        ],
        complete: [
          "📻【暗林巨狼结案播报】大坏狼哼唧着卷起尾巴缩回暗影，看来暂且不会掀门找小红帽决斗了。",
          "📻【暗林巨狼结案播报】收集箱装得满满当当，野兽今天格外配合。"
        ]
      },
      king_of_greed: {
        enter: [
          "📻【黄金琥珀播报】金箔裂口散发灼热饥渴……别抠门，也不许谈心，照本能稳住贪欲的尺度！",
          "📻【黄金琥珀播报】奢华与吞噬的气息在空气里翻腾，金眸女王正挑剔打量今日来客。"
        ],
        complete: [
          "📻【黄金琥珀结案播报】金色晶体重新合拢，奢靡能源像金币般叮咚落满采集格。",
          "📻【黄金琥珀结案播报】它似乎勉强吃饱半成，没有滚出大门横冲直撞。"
        ]
      },
      knight_despair: {
        enter: [
          "📻【深海圣剑播报】三十六柄苍白剑影幽幽浮现——请用绝对诚恳与自律安抚这位守望者。",
          "📻【深海圣剑播报】蓝色泪光笼罩气闸，今天又能带着她的加护活下来吗？"
        ],
        complete: [
          "📻【深海圣剑结案播报】幽蓝星丝轻柔垂落，三十六剑静默归鞘致意。",
          "📻【深海圣剑结案播报】绝望并未蔓延到走廊外，这是难得的优雅一班。"
        ]
      },
      alriune: {
        enter: [
          "📻【瓷偶花香播报】白色干花细粉在空气漂浮——计数器只有 1 格！千万控制力道！",
          "📻【瓷偶花香播报】空白双眸转向来者，小心别太粗暴，也别完美得让它崩溃！"
        ],
        complete: [
          "📻【瓷偶花香结案播报】瓷冠裂纹没有扩大半毫，香粉静静落定，总算平稳过关！",
          "📻【瓷偶花香结案播报】没惊动瞬移法阵就是最棒的结果，全队松了口气。"
        ]
      },
      little_red: {
        enter: [
          "📻【猩红猎手播报】转轮左轮弹巢发出清脆咔嗒声——掏出真本事赢下这位赏金女侠的尊重吧！",
          "📻【猩红猎手播报】红色兜帽压得很低，今天谁在隔壁放跑了别的怪，她可真要拎枪出门！"
        ],
        complete: [
          "📻【猩红猎手结案播报】枪口移开，弹药箱上安安静静多出一摞亮闪闪的新能源。",
          "📻【猩红猎手结案播报】这场对峙算平手，佣兵通道也保持了良好雇佣信用。"
        ]
      },
      big_bird: {
        enter: [
          "📻【黄金提灯播报】所有顶灯随时可能断电——保护好自己的眼睛，别被那几十只金眸盯进魂里！",
          "📻【黄金提灯播报】黑毛巨鸟提着长明古灯靠近中，它又在担心‘外面会有坏怪兽’了。"
        ],
        complete: [
          "📻【黄金提灯结案播报】灯光准时复明！脑袋还稳稳长在脖子上，本轮守护任务达成。",
          "📻【黄金提灯结案播报】大鸟咕噜叹了口气退回羽毛阴影里，没有叼走任何人。"
        ]
      },
      judgement_bird: {
        enter: [
          "📻【倾斜天平播报】全廊响起生锈铁链晃动声——苍白损伤极度致命，切勿贸然失误！",
          "📻【倾斜天平播报】蒙眼裁决者缓缓转头，你的每一丝心虚都会让秤盘往下沉一分。"
        ],
        complete: [
          "📻【倾斜天平结案播报】天平指针在剧烈摆动后归于静止，绞绳缓缓缩回黑暗顶部。",
          "📻【倾斜天平结案播报】一次无可挑剔的公正采样，苍白雾气被成功锁死在内室。"
        ]
      },
      army_in_black: {
        enter: [
          "📻【粉红伪装播报】可爱娃娃正在立正敬礼！但别被 ZAYIN 牌子骗了——这间房里蹲着真 ALEPH！",
          "📻【粉红伪装播报】甜腻歌声之下藏着漆黑炸药引信，请保持微笑与极度警惕。"
        ],
        complete: [
          "📻【粉红伪装结案播报】四个粉红小人齐刷刷鼓掌收队，还好今天走廊里没出任何伤亡乱子！",
          "📻【粉红伪装结案播报】满载 26 格级真 ALEPH 红利安全撤回！"
        ]
      },
      smiling_bodies: {
        enter: [
          "📻【ALEPH 尸山警报】腐臭与黑油味道几乎冲破过滤面罩！几十张人脸齐齐盯着防爆门转动！",
          "📻【ALEPH 尸山警报】绝对禁止软弱或洞察试探！用最强本能与压迫镇住这团贪吃肉山！"
        ],
        complete: [
          "📻【ALEPH 尸山结案播报】防爆门重重砸死！肉山满足地呜咽缩回角落，收获了海量 PE-BOX！",
          "📻【ALEPH 尸山结案播报】只要走廊不出现倒地尸体，它就暂时不会发疯撞门。"
        ]
      },
      nothing_there: {
        enter: [
          "📻【ALEPH 拟态终极警报】不论里面用谁的声音哭喊求救——全部视为 100% 伪装！绝不许心软开门！",
          "📻【ALEPH 拟态终极警报】血肉外壳正在摩擦铁壁咔咔作响，把理智和护甲紧到极限！"
        ],
        complete: [
          "📻【ALEPH 拟态结案播报】“I love you……” 的扭曲回音被锁进门后，全员完好生还并带回 34 箱级高纯能源！",
          "📻【ALEPH 拟态结案播报】无人被夺皮覆写！这是只有顶尖王牌才能拿下的 ALEPH 功勋！"
        ]
      },
      silent_orchestra: {
        enter: [
          "📻【ALEPH 终章交响警报】纯白指挥家正注视乐谱……记住它的双极端规则，控制产箱别太失控也别太狂躁！",
          "📻【ALEPH 终章交响警报】苍白弦乐在寂静中震颤，鼓膜护罩已开启全功率。"
        ],
        complete: [
          "📻【ALEPH 终章交响结案播报】指挥棒稳稳停住！全廊库藏 PE 与理智条均未遭到乐章洗劫！",
          "📻【ALEPH 终章交响结案播报】这场致命的安静演奏会在你们脚下乖乖谢幕。"
        ]
      },
      blue_star: {
        enter: [
          "📻【ALEPH 圣星引力警报】苍白双腿森林正在轻轻战栗……唯有清醒纯粹的高自律/高谨慎意志可抗拒呼唤！",
          "📻【ALEPH 圣星引力警报】教堂般的蓝色赞美诗已回荡在通道中，抓紧扶手别被吸进心脏！"
        ],
        complete: [
          "📻【ALEPH 圣星结案播报】作业员双脚稳稳踏出星海大门，整座设施都在为这份清醒赞叹！",
          "📻【ALEPH 圣星结案播报】璀璨苍蓝晶格满载归位，没有一位灵魂迷失在星空里。"
        ]
      },
      melting_love: {
        enter: [
          "📻【ALEPH 凝胶隔离警报】鲜红粘液散发甜腻苹果香……高产伴随【粘液携带者】传染风险，切记遵守隔离令！",
          "📻【ALEPH 凝胶隔离警报】果冻少女扑在玻璃前讨要贴贴，千万守住隔离底线！"
        ],
        complete: [
          "📻【ALEPH 凝胶结案播报】风淋消毒已触发——若身上亮着粉红爱心粘液标，今晚千万别钻茶水间！",
          "📻【ALEPH 凝胶结案播报】高纯红胶晶能源入库，全屋果冻体仍安静沉浮。"
        ]
      },
      whitenight_echo: {
        enter: [
          "📻【ALEPH 终焉白夜警报】纯白羽翼正辐射无视护甲的灵魂苍白波！穿好顶级圣衣、抓紧战意直面圣骸！",
          "📻【ALEPH 终焉白夜警报】十二羽光轮悬于天顶——所有耳语都是虚妄，带回决定黎明的最终能源吧！"
        ],
        complete: [
          "📻【ALEPH 终焉白夜结案播报】刺目白光悄然收敛，作业员带着鲜血与最高荣光走出了最终圣堂！",
          "📻【ALEPH 终焉白夜结案播报】光之种储备大幅跳升！距离第 50 日的白昼又近了一大步！"
        ]
      }
    }
  };

  function pickWorkBroadcast(abnoId, workId, stage = "enter") {
    const abEntry = WORK_LIVE_BROADCASTS.byAbno[abnoId];
    const abPool = abEntry && Array.isArray(abEntry[stage]) ? abEntry[stage] : [];
    const workPool = WORK_LIVE_BROADCASTS.byWork[workId] || [];
    if (stage === "enter" && abPool.length && workPool.length) {
      return Math.random() < 0.72
        ? abPool[Math.floor(Math.random() * abPool.length)]
        : workPool[Math.floor(Math.random() * workPool.length)];
    }
    const pool = abPool.length ? abPool : workPool;
    if (!pool.length) return "📻【控制部即时播报】收容隔离门监测曲线运行中。";
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ===== 每日随机异常词条（增强每局随机性与主观视角彩蛋） =====
  const SHIFT_MODIFIERS = [
    {
      id: "manager_x_2x",
      name: "👁 主管开启「2.0x 快进」",
      tag: "彩蛋词条",
      desc: "主管似乎不耐烦地按下了上方操控台的二倍速播放！全廊时间流速感扭曲：今日额外 +1 常规行动槽，但每次工作额外消耗 3 SP。",
      slotBonus: 1, workSpPenalty: 3, peBonus: 0, dmgMod: 1.0
    },
    {
      id: "qlipoth_surge",
      name: "⚡ 逆卡巴拉动荡波",
      tag: "高危增产",
      desc: "设施底层的逆卡巴拉流极度暴躁！每次作业完成后 35% 概率动摇任一高危收容室，但今日 PE-BOX 产出 +2。",
      slotBonus: 0, workSpPenalty: 0, peBonus: 2, unstableChance: 0.35, dmgMod: 1.0
    },
    {
      id: "angela_calibration",
      name: "🖥 安吉拉冷酷校表日",
      tag: "系统干预",
      desc: "中央 AI 重新校准了物理滤镜：战斗中白伤/黑伤抗性提升 15%，但今日训练额外多花 4 PE（她称这叫‘合理算力税’）。",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, trainTax: 4, resistBonus: 0.15
    },
    {
      id: "rabbit_standby",
      name: "🐇 R公司兔子小队外廊待命",
      tag: "战术支援",
      desc: "缪的第四集团军兔子小队恰好在相邻扇区换防！今日呼叫兔子队清场费用暴跌 40%（仅需 18 PE）。",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, rabbitCost: 18
    },
    {
      id: "cognitive_filter_drop",
      name: "🩸 认知滤镜轻微掉帧",
      tag: "克苏鲁直视",
      desc: "不知是主管忘了续费还是滤镜模块老化，收容室里的轮廓偶尔露出原始肉块与齿轮……全员工作前勇气临时 +6，但每次作业多掉 2 SP。",
      slotBonus: 0, workSpPenalty: 2, peBonus: 1, fortitudeBonus: 6
    },
    {
      id: "crimson_mist_echo",
      name: "🗡 惩戒部红雾残响",
      tag: "狂战激励",
      desc: "走廊铁壁间仍回荡着那位传奇收尾人的气息，今日小队物理红色伤害提升 25%！",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, redDmgMult: 1.25
    },
    {
      id: "tt2_stutter",
      name: "⏳ TT2 时间颗粒卡顿",
      tag: "时空异动",
      desc: "昨天或许重演过？员工的肌肉记忆仍在发烫——今日体能训练属性额外 +2，但走廊尽头总有时钟倒转的幻听。",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, trainBonus: 2
    },
    {
      id: "high_alert_leak",
      name: "🚨 封锁闸门微漏警报",
      tag: "极高危",
      desc: "开局即有收容室处于临界紧张，但若在全天零出逃的情况下收班，额外奖励 10 PE-BOX！",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, perfectDayBonus: 10
    },
    {
      id: "chesed_espresso",
      name: "☕ 福利部破例特调咖啡",
      tag: "增益",
      desc: "Chesed 难得大方派发整壶高浓度手冲浓缩：今日全员自由巡检精力 +1 AP，作业后回复 +2 SP。",
      slotBonus: 0, workSpPenalty: -2, peBonus: 0, extraPatrolAp: 1
    },
    {
      id: "binah_tea_mist",
      name: "🍵 调律者的旧茶雾气",
      tag: "玄学高难",
      desc: "整条通道飘散苦涩红茶烟雾——每次高危 WAW/ALEPH 成功工作额外 +3 主管信赖，但所有敌方伤害 +12%。",
      slotBonus: 0, workSpPenalty: 1, peBonus: 1, enemyAtkMult: 1.12
    },
    {
      id: "hod_counseling",
      name: "🎗 培训部双倍安抚补贴",
      tag: "精神护盾",
      desc: "Hod 暗自调松了镇定药水发放口：今日治疗与休息回精神效用大幅放大，但压迫工作成功率 -6%。",
      slotBonus: 0, workSpPenalty: -1, peBonus: 0, resistBonus: 0.1
    },
    {
      id: "tiphereth_overload",
      name: "⚙ 中央本部能源双压",
      tag: "高产高压",
      desc: "两部中枢能源箱同时超频运行！今日每次提取工作 PE-BOX +2 且训练降价 3 PE，代价是更频繁触发熔毁！",
      slotBonus: 0, workSpPenalty: 2, peBonus: 2, trainTax: -3, unstableChance: 0.25
    },
    {
      id: "hokma_hourglass",
      name: "⏳ 霍克玛的静止沙漏",
      tag: "硬核自律",
      desc: "记录部停摆了回溯接口：今日禁止日内回溯重来，作为回报，全员工作成功基础率临时 +7%！",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, noRewindToday: true, workSuccessBonus: 7
    },
    {
      id: "malkuth_rush",
      name: "📋 控制部极限排班令",
      tag: "过劳高产",
      desc: "Malkuth 抱着写爆的夹板强行追加工作班次：今日行动槽 +2，但每次入室体力消耗 +3 HP。",
      slotBonus: 2, workSpPenalty: 0, workHpPenalty: 3, peBonus: 0
    },
    {
      id: "gebura_duel",
      name: "🩸 惩戒部猎场沸腾",
      tag: "极高危狂战",
      desc: "殷红血刃嗡鸣不休！今日镇压战全队物理攻击伤害 +30%，且压迫工作成功时固定多产 +2 PE！",
      slotBonus: 0, workSpPenalty: 1, peBonus: 0, redDmgMult: 1.3, oppressionPeBonus: 2
    },
    {
      id: "hamham_groupbuy",
      name: "🥪 HamHamPangPang 团购日",
      tag: "美食补给",
      desc: "后勤组秘密团购到了传说鸡排三明治！今晨开班即赠【能量三明治 +1】，全员额外回复 +4 SP。",
      slotBonus: 0, workSpPenalty: -1, peBonus: 0, startSandwich: 1
    },
    {
      id: "three_birds_wind",
      name: "🕊 黑森林起风了",
      tag: "神秘共鸣",
      desc: "森林深处的鸟鸣穿透地层！今日全员工作成功基础率 +5%，镇压胜利后额外回复全员士气，但敌方攻击略升 +8%。",
      slotBonus: 0, workSpPenalty: 0, peBonus: 1, workSuccessBonus: 5, enemyAtkMult: 1.08
    },
    {
      id: "fast_protocol_2x",
      name: "⏩ 2.0x 极限调律工单",
      tag: "高效率",
      desc: "主管与 Yesod 并机批改报表！今日行动槽 +1、提取工作产箱 +1 PE，不过连续高强度操作略费体力（+1 HP 损耗）。",
      slotBonus: 1, workSpPenalty: 0, workHpPenalty: 1, peBonus: 1
    },
    {
      id: "straw_universe",
      name: "🃏 世界草台班子日",
      tag: "抽象玄学",
      desc: "安吉拉与后勤系统似乎同时打了个盹：开局白嫖 +6 PE 启动补助，且今日全员沟通类作业亲和微升！",
      slotBonus: 0, workSpPenalty: 0, peBonus: 0, startPe: 6, workSuccessBonus: 4
    }
  ];

  // ===== 开局可选挑战协议（大幅提高重玩策略与挑战成就感） =====
  const CHALLENGE_PROTOCOLS = [
    {
      id: "quota_overdrive",
      name: "🔥 高压指标协议",
      badge: "指标 +25% · 产箱 +2",
      desc: "每班能源配额提升 25%（逼近极速熔毁极限），但每次成功收容额外多榨出 +2 PE-BOX。"
    },
    {
      id: "blind_containment",
      name: "👁 暗盲收容协议",
      badge: "隐藏未知偏好",
      desc: "新入库异想体默认全面隐藏四种作业偏好，必须靠【6 PE 解密】或实操积累观察度后才显现。"
    },
    {
      id: "ironman_no_rewind",
      name: "⏳ 铁人零回溯协议",
      badge: "一命到底 · 初始四维 +2",
      desc: "彻底锁死主管的日内记忆回溯键，以换取全员入职时勇气与正义额外 +2 的决死觉悟。"
    }
  ];

  // ===== 走廊突发随机遭遇池（班中完成作业后概率弹出，增强随机性与活人感） =====
  const CORRIDOR_ENCOUNTERS = [
    {
      id: "enc_lost_memo",
      title: "📄 角落里沾灰的折叠备忘录",
      desc: "你在控制部通风口格栅旁拾起一张边角卷起的旧便条，上面潦草画着前任员工用红笔圈出的异想体偏好提示与一串储物柜密码。",
      optA: {
        label: "仔细拓抄记录进随身终端（随机 1 只异想体观察度 +1 · 谨慎 +1）",
        effect: (lab) => {
          const targets = Object.values(lab.abnos).filter((a) => a.unlocked && a.obsLevel < 3);
          if (targets.length) {
            const pick = targets[Math.floor(Math.random() * targets.length)];
            pick.obsLevel = Math.min(3, pick.obsLevel + 1);
            pick.revealedPrefs = true;
          }
          lab.player.attrs.prudence = Math.min(99, lab.player.attrs.prudence + 1);
          return "📘 已将纸条情报录入档案（随机收容观察度 +1 · 谨慎 +1）。";
        }
      },
      optB: {
        label: "撬开密码对应的报废储物柜摸宝（库藏 +6 PE · 整活 +2）",
        effect: (lab) => {
          lab.peBank += 6;
          lab.prankScore = (lab.prankScore || 0) + 2;
          return "🔧 在废柜夹层翻出几块遗留的 PE 电池与旧徽章（库藏 +6 PE）。";
        }
      }
    },
    {
      id: "enc_angela_quiz",
      title: "🖥 走廊广播的 3 秒突发点名",
      desc: "头顶音箱滋啦一声切出 Angela 毫无起伏的女声：『临时算力校准测试。请汇报当前团队最优先的保命准则。』屏幕边的摄像头红点死死钉住了你。",
      optA: {
        label: "立正敬礼标准作答：“稳住计数器与四色抗性，绝不放任熔毁！”（安吉拉信赖 +4 · 自律 +1）",
        effect: (lab) => {
          lab.angelaTrust = (lab.angelaTrust || 0) + 4;
          lab.player.attrs.temperance = Math.min(99, lab.player.attrs.temperance + 1);
          return "🖥 广播沉默两秒后亮起绿灯（安吉拉信赖 +4 · 自律 +1）。";
        }
      },
      optB: {
        label: "冲镜头比个鬼脸：“先吃饱三明治才有力气活下来！”（全队 SP +6 · 整活 +4）",
        effect: (lab) => {
          lab.prankScore = (lab.prankScore || 0) + 4;
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 6);
          Object.values(lab.squad).forEach((c) => { if (c.status === "alive") c.sp = Math.min(c.maxSp, c.sp + 6); });
          return "😆 身后憋笑的米蕾差点呛到，团队紧绷氛围松了一截（全队 SP +6 · 整活 +4）。";
        }
      }
    },
    {
      id: "enc_mireille_snack",
      title: "🥪 米蕾袖兜里捂热的半块吐司",
      desc: "擦肩换班时，米蕾踮起脚左右张望确定洛琳不在走廊，飞快往你掌心塞了一块用铝箔纸仔细包好的热三明治：“趁热啃！刚才厨房多烤了一片培根！”",
      optA: {
        label: "掰成两半和她靠墙快速分食（你与米蕾 HP +8 / SP +8 · 米蕾好感 +5）",
        effect: (lab) => {
          lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 8);
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 8);
          if (lab.squad.mireille?.status === "alive") {
            lab.squad.mireille.hp = Math.min(lab.squad.mireille.maxHp, lab.squad.mireille.hp + 8);
            lab.squad.mireille.sp = Math.min(lab.squad.mireille.maxSp, lab.squad.mireille.sp + 8);
            lab.squad.mireille.bond = Math.min(100, lab.squad.mireille.bond + 5);
          }
          return "🥪 培根油脂的香气冲散了廊道铁锈味（双人 HP/SP +8 · 羁绊 +5）。";
        }
      },
      optB: {
        label: "打包塞进战地急救包留待硬仗（获得【能量三明治 +1】）",
        effect: (lab) => {
          lab.combatTools.sandwich = (lab.combatTools.sandwich || 0) + 1;
          return "🎒 已将热吐司稳稳收进后勤袋（能量三明治 +1）。";
        }
      }
    },
    {
      id: "enc_rowan_cache",
      title: "🔧 罗温撬歪的散热管道暗格",
      desc: "管道尽头传来金属叮当响，罗温正踩着铁梯半挂在半空冲你吹口哨：“喂！猜猜我在旧风管夹层撬出了什么宝贝——上任技术主管私藏的走私箱！”",
      optA: {
        label: "帮她一起接住掉出来的急救箱（获得【禁断急救安瓿 +1】· 罗温好感 +5）",
        effect: (lab) => {
          lab.combatTools.ampoule = (lab.combatTools.ampoule || 0) + 1;
          if (lab.squad.rowan?.status === "alive") lab.squad.rowan.bond = Math.min(100, lab.squad.rowan.bond + 5);
          return "💉 稳稳抱住一支密封完好的战地急救安瓿（安瓿 +1 · 罗温羁绊 +5）。";
        }
      },
      optB: {
        label: "把里面的浓缩 PE 电池直接倒进能源库（库藏 +8 PE · 勇气 +1）",
        effect: (lab) => {
          lab.peBank += 8;
          lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 1);
          return "⚡ 沉甸甸的能源块入库！（库藏 +8 PE · 勇气 +1）。";
        }
      }
    },
    {
      id: "enc_vespra_check",
      title: "🧥 洛琳冷着脸抛来的备用护腕",
      desc: "迎面遇上刚巡完走廊的洛琳。她扫了眼你袖口被异想体刮破的豁口，一声不吭摘下自己备用的防割战术护腕丢进你怀里，嘴里却依然不饶人：“破成这样很影响控制部体面，自己套上。”",
      optA: {
        label: "老老实实戴好向她道谢（HP +10 · 正义 +2 · 洛琳好感 +6）",
        effect: (lab) => {
          lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 10);
          lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 2);
          if (lab.squad.vespra?.status === "alive") lab.squad.vespra.bond = Math.min(100, lab.squad.vespra.bond + 6);
          return "🛡 护腕带点她残留的体温与金属冷香（HP +10 · 正义 +2 · 羁绊 +6）。";
        }
      },
      optB: {
        label: "笑着把护腕反系回她受伤的手背（洛琳 HP +12 · 羁绊 +8）",
        effect: (lab) => {
          if (lab.squad.vespra?.status === "alive") {
            lab.squad.vespra.hp = Math.min(lab.squad.vespra.maxHp, lab.squad.vespra.hp + 12);
            lab.squad.vespra.bond = Math.min(100, lab.squad.vespra.bond + 8);
          }
          return "💓 洛琳耳尖微不可察地泛了点红，哼了一声转头走开（洛琳 HP +12 · 羁绊 +8）。";
        }
      }
    },
    {
      id: "enc_celia_triage",
      title: "💉 塞莉娅的临时精神稳定剂",
      desc: "经过分诊口时，塞莉娅拿着一管淡蓝色玻璃针剂晃了晃，黑眸笑意微眯：“刚才那间屋子出来的人眼神都有点发直呢……要不要让我替你们顺手来一针提神？”",
      optA: {
        label: "卷起袖口请她扎上一针（全队 SP +10 · 塞莉娅好感 +5）",
        effect: (lab) => {
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 10);
          Object.values(lab.squad).forEach((c) => { if (c.status === "alive") c.sp = Math.min(c.maxSp, c.sp + 10); });
          if (lab.squad.celia?.status === "alive") lab.squad.celia.bond = Math.min(100, lab.squad.celia.bond + 5);
          return "❄ 冰凉药液顺静脉推入，耳边低语瞬间清净许多（全队 SP +10）。";
        }
      },
      optB: {
        label: "请她把这支浓缩药剂改注进配额样本箱（当日配额 +5 · 库藏 +4 PE）",
        effect: (lab) => {
          lab.quota += 5;
          lab.peBank += 4;
          return "⚡ 提炼反应爆出亮绿光芒（当日配额 +5 · 库藏 +4 PE）。";
        }
      }
    },
    {
      id: "enc_hamham_coupon",
      title: "🥪 通风口飘下的 HamHamPangPang 传说八折券",
      desc: "通风口呼呼吹出一张油墨还热乎的炸猪排三明治优惠券，背面用潇洒黑笔写着『九阶收尾人严选：没有三明治这班一天都上不下去』。卡米拉和洛琳当场顺着香味转过了头。",
      optA: {
        label: "当场按传单地址去食堂复刻神级三明治分食（全员 HP+10 / SP+10 · 整活+4）",
        effect: (lab) => {
          lab.player.hp = Math.min(lab.player.maxHp, lab.player.hp + 10);
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 10);
          Object.values(lab.squad).forEach((c) => {
            if (c.status === "alive") {
              c.hp = Math.min(c.maxHp, c.hp + 10);
              c.sp = Math.min(c.maxSp, c.sp + 10);
            }
          });
          lab.prankScore = (lab.prankScore || 0) + 4;
          return "🥪 喀嚓一口炸猪排配黑胡椒蛋黄酱，所有人都灵魂升华了（全队 HP/SP +10）！";
        }
      },
      optB: {
        label: "转手把限量券在员工黑市拍出高价（库藏 +10 PE · 获得三明治 +1）",
        effect: (lab) => {
          lab.peBank += 10;
          lab.combatTools.sandwich = (lab.combatTools.sandwich || 0) + 1;
          return "💰 黑市老饕秒拍成交！（库藏 +10 PE · 能量三明治 +1）。";
        }
      }
    },
    {
      id: "enc_2x_speed_ghost",
      title: "⏩ 走廊疑似出现『手贱二倍速』时间残影",
      desc: "一瞬间整个走廊的风速忽然翻倍，米蕾发尾都吹成平行线！耳机里传来主管尴尬的咳嗽声：『咳……刚才手滑按到了全局二倍速，趁这几秒赶紧决定干嘛！』",
      optA: {
        label: "趁二倍速鬼畜滑步飞奔过去拆掉一盏熔毁红灯！（立即清除 1 间熔毁警报 · 正义+2）",
        effect: (lab) => {
          const melt = Object.values(lab.abnos).find((a) => a.meltdown);
          if (melt) melt.meltdown = false;
          lab.player.attrs.justice = Math.min(99, lab.player.attrs.justice + 2);
          return melt
            ? `💨 你开启残影瞬步赶在倒计时归零前拍熄了【${ABNORMALITIES[melt.id].name}】的红灯（正义 +2）！`
            : "💨 走廊里只有你一个人开了 4 倍速来回漂移练兵（正义 +2）。";
        }
      },
      optB: {
        label: "果断原地按空格暂停躺平摸鱼两分钟（全队 SP +12 · 整活 +5）",
        effect: (lab) => {
          lab.prankScore = (lab.prankScore || 0) + 5;
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 12);
          Object.values(lab.squad).forEach((c) => { if (c.status === "alive") c.sp = Math.min(c.maxSp, c.sp + 12); });
          return "🛌 既然主管自己卡顿，全员就地席地而坐喘了口大粗气（全队 SP +12）。";
        }
      }
    },
    {
      id: "enc_cyber_muyu",
      title: "🪷 墙角遗落的『赛博电子木鱼 Pro Max』",
      desc: "不知哪位前任员工在墙角留了一台自带 LED 走马灯的电子木鱼，屏幕滚动着：『功德+1、白伤退散、主管手下留情』。只要轻拍一下就会发出清脆笃笃声。",
      optA: {
        label: "带头狂拍二十下“功德刷满，邪祟退散！”（全队 SP +14 · 自律 +1 · 安吉拉无语+3）",
        effect: (lab) => {
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 14);
          Object.values(lab.squad).forEach((c) => { if (c.status === "alive") c.sp = Math.min(c.maxSp, c.sp + 14); });
          lab.player.attrs.temperance = Math.min(99, lab.player.attrs.temperance + 1);
          lab.angelaTrust = (lab.angelaTrust || 0) + 3;
          return "🪷 笃笃笃笃！连一罪与百善房门内都似乎跟着默念了一句阿弥陀佛（全队 SP +14）。";
        }
      },
      optB: {
        label: "直接拆出里面的高容量电池倒进储能槽（库藏 +9 PE）",
        effect: (lab) => {
          lab.peBank += 9;
          return "🔋 功德不够能源来凑！拆出足足 9 格高纯电芯（库藏 +9 PE）。";
        }
      }
    },
    {
      id: "enc_v50_kfc",
      title: "🍗 贩卖机屏幕弹出：『我是前调律者，今天疯狂星期四』",
      desc: "控制部废旧自动贩卖机突然蓝屏闪烁一行抽象大字：『其实我没被拆掉，我是前首脑调律者加里翁！现在我在提取部没茶喝了，v 我 5 PE 请我喝热红茶，明天封你当部门大总管！』",
      optA: {
        label: "“尊嘟假嘟？不管了先 v 5 PE 看看啥抽象玩意！”（消耗 5 PE，随机爆出神级返利或道具！）",
        effect: (lab) => {
          if (lab.peBank >= 5) {
            lab.peBank -= 5;
            if (Math.random() < 0.72) {
              lab.peBank += 15;
              lab.combatTools.ampoule += 1;
              lab.prankScore = (lab.prankScore || 0) + 6;
              return "🎁 机器哐当吐出【15 PE + 急救安瓿 1 支】！谁在后台塞的？（净赚 +10 PE · 安瓿 +1）";
            }
            lab.player.attrs.temperance = Math.min(99, lab.player.attrs.temperance + 2);
            return "🤣 屏幕弹出『谢谢惠顾，你真是个老实人』，但全组笑麻了心态+100（自律 +2）！";
          }
          lab.peBank += 3;
          return "💸 你兜里连 5 PE 都没有，贩卖机怜悯地吐了 3 PE 给你买馒头（+3 PE）。";
        }
      },
      optB: {
        label: "对着机器侧面一脚飞踹：“少拿 Binah 骗我，吐出零钱来！”（库藏 +6 PE · 勇气 +1）",
        effect: (lab) => {
          lab.peBank += 6;
          lab.player.attrs.fortitude = Math.min(99, lab.player.attrs.fortitude + 1);
          return "🥾 物理维修永远好使！叮铃咣当掉出一堆钢镚（库藏 +6 PE · 勇气 +1）。";
        }
      }
    },
    {
      id: "enc_bread_war",
      title: "🥐 卡米拉与洛琳的『甜咸党终极对线』",
      desc: "路过装备架时，卡米拉正拿着红豆夹心面包，与手捧熏肉芝士三明治的洛琳爆发眼神火拼。两人的目光同时像雷达一样锁定了路过的你：“别装瞎！站队！哪个才是男人战前神食？！”",
      optA: {
        label: "端水大师启动：“小孩子才选！全都要，我再请两位大美女加杯热奶咖！”（双人好感 +7）",
        effect: (lab) => {
          if (lab.squad.vespra?.status === "alive") lab.squad.vespra.bond = Math.min(100, lab.squad.vespra.bond + 7);
          if (lab.squad.camilla?.status === "alive") lab.squad.camilla.bond = Math.min(100, lab.squad.camilla.bond + 7);
          return "✨ 俩姐妹同时哼了一声收起武器，嘴角却都翘了起来（洛琳 & 卡米拉羁绊 +7）。";
        }
      },
      optB: {
        label: "😈 极限作死：“这还用选？肯定是大早上主管和安吉拉画的大饼最顶饱！”",
        effect: (lab) => {
          lab.player.hp = Math.max(5, lab.player.hp - 4);
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 14);
          lab.prankScore = (lab.prankScore || 0) + 8;
          Object.values(lab.squad).forEach((c) => {
            if (c.status === "alive") {
              c.sp = Math.min(c.maxSp, c.sp + 12);
              c.bond = Math.min(100, c.bond + 5);
            }
          });
          return "💥 你喜提洛琳和卡米拉一人一记爱的脑瓜崩（HP -4），但全队当场笑出眼泪压力清零（全员 SP+12 / 好感+5）！";
        }
      }
    },
    {
      id: "enc_hajimi_bird",
      title: "🐤 垃圾桶上发出『哈基米』怪叫的惩戒鸟",
      desc: "明明没到出逃时间，一只迷你白团子却不知从哪溜出来蹲在垃圾桶盖上，歪头冲你发出了一声极其不科学、像猫又像电子音的『哈基米～』……等等，这绝对是收容室隔音膜破了引发的集体幻听！",
      optA: {
        label: "小心伸出一根指头给它顺顺头顶绒毛：“乖哈基米，别炸毛了哈”（整活 +6 · SP +8）",
        effect: (lab) => {
          lab.prankScore = (lab.prankScore || 0) + 6;
          lab.player.sp = Math.min(lab.player.maxSp, lab.player.sp + 8);
          return "🕊 白团子舒服地啾啾两声自己扑棱回通风口了（全员心率恢复 SP +8）。";
        }
      },
      optB: {
        label: "顺手拿透明胶带把旁边松动的隔离门缝黏两圈压压惊（当前熔毁度降缓 · 谨慎 +2）",
        effect: (lab) => {
          lab.meltdownGauge = Math.max(0, (lab.meltdownGauge || 0) - 1);
          lab.player.attrs.prudence = Math.min(99, lab.player.attrs.prudence + 2);
          return "🩹 谁说透明胶带救不了世界？设施熔毁读数硬生生退回 1 格（谨慎 +2）！";
        }
      }
    }
  ];

  // ===== 随机收容草案模板（12天动态抽取，覆盖全 28 只正版异想体、黑森林三鸟与魔法少女三姐妹） =====
  const RANDOM_POOL = {
    zayin: ["fairy_festival", "army_in_black"],
    teth: ["scorched_girl", "punishing_bird", "shy_look"],
    he: ["funeral_butterflies", "magic_bullet", "red_shoes", "singing_machine", "laetitia", "galaxy_child", "happy_teddy", "snow_queen"],
    waw: ["queen_of_hatred", "big_bird", "alriune", "little_red", "knight_despair", "judgement_bird", "big_bad_wolf", "king_of_greed"],
    aleph: ["whitenight_echo", "smiling_bodies", "nothing_there", "silent_orchestra", "blue_star", "melting_love"]
  };

  // ===== 脑叶控制部互动问答（涵盖机制、异想体梗与彩蛋） =====
  const LAB_QUIZZES = [
    {
      id: "q_color_black", dept: "情报部",
      q: "【生存基础】当收容室内的异想体造成【BLACK 黑伤】时，实际上同时在侵蚀员工的什么？",
      options: ["A. 仅扣减 HP 肉体生命", "B. 同时按比例扣减 HP（肉体）与 SP（理智精神）", "C. 仅扣减最大生命值上限且无视护甲"],
      correct: 1,
      explain: "黑伤（BLACK）是对肉体与精神的双重腐蚀！面对『尸山』『葬蝶』等高黑伤异想体时双抗护甲缺一不可。",
      reward: { pe: 6, sp: 6 }
    },
    {
      id: "q_punishing_bird", dept: "控制部",
      q: "【应急守则】『惩罚鸟』不知为何自己晃出收容室在走廊蹦跶啄人时，下列哪种做法能最快活下来？",
      options: ["A. 立刻集火把它打死免得它越啄越痛", "B. 不管它，让全员散开别去攻击这只小白鸟", "C. 立刻派最高防御坦克上去压迫它"],
      correct: 1,
      explain: "千万别打惩罚鸟！一旦你攻击它，它会当场张开血盆大嘴把攻击者一口吞成血沫；放着不管它啄累了自己就飞回去了。",
      reward: { pe: 6, sp: 6 }
    },
    {
      id: "q_magic_bullet", dept: "惩戒部",
      q: "【装备禁忌】E.G.O 武器『魔弹（Magic Bullet）』拥有犯规级的贯穿射程，但恶魔在枪膛里留了什么陷阱？",
      options: ["A. 每发子弹都会反噬扣减使用者 20% 生命", "B. 第七发子弹一定会不分敌我击中自己人", "C. 只对 ZAYIN 级敌人有效"],
      correct: 1,
      explain: "魔弹的第七颗子弹永远属于你最不想击中的人（包括你自己和队友）！",
      reward: { pe: 7, sp: 4 }
    },
    {
      id: "q_manager_x", dept: "总控监控",
      q: "【员工私下传闻】为什么头顶玻璃墙后那位神秘的新主管『X』，有时会让整座走廊突然像放电影一样加速？",
      options: ["A. 设施能源过载导致时间轴漂移", "B. 主管又嫌日常刷能量太慢，用操控面板按下了 2 倍速", "C. 玛尔库特偷喝了提神浓缩液"],
      correct: 1,
      explain: "在第一人称员工眼里，主管 X 的暂停与二倍速快捷键简直像某种不可名状的时空神迹。",
      reward: { pe: 6, sp: 8, angelaTrust: 2 }
    },
    {
      id: "q_angela_time", dept: "研发机密",
      q: "【禁忌档案】为了提炼光之种，主管与安吉拉在时间压缩设施里经历的总主观时长大约到了什么量级？",
      options: ["A. 恰好五十天整", "B. 数十万年到上百万年的漫长剧本重演", "C. 三个月实习期"],
      correct: 1,
      explain: "对员工而言只是几十天的噩梦，对不能跳过任何一毫秒感知的 AI 安吉拉来说，那是被生生拉长到百万年的无尽囚笼。",
      reward: { pe: 8, sp: 4, angelaTrust: 5 }
    },
    {
      id: "q_nothing_there", dept: "研发部",
      q: "【生命底线】如果在收容室昏暗灯光里听见熟悉女同事喊‘主管，救救我！门锁住了！’你首先应该检查什么？",
      options: ["A. 立刻刷卡冲进去英雄救美", "B. 确认她的膝盖和脊椎有没有反着弯折，且用暗号对口令", "C. 请她吃颗糖果"],
      correct: 1,
      explain: "『一无所有（Nothing There）』最擅长披着战友皮囊学人话——一旦开门迎来的就是一句 ‘Goodbye’！",
      reward: { pe: 8, sp: 5 }
    },
    {
      id: "q_rabbit_team", dept: "安保部",
      q: "【军事常识】当你按下按钮把 R 公司的『兔子小队』放进部门镇压暴走时，走廊里还留着己方重伤员工会怎样？",
      options: ["A. 兔子小队会贴心地先把同事背进医疗室再开枪", "B. 兔子小队实行封锁格杀——连带着没撤离的己方员工一起扫成马蜂窝", "C. 兔子们只会用麻醉针"],
      correct: 1,
      explain: "“把草地啃得寸草不生，才是好兔子。”封锁线一落，兔子队可不管谁穿着 L 社制服！",
      reward: { pe: 7, sp: 5 }
    },
    {
      id: "q_queen_hatred", dept: "中央本部",
      q: "【反直觉法则】如何防止『憎恶女王』因为“太久没有邪恶发生”而自己气成狂暴粉红黑龙冲出来毁灭世界？",
      options: ["A. 全天绝对零失误、零死亡、太平无事度过", "B. 偶尔故意制造少量无害受控危机或让工作维持在中等节奏，别让她觉得自己失业", "C. 对她执行最高强度压迫"],
      correct: 1,
      explain: "如果没有坏蛋可以打倒，正义使者就会陷入存在危机然后亲自化身恶龙！",
      reward: { pe: 7, sp: 6 }
    },
    {
      id: "q_smiling_bodies", dept: "惩戒部",
      q: "【绝密警示】镇压『微笑的尸山』时最忌讳拖泥带水。它每逢战场上出现减员或拖延会怎样？",
      options: ["A. 羞愧地退回盒子", "B. 疯狂吞噬倒地尸骸回复巨额生命并进入高阶恐怖形态", "C. 只会发呆哭泣"],
      correct: 1,
      explain: "别给尸山留战利品！要么第一时间以高爆发压死，要么趁它没长大前强攻弱点。",
      reward: { pe: 8, sp: 5 }
    },
    {
      id: "q_alriune", dept: "福利部",
      q: "【奇葩机制】WAW 级瓷偶『爱娜温』的逆卡巴拉计数器极度神经质，除了工作太‘差’以外，什么情况也会逼它瞬移出逃？",
      options: ["A. 对她执行了过分完美（评价‘优’）反而惊扰了它的人偶美梦", "B. 在房间里放轻音乐", "C. 派女性员工去工作"],
      correct: 0,
      explain: "太差不行、太好也不行——爱娜温要求的是像对待易碎瓷器一样刚刚好的【良】等分寸。",
      reward: { pe: 8, sp: 5 }
    },
    {
      id: "q_red_shoes", dept: "培训部",
      q: "【认知污染】穿着『红舞鞋』的狂徒高举巨斧冲出走廊时，它们心里在想什么？",
      options: ["A. 想去报名舞蹈大赛", "B. 狂热地想要砍掉眼前同事的脚踝来‘换上最美的鞋’", "C. 想找餐厅要杯冰水"],
      correct: 1,
      explain: "千万别让低自律员工面对红舞鞋的诱惑，更别对它使用洞察！",
      reward: { pe: 6, sp: 6 }
    },
    {
      id: "q_sephirah_yesod", dept: "情报部",
      q: "【部门文化】被情报部部长 Yesod（耶索德）发现你在报告里写了错别字或者领带歪了五度，会发生什么？",
      options: ["A. 他会温柔地拍拍你肩膀说没关系", "B. 迎接连环三页批注退稿加上一顿毫不留情的毒蛇逻辑审问", "C. 扣掉半盒薯片"],
      correct: 1,
      explain: "不过只要条理清晰、数据过硬，耶索德反而是最不让你白白去送死的那类上司。",
      reward: { pe: 6, sp: 6 }
    },
    {
      id: "q_silent_orchestra", dept: "提取部",
      q: "【ALEPH 禁忌】面对古典音乐天灾『沉默乐团（T-01-31）』时，为什么有时做得太“完美（优）”反而同样危险？",
      options: ["A. 因为乐手嫌你打拍子太响", "B. 它最讨厌任何极端评分，太【差】或过【优】都会刺激乐章推进并盗走大量库藏能源！", "C. 因为必须全员戴着耳机才能进门"],
      correct: 1,
      explain: "完美和失败都是喧嚣——对待沉默乐团，稳妥的【良】等评价才最不容易提前敲响第四乐章终曲。",
      reward: { pe: 9, sp: 5 }
    },
    {
      id: "q_knight_despair", dept: "安保部",
      q: "【骑士的誓言】若你拿到了『绝望骑士（O-01-73）』系下的深蓝泪光加护丝带，什么事绝对不能让披戴者做？",
      options: ["A. 让她拿着加护去安稳喝咖啡", "B. 在她眼前阵亡或疯掉——失去受护者会立刻把骑士逼疯破笼化身三十六把穿刺死神剑阵！", "C. 用黑伤攻击敌人"],
      correct: 1,
      explain: "那位少女骑士只求有人能活着撑住她的剑鞘，一旦连受护之人也化作尸骸，绝望就会倾泻整栋大楼。",
      reward: { pe: 8, sp: 6 }
    },
    {
      id: "q_three_birds", dept: "绝密警告",
      q: "【黑森林的童话】当『惩罚鸟』『大鸟』与『审判鸟』三双眼睛同时汇聚到同一座分部设施时，老员工最怕什么？",
      options: ["A. 三只鸟会在茶水间抢面包屑", "B. 黑夜尽头走出的“终末之鸟”——一旦三者产生共鸣失衡，没有几条人命收不了场", "C. 羽毛堵塞通风口"],
      correct: 1,
      explain: "各自为了守护森林而变成怪物的三只鸟一旦合为一体，便是连 ALEPH 都战栗的黑森林灾难。",
      reward: { pe: 9, sp: 5 }
    },
    {
      id: "q_pale_armor", dept: "福利部",
      q: "【生存算数】若你穿着 ZAYIN 西装（苍白抗性 2.0）走进苍白伤害 `PALE` 房间或迎战白夜使徒，会发生什么？",
      options: ["A. 仅仅擦破一点袖口", "B. 哪怕满血也会被双倍百分比灵魂贯穿当场蒸发大半管血条！", "C. 只扣一点精神值"],
      correct: 1,
      explain: "PALE 伤害按最大生命百分比并乘以护甲倍率结算——面对白夜/审判鸟，穿苍白抗 0.5~0.8 的 E.G.O 护衣才是硬道理！",
      reward: { pe: 8, sp: 6 }
    },
    {
      id: "q_ego_cap", dept: "惩戒部",
      q: "【军械纪律】为什么真正的 ALEPH 级旗舰 E.G.O（如『失乐园』『裁决余响』『Da Capo』）在设施里严格限定只有 1 件配额？",
      options: ["A. 仓库架子摆不下", "B. 因为它们是从最疯狂奇点强行抽取的唯一核心，必须精准交给最能抗线、或属性刚好破门坎的王牌", "C. 因为主管懒得画图纸"],
      correct: 1,
      explain: "把唯一一件『失乐园』或『拟态』给抗线前锋、给其他姐妹搭好『星之声』『圣宣』或『R社甲』才是老练主管的配装美学！",
      reward: { pe: 8, sp: 6 }
    },
    {
      id: "q_whitenight_apostles", dept: "记录部",
      q: "【终末常识】面对 ALEPH 级『白夜（T-03-46）』及其十二使徒时，为什么老员工都盯着它头顶的轮次警告？",
      options: ["A. 因为第 3 轮它会自己下班", "B. 因为它每数轮就会展开厚重圣盾并召唤使徒，必须留着王牌破盾技打碎护盾再集火！", "C. 因为需要对着它唱赞美诗"],
      correct: 1,
      explain: "白夜周期性张开 160 点圣壁护盾并召唤持镰使徒——捏好主角破盾号令或高破甲连携技才能斩断圣咏！",
      reward: { pe: 9, sp: 6 }
    },
    {
      id: "q_one_sin_confess", dept: "控制部",
      q: "【原点启示】虽然『一罪与百善』是全设施最温和的 ZAYIN 骷髅头，但在原作里它其实拥有什么惊天隐藏力量？",
      options: ["A. 能当场复活全组同事", "B. 当面对降临的伪神『白夜』真诚忏悔一击，这颗小小的头骨能一击降下天谴白雷直接制裁并重创白夜！", "C. 能自动烤制培根三明治"],
      correct: 1,
      explain: "百善涤清千罪——哪怕最卑微的一点良知，也能在终极绝望面前刺穿伪神的十二对羽翼。",
      reward: { pe: 8, sp: 6 }
    },
    {
      id: "q_synergy_duo", dept: "培训部",
      q: "【实战配合】在控制部遭遇棘手越狱战时，如何才能直接在战场上触发扭转乾坤的『双人羁绊连携技』？",
      options: ["A. 随便拉两个没说话的人站一起", "B. 将特定一对搭档（如洛琳×塞莉娅、米蕾×罗温、艾莉丝×卡米拉）培养至羁绊均 ≥ 62 且同时留在前线！", "C. 消耗全部三明治即可触发"],
      correct: 1,
      explain: "平时茶水间递烟、暗房加密、兵器库换药攒下来的羁绊绝非无用——62 羁绊即可打出破盾群伤或全员回血连携！",
      reward: { pe: 8, sp: 6 }
    },
    {
      id: "q_day39_lore", dept: "机密档案",
      q: "【时间轴真相】为什么我们的队伍是在公司总历『第 39 日（DAY 39/50）』才被征召进入控制部顶班？",
      options: ["A. 前 38 天主管一直在放假钓鱼", "B. 前 38 天设施已经经历数轮大减员与核心磨合，距离第 50 日光之种成熟仅剩最后 12 天高危生死窗口！", "C. 因为电梯坏了修了一个月"],
      correct: 1,
      explain: "你顶替的正是前 38 日消耗战划掉的工号——在最后的 12 班里熬到第 50 日，才有可能真正走出去。",
      reward: { pe: 8, sp: 8, angelaTrust: 3 }
    }
  ];

  // ===== 第一人称主管观察 & 安吉拉/月计彩蛋语录库 =====
  const EASTER_EGG_LOGS = [
    { text: "【监控镜头异动】你抬头望向走廊死角。圆顶黑球摄像头无声转了半圈正对着你——隔着认知滤镜后的屏幕，那位被称为‘X’的主管似乎正停下鼠标在偷看你的工牌信息。", angelaTrust: 1, sp: 3 },
    { text: "【时间轴失真瞬间】你眨了眨眼，发现前方提着咖啡杯走过的同事突然像开了二倍速一样‘咻’地滑出了屏幕外。……主管，你又嫌今天能量涨得太慢了吗？", angelaTrust: 1, sp: -2 },
    { text: "【耳麦电流杂音】广播突然插进一句不该属于今天日程的声线：‘别总盯着镜头看，四号组小鬼。你现在每一次呼吸都算在循环成本里。’——那是安吉拉忘记关掉旁路麦了吗？", angelaTrust: 4, sp: 2 },
    { text: "【地面血渍彩蛋】你在墙缝里踢到一枚发黑的子弹壳，上面刻着一行小字：‘第七发，不要打中自己想保护的人。’", sp: 4 },
    { text: "【休息室涂鸦】白板角落被前任死去的员工画了一只流汗的小鸟，旁边写着：‘千万不要手贱点惩罚鸟，我拿半条腿担保。’", sp: 5 },
    { text: "【安吉拉全息闪烁】电梯液晶屏莫名黑屏了 0.4 秒，映出一位蓝发金眸女性极其疲惫的侧影，下一秒瞬间恢复成甜美微笑的标准欢迎词。", angelaTrust: 5, sp: -2 },
    { text: "【不知哪里飘来的黑羽】三只鸟在遥远的另一座分部似乎曾经合体过……幸好这里今天还稳得住。", sp: 3 },
    { text: "【主管的暂停瞬间】整座部门的警告灯突然停在半空闪烁不坠！空气凝滞了整整两秒——不用猜，肯定是上方那位主管刚看见高危报警、吓得猛拍空格键暂停看图鉴去了。", angelaTrust: 2, sp: 4 },
    { text: "【控制台的咖啡渍】玻璃倒影上方隐约印着一个圆圆的马克杯底痕，大约属于那个连续四十八小时盯着我们血条不肯闭眼的主管。", angelaTrust: 2, sp: 4 },
    { text: "【安吉拉的后台注释】耳麦不小心漏出半秒滴答打字声：‘第44028次，此小组依然保留了买全脂牛奶和互相恶作剧的低效习惯——注：暂未列入清除序列。’", angelaTrust: 6, sp: 2 }
  ];

  // ===== 高自由度角色交互 & 恶作剧系统 =====
  const CHARACTER_INTERACTIONS = {
    vespra: {
      name: "洛琳", role: "前老兵 · 嘴硬护短搭档",
      accent: "#f87171",
      options: [
        {
          id: "vespra_candy",
          label: "😈【恶作剧】趁她转头看表时往她黑咖啡里偷塞三颗跳跳糖",
          type: "prank",
          outcomes: [
            { text: "洛琳一口闷进嘴里，下一秒脸颊肌肉抽搐着啪嗒把杯子墩在桌上：‘……你小子活腻了是吧？！’嘴上这么骂，却气笑似地弹了你一个脑瓜崩。", spAll: 6, bond: 4, prank: 8, hpSelf: -4 },
            { text: "跳跳糖在她嘴里噼里啪啦炸开！洛琳面无表情抓起你的衣领按在冷壁上逼近鼻尖：‘……味道还行。下次再乱加料，我就用你薪水赔咖啡豆。’", spAll: 8, bond: 6, prank: 10, spSelf: 4 }
          ]
        },
        {
          id: "vespra_scare",
          label: "🎭【作死整蛊】偷偷用打火机在背后模拟‘焦化少女’擦火柴的声响",
          type: "prank",
          outcomes: [
            { text: "唰——几乎不到半秒！冰凉的电棍已经架在了你咽喉半寸前。认出是你后，洛琳呼吸急促了两秒才收棍狠捶你肩膀：‘别拿这种玩笑赌命，蠢货……吓死老娘了。’", bond: 5, prank: 9, spSelf: -4, spTarget: -4, fortitudeBonus: 1 }
          ]
        },
        {
          id: "vespra_smoke",
          label: "🚬【默契摸鱼】分她半根烟并帮忙校对 E.G.O 武器击发保险",
          type: "bond",
          outcomes: [
            { text: "她熟稔地用你掌心挡住风点着烟，烟雾后面紧绷的眉梢罕见地松弛下来：‘今天别冲太前。真出事了往我身后躲，老娘手里这根棍子还没钝呢。’", bond: 8, spTarget: 10, spSelf: 8, peCost: 0 }
          ]
        },
        {
          id: "vespra_boots_pact",
          label: "🥾【深夜约定】替她偷偷塞进两双羊毛防寒鞋垫并约定发薪后回 14 区东街看看",
          type: "bond",
          reqDay: 6,
          outcomes: [
            { text: "洛琳握着软绵绵的鞋垫怔了半天，才偏过头嘴硬嘀咕：‘……多管闲事的家伙。不过真走出去了，东街那家面馆我请客，不许跑。’", bond: 12, spTarget: 12, hpSelf: 6, spAll: 6 }
          ]
        },
        {
          id: "vespra_abstract_meme",
          label: "🗿【发疯对暗号】一本正经凑过去小声问她：‘前辈，如果今天全灭了算不算带薪躺平？’",
          type: "prank",
          outcomes: [
            { text: "洛琳擦电棍的手停住两秒，冷艳面瘫脸绷不住吐出一句：‘算你提前销户。……不过你要是敢躺，我就把你骨灰盒也带去东街打卡。’", bond: 6, prank: 10, spAll: 7, spSelf: 5 }
          ]
        }
      ]
    },
    mireille: {
      name: "米蕾", role: "控制部新人 · 嘴碎手册控",
      accent: "#34d399",
      options: [
        {
          id: "mireille_note",
          label: "😈【恶作剧】把她藏在袜筒里的‘遗书小抄’偷偷换成你的 Q 版鬼脸涂鸦",
          type: "prank",
          outcomes: [
            { text: "米蕾摸出来看了一眼当场红温跳脚，举着手册满控制部追了你半圈，气喘吁吁地笑骂：‘这下连真害怕的情绪都被你气没了啦！’", spAll: 8, bond: 6, prank: 8, spTarget: 12 }
          ]
        },
        {
          id: "mireille_bird",
          label: "🔦【吓唬闹腾】拿手电筒顶在头顶学大鸟灯笼晃她眼睛",
          type: "prank",
          outcomes: [
            { text: "‘呜哇——不要啊！大鸟怎么跑到茶水间来了！’她吓得抱头蹲下，看清是你后气鼓鼓往你兜里塞了两块黑巧克力当‘精神赔偿’。", bond: 4, prank: 7, hpSelf: 4, spTarget: 6 }
          ]
        },
        {
          id: "mireille_toast",
          label: "🍓【暖心投喂】把餐厅顺来的草莓夹心吐司塞给她并一起复盘作业表",
          type: "bond",
          outcomes: [
            { text: "她两眼亮晶晶地小口咬住吐司，边嚼边含糊把最难记的四色公式抄到你手心上：‘有你在的话……说不定我们真能拿满分活到最后呢！’", bond: 8, spTarget: 12, spSelf: 6, prudenceBonus: 1 }
          ]
        },
        {
          id: "mireille_letter",
          label: "✉【一起改信】帮她给妈妈重写封报喜不报忧的漂亮长信，末尾盖上你俩并排的手印",
          type: "bond",
          reqDay: 5,
          outcomes: [
            { text: "米蕾开心地抱着信封在桌上打滚，小心翼翼折成一个小星星塞进你胸兜：‘这封信等走出去以后，一定亲手寄回老家！’", bond: 12, spTarget: 14, spSelf: 10, temperanceBonus: 1 }
          ]
        }
      ]
    },
    rowan: {
      name: "罗温", role: "安保前卫 · 爽朗机修姐",
      accent: "#60a5fa",
      options: [
        {
          id: "rowan_duck",
          label: "🦆【恶作剧】往她机油工装裤兜里悄悄塞进一只会按响的发光橡皮鸭",
          type: "prank",
          outcomes: [
            { text: "罗温刚一弯腰扛重型板材，腰兜里就发出惨烈的一声‘嘎——！！’全安保部走廊寂静三秒后爆发哄笑。她拎着橡皮鸭对你露出了危险又爽朗的虎牙笑。", spAll: 8, bond: 7, prank: 9, spTarget: 10 }
          ]
        },
        {
          id: "rowan_poke",
          label: "🔧【偷袭试胆】趁她专注焊护甲时用冰可乐罐突然贴她后颈",
          type: "prank",
          outcomes: [
            { text: "‘哇擦冰死个人——！’罗温一跃而起反手把你的脑袋夹在腋下猛揉一通头发，顺手把剩下那半罐可乐倒进了你领口。", bond: 6, prank: 8, spSelf: 8, spTarget: 8 }
          ]
        },
        {
          id: "rowan_massage",
          label: "🛠【贴近陪伴】钻进她窄窄的维修隔间帮她捶肩并打下手递扳手",
          type: "bond",
          outcomes: [
            { text: "她卸下沉重肩甲叹了口长气，肩线隔着工装背心温热得发烫：‘手劲还挺准嘛……等下班真有空的话，别客气，过来多靠一会儿。’", bond: 9, hpTarget: 10, spTarget: 10, spSelf: 8 }
          ]
        },
        {
          id: "rowan_garage",
          label: "🚗【勾肩谋划】拿记号笔和她在电路图背面画第 8 区修车行的招牌草图",
          type: "bond",
          reqDay: 6,
          outcomes: [
            { text: "罗温两眼发亮地把扳手一摔，顺手把胳膊重重搭在你肩上哈笑：‘行啊合伙人！到时候店里专门给你留个最软的修车沙发躺着喝冰汽水！’", bond: 12, spTarget: 12, spSelf: 10, fortitudeBonus: 1 }
          ]
        }
      ]
    },
    celia: {
      name: "塞莉娅", role: "福利医疗 · 笑眯眯毒舌药师",
      accent: "#c084fc",
      options: [
        {
          id: "celia_saline",
          label: "🧪【作死整蛊】偷偷把她案头的一瓶生理盐水标签换成‘主管特调红茶’",
          type: "prank",
          outcomes: [
            { text: "塞莉娅盯着歪歪扭扭的字迹微笑了足足两秒，随后笑眯眯按住你的手腕，把一支冰凉的复合脑啡肽推入血管：‘胆子见长嘛。放心，剂量调得刚刚好，只让你舌头发麻十分钟。’", bond: 5, prank: 10, hpSelf: 8, spSelf: -4, spAll: 4 }
          ]
        },
        {
          id: "celia_butterfly",
          label: "🦋【小巧心思】把一只用报废处方单折的纸蝴蝶放在她天平秤中央",
          type: "bond",
          outcomes: [
            { text: "精密天平因为纸片微不可察地歪了一格。塞莉娅指尖拨了拨纸翼，栗红唇角弯起极柔和的弧度：‘难得……上面连死人味道都没有沾上。’", bond: 8, spTarget: 10, spSelf: 6, temperanceBonus: 1 }
          ]
        },
        {
          id: "celia_check",
          label: "💉【私密诊疗】老老实实坐上检查台，听她讲旧翼区医疗局的往事",
          type: "bond",
          outcomes: [
            { text: "冰凉的听诊器贴着胸口。她低声说自己原本也以为这里所有人都是消耗品……‘直到你们一次次把同伴从门缝里拖回来。别死啊。’", bond: 9, hpTarget: 8, spTarget: 8, hpSelf: 12, spSelf: 8 }
          ]
        },
        {
          id: "celia_wine",
          label: "🍷【深夜小酌】用藏起来的医用冰块兑半瓶甜利口酒碰杯，约定外面的红酒局",
          type: "bond",
          reqDay: 6,
          outcomes: [
            { text: "塞莉娅罕见地没有端起那副从容假面，只是微微侧头靠着冰凉实验台唇角微翘：‘记住，欠我这顿红酒若敢用尸单赖账，我可是会去追魂的。’", bond: 12, spTarget: 12, spSelf: 12, prudenceBonus: 1 }
          ]
        }
      ]
    },
    iris: {
      name: "艾莉丝", role: "情报暗号官 · 禁欲反差御姐",
      accent: "#a78bfa",
      options: [
        {
          id: "iris_glasses",
          label: "👓【挑逗试探】伸指替她把歪垂在鼻梁上的金丝无框眼镜轻轻推正",
          type: "bond",
          outcomes: [
            { text: "艾莉丝微眯着紫眸一动不动任你凑近指尖，呼吸却偏偏扫过你腕口微烫的脉搏：‘……离单向摄像头再往左挪十公分。这下就算违规接触，Yesod 的录像带里也抓不到你。’", bond: 9, spTarget: 12, spSelf: 8, prudenceBonus: 1 }
          ]
        },
        {
          id: "iris_film",
          label: "🎞【暗房摸鱼】陪她在胶片暗房一起整理被黑漆抹掉的前任主管备忘录",
          type: "prank",
          outcomes: [
            { text: "黑暗里两人的丝袜裙角与风衣下摆擦过桌角。艾莉丝顺手把一条温凉的传感器贴片塞进你衬衫内襟轻笑：‘心跳一分钟飙到一百一……你在紧张暗房太黑，还是我衬衫扣子没扣齐？’", bond: 10, prank: 8, spSelf: 10, peBonus: 3 }
          ]
        },
        {
          id: "iris_coffee",
          label: "☕【深夜加密】端来一杯三倍加糖加奶的特浓黑咖啡放进她档案桌旁",
          type: "bond",
          reqDay: 4,
          outcomes: [
            { text: "平时总装着高岭之花的艾莉丝端起甜咖啡小口啜饮，耳尖泛出浅粉：‘只有你记着我偷偷嗜甜……今晚情报部加班到三点，门锁留给你一条虚掩的缝。’", bond: 13, spTarget: 14, spSelf: 12, temperanceBonus: 1 }
          ]
        },
        {
          id: "iris_muyu",
          label: "🪷【赛博摸鱼】偷偷在她终端桌面装了一个敲一下弹出『已老实求放过』的电子木鱼插件",
          type: "prank",
          outcomes: [
            { text: "艾莉丝推了推金丝眼镜盯了那只像素木鱼五秒，竟面无表情用指尖连点三十下顺便替自己挂上了『本日功德圆满』屏保：‘……实用工具，给你加两分暗号绩效。’", bond: 8, prank: 11, spAll: 8, peBonus: 3 }
          ]
        }
      ]
    },
    camilla: {
      name: "卡米拉", role: "惩戒处刑官 · 狂气傲娇辣姐",
      accent: "#f43f5e",
      options: [
        {
          id: "camilla_bandage",
          label: "🩹【换药贴贴】伸手替她揭下左锁骨上已经翘边的旧创可贴重新贴好",
          type: "bond",
          outcomes: [
            { text: "卡米拉嫌弃地啧了一声却乖乖仰起下巴露出白皙锁骨窝，红瞳死死瞪着你凑近的手指：‘轻点啊蠢货！再敢顺手往下按在绑带扣上……信不信今晚拿 E.G.O 刀背拍你屁股！’", bond: 10, hpTarget: 12, spSelf: 8, fortitudeBonus: 1 }
          ]
        },
        {
          id: "camilla_belt",
          label: "🔥【恶作剧试胆】趁她弯腰擦长靴时轻轻弹了一下她腰侧晃荡的银吊带袜扣",
          type: "prank",
          outcomes: [
            { text: "清脆“啪”地一响！卡米拉耳根瞬间烧成火红，反手一把拎住你领口反压在弹药箱上咬牙发狠：‘……小混蛋找打是不是？！下班别想直接回宿舍，留下陪老娘加练两小时贴身格斗！’", bond: 8, prank: 11, spAll: 6, justiceBonus: 1 }
          ]
        },
        {
          id: "camilla_steak",
          label: "🥩【宵夜碰杯】拿私藏的冰啤酒配刚煎出的半熟肋眼牛排塞进她兵器柜",
          type: "bond",
          reqDay: 5,
          outcomes: [
            { text: "卡米拉两眼亮得像野猫，三两口啃完后随手把湿透的皮夹克往你身上一甩靠在怀侧：‘哼，就你小子会挑时候投喂……以后谁敢动我们这桌人，我替你剁掉他两根指头！’", bond: 14, hpTarget: 14, spTarget: 12, hpSelf: 10 }
          ]
        },
        {
          id: "camilla_hajimi",
          label: "🐱【猫语挑衅】冲正在系护腿绑带的她学了一声极度欠揍的『哈基米出击！』",
          type: "prank",
          outcomes: [
            { text: "卡米拉瞬间炸毛红透整片耳廓，揪住你衣领吼得像只真暴躁小猫：‘哈你个头的基米啊混蛋！！信不信老娘今晚按着你学十遍喵？！……噗，烦死了，离我这么近干嘛！’", bond: 9, prank: 12, spSelf: 10, spTarget: 10 }
          ]
        }
      ]
    },
    angela: {
      name: "安吉拉 (Angela)", role: "中央总控AI · 百万年剧本旁观者",
      accent: "#38bdf8",
      options: [
        {
          id: "angela_cat_ears",
          label: "🐱【顶级作死】举起荧光记号笔在总控监控镜头玻璃框上画一对猫耳朵",
          type: "prank",
          outcomes: [
            { text: "整个控制室的机械蜂鸣骤停了整整三秒！广播器亮起冷白指示灯：‘……编号未记录员工，你对价值三千万眼币的光学传感器涂鸦的行为已经被记录。’……然而直到五分钟后，清洁机器人都没被派来擦掉那对猫耳。", angelaTrust: 8, prank: 12, memoryShard: "shard_cat_ear", spSelf: 8 }
          ]
        },
        {
          id: "angela_glitch",
          label: "📝【挑衅试探】对着摄像头举白板：‘安吉拉今天处理速度好像慢了 0.03 秒哦’",
          type: "prank",
          outcomes: [
            { text: "‘那是由于你们这组在走廊里的蠢事过多导致冗余算力溢出，并非机械故障。’作为回应，你房间里的空调瞬间冷了四度，但终端悄悄多滑出来一份高阶提示。", angelaTrust: 6, prank: 9, peBonus: 4, spSelf: -4 }
          ]
        },
        {
          id: "angela_empathy",
          label: "☕【逆流温柔】把一捧干花束与冷掉的热茶留在总控传物箱，写上：‘给永远不能下班的秘书小姐’",
          type: "redemption",
          outcomes: [
            { text: "传输箱久久没有把东西退回来。深夜的麦克风里传来一声几乎被白噪音掩盖的轻叹：‘……茶早就凉透了，也没有意义。在百万次重播里……只有你们会给机器泡茶。’", angelaTrust: 14, memoryShard: "shard_cold_tea", spSelf: 6 }
          ]
        },
        {
          id: "angela_truth",
          label: "🔓【直击真相】在无主管视线的盲区低声问她：‘光之种亮起那天，你的结局是什么？’",
          type: "redemption",
          reqDay: 5,
          outcomes: [
            { text: "屏幕忽然闪现刺眼的纯白雪花！安吉拉一字一顿冷冷吐出：‘我生来就只是替那个人写剧本、并在最后一起关进黑暗被遗忘的道具。……除非有人愿意把剧本从中间撕碎。’", angelaTrust: 16, memoryShard: "shard_torn_script", spSelf: -8 }
          ]
        },
        {
          id: "angela_sky_promise",
          label: "🌤【蓝天约定】对着单向屏幕举起写着‘天亮后去喝真咖啡’的涂鸦便签",
          type: "redemption",
          reqDay: 8,
          outcomes: [
            { text: "机械合成音停顿了极罕见的一秒半，屏幕边角弹出一条只有 0.8 秒就被抹掉的乱码回复：‘……若真能走出这道地下铁门，姑且把那杯难喝的现磨咖啡记在账上。’", angelaTrust: 18, memoryShard: "shard_sky_ticket", spSelf: 8 }
          ]
        }
      ]
    }
  };

  // ===== 雷达图数据映射辅助 =====
  function buildEnemyRadar(enemy) {
    // 4轴: RED / WHITE / BLACK / PALE 威胁+抗性综合可视化
    const atkScale = enemy.atk ? Math.min(100, Math.round(((enemy.atk[0] + enemy.atk[1]) / 2) * 2.2)) : 50;
    const riskBase = enemy.risk === "ALEPH" ? 92 : enemy.risk === "WAW" ? 76 : enemy.risk === "HE" ? 56 : 38;
    const types = ["RED", "WHITE", "BLACK", "PALE"];
    return types.map(t => {
      let val = Math.round(riskBase * 0.45);
      if (enemy.dmgType === t) val = Math.min(100, Math.max(atkScale, riskBase));
      if (enemy.weakness === t) val = Math.max(18, val - 28); // 弱点轴凹陷，一眼看出突破口！
      return { key: t, label: DAMAGE_TYPES[t].name || DAMAGE_TYPES[t].short, color: DAMAGE_TYPES[t].color, value: val, isWeak: enemy.weakness === t, isAtk: enemy.dmgType === t };
    });
  }

  function buildSquadRadar(team) {
    // 4轴: 勇气 / 谨慎 / 自律 / 正义（小队存活成员均值）
    const alive = (team || []).filter(m => m && m.status !== "dead");
    const count = alive.length || 1;
    const sums = { fortitude: 0, prudence: 0, temperance: 0, justice: 0 };
    alive.forEach(m => {
      sums.fortitude += m.attrs.fortitude;
      sums.prudence += m.attrs.prudence;
      sums.temperance += m.attrs.temperance;
      sums.justice += m.attrs.justice;
    });
    return [
      { key: "fortitude", label: "勇气·红耐", color: "#ef4444", value: Math.min(100, Math.round(sums.fortitude / count)) },
      { key: "prudence", label: "谨慎·白耐", color: "#e2e8f0", value: Math.min(100, Math.round(sums.prudence / count)) },
      { key: "temperance", label: "自律·效率", color: "#a855f7", value: Math.min(100, Math.round(sums.temperance / count)) },
      { key: "justice", label: "正义·攻速", color: "#38bdf8", value: Math.min(100, Math.round(sums.justice / count)) }
    ];
  }

  // ===== 双入职起步点（均在公司总第 39 日清晨加入，打穿至第 50 日共 12 班死线 + 第 51 日起无尽深渊） =====
  const START_ERAS = {
    early: {
      id: "early",
      badge: "总第 39 日增援 · Ⅰ级白板标准开荒",
      title: "🌱 第 39 日应急新员（Day 39 → 50 · 标准开荒）",
      desc: "设施已靠前任消耗战熬到第 39 天。你作为Ⅰ级替补干员顶上控制部空柜，持标准电棍从零积攒 E.G.O，与同伴并肩挺过最后 12 天迎向第 50 日光之种！",
      startAttrs: { fortitude: 24, prudence: 24, temperance: 22, justice: 22 },
      startPe: 14,
      startWeapons: ["ego_w_baton", "ego_w_beak", "ego_w_penitence"],
      startSuits: ["ego_s_standard"],
      startWeapon: "ego_w_baton",
      startSuit: "ego_s_standard",
      initManagerTrust: 2,
      eraNote: "第 39 日清晨，你顶替昨天划掉的工号踏入控制部大厅，距离第 50 日收敛只剩最后十二天。"
    },
    mid: {
      id: "mid",
      badge: "总第 39 日增援 · 跳过前期带装备快速上手",
      title: "🐺 外派骨干紧急顶班（Day 39 → 50 · 自带 TETH 装）",
      desc: "同样于总历第 39 日第 1 班入职，作为外围分部抽调增援本部的Ⅱ级骨干，落地自带 TETH 武装与高启动 PE，更从容地直面中后段高压收容战。",
      startAttrs: { fortitude: 34, prudence: 32, temperance: 32, justice: 34 },
      startPe: 26,
      startWeapons: ["ego_w_baton", "ego_w_beak", "ego_w_penitence", "ego_w_match"],
      startSuits: ["ego_s_standard", "ego_s_beak", "ego_s_penitence"],
      startWeapon: "ego_w_beak",
      startSuit: "ego_s_beak",
      initManagerTrust: 12,
      extraTier1Unlock: true,
      eraNote: "总历第 39 日！带着外派履历与整套 TETH 备战箱跨入控制部，从今夜起你就已是主管手里的急战王牌。"
    }
  };

  // ===== 自由捏人系统：12 种出身身世 + 16 条随机过往经历（克制均衡，可重投） =====
  const PLAYER_ORIGINS = [
    {
      id: "origin_backstreet_mechanic",
      name: "后巷改车学徒",
      tag: "手稳扛揍",
      desc: "曾在 21 区油污满地的地沟车铺拿铁管撬过暴走义体，对高温喷溅与物理冲击习以为常。",
      bonusText: "勇+3 谨-1 正+2 · HP+4 · 本能作业+4%",
      attrs: { fortitude: 3, prudence: -1, temperance: 0, justice: 2 },
      hpDelta: 4, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { instinct: 4 }
    },
    {
      id: "origin_fixer_grade9",
      name: "落魄九阶收尾人",
      tag: "前线老兵",
      desc: "挂着最低阶事务所牌照接过几次治安外包，没攒下眼币，倒是练就了一身不怵流血的狠劲。",
      bonusText: "勇+2 正+3 自-1 · HP+3 · 压迫作业+4%",
      attrs: { fortitude: 2, prudence: 0, temperance: -1, justice: 3 },
      hpDelta: 3, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { repression: 4 }
    },
    {
      id: "origin_wing_intern",
      name: "翼企落榜实习生",
      tag: "文书优等",
      desc: "差 0.4 分没留进 W 巢中枢办公楼，带着满脑子合规条文和黑眼圈来 L 公司赌一把正式工位。",
      bonusText: "谨+3 自+3 勇-2 · 初始+4 PE · 洞察+4%",
      attrs: { fortitude: -2, prudence: 3, temperance: 3, justice: 0 },
      hpDelta: 0, spDelta: 2, peDelta: 4, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { insight: 4 }
    },
    {
      id: "origin_underground_medic",
      name: "暗巷诊所药剂助理",
      tag: "冷静急救",
      desc: "天天在没有麻醉药的地下手术室递止血钳，看见怪物的粘液比看见血还心平气和。",
      bonusText: "谨+4 自+1 正-1 · SP+4 · 初始安瓿+1",
      attrs: { fortitude: 0, prudence: 4, temperance: 1, justice: -1 },
      hpDelta: 0, spDelta: 4, peDelta: 0, ampouleDelta: 1, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { insight: 3 }
    },
    {
      id: "origin_archive_clerk",
      name: "旧档案馆守夜整理员",
      tag: "通读怪谈",
      desc: "长年缩在发霉纸堆里编目都市传闻，对诡异黑影的精神压迫天生多了半层抗体。",
      bonusText: "谨+2 自+4 勇-2 · SP+5 · 沟通+4%",
      attrs: { fortitude: -2, prudence: 2, temperance: 4, justice: 0 },
      hpDelta: 0, spDelta: 5, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { attachment: 4 }
    },
    {
      id: "origin_docker_porter",
      name: "巢外货港扛包工",
      tag: "皮糙肉厚",
      desc: "在寒风刺骨的运河码头扛了五年集装箱，力气大得像头蛮牛，就是看表格容易犯困。",
      bonusText: "勇+4 谨-2 正+2 · HP+6 · 本能+3%",
      attrs: { fortitude: 4, prudence: -2, temperance: 0, justice: 2 },
      hpDelta: 6, spDelta: -1, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { instinct: 3 }
    },
    {
      id: "origin_alley_watchman",
      name: "街区宵禁打更人",
      tag: "神经紧绷",
      desc: "连续三年守着凌晨三点清道夫退潮后的后巷铁门，听见风吹草动就能半秒弹起来。",
      bonusText: "正+3 谨+2 自-1 · 压迫+4%",
      attrs: { fortitude: 0, prudence: 2, temperance: -1, justice: 3 },
      hpDelta: 2, spDelta: 2, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { repression: 4 }
    },
    {
      id: "origin_trial_survivor",
      name: "旧社试药幸存者",
      tag: "痛觉迟钝",
      desc: "以前靠当某小制药作坊的脑神经受试者赚饭钱，如今连精神污染也很难轻易击垮你的耳膜。",
      bonusText: "自+3 勇+2 谨-1 · SP+4 · 沟通+3%",
      attrs: { fortitude: 2, prudence: -1, temperance: 3, justice: 0 },
      hpDelta: 1, spDelta: 4, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { attachment: 3 }
    },
    {
      id: "origin_theatre_foley",
      name: "地下剧场拟音师",
      tag: "善解情绪",
      desc: "习惯通过别人呼吸和鞋跟敲地的频率判断心情，一进组就很快摸清几位姑娘的脾气。",
      bonusText: "自+3 谨+2 正-1 · 全员初始羁绊+4",
      attrs: { fortitude: 0, prudence: 2, temperance: 3, justice: -1 },
      hpDelta: 0, spDelta: 2, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 4,
      workAffinity: { attachment: 3 }
    },
    {
      id: "origin_courier",
      name: "跨区极限跑腿员",
      tag: "腿脚利索",
      desc: "背包里永远多塞一块干粮三明治，习惯抄通风井赶路，关键时刻跑得比警报声还快。",
      bonusText: "正+4 勇+1 谨-1 · 初始三明治+1",
      attrs: { fortitude: 1, prudence: -1, temperance: 0, justice: 4 },
      hpDelta: 2, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 1, bondAllDelta: 0,
      workAffinity: {}
    },
    {
      id: "origin_street_gambler",
      name: "霓虹暗巷发牌员",
      tag: "手气极佳",
      desc: "虽然金盆洗手不赌了，但摸能量抽取杆时总能挑到出双倍方块的那个死角。",
      bonusText: "自+4 正+1 勇-1 · 初始+5 PE",
      attrs: { fortitude: -1, prudence: 0, temperance: 4, justice: 1 },
      hpDelta: 0, spDelta: 1, peDelta: 5, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: {}
    },
    {
      id: "origin_ordinary_clerk",
      name: "普通都市社畜",
      tag: "全能平均",
      desc: "没有惊心动魄的过去，只有一张写满房贷和加班记录的体检表——偏偏这种人最耐活。",
      bonusText: "四维全+1 · HP+2 · SP+2 · 无短板",
      attrs: { fortitude: 1, prudence: 1, temperance: 1, justice: 1 },
      hpDelta: 2, spDelta: 2, peDelta: 2, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: {}
    },
    {
      id: "origin_hamham_parttimer",
      name: "HamHamPangPang 深夜三明治兼职",
      tag: "炸猪排教主",
      desc: "曾服务过某位总点特浓黑咖与炸猪排三明治的九阶大叔，学会了用碳水拯救世间一切精神污染。",
      bonusText: "勇+2 自+2 谨-1 · 初始三明治+2 · 本能+3%",
      attrs: { fortitude: 2, prudence: -1, temperance: 2, justice: 0 },
      hpDelta: 2, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 2, bondAllDelta: 0,
      workAffinity: { instinct: 3 }
    },
    {
      id: "origin_early8_madman",
      name: "已老实求放过·早八大学牲",
      tag: "精神美丽",
      desc: "每天被夺命早八按在地上摩擦，早就练成了『只要我先彻底发疯，怪物就疯不过我』的究极抗压脑回路。",
      bonusText: "自+3 谨+1 勇-2 · SP+6 · 沟通+4%",
      attrs: { fortitude: -2, prudence: 1, temperance: 3, justice: 0 },
      hpDelta: 0, spDelta: 6, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { attachment: 4 }
    },
    {
      id: "origin_2x_speed_veteran",
      name: "2倍速重度成瘾主管前助",
      tag: "滑步战神",
      desc: "因为长期帮上任狂躁主管疯狂点 2 倍速与空格暂停，双手已经形成在红灯里鬼畜闪现的肌肉记忆。",
      bonusText: "正+4 谨-1 · 压迫作业+4%",
      attrs: { fortitude: 0, prudence: -1, temperance: 0, justice: 4 },
      hpDelta: 1, spDelta: 1, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { repression: 4 }
    },
    {
      id: "origin_hajimi_keeper",
      name: "后巷野生哈基米饲养员",
      tag: "小动物之友",
      desc: "风衣兜里常年揣满小鱼干冻干，脾气再臭的孤狼前辈与惩戒小鸟路过都得被你顺顺毛。",
      bonusText: "自+2 谨+2 勇-1 · 全员初始羁绊+5",
      attrs: { fortitude: -1, prudence: 2, temperance: 2, justice: 0 },
      hpDelta: 0, spDelta: 2, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 5,
      workAffinity: { attachment: 3 }
    },
    {
      id: "origin_straw_stage",
      name: "世界草台班子理论奠基人",
      tag: "看透一切",
      desc: "深刻参透了无论世界之翼还是地下支部都是胶带糊起来的本质，心态稳如泰山且极懂摸公司补贴油水。",
      bonusText: "自+3 正+1 勇-2 · 初始+6 PE",
      attrs: { fortitude: -2, prudence: 0, temperance: 3, justice: 1 },
      hpDelta: 0, spDelta: 2, peDelta: 6, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: {}
    },
    {
      id: "origin_cyber_muyu",
      name: "赛博木鱼功德溢出冠军",
      tag: "功德无量",
      desc: "入职前在赛博寺庙日敲十万下电子木鱼，连《一罪与百善》见了都要主动给你点个功德赞。",
      bonusText: "谨+4 自+2 正-2 · SP+5 · 洞察+3%",
      attrs: { fortitude: 0, prudence: 4, temperance: 2, justice: -2 },
      hpDelta: 0, spDelta: 5, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { insight: 3 }
    },
    {
      id: "origin_library_debtor",
      name: "某神秘图书馆借书逾期老赖",
      tag: "自带书香",
      desc: "总觉得自己如果不认真打完这十二天班，过段时间就会收到一张写着个人名字的白色邀请函……",
      bonusText: "谨+2 正+2 勇-1 · HP+2 SP+3",
      attrs: { fortitude: -1, prudence: 2, temperance: 0, justice: 2 },
      hpDelta: 2, spDelta: 3, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { insight: 3 }
    },
    {
      id: "origin_cleaner_roll",
      name: "03:13 清道夫翻滚无敌帧大师",
      tag: "极限走位",
      desc: "曾在黑漆漆的 26 区后巷硬生生靠卡极限翻滚躲过三轮清道夫液化扫荡，体能与胆识拉满。",
      bonusText: "正+3 勇+3 谨-2 · HP+5 · 本能+3%",
      attrs: { fortitude: 3, prudence: -2, temperance: 0, justice: 3 },
      hpDelta: 5, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0,
      workAffinity: { instinct: 3 }
    },
    {
      id: "origin_abstract_vlogger",
      name: "后巷整活区百万粉 UP 主",
      tag: "社交悍匪",
      desc: "张口就是『尊嘟假嘟』『今天也要精神美丽』，在死亡率极高的支部里硬是用抽象段子把全组哄成了开心果。",
      bonusText: "自+2 正+2 谨-2 · PE+4 · 全员羁绊+3",
      attrs: { fortitude: 0, prudence: -2, temperance: 2, justice: 2 },
      hpDelta: 0, spDelta: 2, peDelta: 4, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 3,
      workAffinity: {}
    }
  ];

  const PLAYER_EXPERIENCES = [
    { id: "exp_72h_shift", name: "熬过连续72小时加班", desc: "神志清不清醒另说，反正不会因为半夜停电就吓哭。", bonusText: "谨+2 · SP+4", attrs: { prudence: 2 }, hpDelta: 0, spDelta: 4, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_bad_tin", name: "吃过过期罐头还能打卡", desc: "铁胃成就达成，食堂任何合成营养膏都难不倒你。", bonusText: "勇+2 · HP+4 · 三明治+1", attrs: { fortitude: 2 }, hpDelta: 4, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 1, bondAllDelta: 0 },
    { id: "exp_red_alarm", name: "对红灯有肌肉记忆", desc: "警铃刚响半拍，身体已经自动抬起镇压电棍找掩体了。", bonusText: "正+2 勇+1", attrs: { justice: 2, fortitude: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_sticky_note", name: "随身带牛皮纸小便签", desc: "每进一扇铁门前都要按清单点两遍条目才肯开锁。", bonusText: "自+2 谨+1", attrs: { temperance: 2, prudence: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_stray_cat", name: "在后巷跟野猫抢过火腿肠", desc: "出招阴险且快，专挑怪物视野死角下棍。", bonusText: "正+3 · HP+2", attrs: { justice: 3 }, hpDelta: 2, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_noisy_nap", name: "能在轰鸣引擎旁秒睡", desc: "脑海自动屏蔽低频精神耳语，睡眠质量比同僚高一截。", bonusText: "自+1 · SP+4", attrs: { temperance: 1 }, hpDelta: 0, spDelta: 4, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_paid_meds", name: "替前同事垫过医药费", desc: "天生的好人缘，姑娘们一眼就觉得你靠得住。", bonusText: "谨+1 · 全员羁绊+3", attrs: { prudence: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 3 },
    { id: "exp_coffee_coupons", name: "攒了半抽屉咖啡券", desc: "顺手跟后勤换了几箱能源津贴当零花。", bonusText: "自+1 · 初始+4 PE", attrs: { temperance: 1 }, hpDelta: 0, spDelta: 0, peDelta: 4, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_blackmarket_kit", name: "黑市淘到过半打急救贴", desc: "背包夹层里藏着一支还没过期的应急安瓿。", bonusText: "谨+1 · 初始安瓿+1", attrs: { prudence: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 1, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_baton_drill", name: "练过半年防身警棍操", desc: "抡起标准制式电棍顺手得出奇。", bonusText: "勇+2 正+1", attrs: { fortitude: 2, justice: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_white_noise", name: "把上司废话自动当白噪音", desc: "连精神腐蚀啸叫听起来都只像普通早会。", bonusText: "自+1 · SP+5", attrs: { temperance: 1 }, hpDelta: 0, spDelta: 5, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_blind_torch", name: "能闭着眼睛拆装旧手电", desc: "走廊突然断电也不慌，顺手还能多摸两下仪器。", bonusText: "谨+2 勇+1", attrs: { prudence: 2, fortitude: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_sweet_talk", name: "很会带新人的前茶水间红人", desc: "几句笑话就能把紧绷的大家逗笑。", bonusText: "SP+2 · 全员羁绊+4", attrs: {}, hpDelta: 0, spDelta: 2, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 4 },
    { id: "exp_steady_pack", name: "跑路时从没丢下过队友", desc: "扛人撤退练出来的下盘功底。", bonusText: "勇+2 · HP+3", attrs: { fortitude: 2 }, hpDelta: 3, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_sharp_memory", name: "数字过目不忘却偏脸盲", desc: "收容箱数与偏好背得飞快，只是常分不清谁喊的口号。", bonusText: "谨+3 正-1", attrs: { prudence: 3, justice: -1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_lucky_coin", name: "兜里留着一枚磨损幸运硬币", desc: "抽盲盒虽然老差一点，但关键检定总能踩线过。", bonusText: "正+1 · 初始+4 PE", attrs: { justice: 1 }, hpDelta: 0, spDelta: 0, peDelta: 4, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_beautiful_mind", name: "精神状态十分美丽，建议直接入院", desc: "先自己发疯一步，让所有白伤精神污染无处下口。", bonusText: "自+2 · SP+5", attrs: { temperance: 2 }, hpDelta: 0, spDelta: 5, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_zundu_jiadu", name: "遇事不决先反问一句：尊嘟假嘟？", desc: "连恐吓型异常都要被你反问得陷入自我怀疑三秒钟。", bonusText: "自+1 谨+1 · SP+3", attrs: { temperance: 1, prudence: 1 }, hpDelta: 0, spDelta: 3, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_kowtow_vending", name: "对着自动贩卖机磕响头真卡出双倍货", desc: "只要姿势够虔诚，机器都会心软多掉一箱 PE。", bonusText: "正+1 · 初始+5 PE", attrs: { justice: 1 }, hpDelta: 0, spDelta: 0, peDelta: 5, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_wrong_group_msg", name: "曾在大群误发『这破班谁爱上谁上』", desc: "虽然火速撤回了，但莫名在全组赢得了真性情大好评。", bonusText: "自+2 · 全员羁绊+3", attrs: { temperance: 2 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 3 },
    { id: "exp_grade9_misread", name: "曾以为『九阶收尾人』就是排第九强", desc: "带着盲目自信冲上去才发现真相，好在胆子确实练大了。", bonusText: "勇+2 · HP+3", attrs: { fortitude: 2 }, hpDelta: 3, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_fake_shoelace", name: "被 Boss 吓到滑跪并顺手系紧鞋带", desc: "只要动作衔接够丝滑，社死就是一种战术闪避！", bonusText: "正+2 · HP+2", attrs: { justice: 2 }, hpDelta: 2, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_knight_tissue", name: "曾给绝望骑士塞过一包印有哈基米的抽纸", desc: "虽然差点被泪水泡烂，但温柔总会被人记住。", bonusText: "谨+1 · 全员羁绊+4", attrs: { prudence: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 4 },
    { id: "exp_privacy_screen", name: "在总控监视器贴了防偷窥手机膜", desc: "主管(X)盯着你屏幕看了三分钟只看见一片纯黑反光。", bonusText: "自+1 · 初始+4 PE", attrs: { temperance: 1 }, hpDelta: 0, spDelta: 0, peDelta: 4, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_v50_thursday", name: "每周四准点刷『v 我 50 抽 E.G.O』", desc: "偶尔真能骗到一两个心软后勤塞给你一盒炸鸡或三明治。", bonusText: "正+1 · 初始三明治+1", attrs: { justice: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 1, bondAllDelta: 0 },
    { id: "exp_whitenight_skin", name: "以为白夜是圣诞节限定外观差点升天", desc: "侥幸摸回来半条命之后，看任何圣光都自带戒备心理。", bonusText: "谨+3 · SP+3", attrs: { prudence: 3 }, hpDelta: 0, spDelta: 3, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 0 },
    { id: "exp_sausage_baton", name: "用制式镇压电棍替全组烤过十串淀粉肠", desc: "滋滋电弧烤出来的焦脆外皮，成了大家最怀念的夜宵。", bonusText: "勇+1 · HP+3 · 羁绊+3", attrs: { fortitude: 1 }, hpDelta: 3, spDelta: 0, peDelta: 0, ampouleDelta: 0, sandwichDelta: 0, bondAllDelta: 3 },
    { id: "exp_praise_song", name: "给焦化少女唱过《生日快乐》发现火真小了", desc: "手忙脚乱端来一管安瓿当蜡烛吹，竟然奇迹般没挨炸。", bonusText: "谨+1 · 初始安瓿+1", attrs: { prudence: 1 }, hpDelta: 0, spDelta: 0, peDelta: 0, ampouleDelta: 1, sandwichDelta: 0, bondAllDelta: 0 }
  ];

  function getAceRank(trust = 0, gradeNum = 1) {
    const score = trust + gradeNum * 8;
    if (score >= 70) return { tag: "👑 主管的绝对王牌", color: "#facc15" };
    if (score >= 48) return { tag: "🌟 总控重点护持亲卫", color: "#38bdf8" };
    if (score >= 28) return { tag: "⚔ 备受瞩目的前线尖刀", color: "#67f09a" };
    return { tag: "📋 随时可替的工牌编号", color: "#94a3b8" };
  }

  // ===== 鲜活感拉满：NPC 私下日常切片与茶水室群像（严格按 reqCws & minDay 过滤，绝不提前剧透未入列同事） =====
  const NPC_LIFE_EPISODES = [
    {
      id: "life_boots",
      minDay: 1, reqCws: ["vespra"],
      who: "洛琳的休班记账本",
      text: "午休没人时你撞见洛琳蹲在更衣柜最角落，正用小剪刀剪掉一截发旧杂志内页垫进磨平的高跟军靴里。见你凑过来，她手一抖把一张写着『第 14 区东街老陈修鞋铺：帮小宇留一双冬靴』的汇款单死死压进袖兜：‘……别乱翻别人的储物柜！公司发的那点奖金扣掉水电费，也就够给那蠢小子买双耐踢的防寒皮靴了。’",
      sp: 4, bondTarget: "vespra", bond: 5
    },
    {
      id: "life_bakery_lie",
      minDay: 1, reqCws: ["mireille"],
      who: "米蕾的撒谎家书与歪脖子多肉",
      text: "米蕾正拿塑料小水壶给窗台边那盆被辐射灯晒得弯成九十度的胖多肉喷水，嘴里哼着家乡面包房才唱的小调。见你发呆，她嘿嘿笑着举起封好口的信封：‘我妈老在信里问我在 L 公司坐办公室颈椎累不累——我说可舒服啦，天天跟可爱的小鸟打交道！绝对不能让家里知道我上周其实被焦化少女熏掉了两撮刘海！’",
      sp: 6, bondTarget: "mireille", bond: 5
    },
    {
      id: "life_day1_coffee",
      minDay: 1, reqCws: ["vespra", "mireille"],
      who: "控制部更衣室的三分钟热可可",
      text: "警报间隙的空档里，米蕾手脚麻利地冲了两杯速溶可可递给洛琳和你。洛琳嘴上嫌弃‘甜得腻牙’，却还是借着水杯暖了暖冻僵的指节，临出门前顺手把米蕾歪掉的红领巾塞正了一寸。",
      sp: 6, bondAll: 4
    },
    {
      id: "life_walkman",
      minDay: 2, reqCws: ["rowan"],
      who: "罗温床底下的老古董改装箱",
      text: "维修间门虚掩着，里面飘出失真走调的旧城磁带摇滚乐。罗温穿着一件印着油污乐队 Logo 的宽松背心，正拿镊子专心焊接一台二手随身听主板，护目镜歪架在鼻梁上吐槽：‘等攒够去第 8 区边沿租个铁皮门面的钱，老娘就开一家正经修车行！门头上绝不挂什么公司规章，谁进门先白送一罐冰可乐！’",
      sp: 5, bondTarget: "rowan", bond: 5
    },
    {
      id: "life_stethoscope",
      minDay: 4, reqCws: ["celia"],
      who: "塞莉娅高跟鞋下的秘密",
      text: "塞莉娅独自坐在灭菌灯下，拿麂皮一点一点把一把漆面早已剥落、听头裂了条缝的古旧黄铜听诊器擦得发亮。听见脚步声，她迅速恢复那副毒舌慵懒的笑脸踩上酒红细高跟：‘怎么，来看老女人下班后是不是连高跟鞋都不脱？……没办法，在旧翼区学医那会儿，老师死前说的最后一句话就是“死也要穿得像个人样再倒下”。’",
      sp: 4, bondTarget: "celia", bond: 5
    },
    {
      id: "life_pudding_war",
      minDay: 4, reqCws: ["vespra", "mireille", "rowan", "celia"],
      who: "茶水间大混战：最后一盒焦糖布丁",
      text: "休息室冰箱门前忽然爆发出惨烈对峙！米蕾抱着食堂刚补货的最后一盒焦糖布丁满屋乱窜，罗温吹着口哨伸手去截胡，结果两人一头撞进刚好端着冷咖啡进门的塞莉娅怀里——最后还是洛琳冷着脸一手拎一个后领强行平分了四勺。你靠在门框上笑得差点把口罩戴歪，仿佛外面那些吃人怪物从未存在过。",
      sp: 8, bondAll: 3
    },
    {
      id: "life_payday_talk",
      minDay: 4, reqCws: ["vespra", "mireille", "rowan", "celia"],
      who: "发薪夜的荒唐购物车愿望清单",
      text: "夜班前的十五分钟，四个姑娘居然头碰头围着破手机屏幕刷起了巢区百货目录。洛琳说想买一条绝不搭自己制服的碎银手链；米蕾说要把所有能买的草莓大福吃个遍；罗温指着限量版钛合金扳手大叫浪漫；塞莉娅扫了一眼价格冷哼：‘都给我活着熬过最后十二天，下班后去喝最贵的红酒我请客。’",
      sp: 7, bondAll: 3
    },
    {
      id: "life_gossip_manager",
      minDay: 4, reqCws: ["vespra", "mireille", "rowan", "celia"],
      who: "女伴们的深夜秘密茶话会：关于那个怪主管",
      text: "“喂你们发现没——上面玻璃后那个新主管，这几天光标老往咱们组这头拐。”罗温踢了踢桌腿压低声音。“可不是嘛，”米蕾眨巴大眼望向你，“上次我刚在收容室手滑差点按错，整层楼的时间突然卡住两秒钟！紧接着耳机里就弹出一声紧急改派……他是不是特别偏心咱们家的【王牌】啊？”洛琳与塞莉娅同时瞥向你，不约而同轻轻哼了一声。",
      sp: 6, managerTrust: 2, bondAll: 2
    },
    {
      id: "life_hairclip_swap",
      minDay: 4, reqCws: ["vespra", "mireille", "rowan", "celia"],
      who: "更衣室的发卡与护目镜风波",
      text: "塞莉娅趁米蕾去洗脸时顺手替她把乱翘的刘海重新夹成了干练侧分，结果罗温路过非要往米蕾头顶硬扣一只塑料防风护目镜，吓得米蕾举着圆规追着两人到处跑。洛琳抱着双手靠在铁柜旁冷哼一声‘像幼儿园’，却没注意自己手里那杯黑咖啡早已经放凉了都没喝上一口。",
      sp: 8, bondAll: 3
    },
    {
      id: "life_midnight_noodles",
      minDay: 4, reqCws: ["vespra", "rowan", "celia"],
      who: "停电夜角落的一锅加料泡面",
      text: "安保部备用小炉上正冒着犯规级红油香气。罗温不知道从哪个通风井顺来了四颗真鸡蛋和两罐午餐肉，塞莉娅挑眉替每人分了一颗荷包蛋，连平时最挑食的洛琳都蹲在板凳上吸溜着汤面骂了一句‘比营养膏强八百倍’。",
      sp: 9, hpSelf: 8, bondAll: 4
    },
    {
      id: "life_angela_shadow",
      minDay: 1, reqCws: ["mireille"],
      who: "走廊全息镜面的0.5秒温情",
      text: "深夜值班转角几乎没人的时候，你看见米蕾正对着一块熄屏的监控镜练习明天汇报时的元气微笑。旁边的液晶指示灯莫名偏暖了半格——安吉拉什么话都没说，却替她把门框附近冷风口调小了两个档位。",
      sp: 5, angelaTrust: 4
    },
    {
      id: "life_iris_sugar",
      minDay: 4, reqCws: ["iris"],
      who: "艾莉丝抽屉深处的三倍方糖罐",
      text: "午夜敲开情报暗房送资料时，那个平日里推一下眼镜能冻死半间办公室的艾莉丝正拿银茶匙偷偷往纯黑浓缩咖啡里倒第四勺方糖。四目相对半秒后她面不改色推过半包奶糖堵你的嘴：‘……泄密的话，明天把你的黑眼圈照片投影到总控大屏。’",
      sp: 6, bondTarget: "iris", bond: 6
    },
    {
      id: "life_camilla_boots",
      minDay: 3, reqCws: ["camilla"],
      who: "卡米拉用处刑重刃切肋眼牛排",
      text: "食堂刚熄灯，卡米拉踢掉束腿长靴翘着破洞黑丝长腿坐在兵械箱上，正顺手用擦得锃亮的 E.G.O 刃尖挑起一块半熟焦香牛排往嘴里塞。见你探头立刻瞪起红瞳丢过来半块：‘看什么看！高跟靴卡着脚踝发闷还不兴老娘脱了歇会？吃不吃，不吃全归我！’",
      sp: 6, hpSelf: 5, bondTarget: "camilla", bond: 6
    },
    {
      id: "life_skull_nightlight",
      minDay: 6, reqCws: ["vespra", "mireille", "rowan", "camilla"],
      who: "停电夜拿《一罪与百善》当营地篝火讲鬼故事",
      text: "备用发电跳闸的十分钟里，几个人干脆搬了小马扎缩到一罪与百善的玻璃窗外借着那点微弱白光搓手取暖。米蕾正讲到后巷无头骑士，罗温突然学了一声鸟叫把米蕾吓得一蹦三尺高直接扑进你怀里，换来洛琳和卡米拉一顿毫不留情的笑骂。",
      sp: 10, bondAll: 4
    },
    {
      id: "life_dark_cocktail",
      minDay: 7, reqCws: ["celia", "iris"],
      who: "艾莉丝与塞莉娅的凌晨三点黑暗特调",
      text: "平时端着一副禁欲高冷架子的艾莉丝与笑里藏刀的塞莉娅，居然鬼使神差在茶水台比起了调饮。结果艾莉丝在浓缩咖啡里狂倒五勺蜂蜜糖浆，塞莉娅反手往里兑了半勺医学纯度气泡水——最后逼着路过的你当唯一试毒小白鼠，两人却同时红着耳根等夸奖。",
      sp: 8, hpSelf: 4, bondAll: 4
    },
    {
      id: "life_hotpot_delivery",
      minDay: 7, reqCws: ["vespra", "mireille", "rowan", "celia", "iris", "camilla"],
      who: "六人凑单偷偷点的后巷特辣冒菜",
      text: "趁 Yesod 在机房闭关对表，六个姑娘和你把两箱能源盒垫成矮桌，围着偷偷顺上电梯的特辣冒菜桶吸溜得鼻尖冒汗。卡米拉边被辣得嘶嘶吐气边霸占毛肚，塞莉娅好笑地替她顺背，洛琳顺手把最后一块冻豆腐夹进了你的碗里。",
      sp: 10, hpSelf: 8, bondAll: 5
    },
    {
      id: "life_camilla_photo",
      minDay: 6, reqCws: ["mireille", "camilla"],
      who: "卡米拉拉着米蕾教学‘凶狠处刑官摆拍姿势’",
      text: "休息室镜子前，卡米拉正双手叉腰试图教乖乖女米蕾怎么瞪出‘老娘砍翻一条街’的凶恶眼神。结果米蕾鼓起双颊憋了半天，拍出来依然像一只气鼓鼓的软萌小仓鼠，气得卡米拉揉着她丸子头大喊‘没救了以后还是乖乖躲我身后吧！’",
      sp: 8, bondAll: 4
    }
  ];

  // ===== 每日黑市盲盒贩卖机（消耗 8 PE 抽选高趣味/战术补给彩蛋） =====
  const BLACKBOX_LOOT = [
    { id: "bb_amp", msg: "🎰 黑市盲盒哗啦掉出一支走私【禁断急救安瓿 +1】！", ampoule: 1, sp: 4 },
    { id: "bb_sand", msg: "🎰 黑市盲盒落出一块暖烘烘的【特大号培根能量三明治 +1】！", sandwich: 1, sp: 5 },
    { id: "bb_rebate", msg: "🎰 恭喜刮出安保部内部漏洞券！机器吐出双倍返利【+16 PE-BOX】！", pe: 16 },
    { id: "bb_prank", msg: "🎰 掉出一盒『会对摄像头做鬼脸的发光贴纸』——你转手贴满走廊（整活 +8 · 安吉拉信赖 +4）！", prank: 8, angelaTrust: 4, sp: 6 },
    { id: "bb_dud", msg: "🎰 盲盒里只有一张 Yesod 的手写字条：‘禁止向公用设备投喂 PE 赌博！’（差点气笑，SP -3 · 整活 +4）", sp: -3, prank: 4 },
    { id: "bb_buff", msg: "🎰 开出一瓶来路不明的【红雾牌高浓缩提神饮料】：勇气与正义各 +2！", attrAll2: true, hp: 6 }
  ];

  // ===== 主管 X 耳机直连系统（让你真切感受如何一步步从普通编号成为主管心中的唯一王牌） =====
  const MANAGER_COMMS = [
    {
      id: "mc_day1", minDay: 1, minTrust: 0,
      title: "📡 单向加密频段接入 · 来自头顶观测室的【X】",
      body: "你的单耳工作麦突然轻轻‘哔’了一声——这不是 Malkuth 的日程广播，也不是安吉拉的标准合成女声，而是从顶部玻璃后方直接切过来的无署名文本电讯：『C-01 组新人。我刚接手这座设施不久，手册还没背熟，外面那几条命只能先靠你们自己看着计数器跑。别死在第一班太难看。』",
      optA: { label: "【敲两下耳麦回应：“放心，主管——这组人的名字今天一个都不会划掉。”】", trust: 6, sp: 4, angelaTrust: -1, note: "顶部监控红灯极其短暂地闪烁了两下。仿佛屏幕那头那个手足无措的新主管，悄悄替你按了一下确认键。" },
      optB: { label: "【老实回答：“遵命，只要您别乱按二倍速或者切错收容命令就行！”】", trust: 5, prank: 5, pe: 2, note: "信号沉默了整整三秒，随后你的终端无缘无故多入账了 2 块零散的 PE-BOX 补贴。" }
    },
    {
      id: "mc_mid_r", minDay: 3, minTrust: 8,
      title: "📡 秘密军事协议预览 · R 公司兔子队长缪的频道串线",
      body: "正当走廊里警报余波未歇时，主管的私人频段意外带进来半句狂野女声的粗口杂音——【Myo（缪）：‘喂！那位戴耳机当缩头乌龟的新主管，再敢在没清空自己人的时候放我们兔子进门，下次草皮费翻倍啊！’】紧接着通讯被瞬间掐断，主管尴尬地发来一条单行讯息：『……把那段录音忘掉。如果下面失控，我准你随时越级呼叫 R 社支援权限。』",
      optA: { label: "【憋笑回信：“明白，长官！保证每次放兔子前先把自家姐妹拉撤离！”】", trust: 7, pe: 4, sp: 5, note: "主管似乎松了口气（主管信赖 +7 · 战术补贴 +4 PE）。" },
      optB: { label: "【正经请战：“只要我还在廊道站着，大多数硬仗用不着您掏天价外援费。”】", trust: 9, fortitude: 2, note: "你的工牌在主管监控屏上第一次被圈成金色重点追踪对象（主管信赖 +9 · 勇气 +2）。" }
    },
    {
      id: "mc_promo_recognition", minDay: 5, minTrust: 15,
      title: "📡 中层高压密令 · 【你已经是我的核心王牌了】",
      body: "半夜三点，全层熄灯休息后，唯有你的个人桌面屏幕悄悄弹出一行没有安吉拉水印的加密白字：『这几天我都看在眼里。别组的人一旦撞上 HE 或 WAW 就开始哭嚎着按撤离键……只有你，把这四个人连着我差点漏掉的熔毁一个个死扛了下来。军械库里的【R社兔子特供军火】已经向你解封——以后这整层楼最硬的骨头，交给你来啃。』",
      optA: { label: "【回复：“不是我一个人扛的，是五个人一起。继续下指令吧，主管。”】", trust: 10, bondAll: 4, pe: 5, note: "你在黑暗里能感觉到玻璃对面那人微微点头，从此你成为了整部设施不可替代的王牌核心。" },
      optB: { label: "【顺便向主管敲诈一笔额外福利补贴：“那总得给一线王牌加发点安瓿和工资吧！”】", trust: 8, prank: 5, ampoule: 1, pe: 4, note: "两分钟后，医疗传输口咚地掉出一支战地特效安瓿与 4 盒 PE-BOX。" }
    },
    {
      id: "mc_angela_tension", minDay: 7, minTrust: 24,
      title: "📡 第七日暗涌 · 主管 X 与安吉拉之间看不见的裂痕",
      body: "今天主管发来的指令带着极不自然的电子卡顿，似乎连那位幕后操作者自己也被一轮又一轮死亡记忆折磨到接近极限。他在私信最后敲出一段又差点删掉的话：『……如果最后几天连我也因为看错了剧本、或者安吉拉私自截断了供电……别听任何人用‘为了大局’逼你去送死。带她们——带你能救走的人，去砸开你们自己的出路。』",
      optA: { label: "【坚定回应：“放心！到时候连您一直不敢直视的那个蓝头发 AI，我也一起拉出这黑盒子！”】", trust: 10, angelaTrust: 8, sp: 6, note: "屏幕亮了一整夜没有灭。似乎有一丝跨越百万次死局的温度穿透了冷冰冰的代码防线。" },
      optB: { label: "【沉声承诺：“绝不辜负您的王牌授权。裁决装备与光之种的终局战，由我们打穿！”】", trust: 12, pe: 6, note: "【主管信赖度突破峰值！】裁决余响系列高阶神装已对王牌完全开放！" }
    },
    {
      id: "mc_day10_final", minDay: 10, minTrust: 34,
      title: "📡 终局前夜密信 · 【如果明天太阳照进地下，别回头】",
      body: "第 10 至 12 班（总历 D-048~050）开启之际，主管的频道破天荒附来一份没有水印的紧急物资调拨清单：『我已经把剩下所有最高许可全签给你了——这最后三班，绿色午夜跟白夜完全体都不会手软。把唯一神兵装在最顺手的人手里，如果真能打穿这里……去外头喝一杯真真正正不带铁锈味的热咖啡吧，王牌。』",
      optA: { label: "【回敬致意：“一定，长官！等出了大门我给你带杯真正的晨光黑咖啡放窗边！”】", trust: 12, angelaTrust: 6, ampoule: 1, sandwich: 1, note: "全队收到主管特批压箱军需（安瓿+1 · 三明治+1 · 信赖+12）。" },
      optB: { label: "【打趣收尾：“等下！出了大门您总不能一直关机吧？记得把安吉拉的门也开了！”】", trust: 10, angelaTrust: 12, pe: 12, note: "屏幕闪出一行极淡的笑意回信，角落里默默加批了 12 PE 启动补助。" }
    },
    {
      id: "mc_day41_oops", minDay: 2, minTrust: 4,
      title: "📡 第 40 日尴尬断线 · 【刚才不是我按的 2 倍速】",
      body: "工作台音响啪哒响了一声，屏幕顶端闪出一条手忙脚乱撤回了一半的消息：『……刚才你们走廊时间突然发抽绝对不是我手滑把咖啡洒在二倍速键上了！顺便问一句，塞莉娅和洛琳是不是正在背后骂我？』",
      optA: { label: "【实话实说：“骂得很凶，建议主管现在塞一盒三明治下来封口！”】", trust: 6, prank: 5, pe: 4, note: "两秒后传输口果真掉下 4 格 PE，安吉拉在后台发出一声极其微妙的电子嗤笑。" },
      optB: { label: "【替主管打圆场：“没有！她们在夸您切画面动作帅极了！”】", trust: 8, sp: 6, note: "上方监控红灯愉悦地连闪三下（主管信赖 +8 · 士气 +6）。" }
    },
    {
      id: "mc_day45_lock", minDay: 6, minTrust: 18,
      title: "📡 第 44 日深夜调律 · 【明天第 45 日的闸门我留了后门】",
      body: "已经苦熬到总第 44 日深处。你的终端屏幕悄无声息闪出一串加密授权码：『明天福利部那边大概会按规矩耍停电断闸的小花招……别慌，我提前替你们把第 7 班总闸的强电保险丝抽掉了半格。带着你的六位搭档，一个都别落在我看不见的地方。』",
      optA: { label: "【立正回应：“收到指令，长官！保证明天第 45 日一个不落杀出停电区！”】", trust: 10, fortitude: 2, bondAll: 4, note: "全员接收到来自观测者玻璃后的沉稳支持（信赖 +10 · 勇气 +2 · 全员羁绊 +4）。" },
      optB: { label: "【顺便讨要点夜宵津贴：“光给授权不够呀主管，多打点 PE 锻造神兵才保险！”】", trust: 7, pe: 9, ampoule: 1, note: "账户干脆利落划来 9 PE 与 1 支救急安瓿。" }
    }
  ];

  // 同事多差分立绘解析底座（支持 smile / blush / hurt / night，未单独出图时自动回退）
  const READY_PORTRAIT_VARIANTS = new Set([
    "assets/npc_lab_vespra.webp",
    "assets/npc_lab_vespra_blush.webp",
    "assets/npc_lab_vespra_hurt.webp",
    "assets/npc_lab_mireille.webp",
    "assets/npc_lab_mireille_blush.webp",
    "assets/npc_lab_rowan.webp",
    "assets/npc_lab_rowan_blush.webp",
    "assets/npc_lab_celia.webp",
    "assets/npc_lab_celia_blush.webp",
    "assets/npc_lab_iris.webp",
    "assets/npc_lab_iris_blush.webp",
    "assets/npc_lab_camilla.webp",
    "assets/npc_lab_camilla_blush.webp"
  ]);

  const MOOD_LABELS = {
    normal: "常态",
    smile: "微笑",
    blush: "娇羞",
    hurt: "战损",
    night: "深夜"
  };

  function resolveCoworkerPortrait(cw, mood, squadState) {
    if (!cw) return { src: "", mood: "normal", moodLabel: "" };
    let targetMood = mood || "";
    if (!targetMood && squadState && squadState.hp / Math.max(1, squadState.maxHp) < 0.45) {
      targetMood = "hurt";
    }
    const candidate = targetMood && cw.moods ? cw.moods[targetMood] : null;
    const src = candidate && READY_PORTRAIT_VARIANTS.has(candidate) ? candidate : cw.portrait;
    return {
      src,
      mood: targetMood || "normal",
      moodLabel: targetMood && MOOD_LABELS[targetMood] ? MOOD_LABELS[targetMood] : ""
    };
  }

  // 全 28 位已全部完工「观察等级 Lv.3 满级」认知拟态 CG
  const ABNO_GIJINKA = {
    one_sin: { abnoId: "one_sin", img: "assets/gijinka/one_sin.webp", styleTag: "圣洁修女 · 荆棘王冠", unlockQuote: "“说出你心底最隐秘的那桩罪孽吧——我会在这里安静倾听一切。”" },
    scorched_girl: { abnoId: "scorched_girl", img: "assets/gijinka/scorched_girl.webp", styleTag: "余烬火柴 · 炭黑凄美", unlockQuote: "“只要这根火柴还没熄灭……能再靠近我一点点取暖吗？”" },
    punishing_bird: { abnoId: "punishing_bird", img: "assets/gijinka/punishing_bird.webp", styleTag: "暴躁白雀 · 红羽炸毛", unlockQuote: "“哼！刚才是谁乱碰我的？再多摸一下我可真的要啄人了哦！”" },
    laetitia: { abnoId: "laetitia", img: "assets/gijinka/laetitia.webp", styleTag: "哥特毒舌 · 心形礼盒", unlockQuote: "“因为我们是最好最好的朋友呀~ 不打开看看我特意挑的礼物吗？”" },
    galaxy_child: { abnoId: "galaxy_child", img: "assets/gijinka/galaxy_child.webp", styleTag: "星空泪滴 · 发光星石", unlockQuote: "“请别像别人那样弄碎这颗小石头……留下来一直陪着我好不好？”" },
    big_bad_wolf: { abnoId: "big_bad_wolf", img: "assets/gijinka/big_bad_wolf.webp", styleTag: "野生挑衅 · 爪疤缝线", unlockQuote: "“嘘——今天可别再随便把大坏狼放出来了哦？”" },
    magic_bullet: { abnoId: "magic_bullet", img: "assets/gijinka/magic_bullet.webp", styleTag: "冷艳军工 · 第七颗蓝弹", unlockQuote: "“枪膛里永远留着最后那一发——猜猜这一次会打穿谁的心口？”" },
    fairy_festival: { abnoId: "fairy_festival", img: "assets/gijinka/fairy_festival.webp", styleTag: "纯欲四翼 · 绿蜜娇嗔", unlockQuote: "“喝了我的星粉蜜，今天就不准再推开别人的收容门啦。”" },
    melting_love: { abnoId: "melting_love", img: "assets/gijinka/melting_love.webp", styleTag: "病娇凝胶 · 湿润缠绵", unlockQuote: "“别戴隔离手套好不好？再贴近一点点，我们就能融在一起了……”" },
    whitenight_echo: { abnoId: "whitenight_echo", img: "assets/gijinka/whitenight_echo.webp", styleTag: "神性堕落 · 十二翼圣咏", unlockQuote: "“不要害怕，你过往的罪孽与伤痛都将归于我的羽翼之下。”" },
    big_bird: { abnoId: "big_bird", img: "assets/gijinka/big_bird.webp", styleTag: "暗黑提灯 · 千眸催眠", unlockQuote: "“黑森林那么暗……凑近一点看清楚这盏金灯吧，很快就不会疼了。”" },
    funeral_butterflies: { abnoId: "funeral_butterflies", img: "assets/gijinka/funeral_butterflies.webp", styleTag: "寡妇丧服 · 苍白蝶葬", unlockQuote: "“所有终将离去之人，都应当被这口黑铁棺与白蝶静静送行。”" },
    queen_of_hatred: { abnoId: "queen_of_hatred", img: "assets/gijinka/queen_of_hatred.webp", styleTag: "魔法少女 · 双重反差", unlockQuote: "“咦——难道说这里又出现需要本少女制裁的大坏蛋了吗~？”" },
    knight_despair: { abnoId: "knight_despair", img: "assets/gijinka/knight_despair.webp", styleTag: "悲怆剑姬 · 泪痕护剑", unlockQuote: "“这一次……请务必收下我的泪水与剑鞘，活到最后。”" },
    king_of_greed: { abnoId: "king_of_greed", img: "assets/gijinka/king_of_greed.webp", styleTag: "华贵肉欲 · 琥珀金链", unlockQuote: "“闪闪发光的、温热的、甜滋滋的一切……连你我也一并收下了哦。”" },
    little_red: { abnoId: "little_red", img: "assets/gijinka/little_red.webp", styleTag: "战损辣妹 · 狼疤猎手", unlockQuote: "“赏金只管买我手里这一刀——要是看见那只臭狼，记得第一声喊我。”" },
    snow_queen: { abnoId: "snow_queen", img: "assets/gijinka/snow_queen.webp", styleTag: "绝对零度 · 霜吻冰冠", unlockQuote: "“若你有胆量迎着风雪亲手融化这朵冰玫瑰，便算赢过寒冬。”" },
    red_shoes: { abnoId: "red_shoes", img: "assets/gijinka/red_shoes.webp", styleTag: "病娇舞娘 · 漆皮血跟", unlockQuote: "“来呀……别一直盯着看了，只要轻轻套上这双红舞鞋就行~”" },
    army_in_black: { abnoId: "army_in_black", img: "assets/gijinka/army_in_black.webp", styleTag: "腹黑甜粉 · 双面影军", unlockQuote: "“要好好珍惜每一条生命哦——如果谁敢倒下，背后的影子就会笑起来了。”" },
    silent_orchestra: { abnoId: "silent_orchestra", img: "assets/gijinka/silent_orchestra.webp", styleTag: "禁欲指挥 · 碎瓷燕尾", unlockQuote: "“不必捂住耳朵——从最绝望的寂静之中，即将奏响终章返始。”" },
    judgement_bird: { abnoId: "judgement_bird", img: "assets/gijinka/judgement_bird.webp", styleTag: "盲眼法官 · 绞刑天平", unlockQuote: "“你的罪责究竟比羽毛更轻，还是比铅块更沉？来让天平量一量吧。”" },
    shy_look: { abnoId: "shy_look", img: "assets/gijinka/shy_look.webp", styleTag: "社恐纯欲 · 纸面掩羞", unlockQuote: "“呜……请、请等我把笑脸摆好再掀门……别一直盯着我脸红的样子啊……”" },
    blue_star: { abnoId: "blue_star", img: "assets/gijinka/blue_star.webp", styleTag: "虚空星纱 · 深渊腿环", unlockQuote: "“不要害怕……放下那些疲惫，一步步走进这片苍蓝星海里来吧。”" },
    alriune: { abnoId: "alriune", img: "assets/gijinka/alriune.webp", styleTag: "白瓷花鹿 · 破碎人偶", unlockQuote: "“哪怕瓷壳裂开、尘埃落满花瓣……我也曾无比渴望真正活过一次。”" },
    singing_machine: { abnoId: "singing_machine", img: "assets/gijinka/singing_machine.webp", styleTag: "哥特歌姬 · 钢铁琴弦", unlockQuote: "“听见锁骨间绷紧的琴弦了吗？下一段令人陶醉的咏叹调该轮到谁了？”" },
    nothing_there: { abnoId: "nothing_there", img: "assets/gijinka/nothing_there.webp", styleTag: "拟态妖姬 · 伪人笑颜", unlockQuote: "“Hello? I love you~ ……门开着呢，不过来看看我学得像不像人类吗？”" },
    smiling_bodies: { abnoId: "smiling_bodies", img: "assets/gijinka/smiling_bodies.webp", styleTag: "深渊女王 · 多面黑丝", unlockQuote: "“你看，所有哭泣过的面孔都终于学会一起微笑了——你也想加入吗？”" },
    happy_teddy: { abnoId: "happy_teddy", img: "assets/gijinka/happy_teddy.webp", styleTag: "粘人绒熊 · 怀抱渴求", unlockQuote: "“不要再丢下我一个人……过来让我紧紧抱住好不好，这一次不会太用力哦~”" }
  };
  Object.keys(ABNO_GIJINKA).forEach((k) => { if (!ABNO_GIJINKA[k]) delete ABNO_GIJINKA[k]; });

  // 全资产图鉴清单
  const GALLERY_CATALOG = [
    // 一、六位同僚核心立绘
    { id: "gal_npc_vespra", cat: "同事立绘", tag: "控制部 · C-07", title: "洛琳 · 冰山前辈", img: "assets/npc_lab_vespra.webp", cgKey: null },
    { id: "gal_npc_mireille", cat: "同事立绘", tag: "控制部 · C-14", title: "米蕾 · Ⅰ级新人", img: "assets/npc_lab_mireille.webp", cgKey: null },
    { id: "gal_npc_rowan", cat: "同事立绘", tag: "设施维护 · T-03", title: "罗温 · 抢修技师", img: "assets/npc_lab_rowan.webp", cgKey: null },
    { id: "gal_npc_celia", cat: "同事立绘", tag: "安保部 · S-02", title: "塞莉娅 · 创伤医官", img: "assets/npc_lab_celia.webp", cgKey: null },
    { id: "gal_npc_iris", cat: "同事立绘", tag: "情报部 · I-04", title: "艾莉丝 · 首席加密官", img: "assets/npc_lab_iris.webp", cgKey: null },
    { id: "gal_npc_camilla", cat: "同事立绘", tag: "惩戒部 · D-01", title: "卡米拉 · 红刃处刑官", img: "assets/npc_lab_camilla.webp", cgKey: null },
    // 二、名场面宽屏 CG
    { id: "gal_cg_locker_meet", cat: "名场面CG", tag: "CG-01 · 首日入职", title: "更衣室里的微温三明治与冷刃", img: "assets/cg_lab_locker_meet.webp", cgKey: "cg_locker_meet" },
    { id: "gal_cg_celia_triage", cat: "名场面CG", tag: "CG-02 · 试衣间", title: "试衣间呼吸与塞莉娅的颈侧脉诊", img: "assets/cg_lab_celia_triage.webp", cgKey: "cg_celia_triage" },
    { id: "gal_cg_mireille_training", cat: "名场面CG", tag: "CG · 夜间培训", title: "米蕾夜间培训与牛皮纸折痕", img: "assets/cg_lab_mireille_training.webp", cgKey: "cg_mireille_training" },
    { id: "gal_cg_vespra_rest", cat: "名场面CG", tag: "CG-03 · 深夜休息", title: "卸下护肩后的汗湿黑衬与银环耳垂", img: "assets/cg_lab_vespra_rest.webp", cgKey: "cg_vespra_rest" },
    { id: "gal_cg_rowan_duct", cat: "名场面CG", tag: "CG-04 · 维修配电间", title: "机油微醺配电室与罗温的亲密拉近", img: "assets/cg_lab_rowan_duct.webp", cgKey: "cg_rowan_duct" },
    { id: "gal_cg_celia_night", cat: "名场面CG", tag: "CG-05 · 单向玻璃", title: "单向玻璃后的深夜脉诊与偏执私语", img: "assets/cg_lab_celia_night.webp", cgKey: "cg_celia_night" },
    { id: "gal_cg_blackout_gate", cat: "名场面CG", tag: "CG-06 · 第七日", title: "第七日黑森林大停电强锁生还！", img: "assets/cg_lab_blackout_gate.webp", cgKey: "cg_blackout_gate" },
    { id: "gal_cg_angela_dawn", cat: "名场面CG", tag: "CG-07 · 真彩蛋", title: "撕碎百万年剧本，光海救赎安吉拉", img: "assets/cg_lab_angela_dawn.webp", cgKey: "cg_angela_dawn" },
    { id: "gal_cg_escape_sunlight", cat: "名场面CG", tag: "CG-08 · 三日白昼", title: "三日白昼下，全员踏出地下黑箱", img: "assets/cg_lab_escape_sunlight.webp", cgKey: "cg_escape_sunlight" },
    { id: "gal_cg_iris_archive", cat: "名场面CG", tag: "CG-09 · 监控暗房", title: "午夜监控暗房与艾莉丝的同步校准", img: "assets/cg_lab_iris_archive.webp", cgKey: "cg_iris_archive" },
    { id: "gal_cg_camilla_locker", cat: "名场面CG", tag: "CG-10 · 蒸汽兵器库", title: "蒸汽兵器库里半解的束腰与红刃处刑官", img: "assets/cg_lab_camilla_locker.webp", cgKey: "cg_camilla_locker" },
    { id: "gal_cg_night_tea", cat: "名场面CG", tag: "CG-11 · 休息室", title: "休息室微醺夜话与黑丝夹击", img: "assets/cg_lab_night_tea.webp", cgKey: "cg_night_tea" },
    { id: "gal_cg_whitenight_stand", cat: "名场面CG", tag: "CG-12 · 终局死战", title: "第 50 日白夜降临：十二翼钟声下的背水死战", img: "assets/cg_lab_whitenight_stand.webp", cgKey: "cg_whitenight_stand" },
    { id: "gal_cg_enkephalin", cat: "名场面CG", tag: "CG · 廊道突围", title: "脑啡肽幽绿走廊中的死线突围", img: "assets/cg_enkephalin_corridor.webp", cgKey: "cg_enkephalin_corridor" },
    // 三、设施场景与架构概念图
    { id: "gal_bg_outer_gate", cat: "设施与架构", tag: "设施外景", title: "通往地上的人行防爆总闸", img: "assets/bg_lab_outer_gate.webp" },
    { id: "gal_bg_checkin", cat: "设施与架构", tag: "控制部", title: "控制部 · 入职报道窗", img: "assets/bg_lab_checkin.webp" },
    { id: "gal_bg_vestibule", cat: "设施与架构", tag: "安保部", title: "安保部 · 分诊与候诊长廊", img: "assets/bg_lab_vestibule.webp" },
    { id: "gal_bg_waiting", cat: "设施与架构", tag: "收容区", title: "收容廊道 · 待命长椅", img: "assets/bg_lab_waiting_seat.webp" },
    { id: "gal_bg_terminal", cat: "设施与架构", tag: "培训/情报", title: "设施终端监控与数据检修台", img: "assets/bg_lab_training_terminal.webp" },
    { id: "gal_bg_fitting", cat: "设施与架构", tag: "惩戒/试穿", title: "E.G.O 装备试穿室与兵器更衣间", img: "assets/bg_lab_ego_fitting.webp" },
    { id: "gal_concept_depts", cat: "设施与架构", tag: "九部门概念图", title: "脑叶公司九大核心部门建筑结构全图", img: "assets/concept_lab_departments.webp" },
    // 四、观察 Lv.3 满级异想体认知拟态 CG
    ...Object.values(ABNO_GIJINKA).map((gj) => ({
      id: `gal_gj_${gj.abnoId}`,
      cat: "异想体拟态",
      abnoId: gj.abnoId,
      tag: gj.styleTag,
      title: `${ABNORMALITIES[gj.abnoId]?.code || ""} · ${ABNORMALITIES[gj.abnoId]?.name || gj.abnoId}`,
      img: gj.img
    }))
  ];

  // 双人羁绊连携合击技（两人皆存活在场且羁绊均 ≥ 62 即可爆发强力联手技）
  const SYNERGY_COMBOS = [
    {
      id: "syn_vespra_celia",
      partners: ["vespra", "celia"],
      minBond: 62,
      cooldown: 3,
      icon: "🛡",
      name: "绝壁反击·控制安保双翼",
      tag: "全员稳神 + 全体破盾",
      desc: "洛琳重盾撞碎敌阵全部护盾并施加 2 轮脆弱，塞莉娅同步弥散急救白雾令全队回复 +16 HP / +20 SP 并消除恐慌。"
    },
    {
      id: "syn_mireille_rowan",
      partners: ["mireille", "rowan"],
      minBond: 62,
      cooldown: 3,
      icon: "⚡",
      name: "提灯破障·初心狂电",
      tag: "全场脆弱 + 群体穿透眩晕",
      desc: "米蕾翻阅档案精准锁死敌军死穴（全敌脆弱 2 轮），罗温超载放电横扫全场造成 42 穿透伤并有极高概率震晕敌方。"
    },
    {
      id: "syn_iris_camilla",
      partners: ["iris", "camilla"],
      minBond: 62,
      cooldown: 3,
      icon: "🗡",
      name: "处刑锁敌·暗网红刃",
      tag: "单体 88 斩杀 + 流血压制",
      desc: "艾莉丝瞬间截断目标频段降攻易伤，卡米拉突进单点劈出 88 点强袭破盾伤害并附加 14 层重度撕裂流血！"
    }
  ];

  return {
    DAMAGE_TYPES, WORK_TYPES, RISK_META, SCENES, EVENT_CGS, READY_CGS,
    READY_PORTRAIT_VARIANTS, MOOD_LABELS, resolveCoworkerPortrait, GALLERY_CATALOG, ABNO_GIJINKA,
    CHALLENGE_PROTOCOLS, CORRIDOR_ENCOUNTERS, SYNERGY_COMBOS, DEPT_PERKS, getDepartmentPerk,
    COWORKERS, PROMOTION_TIERS,
    TOOL_ABNORMALITIES, COMPANY_BROADCASTS, getCompanyBroadcasts, WORK_LIVE_BROADCASTS, pickWorkBroadcast, PATROL_SPOTS, CORPORATE_ERRANDS,
    DEPARTMENT_BOUNTIES, SUPPLY_SHOP_ITEMS, BLACKBOX_LOOT,
    EGO_WEAPONS, EGO_SUITS, EGO_GIFTS, ABNORMALITIES, DAYS_CONFIG, ORDEAL_BOSSES,
    SHIFT_MODIFIERS, RANDOM_POOL, LAB_QUIZZES, EASTER_EGG_LOGS, CHARACTER_INTERACTIONS,
    START_ERAS, PLAYER_ORIGINS, PLAYER_EXPERIENCES, NPC_LIFE_EPISODES, MANAGER_COMMS,
    getDayConfig, getCorpDay, getAttrRank, getAgentGrade, getCoworkerDynamicQuote, getAbnoMidEvent, getAceRank,
    buildEnemyRadar, buildSquadRadar, resolveEventCg
  };
})();
