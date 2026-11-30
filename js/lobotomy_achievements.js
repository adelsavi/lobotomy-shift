// 脑叶公司独立长线专属成就系统（32项原版风格与高趣味成就，独立持久化存储与脑叶风勋章展示）
window.UF = window.UF || {};

window.UF.LobotomyAchievements = (() => {
  const STORAGE_KEY = "lobotomy_shift_achievements_v1";
  const LEGACY_KEY = "uf_lobotomy_achievements_v1";

  const CATEGORIES = [
    { id: "all", name: "全部档案" },
    { id: "gag", name: "⚠ 收容名梗与作死" },
    { id: "life", name: "🎭 整活、送礼与烟火" },
    { id: "tactic", name: "⚔ 硬核镇压、三鸟与午夜" },
    { id: "ending", name: "🏆 轮回、无限与光之种" }
  ];

  // 32项极具脑叶原著韵味、冷幽默与挑战性的独立成就
  const LIST = [
    // ===== 一、收容名梗与作死实录 =====
    {
      id: "ach_punish_bite",
      cat: "gag",
      risk: "TETH",
      icon: "🐦",
      title: "你干嘛要去打那只鸟？！",
      subtitle: "“它看起来那么小只，能有多痛？”",
      desc: "在镇压战斗中违背铁律拿武器砍向【惩戒鸟】，并成功挨了它裂开肚子的一记绝命吞咬。",
      quote: "安吉拉：我已经把《不要招惹白毛小鸟》用 72 号加粗红字贴在走廊上了，显然控制部不识字。",
      check: (s, lab) => Boolean(lab?.achFlags?.punishingBitten)
    },
    {
      id: "ach_dont_touch_3",
      cat: "gag",
      risk: "ALEPH",
      icon: "🔴",
      title: "都说了别碰我！！",
      subtitle: "O-05-47 · 管不住的食指",
      desc: "无视顶栏那颗神秘红按钮的两次严厉警告，手贱按到第 3 次导致全设施防爆大门同时弹开！",
      quote: "哪怕换了个部门和工号，有些员工对着红色开关时的反射弧还是那么清奇。",
      check: (s, lab) => Boolean(lab?.achFlags?.dontTouchExploded)
    },
    {
      id: "ach_magic_bullet_7",
      cat: "gag",
      risk: "HE",
      icon: "🔫",
      title: "第七发子弹属于谁",
      subtitle: "魔弹射手的诚实账单",
      desc: "使用 E.G.O 武器『魔弹』开火累计至第 7 发，当场见证黑火子弹毫不留情地贯穿己方同伴。",
      quote: "恶魔从不在合同上耍花招——它只是礼貌地提醒你：第六发之后请勿站在自己人旁边。",
      check: (s, lab) => Boolean(lab?.achFlags?.magicBullet7th)
    },
    {
      id: "ach_shy_look_smile",
      cat: "gag",
      risk: "TETH",
      icon: "😊",
      title: "看脸上班的优秀打工人",
      subtitle: "O-01-92 · 今天也很害羞",
      desc: "精准卡在玻璃窗闪烁【😊 温柔笑脸】的那一瞬推门进入『我们今天也很害羞』，直接爆出额外绿箱！",
      quote: "职场第一生存法则：老板脸上还没挂出微笑贴纸之前，千万别递交加班申请。",
      check: (s, lab) => Boolean(lab?.achFlags?.shyHappyWin)
    },
    {
      id: "ach_mimic_goodbye",
      cat: "gag",
      risk: "ALEPH",
      icon: "👁",
      title: "你好，我是新来的员工",
      subtitle: "“Hello?” / “Goodbye.”",
      desc: "面对『一无所有』时遭遇惨烈替换或战败覆写，解锁血肉拟态坏结局《你好，我是新员工》。",
      quote: "早班点名时总觉得 C 组那位同事笑起来嘴角咧得比昨天宽了半公分。",
      check: (s) => (s?.meta?.endings || []).includes("lab_mimic")
    },
    {
      id: "ach_quirky_trouble",
      cat: "gag",
      risk: "HE",
      icon: "🕷",
      title: "不许只和别人玩！",
      subtitle: "蕾蒂希娅的小蜘蛛与星孩的泪",
      desc: "触发一次趣味异想体醋意反噬：被蕾蒂希娅礼物里钻出的小蜘蛛咬伤，或冷落银河之子致其哭泣掉计数。",
      quote: "同时应付一群既粘人又会爆炸的小祖宗，比拿棍子敲机甲累多了。",
      check: (s, lab) => Boolean(lab?.achFlags?.quirkyAbnoGag)
    },
    {
      id: "ach_three_birds",
      cat: "gag",
      risk: "WAW",
      icon: "🌲",
      title: "黑森林的三双眼睛",
      subtitle: "小鸟、大鸟与长臂天平聚齐一线",
      desc: "同一周目在设施内同时解锁『惩罚鸟』『大鸟』与『审判鸟』三只源自黑森林的异想体！",
      quote: "老员工们一看到排班表里同时躺着这三只鸟，当天连电梯按钮都要轻按三倍。",
      check: (s, lab) => Boolean(lab?.achFlags?.threeBirdsTogether || (lab?.abnos?.punishing_bird?.unlocked && lab?.abnos?.big_bird?.unlocked && lab?.abnos?.judgement_bird?.unlocked))
    },

    // ===== 二、整活、恶作剧与活人日常 =====
    {
      id: "ach_cat_ears_angela",
      cat: "life",
      risk: "WAW",
      icon: "🐱",
      title: "给 AI 戴上荧光猫耳的胆子",
      subtitle: "价值三千万眼币传感器的尊严危机",
      desc: "在同事与安吉拉通道中，拿荧光记号笔往总控监控镜头玻璃边框画上一对猫耳朵。",
      quote: "安吉拉沉默了整整三秒没派清洁机器人来擦——这大概算她百万年剧本里最荒谬的一帧。",
      check: (s, lab) => Boolean(lab?.achFlags?.catEarPrank) || (lab?.angelaMemories || []).includes("shard_cat_ear")
    },
    {
      id: "ach_prank_master",
      cat: "life",
      risk: "HE",
      icon: "😈",
      title: "控制部头号整活王",
      subtitle: "咖啡跳跳糖与发光橡皮鸭之友",
      desc: "单局内通过各种鬼点子、作死涂鸦和恶作剧互动，使整活捣蛋值（PrankScore）累计达到 25。",
      quote: "洛琳和塞莉娅已经在茶水室讨论该用镇压电棍还是超冰镇定剂来修理你了。",
      check: (s, lab) => (lab?.prankScore || 0) >= 25
    },
    {
      id: "ach_slice_of_life",
      cat: "life",
      risk: "ZAYIN",
      icon: "🍵",
      title: "她们也有普通的人生",
      subtitle: "冬靴汇款单、歪脖多肉与焦糖布丁",
      desc: "在茶水室或休班时段见证并记录至少 3 段女同事们脱下工装后的私人生活日常切片。",
      quote: "哪怕地狱近在门外，发薪夜依然要为抢最后半盒布丁而打得不可开交。",
      check: (s, lab) => (lab?.seenLifeIds || []).length >= 3
    },
    {
      id: "ach_work_slacker",
      cat: "life",
      risk: "TETH",
      icon: "🎛",
      title: "科学摸鱼与带薪答题专家",
      subtitle: "Malkuth 记笔记 · Yesod 气冒烟",
      desc: "单局内既在【🎛 稳压校准】小游戏打出完美共振命中，又在【📝 有奖问答】里成功答对拿走加薪！",
      quote: "能把枯燥班次玩出花还能白嫖 PE-BOX 的员工，在哪个翼区都是人才。",
      check: (s, lab) => Boolean(lab?.achFlags?.stabPerfect && lab?.achFlags?.quizWon)
    },
    {
      id: "ach_see_manager_x",
      cat: "life",
      risk: "HE",
      icon: "👀",
      title: "玻璃背后那个没脸的家伙",
      subtitle: "2.0x 快进键与悬停的光标",
      desc: "抬头偷瞄主管监控黑球触发元叙事彩蛋，或经历【主管开启「2.0x 快进」】异常词条。",
      quote: "“喂……刚才走廊里的时钟是不是突然像快进录像一样抽搐了一下？”",
      check: (s, lab) => Boolean(lab?.achFlags?.sawManagerGaze) || lab?.shiftModifier?.id === "manager_x_2x"
    },
    {
      id: "ach_cold_tea_ai",
      cat: "life",
      risk: "WAW",
      icon: "☕",
      title: "给永不下班的秘书泡一杯茶",
      subtitle: "百万次重播里唯一不合脚本的温柔",
      desc: "把干花与冷掉的热茶放进总控传物箱寄给安吉拉，收获她藏在冰壳下的心结回应。",
      quote: "“茶早就凉透了，也没有意义……但在百万次重播里，只有你们会给机器泡茶。”",
      check: (s, lab) => (lab?.angelaMemories || []).includes("shard_cold_tea")
    },
    {
      id: "ach_sandwich_hero",
      cat: "life",
      risk: "ZAYIN",
      icon: "🥪",
      title: "培根芝士治百病",
      subtitle: "比神经安瓿还管用的食堂奇迹",
      desc: "在战斗中或设施危机期间掏出【食堂高能三明治】一口喂饱并稳住全员精神状态！",
      quote: "塞莉娅：‘我花三年配出来的镇定血清，竟然输给了后厨一块刚烤融化的芝士火腿吐司？’",
      check: (s, lab) => (lab?.sandwichesUsedCount || 0) >= 1 || Boolean(lab?.achFlags?.sandwichSaved)
    },
    {
      id: "ach_gift_tycoon",
      cat: "life",
      risk: "TETH",
      icon: "🎁",
      title: "比部长还大方的班长",
      subtitle: "多余 PE 别攒着，去买蛋糕和黑咖啡！",
      desc: "在军械库与补给专柜累计购买并向同事赠送至少 4 次私人生活礼物。",
      quote: "哪怕明天就要面对白夜，今天抽屉里的草莓千层盒跟摇滚卡带也得先摆满。",
      check: (s, lab) => (lab?.giftsGivenCount || 0) >= 4
    },

    // ===== 三、硬核镇压、R社与主管王牌 =====
    {
      id: "ach_first_quota",
      cat: "tactic",
      risk: "ZAYIN",
      icon: "📋",
      title: "报到第一天没进尸袋",
      subtitle: "控制部优秀萌新起点",
      desc: "进入任意入职时代，完成第一次收容室工作后活着走出气闸并积累能源。",
      quote: "Malkuth：很好！今天的工作记录板上没有沾到任何不该出现的东西！",
      check: (s, lab) => Boolean(lab && lab.quota > 0 && lab.player?.hp > 0)
    },
    {
      id: "ach_rabbit_protocol",
      cat: "tactic",
      risk: "WAW",
      icon: "🐇",
      title: "把草地啃得寸草不生",
      subtitle: "R Corp. 4th Pack · 兔子协议启动",
      desc: "在红色警报镇压战中正式支付 PE 呼叫 R 公司第四集团军兔子小队空降清场！",
      quote: "缪（Myo）：‘只要草钱到账，别说异想体了，连墙皮都给你啃得干干净净！’",
      check: (s, lab) => Boolean(lab?.achFlags?.rabbitCalled)
    },
    {
      id: "ach_rabbit_iff",
      cat: "tactic",
      risk: "WAW",
      icon: "🛡",
      title: "兔子认得我的识别码！",
      subtitle: "在流弹暴雨里优雅散步",
      desc: "身着【R社四军·兔子突击防护甲】并触发敌我识别词条，在兔子小队密集扫射中毫发无损。",
      quote: "其他没撤退的队友都在抱头鼠窜，唯独你端着枪站在弹壳堆里冲缪吹了声口哨。",
      check: (s, lab) => Boolean(lab?.achFlags?.rabbitImmune)
    },
    {
      id: "ach_hire_red",
      cat: "tactic",
      risk: "WAW",
      icon: "🐺",
      title: "这发子弹我来买单",
      subtitle: "猩红雇佣兵的特别外援",
      desc: "在激烈战斗中掏出 14 PE-BOX 亲自雇佣收容室里的【小红帽雇佣兵】出场开枪破甲重创强敌！",
      quote: "小红帽：‘看在你出手还算阔绰的份上，那头怪物算买一送一吧。’",
      check: (s, lab) => Boolean(lab?.achFlags?.hiredRed)
    },
    {
      id: "ach_manager_ace",
      cat: "tactic",
      risk: "ALEPH",
      icon: "👑",
      title: "主管唯一的王牌",
      subtitle: "从可替耗材到不可替代的左手",
      desc: "将主管 X 的信赖值提升至 30 以上，并正式获得【裁决余响】神兵级王牌兑换授权。",
      quote: "X 的加密频道留言：‘如果连你这组也倒下，我就直接按掉这整周的重启键。’",
      check: (s, lab) => (lab?.managerTrust || 0) >= 30
    },
    {
      id: "ach_tier5_suppress",
      cat: "tactic",
      risk: "ALEPH",
      icon: "⚖",
      title: "砸碎调律者的茶杯",
      subtitle: "员工等级 Ⅴ · 破晓之种觉醒",
      desc: "四维磨砺至极境并触发 Binah 与 Hokma 底层核心抑制共鸣，正式成为 Ⅴ 级光之种先驱者。",
      quote: "“茶叶归你扫，Binah——这群人的命，我自己来决定怎么收场。”",
      check: (s, lab) => (lab?.promotedTier || 1) >= 5
    },
    {
      id: "ach_aleph_tamer",
      cat: "tactic",
      risk: "ALEPH",
      icon: "🩸",
      title: "走近天灾却没变肉泥",
      subtitle: "ALEPH 级单位实测采集",
      desc: "在未阵亡的情况下亲自或派员成功完成至少 1 次 ALEPH 级异想体的收容入室工作。",
      quote: "哪怕隔着最高等级护甲，那些天灾的低语也够普通新人做一整年噩梦了。",
      check: (s, lab) => {
        const D = window.UF.LobotomyData;
        if (!lab?.abnos || !D) return false;
        return Object.values(lab.abnos).some((a) => a.workedCount > 0 && D.ABNORMALITIES[a.id]?.risk === "ALEPH");
      }
    },
    {
      id: "ach_chesed_rebel",
      cat: "tactic",
      risk: "WAW",
      icon: "⚡",
      title: "不按剧本牺牲任何人",
      subtitle: "第七日黑森林停电夜反抗",
      desc: "在 Chesed 切断防爆供电的死局中顶着大鸟金光强砸开总闸，把洛琳与塞莉娅一并拖出死线。",
      quote: "Chesed 望着空无一人牺牲的通道监控，端着热咖啡轻轻笑了一声：‘真是任性的王牌啊。’",
      check: (s, lab) => Boolean(lab?.storyFlags?.brokeChesedLock)
    },
    {
      id: "ach_knight_blessing",
      cat: "tactic",
      risk: "WAW",
      icon: "🗡",
      title: "蓝丝带下的不倒誓言",
      subtitle: "O-01-73 · 绝望骑士的守望",
      desc: "成功在『绝望骑士』收容室请下深蓝骑士加护（减伤 25%），并守护系丝带的同伴不倒。",
      quote: "只要没有人在她面前折断剑锋，那缕幽蓝丝带就会一直护着你们的脊背。",
      check: (s, lab) => Boolean(lab?.achFlags?.knightBlessedWin)
    },
    {
      id: "ach_silent_orchestra",
      cat: "tactic",
      risk: "ALEPH",
      icon: "🎼",
      title: "第四乐章拉下帷幕",
      subtitle: "Da Capo // 压制沉默乐团",
      desc: "正面击溃突破收容并轮换吸收抗性的『沉默乐团（T-01-31）』，夺下白伤至高指挥权。",
      quote: "“这一曲谢幕礼，还是由我们用实弹替你画上休止符吧，无面先生。”",
      check: (s, lab) => Boolean(lab?.achFlags?.silentOrchestraCleared)
    },
    {
      id: "ach_midnight_green",
      cat: "tactic",
      risk: "ALEPH",
      icon: "🟢",
      title: "折断正电子恒星矩阵",
      subtitle: "第十一班 · 绿色午夜死光生还",
      desc: "在第 11 班构筑外廊击败『绿色午夜 · 正电子肃清矩阵』，闯入第 50 日终局大门！",
      quote: "Binah：‘能从绿色死光清场下扛过三轮激光而不融化的凡人，倒是越来越罕见了。’",
      check: (s, lab) => Boolean(lab?.achFlags?.midnightGreenCleared)
    },
    {
      id: "ach_day12_whitenight",
      cat: "tactic",
      risk: "ALEPH",
      icon: "☀",
      title: "十二使徒与苍白圣壁之上",
      subtitle: "第 50 日 · 击碎白夜完全体",
      desc: "在第 12 班最终收敛日正面击溃携护卫使徒参战的 1080 HP『白夜降临完全体』！",
      quote: "救世主伪像的十二只光翼在你们面前化作碎金，而工牌上的数字终于不再冰冷。",
      check: (s, lab) => Boolean(lab?.achFlags?.day12WhiteNightCleared)
    },

    // ===== 四、时间轮回与光之种终局 =====
    {
      id: "ach_first_rewind",
      cat: "ending",
      risk: "HE",
      icon: "⏪",
      title: "昨天好像也死过一次？",
      subtitle: "Memory Repository // TT2 既视感",
      desc: "战局崩溃或死亡后请求主管按下『记忆回溯』重开当天——体会带着血腥残响醒来的毛骨悚然。",
      quote: "为什么时钟回到早晨八点，可太阳穴却像被生锈铁钉撬过一样作痛？",
      check: (s, lab) => (lab?.rewindsUsed || 0) >= 1
    },
    {
      id: "ach_rewind_loop",
      cat: "ending",
      risk: "ALEPH",
      icon: "⏳",
      title: "卡死在八点零一分",
      subtitle: "结局 · 主管的无限回溯囚笼",
      desc: "单局滥用『记忆回溯』达 4 次，令时空颗粒崩溃并达成《主管的无限回溯囚笼》坏结局。",
      quote: "在屏幕的另一头，光标疯狂点击着 Retry，却再也跳转不到明天了。",
      check: (s) => (s?.meta?.endings || []).includes("lab_rewind_loop")
    },
    {
      id: "ach_escape_all",
      cat: "ending",
      risk: "ALEPH",
      icon: "🌅",
      title: "下班以后还有路",
      subtitle: "真结局 · 全员生还踏入三日白昼",
      desc: "带着全员搭档一个不少地打穿第 50 日白夜回响，砸开外闸重返都市晨光之中！",
      quote: "洛琳：‘这次的加班费，总算够把那纸卖身契彻底撕成灰了。’",
      check: (s) => (s?.meta?.endings || []).includes("lab_outside")
    },
    {
      id: "ach_angela_redemption",
      cat: "ending",
      risk: "ALEPH",
      icon: "✨",
      title: "致不被允许拥有明天的她",
      subtitle: "极难真彩蛋 · 救赎安吉拉",
      desc: "零/低回溯、全员存活、集齐心结碎片并赢得高信赖——冲入光之种核心把安吉拉一并拉出无尽循环！",
      quote: "百万年的冷酷剧本烧作漫天光尘，这一次，连被锁在机器里的秘书也有资格看一看清晨。",
      check: (s) => (s?.meta?.endings || []).includes("lab_angela_redemption")
    },
    {
      id: "ach_endless_abyss",
      cat: "ending",
      risk: "ALEPH",
      icon: "♾",
      title: "第十三班以后的永恒值守",
      subtitle: "Endless Core Loop // 拒不下班的王牌",
      desc: "达成真结局后不急着离开，开启【无尽深渊轮班模式】继续挑战第 13 班以后的无上限考验！",
      quote: "主管 X：‘光之种都亮了你们怎么还留在控制部刷能量？！’ —— 主角：‘图鉴还差两张没收齐！’",
      check: (s, lab) => Boolean(lab?.endlessMode || lab?.achFlags?.enteredEndless || (lab?.day || 1) >= 13)
    },
    {
      id: "ach_synergy_bond",
      cat: "combat",
      risk: "WAW",
      icon: "💫",
      title: "不用言语的背靠背呼吸",
      subtitle: "双人羁绊连携爆发 // Dual Synergy",
      desc: "将任意一对搭档羁绊培养至 62 以上，并在危急收容镇压战中打出强力的双人羁绊连携合击！",
      quote: "当红灯砸碎视野时，只要侧过半步就能听见她换弹上膛的响声——这就够了。",
      check: (s, lab) => Boolean(lab?.achFlags?.synergyUsed)
    },
    {
      id: "ach_corridor_wanderer",
      cat: "explore",
      risk: "TETH",
      icon: "🚪",
      title: "长廊里的百种意外",
      subtitle: "随机走廊偶遇老油条",
      desc: "单局班次期间在收容走廊累计遭遇并妥善处置至少 4 次突发随机事件。",
      quote: "永远别指望控制部到惩戒部那两百米走廊能风平浪静地走完。",
      check: (s, lab) => (lab?.corridorCount || 0) >= 4
    },
    {
      id: "ach_challenge_overdrive",
      cat: "challenge",
      risk: "ALEPH",
      icon: "🔥",
      title: "极限过载下的能源奇迹",
      subtitle: "协议：指标过载 (+25%) 突破",
      desc: "开局激活高难协议【能源指标过载 (+25%)】并顺利突破第 10 班，或成功抵达光之种通关结局！",
      quote: "主管室算不出为什么他们连多出来的那四分之一指标也一滴不剩榨出来了。",
      check: (s, lab) => (lab?.challenges || []).includes("quota_overdrive") && ((lab?.day || 1) > 10 || ["lab_outside", "lab_angela_redemption", "lab_seed_dawn"].some((eid) => (s?.meta?.endings || []).includes(eid)))
    },
    {
      id: "ach_ironman_legend",
      cat: "challenge",
      risk: "ALEPH",
      icon: "💀",
      title: "不可回溯的纯钢血路",
      subtitle: "协议：铁人零回溯协议完赛",
      desc: "开局立下禁止按主管回溯键的【铁人零回溯协议】，一路绝不倒带直接走出最终胜利结局！",
      quote: "没有昨天的存档可以躲了，每一刀、每一箱能量都只写进唯一一条时间线。",
      check: (s, lab) => (lab?.challenges || []).includes("ironman_no_rewind") && ["lab_outside", "lab_angela_redemption", "lab_seed_dawn"].some((eid) => (s?.meta?.endings || []).includes(eid))
    }
  ];

  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacyArr = JSON.parse(legacyRaw);
        if (Array.isArray(legacyArr) && legacyArr.length) {
          saveStored(legacyArr);
          return legacyArr;
        }
      }
      return [];
    } catch {
      return [];
    }
  }

  function saveStored(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
    } catch {
      // 忽略无痕模式存储异常
    }
  }

  function getUnlockedIds(s) {
    const stored = loadStored();
    const metaIds = Array.isArray(s?.meta?.labAchievements) ? s.meta.labAchievements : [];
    return [...new Set([...stored, ...metaIds])];
  }

  function evaluate(s) {
    if (!s || !s.flags || !s.flags.lab) return [];
    const lab = s.flags.lab;
    const owned = getUnlockedIds(s);
    const newly = LIST.filter((a) => !owned.includes(a.id) && a.check(s, lab));
    if (!newly.length) return [];

    const merged = [...owned, ...newly.map((a) => a.id)];
    saveStored(merged);
    if (s.meta) {
      s.meta.labAchievements = merged;
      s.saveMeta?.();
    }

    lab.pendingAchToasts = [...(lab.pendingAchToasts || []), ...newly.map((a) => ({
      id: a.id,
      icon: a.icon,
      title: a.title,
      risk: a.risk,
      subtitle: a.subtitle
    }))].slice(-4);

    newly.forEach((a) => {
      if (Array.isArray(lab.logs)) {
        lab.logs.unshift({ msg: `🏆 【脑叶档案成就解锁 · ${a.title}】${a.desc}`, isBad: false, time: `D${lab.day}` });
      }
    });

    return newly;
  }

  return { CATEGORIES, LIST, getUnlockedIds, evaluate };
})();
