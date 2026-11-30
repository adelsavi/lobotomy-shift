// 脑叶公司独立剧本引擎：10日开班/收班主线剧情、四位女同事休息室私密互动、10位Sephirot召见与生死分支
window.UF = window.UF || {};

window.UF.LobotomyStory = (() => {
  const { SCENES, resolveEventCg } = window.UF.LobotomyData;

  // 辅助构造剧场节点：支持专属剧情 CG 自动切换电影模式、同事立绘差分、原版部长立绘或部门场景切片
  function sceneNode({ id, title, scene, cgKey, deptBg, speakerType, speakerId, speakerMood, speakerName, speakerRole, expr, paragraphs, choices }) {
    const cgResolved = cgKey && resolveEventCg ? resolveEventCg(cgKey, scene) : null;
    const finalScene = cgResolved ? cgResolved.scene : scene;
    const isCg = Boolean(cgResolved && cgResolved.isCg);
    const cgTitle = cgResolved ? cgResolved.cgTitle : "";
    return { id, title, scene: finalScene, isCg, cgTitle, deptBg, speakerType, speakerId, speakerMood, speakerName, speakerRole, expr, paragraphs, choices };
  }

  // 开局选择“从头开始”或“中途加入”（已彻底移除直接跳进终局决战的分支）
  function buildEraSelectScene(lab, playerName) {
    const eras = window.UF.LobotomyData.START_ERAS;
    return sceneNode({
      id: "era_select",
      title: "入职调令 · 选择从头开始或中途加入",
      scene: SCENES.terminal,
      speakerType: "sephirot",
      speakerId: "angela",
      speakerName: "Angela（记忆库人事调派系统）",
      speakerRole: "ENTRY // 入职切入模式",
      expr: "屏幕冷光照亮两份盖着红章的入职调遣档案",
      paragraphs: [
        `滴答——升降梯暂停在了记忆库与主控制室之间的缓冲层。面前展开的两份电子卷宗决定着你——${playerName}——将以何种方式开启这段漫长的地下收容轮回：`,
        `【1. ${eras.early.badge}】${eras.early.desc}`,
        `【2. ${eras.mid.badge}】${eras.mid.desc}`,
        `不论选择哪一种起步方式，你都将一步步带着这群姑娘与原本的部门部长（Sephirot）经历全部十二班深层防线，从基层工牌成长为玻璃墙后那位神秘【主管 X】唯一信赖的王牌（绝不跳过前中期积淀）。`
      ],
      choices: [
        {
          text: `${eras.early.title}（四维 ~24 · 14 PE · 完整上层初心开局）`,
          style: "primary",
          next: () => "SELECT_ERA_early"
        },
        {
          text: `${eras.mid.title}（四维 ~38 · TETH武装 · 28 PE · R社协同中途切入）`,
          next: () => "SELECT_ERA_mid"
        }
      ]
    });
  }

  // 生成第一人称主管视角、每日随机异常通报、切入时期背景 & 记忆回溯后遗症追加段
  function attachDynamicMorningFlavor(node, lab, playerName) {
    if (!node || !Array.isArray(node.paragraphs)) return node;
    const extra = [];
    if (lab.day === 1 && lab.era && lab.era !== "early") {
      const eraObj = window.UF.LobotomyData.START_ERAS[lab.era];
      extra.push(`📌 【中途调遣背景 · ${eraObj.badge}】${eraObj.eraNote}`);
    }
    const unlockedToday = Object.values(lab.abnos || {})
      .filter((a) => a.unlocked && (a.assignedDay || 1) === lab.day)
      .map((a) => {
        const def = window.UF.LobotomyData.ABNORMALITIES[a.id];
        return `【${def.code} ${def.name}（${def.risk}）】`;
      });
    if (lab.day >= 2 && unlockedToday.length) {
      extra.push(`📋 【今日随机抽签入库】升降货梯在清晨将 ${unlockedToday.join("、")} 推入了对应隔离位——哪怕你上一次在别的世界线里见过完全不同的组合，这一次你面对的收容难题也是全新的。`);
    }
    if (lab.shiftModifier) {
      extra.push(`🎲 【本日异常词条：${lab.shiftModifier.name}】${lab.shiftModifier.desc}`);
    }
    const trust = lab.managerTrust || 0;
    const aceInfo = window.UF.LobotomyData.getAceRank ? window.UF.LobotomyData.getAceRank(trust, lab.promotedTier || 1) : { tag: "新人" };
    // 第一人称对主管 X 态度的逐日演变描写
    const gazeLines = trust >= 24
      ? [
        `你抬头朝监控黑球举了举武器。玻璃后面那位一直像幽灵般操纵暂停键的【主管（X）】这次没有再用冷漠编号称呼你——屏幕角悄悄跳出『${aceInfo.tag} · 特许直连权限开启』的微弱绿框。你听见身后米蕾小声惊叹：“哇，主管把最好用的备用开关都划到你名下了！”`,
        `通讯器里不再只是干巴巴的警报声。能明显感觉到上方那个坐在屏幕前的人今天刻意把其他危险指令挪开了一半——因为在你带领起这支小队之前，从来没有哪组人员能让主管舍不得按下清场键。`
      ]
      : [
        `你下意识抬头望向天花板那面单向漆黑镜面——那里坐着整座地下设施里唯一不下场、却能暂停时间与快进所有人命运的【主管（X）】。镜头红点微不可察地亮了一瞬，像是一只无形巨手正在屏幕外用光标反复圈选你的名字。`,
        `广播电流滋啦响了一声。没人看见监控室里的安吉拉正敲下哪串指令，但你听得出来——今天的主管似乎格外急躁，走廊顶端的时钟比昨晚悄无声息加快了半拍。`,
        `隔着头顶厚厚的认知滤镜玻璃，你总觉得那位被称为‘X’的幽灵上司正注视着你与同行同伴的每一步走位——仿佛我们只是控制台面板上一串随时能点进地狱、又随时会被右键撤回的彩色头像。`
      ];
    if (lab.day === 1 || lab.day % 2 === 0 || (lab.rewindsUsed || 0) > 0 || trust >= 20) {
      extra.push(gazeLines[lab.day % gazeLines.length]);
    }
    if ((lab.rewindsUsed || 0) > 0) {
      extra.push(`⏪ 【记忆回溯残响（已回溯 ${lab.rewindsUsed} 次）】太阳穴突然像被生锈铁钉撬了一下，嘴里泛起莫名熟悉的铁锈血味。明明闹钟显示现在才刚刚早上八点……为什么洛琳袖口那道本该死在昨天才会裂开的豁口，还在你眼前晃？——“主管又重新读取了今天吧。”这个念头闪过时，你差点在更衣室干呕出来。`);
    }
    node.paragraphs = [...node.paragraphs, ...extra];
    return node;
  }

  // 根据当前天数生成开班早会剧场（Day 1 ~ Day 10）
  function buildMorningScene(lab, playerName) {
    return attachDynamicMorningFlavor(_buildMorningSceneCore(lab, playerName), lab, playerName);
  }

  function _buildMorningSceneCore(lab, playerName) {
    const d = lab.day;
    const alive = (id) => Boolean(lab.squad[id] && lab.squad[id].recruited !== false && lab.squad[id].status === "alive");
    const mAlive = alive("mireille");
    const vAlive = alive("vespra");
    const rAlive = alive("rowan");
    const cAlive = alive("celia");

    if (d === 1) {
      return sceneNode({
        id: "morning_1",
        title: "Day 39 · 控制部紧急替补点名",
        scene: SCENES.checkin,
        speakerType: "sephirot",
        speakerId: "malkuth",
        speakerName: "Malkuth（控制部部长）",
        speakerRole: "Sephirah · Control Team // D-039",
        expr: "笑容明快标准，可握着记录板的手指用力得发白",
        paragraphs: [
          `电梯一路往地下坠了足足四分钟。气压挤得耳膜生疼，铁门滑开时，一股混着臭氧、铁锈与微甜消毒水的冷气扑面灌进肺里。大屏幕上亮着冷冰冰的总历编号：【DAY 39 / 50】。这座地下设施靠着前人的骨肉已经硬撑了整整三十八天——而你，${playerName}，正是今天清晨被急调顶替缺员名额、胸口挂着【Ⅰ级】牌子的补缺干员。`,
          `报到台前，短发女孩戴着红发箍，把写满红字的夹板抱在怀里，抬起圆珠笔朝你的名字重重一点——笔尖差点戳破纸面。“早上好，${playerName}！欢迎在最关键的第 39 日增援控制部，我是控制部部长 Malkuth。”她笑得像一条绷到极限却毫无杂音的琴弦，“距离光之种成熟的第 50 日只剩最后十二班了！只要把所有操作流程记进脑子里、按时交齐能源配额，你一定能成为控制部撑到最后的一员！”`,
          `话音还没散干净，你余光却瞥见长廊尽头两名老员工正沉默地把一只贴着黑色封条的金属箱抬上推车，箱盖缝隙里露出一截昨天第 38 日刚换上的袖口。Malkuth 脸上的笑意连一毫米都没晃动：“不用在意，只是昨日的记录校准偏差。去跟同样熬到今天的同组前辈与新人认个脸吧，工作台已经在催了。”`
        ],
        choices: [
          {
            text: "转过身，迎向站在一旁的同伴们（认识洛琳与米蕾）",
            next: () => "morning_1_meet"
          },
          {
            text: "😈 【打工人嘴替】打断画饼：“Malkuth 部长先别急！请问五险一金交吗？加班费算双倍吗？”",
            next: (s, l) => {
              l.prankScore = (l.prankScore || 0) + 5;
              l.peBank += 2;
              l.player.sp = Math.min(l.player.maxSp, l.player.sp + 4);
              l.log("Malkuth 握着夹板的笑容冻结了整整 0.8 秒：‘……全、全部包含在基本生存餐补里！不要在入职仪式大声讨论薪资问题！’（偷偷多拨 2 PE 安抚费）");
              return "morning_1_meet";
            }
          }
        ]
      });
    }

    if (d === 2) {
      return sceneNode({
        id: "morning_2",
        title: "第二班 · 紫光机房里的冰冷概率论",
        deptBg: "50% 0%",
        speakerType: "sephirot",
        speakerId: "yesod",
        speakerName: "Yesod（情报部部长）",
        speakerRole: "Sephirah · Information Team",
        expr: "冷漠地捏正高领衬衫领扣，目光厌恶地扫过地面微尘",
        paragraphs: [
          `昨夜隔壁通道高压水龙冲洗地面的声音响到凌晨两点才断。刚走进弥漫幽紫灯影的情报部机房，黑西装青年便冷着脸把一叠还带着油墨寒气的伤亡预测表拍到你怀里。`,
          `“昨天有两名Ⅰ级新人自以为摸清了【一罪与百善】的脾气，盲目用同一套手法去碰新进的【惩戒鸟】与【焦化少女】——现在他们只剩下一串停用的工号。”Yesod 甚至没有正眼看你，高领布料将他的脖颈勒得一丝不苟，“收起那种惊慌失措的蠢相，也别把泥泞和血渍带进情报区。去把收容档案买出来，再用大脑跨过警戒线。”`,
          rAlive
            ? `配电箱后探出一颗微卷火红脑袋。罗温嘴里咬着根没点着的细烟冲你偏了偏头，护目镜镜片在紫光里泛着冷泽：“哟，新人还没被洗掉工号？听我的，走廊新挂牌那只小白鸟别顺手乱抽，它真急眼了肚子能豁开吞人。”`
            : `冰冷的数据终端独自嗡嗡作响，走廊尽头已经贴上了两张新的黑白缺席通告。`
        ],
        choices: [
          { text: "戴好防护手套，接入今日收容终端", style: "primary", next: () => "START_WORK" },
          {
            text: "🎭 【反客为主吐槽】“Yesod 部长，您高领扣成这样不勒脖子吗？是不是昨天被三明治滴油了？”",
            next: (s, l) => {
              l.prankScore = (l.prankScore || 0) + 6;
              l.player.sp = Math.min(l.player.maxSp, l.player.sp + 6);
              if (l.squad.rowan && l.squad.rowan.recruited !== false && l.squad.rowan.status === "alive") {
                l.squad.rowan.bond = Math.min(100, l.squad.rowan.bond + 5);
                l.squad.rowan.sp = Math.min(l.squad.rowan.maxSp, l.squad.rowan.sp + 6);
              }
              l.log("Yesod 镜片反出一道足以杀人的白光；配电箱后的罗温差点笑呛过去（全员精神放松 · 罗温羁绊 +5）！");
              return "START_WORK";
            }
          }
        ]
      });
    }

    if (d === 3) {
      return sceneNode({
        id: "morning_3",
        title: "第三班 · 糖纸包装里的镇定剂",
        scene: SCENES.mireilleNight,
        cgKey: "cg_mireille_training",
        speakerType: "sephirot",
        speakerId: "hod",
        speakerName: "Hod（培训部部长）",
        speakerRole: "Sephirah · Training Team",
        expr: "双手紧攥白色药盒，声音温柔却轻微发颤",
        paragraphs: [
          `今日配额涨到了 ${lab.quotaTarget} 箱。培训部的教室明明窗明几净，可黑板擦槽里却总是积着擦不干净的铁褐色细末。棕色发卡的女孩小跑着迎上前，忙不迭把一排蓝色神经舒缓片塞进你掌心。`,
          `“抱歉，今天的排班稍微赶了一点……不过我熬夜整理了新的《新人互助守则》！”Hod 仰头望着你，眼里满是对认可的渴求与挥之不去的焦虑，嘴唇微微发白，“只要大家彼此关照、不要贸然顶撞火柴女孩，我们一定能像一个温暖的集体一样顺利下班的，对吧？”`,
          mAlive
            ? `米蕾借着走过门框的工夫把那盒糖纸糖果凑到鼻尖嗅了嗅，转身塞回你口袋时压低了嗓音，眼睛弯着带点促狭：“唔，里面掺了不少神经镇静剂……不过总比干嚼塑料吐司强！等会儿真要响铃，你别傻站着当靶子，往旁边靠半步。”`
            : `米蕾曾习惯倚靠的窗台边空荡荡的，只留下一片昨天没收拾的牛皮纸屑。`
        ],
        choices: [
          { text: "收好镇定药片，开启第三日高压作业", style: "primary", next: () => "START_WORK" },
          {
            text: "🍓 【一口炫三颗】“感谢款待！只要我精神状态先发疯，焦化少女就烧不透我的脑仁！”",
            next: (s, l) => {
              l.prankScore = (l.prankScore || 0) + 5;
              l.player.sp = Math.min(l.player.maxSp, l.player.sp + 7);
              if (l.squad.mireille?.status === "alive") l.squad.mireille.bond = Math.min(100, l.squad.mireille.bond + 6);
              l.log("Hod 吓得差点去抢药盒，米蕾却在旁边笑得直拍大腿给你比大拇指（SP +7 · 米蕾羁绊 +6）！");
              return "START_WORK";
            }
          }
        ]
      });
    }

    if (d === 4) {
      return sceneNode({
        id: "morning_4",
        title: "第四班 · 苦艾酒味与安保分诊线",
        scene: SCENES.fitting,
        speakerType: "sephirot",
        speakerId: "netzach",
        speakerName: "Netzach（安保部部长）",
        speakerRole: "Sephirah · Security Team",
        expr: "眼底透着挥之不去的宿醉感与倦怠",
        paragraphs: [
          `撑过前三轮大筛的胸牌悄悄亮了第一道暗纹。踏入弥漫绿光与刺鼻药味的安保医疗长廊时，绿发男人正颓散地靠在折叠病床栏杆旁，往嘴里灌一罐冷掉的啤酒。`,
          `“居然还能两脚沾地走下来啊……真抱歉，我是说恭喜。”Netzach 懒洋洋地瞥过你眉骨上的结痂，抬手指了指深处刚刚并轨的两间新单元，“一个背黑棺材收尸，一个拎蓝色猎枪点名——不想明早让我省事直接给你开死亡回执，就过去让塞莉娅替你紧一紧防具。”`,
          cAlive
            ? `站在装备架旁的塞莉娅慢条斯理放下手里那对旧护耳，红绿暗影映着她唇角下方那点小痣。她迈步走近你，微苦又柔和的消毒玫瑰香气先一步围了过来：“来吧，幸存者先生，让我听听经过昨夜之后……你的脉搏有没有稳下来一点？”`
            : `医疗床单折叠得方正平整，冷清得没有半点人味。`
        ],
        choices: [{ text: "接受塞莉娅的战前适配检视，进入中层收容战", style: "primary", next: () => cAlive ? "morning_4_celia" : "START_WORK" }]
      });
    }

    if (d === 5) {
      return sceneNode({
        id: "morning_5",
        title: "第五班 · 双子碎壳与中央本部的金色冷眼",
        deptBg: "50% 50%",
        speakerType: "sephirot",
        speakerId: "tiphereth",
        speakerName: "Tiphereth（中央本部部长 · 蒂法丽丝）",
        speakerRole: "Sephirah · Central Command",
        expr: "站在空出半张双人座椅的控制高台上，小手紧攥褐色格纹披风",
        paragraphs: [
          `中央本部的钢铁穹顶高耸入幽暗，交错的传输轨与黄铜控制台泛着冷冽金辉。原本应该成对站在这里的两名金发双子长官，今天却只有少女 Tiphereth A 独自踩着小皮靴沿螺旋阶走下——旁边那张属于 B 的白色高背椅冰凉空旷，仿佛不久前才刚刚被暴力碾成金属残渣推去回炉重造。`,
          `“……看什么看？那家伙又坏掉了而已，过几天新的备用品还会从工厂送过来填满的。”Tiphereth 撇开脸去掩饰眼眶一瞬泛红的机械音杂波，语气却愈发刻薄锋利，“在中央本部，期待任何人永远陪在身边都是愚蠢的奢侈。今天正午起绿色清道夫阵列会准时启动——拿出能让人服气的四维与 E.G.O 来，别叫上面那个新主管像丢破铜烂铁一样再换一批。”`,
          cAlive
            ? `塞莉娅轻轻瞥了一眼那张空椅子，唇畔浮现一丝了然又冰冷的怜悯：“连 Sephirot 自己都在不停被粉碎又重新焊接起来吗……抓紧我给你的护符吧，可别变成别人桌边空掉的半张椅子。”`
            : `冰冷的金辉大厅里，只有正午清道夫的充能警报在倒计时。`
        ],
        choices: [
          { text: "记下双子 B 消失的残酷真相，步入中央本部调度大厅", style: "primary", next: () => "START_WORK" },
          {
            text: "🍬 【赛博顺毛】把一块水蜜桃硬糖拍上黄金控制台：“小部长别硬撑，谁惹中央本部哭我们组替你拔他网线！”",
            next: (s, l) => {
              l.peBank += 4;
              l.prankScore = (l.prankScore || 0) + 6;
              l.player.sp = Math.min(l.player.maxSp, l.player.sp + 6);
              l.log("Tiphereth 耳根瞬间爆红扭过头冷哼：‘谁、谁哭了！拿走你这四块碎能源快滚去干活！’（库藏 +4 PE · SP +6）");
              return "START_WORK";
            }
          }
        ]
      });
    }

    if (d === 6) {
      const camAlive = alive("camilla");
      return sceneNode({
        id: "morning_6",
        title: "第六班 · 殷红迷雾之怒与 R 公司兔子队长缪",
        deptBg: "100% 50%",
        speakerType: "sephirot",
        speakerId: "gebura",
        speakerName: "Gebura & Myo（殷红迷雾 × R社兔子队）",
        speakerRole: "Disciplinary Team // R Corp 4th Pack",
        expr: "红发怒目挥动血刃，与门外全副武装的紫黑兔子面具女队长隔空对峙",
        paragraphs: [
          `推开惩戒部厚重防爆门的瞬间，整条走廊不仅浸没在滚烫的绯红警示灯里，防爆闸外还罕见地蹲着一名戴着歪斜铁兔子头盔、肩扛重型步枪的狂野女性——来自世界之翼 R 公司第四集团军的兔子队长【Myo（缪）】！`,
          `“切——那位传说中一剑斩断爪牙与调律者的‘殷红迷雾’，如今不也乖乖锁在这个金属壳子里给我打下手嘛！”缪舔了舔虎牙发出张狂大笑，旋即把枪口随意朝你们一甩，“不过听说最近你们这组出了个连主管都宝贝得要命的王牌新星？记住啊小鬼——真要捅了娄子按响我们兔子队的传呼铃，先把你自己的姐妹拉出门外！我们只管把走廊上的肉块嚼得寸草不生，可不赔友军抚恤金！”`,
          camAlive
            ? `“少废话了兔子。”没等 Gebura 出声，你身后的【卡米拉】已经大步跨出半身，双红刃刃尖直接指上防爆门缝，深酒红长发在热风里扫过脸颊，眼角那块小创可贴随着冷笑微微扯动，“这层走廊的血味我们惩戒部自己闻习惯了。用不着外边吃罐头的长耳朵进来清仓——今天谁敢越门半寸，我连那张铁兔子面具一并劈开。”`
            : `空气里的火药味紧绷到了极致，Gebura 冷冷按住剑柄站在门框内侧。`,
          `轰！！一记暗红大剑擦着防爆玻璃重重砍在地板上震飞火星。Gebura 冷哼着收回『拟态』血刃，眼神却罕见地多停留了你们半秒：“少听那群吃着钱袋啃同类的长耳朵兔子放屁！我们自己能杀出来的走廊，用不着让外边人进来糟蹋尸体！——站稳了，今天开始连 WAW 都会成群往外扑！”`
        ],
        choices: [
          {
            text: "冲 R 社兔子队长缪比了个挑衅手势：“今天不会劳烦你们进门——但兔子军械库里的子弹我们接下了！”",
            style: "primary",
            next: (s, l) => {
              l.managerTrust = (l.managerTrust || 0) + 4;
              if (l.squad.camilla && l.squad.camilla.recruited !== false && l.squad.camilla.status === "alive") {
                l.squad.camilla.bond = Math.min(100, l.squad.camilla.bond + 4);
                l.log("🗡 卡米拉挑眉冷笑了一声，在门后和你击了个拳（卡米拉羁绊 +4 · 主管信赖 +4）！");
              } else {
                l.log("🐇 缪发出震耳欲聋的大笑并顺手丢过来一张 R 社内部试射通行码（主管信赖 +4）！");
              }
              return "START_WORK";
            }
          },
          {
            text: "🥕 【贴脸开大】冲着 R 社兔子队长缪喊：“你们收费那么贵，出战前是不是还要吃胡萝卜庆祝疯狂星期四呀？”",
            next: (s, l) => {
              l.prankScore = (l.prankScore || 0) + 8;
              l.peBank += 3;
              l.managerTrust = (l.managerTrust || 0) + 3;
              if (l.squad.camilla && l.squad.camilla.recruited !== false && l.squad.camilla.status === "alive") l.squad.camilla.bond = Math.min(100, l.squad.camilla.bond + 5);
              l.log("缪当场拿着突击步枪猛敲铁门笑骂‘老娘吃的是你们赔的红肉罐头！’，门廊里的众人笑作一团（信赖 +3 · 赔款 +3 PE）！");
              return "START_WORK";
            }
          }
        ]
      });
    }

    if (d === 7) {
      return sceneNode({
        id: "morning_7",
        title: "第七班 · 热咖啡香气下的冷笔批文",
        deptBg: "0% 100%",
        speakerType: "sephirot",
        speakerId: "chesed",
        speakerName: "Chesed（福利部部长）",
        speakerRole: "Sephirah · Welfare Team",
        expr: "温文尔雅地端着瓷杯微笑，眼底却没有任何波动",
        paragraphs: [
          `踏入福利部咖啡角时，久违的现磨黑咖啡香气扑面而来。蓝发青年 Chesed 懒散倚在吧台边，礼貌地冲你们举了举印着公司徽标的瓷杯：“早啊，看来各位今天也精神不错嘛。抓紧喝一杯暖暖胃吧，下面几条走廊的灯很快就要不安分了。”`,
          `他的语气体贴得让人几乎生出错觉——直到你无意瞥见流理台边缘摊着一纸高级授权公文，上面冷冰冰印着红章：【若第七通道能量流速低于基准值，为保全中上层供能，本部门得不经事先告警切断该区防爆供电与出口回路】。`,
          `Chesed 顺着你的视线淡淡笑了一下，端着杯柄的指节却泛白得厉害——曾是怀揣温柔理想的旧日友人丹尼尔，如今却只能亲自签下把下层同事送去填窟窿的文件：“……曾经有位旧主管也像今天的你们一样不肯低头啊。快去照看那些高危家伙吧，千万别死在我喝完这杯咖啡之前。”`
        ],
        choices: [{ text: "咽下喉头涩意记死这份文件，开启七日生死班次", style: "primary", next: () => "START_WORK" }]
      });
    }

    if (d === 8) {
      const irisAlive = alive("iris");
      return sceneNode({
        id: "morning_8",
        title: "第八班 · 灵魂之井与旧日调律者 Garion",
        deptBg: "50% 100%",
        speakerType: "sephirot",
        speakerId: "binah",
        speakerMood: "smile",
        speakerName: "Binah（前任首脑调律者 · Garion）",
        speakerRole: "Sephirah · Extraction Team",
        expr: "立在幽光沉浮的深井高台，黑色锁链与金妖灵微光在指尖缠绕",
        paragraphs: [
          `最深层的提取大厅活像一座阴冷的地下礼拜堂。巨大的琥珀玻璃井内沉浮着令人战栗的微光——所有怪物与奇迹均自那口幽深之井汲取而来。披着黑金长袍的女子站在高台边，慢条斯理晃了晃手里的红茶。`,
          `“曾几何时，在距离这儿很远很远的郊区旧研究所里，也是由我亲手拆断了所有叛逆者的骨头、把那位名叫‘卡门’的愚蠢圣女逼进了生不如死的冰水桶里……”Binah（昔日的首脑调律者加里翁）金眸里映着井底涌动的惨白浪潮，嘴角弯起冰凉笑意，“……后来我在殷红迷雾拼死的反扑下同归于尽，大脑却被你那位老朋友拆开、活生生钉进了这具连死亡都被剥夺的部门壳子里。”`,
          irisAlive
            ? `立在你身侧的【艾莉丝】指尖压低，快速敲亮腕间加密板——冷蓝的解密光谱正顺着提取井外壁一格格吞噬乱码。“郊区研究所的零号底片，安吉拉以为我没见过。”艾莉丝冷冷抬眼看向高台，“放心，深层的井水翻不到我们头上——今天黄昏我会把前调律者每一次锁链前摇的频道全截下来。”`
            : `铁井边缘的暗影垂落，无人替你挡住来自上方的审视。`,
          `Binah 放下茶盏，望向你胸口亮着的主管王牌标记：“多么滑稽又浪漫的复仇剧啊。上面那位正在把百万年沉淀的血与铁熬成最后几日的绝响——今天黄昏，让我亲手称称你这位新王牌到底有几斤胆魄！”`
        ],
        choices: [
          {
            text: "直视前调律者的森冷眸光，迎战深红黄昏与高危 ALEPH",
            style: "primary",
            next: (s, l) => {
              if (l.squad.iris && l.squad.iris.recruited !== false && l.squad.iris.status === "alive") {
                l.squad.iris.bond = Math.min(100, l.squad.iris.bond + 4);
                l.log("👁 艾莉丝将截获的深层频段无声同步进你的终端耳麦（艾莉丝羁绊 +4）！");
              }
              return "START_WORK";
            }
          },
          {
            text: "🍵 【大不敬调侃】“Binah 姐茶真香！要是您以后被抓去楼上图书馆当司书，记得给老朋友打折免门票！”",
            next: (s, l) => {
              l.prankScore = (l.prankScore || 0) + 10;
              l.angelaTrust = (l.angelaTrust || 0) + 5;
              l.player.attrs.prudence = Math.min(99, l.player.attrs.prudence + 1);
              if (l.squad.iris && l.squad.iris.recruited !== false && l.squad.iris.status === "alive") {
                l.squad.iris.bond = Math.min(100, l.squad.iris.bond + 6);
                l.log("前调律者的茶盏在半空停了足足一秒，金眸闪过极少见的兴味：‘有意思的胡言……我且先记着。’艾莉丝在旁边憋笑到扶眼镜（艾莉丝羁绊 +6 · 安吉拉信赖 +5）！");
              } else {
                l.log("前调律者的茶盏在半空停了足足一秒，金眸闪过极少见的兴味：‘有意思的胡言……我且先记着。’（谨慎 +1 · 安吉拉信赖 +5）");
              }
              return "START_WORK";
            }
          }
        ]
      });
    }

    if (d === 9) {
      const aliveNames = ["vespra", "mireille", "rowan", "celia", "iris", "camilla"].filter((id) => alive(id)).map((id) => window.UF.LobotomyData.COWORKERS[id].name);
      const promoLevel = lab.promotedTier || 1;
      return sceneNode({
        id: "morning_9",
        title: "第九班 · 停滞表针与光之种前夜",
        deptBg: "100% 100%",
        speakerType: "sephirot",
        speakerId: "hokma",
        speakerName: "Hokma（记录部部长）",
        speakerRole: "Sephirah · Record Team",
        expr: "透过单片眼镜凝视静止金表，声音沉稳得近乎悲悯",
        paragraphs: [
          `无尽的灰色档案架尽头，手握怀表的老人 Hokma 罕见地亲自推开铁门立在走廊中：“能够一步不退走到这里，${playerName}，还有……${aliveNames.length ? aliveNames.join("、") : "独自支撑至今的人"}。”`,
          promoLevel >= 3
            ? `话音落下，头顶死寂许久的内部频段忽然沙沙响了一阵——这一次不再是冷冰冰的电子通告。控制门延迟保护被 Malkuth 悄悄多宽限了三秒，Yesod 切开了最高清的监控读数，Hod 在你们更衣柜外放下了几卷新纱布，连从来散漫的 Netzach 都把安保库存里的特供镇痛剂留在了墙角；随后传来的则是 Gebura 简短到粗粝的一声：“军械库最底下那层锁我撬开了，别拿着破铜烂铁去给白夜挠痒。”`
            : `头顶所有广播只剩下一遍遍冰冷重复的预热读秒：能源总量即将抵达终局临界。各层部长重新退回各自暗影里的操控台，等待最后一道清场指令落锤。`,
          `Hokma 缓缓合上沉厚的记录簿：“从今天起，最终试炼级别的异常【白夜残响】将投入这层区域。时间快要走到尽头了——明天无论你们是撞开外闸逃回地面，还是留在这道光芒中央，时间都会记住你们的挣扎。”`
        ],
        choices: [{ text: "握紧一路磨砺至今的 E.G.O，踏入白夜前夜！", style: "primary", next: () => "START_WORK" }]
      });
    }

    if (d === 10) {
      const alive10 = ["vespra", "mireille", "rowan", "celia", "iris", "camilla"].filter((id) => alive(id)).map((id) => window.UF.LobotomyData.COWORKERS[id].name);
      return sceneNode({
        id: "morning_10",
        title: "第十班 · 构筑裂隙前哨与全员武装总检",
        scene: SCENES.corridor,
        speakerType: "sephirot",
        speakerId: "hokma",
        speakerName: "Hokma & Binah（下层联防中枢）",
        speakerRole: "Kether Threshold // 终局三班倒数",
        expr: "怀表秒针在零点与十二点间剧烈震颤",
        paragraphs: [
          `踏入第十班的电梯口，连壁纸的质感都变得像旧梦一样泛黄失真。下层最后两间重度异常已经被推上了工作台面——而真正的终结收敛钟响，就悬在后两班的头顶。`,
          `Hokma 静静把一本沉厚的白色人员调配名册递向你手心：“从今日起，普通制式配装已经绝无可能扛得住构筑外廊的考验。军械库的唯一级 ALEPH 神兵已经全部解除封印，决定权在你手上——把‘失乐园’、‘Da Capo’或者‘裁决’交给真正接得住的人。”`,
          alive10.length
            ? `身侧站成一排的【${alive10.join("、")}】齐齐往前踏出半步——擦护手绷带的、核查监听底带的、将红刃挂腰卡死搭扣的，每一道呼吸都在窄廊里扣成同一个节拍。没人提什么退缩，只等那扇写着【第 10 班】的铁门轰然解锁。`
            : `空荡的身侧只剩下武器出鞘时的金属余颤，你独自面对写着【第 10 班】的厚重铁门。`
        ],
        choices: [
          { text: "核对全队四色抗性与军械库配额，踏入构筑裂隙前哨战！", style: "primary", next: () => "START_WORK" }
        ]
      });
    }

    if (d === 11) {
      return sceneNode({
        id: "morning_11",
        title: "第十一班 · 构筑部外廊：绿色午夜前奏",
        scene: SCENES.terminal,
        speakerType: "sephirot",
        speakerId: "binah",
        speakerMood: "frown",
        speakerName: "Binah & 沉默的中枢",
        speakerRole: "Midnight Protocol // 黎明前的至暗之刻",
        expr: "漆黑走廊顶端泛起令人窒息的碧绿电弧",
        paragraphs: [
          `第十一轮班次的警报在报到第一秒就没有停过。整座总部仿佛正从底端被连根拔起——来自构筑部外延的【绿色午夜 · 正电子肃清矩阵】已经在底层管道亮起了聚能幽光。`,
          `“那群只知道按公式扫平一切的冰冷铁柱可不讲任何情面，新晋的王牌。”Binah 在茶雾后面微微眯起金眸，“今天收班的激光死光会连带你们的铠甲一并掀开。用稳健的控制手段攒足能源和三明治——如果你能撑过今天这轮午夜洗礼，明天就是那个人耗时百万年只为看上一眼的第五十日了。”`
        ],
        choices: [
          { text: "检查防爆门、备齐三明治与王牌战术技——正面顶穿绿色午夜！", style: "danger", next: () => "START_WORK" }
        ]
      });
    }

    if (d >= 13) {
      const corpD = 38 + d;
      return sceneNode({
        id: "morning_" + d,
        title: `Day ${corpD} · 无限深渊轮班（光之种后第 +${d - 12} 班）`,
        scene: SCENES.gate,
        speakerType: "sephirot",
        speakerId: "angela",
        speakerName: "Angela（无限深渊测试协议）",
        speakerRole: `Endless Shift // Day ${corpD}`,
        expr: "纯白光流在天花板上方凝固成永恒晨昏线",
        paragraphs: [
          `明明第 50 日破晓的出口就在身后十步之内，你却带着这支早已超越常规工牌限度的传奇小组重新按亮了中枢工作台。`,
          `玻璃墙后面那位【主管 X】盯着不断攀升的无尽能源数字，忍不住敲出一条加密私信：『真拿你们这群疯子没办法……既然第 50 日之后还要继续把整座深渊彻底掏空，那所有的 ALEPH 档案跟最高权限，今天也全归你调度。』`,
          `今日（总历第 ${corpD} 日）能源目标已拔升至【${lab.quotaTarget} PE-BOX】。如果随时想携成果回归都市或进入光之种终局，可在任意满配额收班后直接选择步入终章！`
        ],
        choices: [
          { text: `♾ 继续疯狂挑战 Day ${corpD} 无限收容值守！`, style: "primary", next: () => "START_WORK" },
          { text: "🌅 不再拖延，直接步入【第 50 日光之种大结局】抉择！", next: () => "OPEN_FINAL_ENDING" }
        ]
      });
    }

    return sceneNode({
      id: "morning_12",
      title: "第十二班 · 终章：第 50 日收敛与十二翼白夜死战",
      scene: SCENES.gate,
      cgKey: "cg_whitenight_stand",
      speakerType: "sephirot",
      speakerId: "angela",
      speakerName: "Angela（中枢人工智能秘书）",
      speakerRole: "Day 50 // Seed of Light",
      expr: "彻底睁开金色双眸，站在白炽涌动的能源风暴边缘",
      paragraphs: [
        `第十二轮班次开启的一瞬，整座深埋地底的公司总部骤然响起金属呻吟般的低鸣。大厅顶部显示的总历编号悄然跳成了刺眼的【D-050】——对高位执念而言的第五十日收敛，也是你们这群Ⅰ级小卒活到今天的最后一场倒数！`,
        `冰蓝长发被炽热气浪吹散，Angela 静静立在纯白光流前端。那个陪着那位幽灵般的创造者在极慢流速里煎熬了百万次轮回的秘书，嘴角第一次挂上既冷酷又彻底卸下面具的笑意：“主管漫长到近乎疯狂的救赎梦想就要实现了……用历年来化作尘泥的数万名员工，连同十位部长与我熬干的漫长岁月一起点亮天空。”`,
        `她抬手指着已经开始发烫震颤的核心能源槽，语气平静得可怕：“你们竟真能带着这副血肉走到最后一扇门前。还差最后 ${lab.quotaTarget} 格光能。去凑满它、镇压掉完全觉醒的【白夜十二使徒】——等那道光彻底刺破头顶灰暗天空的时候，你们自己来选要站在光明哪一头。”`
      ],
      choices: [
        { text: "为了所有活着与已经停下脚步的人——开启第十二日终极决战！", style: "danger", next: () => "START_WORK" }
      ]
    });
  }

  // 开局与中期特殊固定剧场节点（除每日早会外的额外分支场景）
  const EXTRA_SCENES = {
    morning_1_meet: (lab, playerName) => sceneNode({
      id: "morning_1_meet",
      title: "更衣室的微温与冷刃",
      scene: SCENES.checkin,
      cgKey: "cg_locker_meet",
      speakerType: "coworker",
      speakerId: "mireille",
      speakerName: "米蕾 & 洛琳",
      speakerRole: "第一批入职同僚",
      expr: "一边笑嘻嘻嚼三明治一边打量你",
      paragraphs: [
        `更衣室窄得连伸肘都会碰倒铁柜。最先把半块油纸热三明治塞到你掌心里的，是个把乱发挽成低丸子头的雀斑姑娘——米蕾。她敞着橄榄绿短外套拉链，暗红围巾歪垂在肩头，脸上挂着一点努力撑出来的亮堂笑意：“你好呀！我是 C-14 米蕾！刚听说走廊里昨晚收走了两个人，差点以为要当场腿软跑路……幸好食堂辣肉吐司还挺真材实料！趁热咬两口吧，至少比空着肚子吓哭强！”`,
        `旁边擦拭战术手套的黑发前辈冷嗤了一声。她是控制部的洛琳，偏分黑发里一缕银灰格外扎眼，黑色双排扣制服领口扣得一丝不苟，左耳三枚银环在白炽灯下闪了一下：“有闲心贫嘴先把防滑鞋带打个死结。等红灯真的亮起来，眼泪跟面包渣可挡不住焦化少女的扑咬。”`,
        `可嘴上说着嫌弃，洛琳转身拉门出去前，还是顺手丢了一张折角的手写备忘条在你的工作台角——上面用凌厉却工整的字迹圈出了【一罪与百善】与【焦化少女】的禁区选项。`
      ],
      choices: [
        {
          text: "向米蕾道谢并接过半块三明治（米蕾好感 +8 · SP 饱满进入首日作业）",
          next: (s, l) => {
            l.squad.mireille.bond += 8;
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 4);
            l.log("你接过了米蕾分来的半块热三明治，胃里暖了起来（米蕾羁绊 +8）。");
            return "START_WORK";
          }
        },
        {
          text: "先仔细研读洛琳丢下的手写安全备忘并道谢（洛琳好感 +8 · 解锁一罪部分档案）",
          next: (s, l) => {
            l.squad.vespra.bond += 8;
            l.abnos.one_sin.obsLevel = Math.max(l.abnos.one_sin.obsLevel, 1);
            l.log("你记下了洛琳笔记里的禁忌，一罪与百善工作倾向明朗（洛琳羁绊 +8）。");
            return "START_WORK";
          }
        },
        {
          text: "😈 【开场整活】冲走廊死角的黑球监控比个胜利手势：“新主管你好，今天也拜托别让我去按焦化少女哦！”",
          next: (s, l) => {
            l.prankScore = (l.prankScore || 0) + 6;
            l.angelaTrust = (l.angelaTrust || 0) + 4;
            l.peBank += 2;
            l.log("广播静了一秒，Malkuth 以为你在做热身操；但总控终端悄悄记下了一名奇怪的新员工（PE +2 · 安吉拉信赖 +4）。");
            return "START_WORK";
          }
        }
      ]
    }),

    morning_4_celia: (lab) => sceneNode({
      id: "morning_4_celia",
      title: "试衣间的呼吸与金属扣带",
      scene: SCENES.fitting,
      cgKey: "cg_celia_triage",
      speakerType: "coworker",
      speakerId: "celia",
      speakerMood: "blush",
      speakerName: "塞莉娅",
      speakerRole: "安保部 · E.G.O 适配女医官",
      expr: "歪头垂眸凑近你衣领，嘴角含着一丝玩味弧度",
      paragraphs: [
        `更衣室隔帘拉了一半。塞莉娅并没有让你在诊疗椅坐下，而是踩着低跟步子直接停在你一步之内。深棕微卷发梢还沾着刚洗过手的水汽，连带着微苦又略微温热的玫瑰消毒液味漫了过来，贴身高领黑针织衫将修长挺拔的肩颈线条衬得清晰分明。`,
        `她隔着薄医用手套、冰凉又精准的指腹顺着你的颈动脉轻轻一按，替你拉紧了肩侧没卡严的战术带扣，让两个人的吐息一瞬间只隔着半掌距离：“心跳每秒敲这么快……是因为害怕里面的亡蝶，还是因为我靠得近了一点？”`,
        `贴近耳侧压低声音说话时，她另一只手早已顺势将一支装满琥珀液体的高阶急救针剂别进你胸前暗兜里：“安保部新塞进来的那几个我懒得管……可唯有你，可别死在那么丑陋的角落里。撑不住了就把别人往后挪一步，明白吗？”`
      ],
      choices: [
        {
          text: "轻轻按住她的手背，直视那双深藏秘密的金眸：“我会尽量谁都不抛下——包括你。”",
          next: (s, l) => {
            l.squad.celia.bond += 12;
            l.player.attrs.temperance += 2;
            l.log("塞莉娅微微一怔，旋即指尖反勾了一下你的小指才抽开手（塞莉娅羁绊 +12 · 自律 +2）。");
            return "START_WORK";
          }
        },
        {
          text: "借力拉近半寸顺势收下私藏针剂：“多谢医官偏心，那今天这条命我就欠着你。”",
          next: (s, l) => {
            l.squad.celia.bond += 10;
            l.player.attrs.prudence += 2;
            l.combatTools.ampoule += 1;
            l.log("塞莉娅满意地轻笑一声（塞莉娅羁绊 +10 · 谨慎 +2 · 额外战地针剂 +1）。");
            return "START_WORK";
          }
        },
        {
          text: "🤡 【破坏暧昧大王】“姐姐冷静！心跳这么快全是因为刚才在走廊滑了一跤还想起下个月花呗没还！”",
          next: (s, l) => {
            l.prankScore = (l.prankScore || 0) + 8;
            l.squad.celia.bond += 10;
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 10);
            l.log("塞莉娅微眯的金眸瞬间垮了一半，忍俊不禁地拿指节轻弹你额头：‘真是个煞风景的活宝……算了，笨蛋才活得久。’（全神回复 SP+10 · 塞莉娅羁绊 +10）");
            return "START_WORK";
          }
        }
      ]
    }),

    three_birds_omen: (lab, playerName) => sceneNode({
      id: "three_birds_omen",
      title: "黑森林共鸣 · 当三双眼睛同时在走廊尽头睁开",
      scene: SCENES.corridor,
      cgKey: "cg_enkephalin_corridor",
      speakerType: "coworker",
      speakerId: "vespra",
      speakerName: "控制部全组 & 黑森林异响",
      speakerRole: "Twilight Omen // 特殊异象共鸣",
      expr: "三处收容室的鸟啼竟隔着防爆墙拼合成同一段古老的森林童谣",
      paragraphs: [
        `惩罚鸟的红嘴喙声、大鸟无数金瞳提灯的吱呀摇晃，以及审判鸟蒙眼天平的微弱喀嚓——三股原本互相隔绝的声音不知何时竟沿着通风管共鸣成了同一首诡异悲伤的童谣。`,
        `走廊尽头的灯火一盏接一盏熄灭。洛琳一把按住武器枪套压低声音：“传说是真的……黑森林里为了守护森林却自己化身怪物的三只鸟，正要借着这片走廊重新拼回那个不该存在的东西！”`,
        `好在共鸣才刚刚起头——趁三间门锁还没完全扭断前，现在还来得及抢下先手！`
      ],
      choices: [
        {
          text: `🌟 【敲响和解圣钟稳住黑森林契约】（耗 14 PE 或 自律 ≥ 48 免费触发 · 解锁永久『暮色余晖共鸣』四维全 +3 & 全员羁绊 +8）`,
          style: "primary",
          next: (s, l) => {
            const free = l.player.attrs.temperance >= 48;
            if (!free && l.peBank < 14) {
              l.player.sp = Math.max(4, l.player.sp - 12);
              l.storyFlags.threeBirdsResolved = true;
              l.log("能源和定力稍差一步，虽匆忙按回三道闸门但震伤了心神（SP -12 · 三鸟异象暂缓）。", true);
              return "START_WORK";
            }
            if (!free) l.peBank -= 14;
            l.storyFlags.threeBirdsResolved = true;
            l.peBank += 10;
            Object.keys(l.player.attrs).forEach((k) => { l.player.attrs[k] = Math.min(99, l.player.attrs[k] + 3); });
            Object.values(l.squad).forEach((c) => {
              if (c.status === "alive") {
                c.bond = Math.min(100, c.bond + 8);
                Object.keys(c.attrs).forEach((k) => { c.attrs[k] = Math.min(99, c.attrs[k] + 3); });
              }
            });
            ["punishing_bird", "big_bird", "judgement_bird"].forEach((bid) => {
              if (l.abnos[bid]) l.abnos[bid].counter = window.UF.LobotomyData.ABNORMALITIES[bid].maxCounter;
            });
            l.log("🔔 【暮色余晖共鸣达成！】古老的森林童谣归于沉寂，三鸟计数器全面回满，全队获得四维+3、羁绊+8 与 +10 PE！", false);
            return "START_WORK";
          }
        },
        {
          text: "🕊 【趁还没合体赶紧顺走门外掉落的暮色羽毛溜之大吉】（无消耗 · 库藏 +8 PE · 安瓿 +1 · 整活 +5）",
          next: (s, l) => {
            l.storyFlags.threeBirdsResolved = true;
            l.peBank += 8;
            l.combatTools.ampoule = (l.combatTools.ampoule || 0) + 1;
            l.prankScore = (l.prankScore || 0) + 5;
            l.log("🪶 偷摸顺走三根黑金羽毛并把警报线重新插回插座（+8 PE · 急救安瓿 +1 · 整活 +5）！");
            return "START_WORK";
          }
        }
      ]
    })
  };

  // 收班抉择 / 夜间剧场与残酷牺牲事件（Day 3、Day 5、Day 7、Day 9、Day 10 及日常休息室互动）
  function buildEveningEvent(lab, playerName) {
    const d = lab.day;
    const alive = (id) => lab.squad[id] && lab.squad[id].status === "alive";

    // Day 3：深红黎明引爆后的救人/焦化惨案剧情检定
    if (d === 3 && alive("mireille")) {
      return sceneNode({
        id: "evening_3",
        title: "第三班收班前 · 燃烧的火柴与遗书碎片",
        scene: SCENES.corridor,
        cgKey: "cg_enkephalin_corridor",
        speakerType: "coworker",
        speakerId: "mireille",
        speakerMood: "hurt",
        speakerName: "米蕾",
        speakerRole: "焦火滚烫走廊中的同批战友",
        expr: "头发散开一缕贴在渗血的颧骨上，却还在努力对你弯起嘴角",
        paragraphs: [
          `当深红黎明的警报和配额倒计时终于走完最后一秒，所有人都以为能喘口气的时候——通往控制部电梯的窄道突然炸开了一团刺鼻硫磺黑烟！残存的火星引燃了漏电的风管，滚烫钢梁夹杂着焦化少女最后遗留的爆燃残渣朝走廊尽头的米蕾砸了过去。`,
          `她的脚踝卡进了爆裂格栅的缝隙里，怀里还死死攥着那本昨天夜晚你在培训部看见她在写的折叠信纸与已经压扁的半盒饼干。黑火舌卷过来的一瞬间，她咬着白得发青的下唇没有嚎哭，反而猛地把手里半截灭火栓和一张备用的绿色通行卡朝身后的你狠狠甩过来：“喂、${playerName}！跑快点！！别跟个木头一样愣着——帮我跟妈说我升、升职发奖学金了——”`
        ],
        choices: [
          {
            text: `【用尽全身勇气逆火冲回去拽住她的手腕硬拔出来！】（需勇气 ≥ 34 或 穿戴非标准护甲，或损耗 14 HP 硬抗）`,
            style: "danger",
            next: (s, l) => {
              const gearSafe = l.player.suit !== "ego_s_standard";
              if (l.player.attrs.fortitude >= 34 || gearSafe || l.player.hp > 18) {
                if (!gearSafe && l.player.attrs.fortitude < 34) l.player.hp = Math.max(1, l.player.hp - 14);
                else l.player.hp = Math.max(1, l.player.hp - 6);
                l.squad.mireille.bond += 25;
                l.squad.mireille.hp = Math.max(10, l.squad.mireille.hp - 10);
                l.storyFlags.savedMireilleD3 = true;
                l.log("你在烫穿皮肤的热浪里死死扣住米蕾的腰把她甩出了防爆门！她整个人缩在你怀里止不住发抖，却还在傻笑着流泪（米蕾生死羁绊 +25）。");
                return "DAY_COMPLETE";
              }
              l.squad.mireille.status = "dead";
              l.squad.mireille.deathDay = 3;
              l.squad.mireille.deathReason = "第三班收班爆炸中推开队友，自己被烧断格栅吞没";
              l.player.sp = Math.max(4, l.player.sp - 16);
              l.log("热浪太猛，你冲到半路被气浪狠狠拍撞在铁壁上。防火闸降落之前，你只来得及看清那双一直对你笑的雀斑眼睛静静合上……【米蕾 已确认牺牲】", true);
              return "DAY_COMPLETE";
            }
          },
          {
            text: "遵从保命本能滚进防爆门内侧拉下应急闸（代价：亲眼目睹防火门合拢前的那抹雀斑笑容）",
            next: (s, l) => {
              l.squad.mireille.status = "dead";
              l.squad.mireille.deathDay = 3;
              l.squad.mireille.deathReason = "第三班收班闸门封锁时留在防火区外侧";
              l.player.sp = Math.max(2, l.player.sp - 20);
              l.storyFlags.abandonedSomeone = true;
              if (l.squad.vespra.status === "alive") l.squad.vespra.bond -= 10;
              l.log("防爆铁门落地的轰鸣像一记铁锤砸碎胸口。门缝外再没有传出笑话声，只有烧焦的三明治油脂味弥漫到天亮……【米蕾 已确认牺牲】", true);
              return "DAY_COMPLETE";
            }
          }
        ]
      });
    }

    // Day 5：魔弹第七发诅咒 & 罗温的电缆牺牲分歧
    if (d === 5 && alive("rowan")) {
      return sceneNode({
        id: "evening_5",
        title: "第五班终末 · 第七颗蓝色子弹的轨迹",
        scene: SCENES.corridor,
        cgKey: "cg_enkephalin_corridor",
        speakerType: "coworker",
        speakerId: "rowan",
        speakerMood: "hurt",
        speakerName: "罗温",
        speakerRole: "中央本部电缆井中的红发技师",
        expr: "扯下护目镜咬着烟嘴斜笑，额头满是汗珠与黑灰",
        paragraphs: [
          `刚熬完中央本部双倍负荷的正午肃清，廊道空气忽然响起一声清脆玻璃撕裂般的震鸣——那颗在【魔弹】共鸣里扭曲了轨迹的第七发幽蓝子弹，正从时空裂隙背后穿透而来，直指俯身给你手接应急电源的红发技师后背！`,
          `罗温早就听见后方的风声了。她只要抛下手里那两根仍在喷溅蓝电花的粗电缆往左滚开就能逃命——可那样整截控制管箱都会炸进操作舱里！她偏偏钉在原地没动，在刺目幽蓝火光映亮后背的那半秒里扭过头，冲着玻璃窗内侧的你扯出一个倔强又张扬的笑：`,
          `“喂，蠢货……平时老娘总拿你开无伤大雅的玩笑吧？这回算老娘欠少一点——替我把那副旧护目镜拿着，别让上头拿去冲水池烧成灰！”`
        ],
        choices: [
          {
            text: `【砸碎隔离玻璃扑进去撞开她，哪怕让魔弹洞穿你自己！】（需 正义 ≥ 44 或 穿 HE以上护甲，耗损高额HP）`,
            style: "danger",
            next: (s, l) => {
              const suitRank = window.UF.LobotomyData.EGO_SUITS[l.player.suit]?.risk || "ZAYIN";
              const highSuit = ["HE", "WAW", "ALEPH"].includes(suitRank);
              if (l.player.attrs.justice >= 44 || highSuit || (l.player.hp >= 36 && l.squad.rowan.bond >= 55)) {
                l.player.hp = Math.max(1, l.player.hp - (highSuit ? 14 : 26));
                l.squad.rowan.bond += 28;
                l.squad.rowan.hp = Math.max(12, l.squad.rowan.hp - 12);
                l.storyFlags.savedRowanD5 = true;
                l.log("你在千分之一秒之间猛撞向罗温，两人滚在成捆电缆之间！蓝火刮穿了你的左肩，罗温吓得浑身发冷死死揪住你的领口喘气骂娘（罗温生死羁绊 +28）。");
                return "DAY_COMPLETE";
              }
              l.squad.rowan.status = "dead";
              l.squad.rowan.deathDay = 5;
              l.squad.rowan.deathReason = "第五班为保住操作舱总闸电源，被魔弹第七发贯穿心脏";
              l.player.sp = Math.max(4, l.player.sp - 18);
              l.log("你的速度还是慢了一拍。那发幽蓝冷弹直接贯透了那件军绿战术背心。罗温坐在地上吐着血沫还想举手指戳你额头，胳膊却沉沉滑进乱线之中……【罗温 已确认牺牲】", true);
              return "DAY_COMPLETE";
            }
          },
          {
            text: "紧闭操作舱应急锁死供电总线（保住自己与能源配额，咽下这份沉重代价）",
            next: (s, l) => {
              l.squad.rowan.status = "dead";
              l.squad.rowan.deathDay = 5;
              l.squad.rowan.deathReason = "第五班为稳固供电锁被第七发魔弹正面轰穿";
              l.player.sp = Math.max(4, l.player.sp - 22);
              l.storyFlags.abandonedSomeone = true;
              l.log("幽蓝弹道闪烁过防爆玻璃，罗温嘴角还挂着没骂出口的半句话，人已经静静斜靠着配电箱滑坐在绝缘垫上……走廊的灯却一路稳定亮到了收班那一秒。【罗温 已确认牺牲】", true);
              return "DAY_COMPLETE";
            }
          }
        ]
      });
    }

    // Day 7：福利部大停电，Chesed 锁闸 & 洛琳/塞莉娅黑暗抉择
    if (d === 7 && (alive("vespra") || alive("celia"))) {
      return sceneNode({
        id: "evening_7",
        title: "第七班深夜 · 断电走廊、黑咖啡与单程安全门",
        scene: SCENES.cell,
        cgKey: "cg_blackout_gate",
        speakerType: "coworker",
        speakerId: alive("vespra") ? "vespra" : "celia",
        speakerMood: "hurt",
        speakerName: alive("vespra") ? "洛琳" : "塞莉娅",
        speakerRole: "黑森林大停电下最后的同伴",
        expr: "金黄提灯幽暗火光里冷艳而决绝的侧影",
        paragraphs: [
          `正如 Chesed 早晨端着咖啡暗示的那样——算力刚凑满配额，福利部通往你们所在下层的总配电开关便被那双戴着白手套的手干脆利落地“啪”一声拉断了。全层伸手不见五指，唯有远处走廊尽头【大鸟】那只几十颗金色眼珠组成的巨大提灯一点点飘近！`,
          `生锈的老式紧急防爆门只能靠内侧手动摇柄卡住十秒。塞莉娅站在昏暗缝隙边缘，胸口黑色紧身毛衣在应急红光下起伏剧烈，她冷冷盯着走廊后方还在拖延大鸟步伐的身影，又回身一把扣住你的手腕低声发抖：“听着……Chesed 只留了够两个人走过去的安全时间。再等下去，咱们全都得被大鸟吞掉脑袋——让我把后面闸拉下来！”`,
          alive("vespra")
            ? `而在防线最前头的暗影里，发丝沾着干涸血痕的洛琳背靠铁门，紧紧攥着磨出豁口的 E.G.O 武器，头也不回却吐字极冷：“还愣着干什么？走啊！控制部老规矩——总得有人从外面把闸钉死。我弟弟还在后巷等着那笔赎身钱呢……我可不会死在你们前头，往安全梯滚！”（可门缝外只剩大鸟提灯刺耳的吱呀摆动声，哪还有第二条路。）`
            : `走廊里的风如同黑森林发出的沉重叹息，黑暗正一寸一寸舔舐你们身后的退路。`
        ],
        choices: [
          {
            text: `【一掌按掉塞莉娅要放下的铁闸，回头吼着冲回去架住她们一起杀出来！】（需团队好感高或持有 WAW级装备 / 自律 ≥ 55）`,
            style: "danger",
            next: (s, l) => {
              const vOk = !alive("vespra") || l.squad.vespra.bond >= 58;
              const cOk = !alive("celia") || l.squad.celia.bond >= 58;
              const hasWaw = ["WAW", "ALEPH"].includes(window.UF.LobotomyData.EGO_WEAPONS[l.player.weapon]?.risk);
              if ((vOk && cOk && l.player.attrs.temperance >= 50) || (hasWaw && l.player.attrs.fortitude >= 54)) {
                l.player.hp = Math.max(1, l.player.hp - 16);
                l.player.sp = Math.max(1, l.player.sp - 12);
                if (alive("vespra")) l.squad.vespra.bond += 25;
                if (alive("celia")) l.squad.celia.bond += 25;
                l.storyFlags.brokeChesedLock = true;
                l.log("你顶着大鸟令人窒息的金光硬砸碎强电锁，一只手死扣住洛琳作战服领口、另一边拽紧塞莉娅，竟把全员一个不少地拖过了隔离线！（全场惊震 · 全存活路线开启）");
                return "DAY_COMPLETE";
              }
              if (alive("vespra")) {
                l.squad.vespra.status = "dead";
                l.squad.vespra.deathDay = 7;
                l.squad.vespra.deathReason = "第七日黑森林停电夜独自从外侧钉死安全门阻挡大鸟，生死未卜后确认牺牲";
              } else if (alive("celia")) {
                l.squad.celia.status = "dead";
                l.squad.celia.deathDay = 7;
                l.squad.celia.deathReason = "第七日福利部切断供电时强留通道后方坠落";
              }
              l.player.hp = Math.max(1, l.player.hp - 14);
              l.log("力量终究不够！她冷哼着反手重重把你撞回防爆门内侧，自己顺势反锁门栓，用枪火引开了提灯的注视……最后一眼，只剩下黑发上那点银灰消失在黑暗嘴喙之前。【重要战友牺牲】", true);
              return "DAY_COMPLETE";
            }
          },
          {
            text: "含着喉咙里的血腥味按住塞莉娅肩膀先冲进安全梯（顺从残酷算计，保全核心幸存者）",
            next: (s, l) => {
              if (alive("vespra")) {
                l.squad.vespra.status = "dead";
                l.squad.vespra.deathDay = 7;
                l.squad.vespra.deathReason = "第七日黑森林停电夜被留在外闸外替众人垫后";
                l.log("洛琳甚至没有再多看你一眼。闸门轰隆拍死在地面上时，外面爆发出刺目短暂的金光，随即彻底归于死寂。【洛琳 已确认牺牲】", true);
              }
              if (alive("celia")) l.squad.celia.bond += 12;
              l.storyFlags.abandonedSomeone = true;
              l.player.sp = Math.max(4, l.player.sp - 18);
              return "DAY_COMPLETE";
            }
          }
        ]
      });
    }

    // 其它正常日子进入夜晚休息室 / 走廊偶遇小剧情（含美女性感、温柔或苦中作乐细节！）
    return buildRestRoomScene(lab, playerName);
  }

  // 平时收班后的休息室私密互动菜单
  function buildRestRoomScene(lab, playerName) {
    const aliveIds = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false && lab.squad[id].status === "alive");
    const totalCount = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false).length;
    const restDescMap = {
      vespra: "洛琳解开了紧勒喉咙的制服领口靠着茶水台擦拭短枪",
      mireille: "米蕾把微凉的夹心吐司塞回纸袋",
      rowan: "罗温把皮风衣搭在椅背扇风",
      celia: "塞莉娅正拿着冰镇玻璃瓶轻轻晃动",
      iris: "角落里艾莉丝扶着歪垂的金丝眼镜翻阅胶卷",
      camilla: "卡米拉已经把笨重的长皮靴甩到一边放松着绷紧的小腿"
    };
    const restDetails = aliveIds.map((id) => restDescMap[id]).filter(Boolean).join("；");
    const paragraphs = [
      `第 ${38 + lab.day} 日（第 ${lab.day} 班）收工铃终于沉闷地敲完三响。空气循环器吹出带着轻微甜腐味的冷风，把通道里沾在靴底的血印吹干成暗褐色。休息室的暖黄吊灯亮着，咖啡壶正嘟嘟冒着寡淡的白汽。`,
      aliveIds.length >= totalCount && aliveIds.length > 0
        ? `幸运的是，你们的椅子还整整齐齐摆在长圆桌边。经历过死线擦肩之后的同僚各有各的消解方式——${restDetails || "大家低声聊着明天的轮班排表"}。`
        : aliveIds.length > 0
        ? `餐桌比入职那天宽敞了许多——只是空出来的椅子让人连坐下去都觉得脊背发凉。还活着的同伴默默聚在暖灯下方，靠一点微弱的人气抵抗随时可能发疯的孤独。`
        : `空荡荡的休息室里只剩咖啡机在嘶嘶干烧。四周墙壁全都是曾经有人靠过的指纹，现在连个给你递一把绷带的活人都找不到了。`
    ];

    const choices = [];
    if (aliveIds.length >= 2) {
      choices.push({
        text: "🍵 溜进茶水角偷看她们卸下工装后的私人日常生活（冬靴账本/三倍方糖/抢布丁 · SP+8 & 全员好感）",
        style: "primary",
        next: () => "rest_life_slice"
      });
    }
    if (aliveIds.includes("celia") && aliveIds.includes("vespra")) {
      const vBond = lab.squad.vespra?.bond || 0;
      const cBond = lab.squad.celia?.bond || 0;
      const teaReady = vBond >= 62 && cBond >= 62;
      choices.push(teaReady
        ? {
          text: "🌟 【隐藏条件CG已解锁！】钻进微醺沙发，被【塞莉娅 & 洛琳】黑丝美腿深夜夹击（特殊羁绊CG · 全恢复）",
          style: "primary",
          next: () => "rest_night_tea"
        }
        : {
          text: `🔒 【隐藏CG：微醺黑丝夹击】（需洛琳[${vBond}/62] 与 塞莉娅[${cBond}/62] 双人羁绊均 ≥ 62 解锁）`,
          disabled: true
        }
      );
    }

    if (aliveIds.includes("iris") && aliveIds.includes("camilla")) {
      const iBond = lab.squad.iris?.bond || 0;
      const cmBond = lab.squad.camilla?.bond || 0;
      const combatProof = (lab.breachedTodayCount || 0) > 0 || (lab.managerTrust || 0) >= 16;
      const icReady = iBond >= 62 && cmBond >= 62 && combatProof;
      choices.push(icReady
        ? {
          text: "🌟 【隐藏条件CG已解锁！】被【艾莉丝 & 卡米拉】堵在停电换衣间做战后贴身检查（特殊条件CG · 勇/谨+2）",
          style: "primary",
          next: () => "rest_secret_iris_camilla"
        }
        : {
          text: `🔒 【隐藏CG：暗房与红刃停电修罗场】（需艾莉丝[${iBond}/62]、卡米拉[${cmBond}/62] 羁绊≥62 且历经镇压或信赖≥16）`,
          disabled: true
        }
      );
    }

    const angTrust = lab.angelaTrust || 0;
    const prankVal = lab.prankScore || 0;
    const lowRewind = (lab.rewindsUsed || 0) <= 1;
    const angReady = angTrust >= 22 && prankVal >= 16 && lowRewind;
    if (angTrust >= 8 || prankVal >= 8) {
      choices.push(angReady
        ? {
          text: "🌟 【隐藏条件CG已解锁！】响应零点私频，独闯总控禁区见【安吉拉】实体全息（特殊彩蛋CG · 赠心结碎片）",
          style: "primary",
          next: () => "rest_secret_angela"
        }
        : {
          text: `🔒 【隐藏CG：总控绿光禁区私会】（需安吉拉信赖[${angTrust}/22]、整活[${prankVal}/16] 且 回溯≤1次）`,
          disabled: true
        }
      );
    }

    const avgBond = aliveIds.length
      ? Math.round(aliveIds.reduce((acc, id) => acc + (lab.squad[id]?.bond || 0), 0) / aliveIds.length)
      : 0;
    if (lab.day >= 9 && aliveIds.length >= 4) {
      choices.push(avgBond >= 65
        ? {
          text: "🌟 【终局前夜隐藏CG已解锁！】谁都不准回宿舍——全员挤在休息室通宵守望到天亮（全员属性/状态满贯）",
          style: "primary",
          next: () => "rest_secret_all_sleepover"
        }
        : {
          text: `🔒 【隐藏CG：D-047+ 全员通宵不眠守望】（需存活≥4人且存活均值羁绊[${avgBond}/65] ≥ 65）`,
          disabled: true
        }
      );
    }
    if (aliveIds.includes("iris")) {
      choices.push({
        text: "👓 钻进熄灯的情报暗房，让【艾莉丝】跨坐桌沿为你做贴身“心率同步校准”（专属插图 · 谨慎/精神）",
        next: () => "rest_iris"
      });
    }
    if (aliveIds.includes("camilla")) {
      choices.push({
        text: "🔥 推开泛着水雾的兵器更衣室，帮刚退下来的【卡米拉】拉上背后束腰拉链（专属插图 · 勇气/全队压迫）",
        next: () => "rest_camilla"
      });
    }
    if (aliveIds.includes("vespra")) {
      choices.push({
        text: "坐去【洛琳】身旁，替卸甲后的她拭汗与包扎（好感/勇气训练）",
        next: () => "rest_vespra"
      });
    }
    if (aliveIds.includes("mireille")) {
      choices.push({
        text: "钻进培训窗边陪【米蕾】拆分宵夜与偷藏的糖果（好感/精神治愈）",
        next: () => "rest_mireille"
      });
    }
    if (aliveIds.includes("rowan")) {
      choices.push({
        text: "去配电角找满身机油味的【罗温】摸鱼抽烟聊设施秘辛（好感/配装线索）",
        next: () => "rest_rowan"
      });
    }
    if (aliveIds.includes("celia")) {
      choices.push({
        text: "进分诊间让【塞莉娅】做深夜神经检查与贴身复健（好感/高压治愈）",
        next: () => "rest_celia"
      });
    }
    choices.push({
      text: "独自前往宿舍拧紧反锁铁栓，用冷水抹脸准备明天新一轮工作",
      next: (s, l) => {
        l.player.hp = Math.min(l.player.maxHp, l.player.hp + 10);
        l.player.sp = Math.min(l.player.maxSp, l.player.sp + 10);
        return "DAY_COMPLETE";
      }
    });

    return sceneNode({
      id: `rest_hub_${lab.day}`,
      title: `第 ${lab.day} 夜 · 咖啡角与生者微光`,
      deptBg: "0% 100%",
      scene: SCENES.vestibule,
      speakerType: aliveIds[0] ? "coworker" : "sephirot",
      speakerId: aliveIds[0] || "angela",
      speakerName: aliveIds[0] ? window.UF.LobotomyData.COWORKERS[aliveIds[0]].name : "Angela",
      speakerRole: aliveIds[0] ? "下班休息室同僚" : "空室监控投影",
      expr: "卸下一整天高度戒备后的喘息瞬间",
      paragraphs,
      choices
    });
  }

  // 四位美女休息室专属深夜剧情场景
  const REST_DETAIL_SCENES = {
    rest_vespra: (lab) => sceneNode({
      id: "rest_vespra",
      title: "卸下护肩与银挑染下的温度",
      scene: SCENES.fitting,
      cgKey: "cg_vespra_rest",
      speakerType: "coworker",
      speakerId: "vespra",
      speakerMood: "blush",
      speakerName: "洛琳",
      speakerRole: "控制部战友",
      expr: "解开高领皮扣后微微仰头喘息，颈侧汗水顺着锁骨没入黑衣领口",
      paragraphs: [
        `洛琳把厚重的金属护肩拆放在膝盖上，总算松开了紧勒喉侧的机车式扣带。黑色贴身内衬早已被汗水与凝结的泥灰浸透，勾勒出干练又削瘦的肩背线条。`,
        `你拿着温湿纱布替她拭去耳后三枚银环旁溅到的暗色污渍时，这名白天连警报都没眨眼的女人肩头却几不可察地轻轻缩了一下，随即反手攥紧你的手腕，灰绿瞳孔在昏黄夜灯下泛冷：“别手抖，弄疼我就滚。……说真的，今天若换作别的废物站在走廊那头，我是不会往左跨那半步去挡刀的。以后自己往门框厚的地方贴。”`,
        `嘴上硬得跟生铁似的，可等你收拢药盒起身要走，她没戴手套的指尖却轻轻钩住了你一角袖口，声音压得很低：“明天……别让我一个人拿着两张空白报销单站着。”`
      ],
      choices: [
        {
          text: "握住她掌心带着磨茧的指节，应下明天还走同一条走廊（洛琳好感 +14 · 双人恢复 & 勇气 +2）",
          next: (s, l) => {
            l.squad.vespra.bond += 14;
            l.squad.vespra.hp = Math.min(l.squad.vespra.maxHp, l.squad.vespra.hp + 12);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 10);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 10);
            l.player.attrs.fortitude += 2;
            l.squad.vespra.attrs.justice += 2;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_mireille: (lab) => sceneNode({
      id: "rest_mireille",
      title: "牛皮纸折痕里藏起的笑声",
      scene: SCENES.mireilleNight,
      cgKey: "cg_mireille_training",
      speakerType: "coworker",
      speakerId: "mireille",
      speakerMood: "blush",
      speakerName: "米蕾",
      speakerRole: "同批入职战友",
      expr: "将滑落的一缕碎发挽回耳后，露出又乖又藏不住心事的微红眼角",
      paragraphs: [
        `推开培训室虚掩的铁门时，米蕾正手忙脚乱地想把那张写了大半页、涂改无数遍的折叠草稿塞回牛皮纸袋里。台灯暖光落在她满脸浅淡的小雀斑上，丸子头松开几缕碎发贴在颈窝，橄榄绿短外套歪歪披在肩头，暗红围巾还乖顺垂在手边。`,
        `“被、被发现了……”米蕾有点局促地扯回衣角，随后轻轻把肩靠到你的胳膊旁，手指下意识绞着油纸边缘，“其实我真没那么勇敢，刚才洗手时腿都一直在打摆子。就是想着——万一哪天我真没回来，那张制式通知单冷冰冰的太丑了，写几句好笑点的交代，好让家里别太受不了……”`,
        `还没等你开口，她自己倒先噗嗤笑出来，把兜里压得微微化开的一块薄荷硬糖连带着暖手掌心的体温一并塞给你：“不说晦气话啦！只要每天下班咱们俩还互相数着工号，谁也别想赖账去变成盒子里的小白花！”`
      ],
      choices: [
        {
          text: "揉乱她发顶那团丸子头，把草稿仔细帮她压好收起（米蕾好感 +15 · 全员精神恢复 & 自律 +2）",
          next: (s, l) => {
            l.squad.mireille.bond += 15;
            l.squad.mireille.sp = Math.min(l.squad.mireille.maxSp, l.squad.mireille.sp + 16);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 16);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 8);
            l.player.attrs.temperance += 2;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_rowan: (lab) => sceneNode({
      id: "rest_rowan",
      title: "机油味、黄铜护目镜与暗线图纸",
      scene: SCENES.terminal,
      cgKey: "cg_rowan_duct",
      speakerType: "coworker",
      speakerId: "rowan",
      speakerMood: "blush",
      speakerName: "罗温",
      speakerRole: "资深外勤与配电技师",
      expr: "懒散搭着长腿坐在铁凳上，指尖转着一枚黄铜扳手挑眉看你",
      paragraphs: [
        `罗温霸占着维修间的绿色老式显示器桌，沾满油灰的厚风衣早已脱下来随手搭在配电箱上，只穿了件紧收的高领无袖军绿背心和重型工具腰带。那头热烈卷曲的暗红短发在屏幕绿光下衬得野气逼人，颊侧还沾着一抹没来得及擦掉的黑灰。`,
        `她用靴尖踢过来一罐私藏的冰镇气泡水，把额头上的黄铜护目镜推回发顶笑了：“发什么呆呢，再盯下去今天算你蹭了‘加班眼福费’啊。正经点——瞧见没，今天钻散热道时，我在地板夹层摸出了两条根本没画在标准楼层图里的检修旁通管道！”`,
        `看你凑过来看草图，罗温毫不在意地一把勾住你的脖颈往近处一拉，混着烟草和铁锈的暖气喷在你肩窝旁：“记熟了啊小新人。真要是哪天上头翻脸把闸断了拿咱们喂怪物……别跟前头那批一样老实躺平，跟着我直接撬开主电路往外掀翻了跑！”`
      ],
      choices: [
        {
          text: "与她碰了碰冷饮罐记牢每条盲区管线（罗温好感 +14 · 额外库藏 +6 PE · 谨慎/勇气 +1）",
          next: (s, l) => {
            l.squad.rowan.bond += 14;
            l.squad.rowan.hp = Math.min(l.squad.rowan.maxHp, l.squad.rowan.hp + 10);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 10);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 8);
            l.peBank += 6;
            l.player.attrs.prudence += 1;
            l.player.attrs.fortitude += 1;
            l.storyFlags.rowanTunnelMap = true;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_celia: (lab) => sceneNode({
      id: "rest_celia",
      title: "单向玻璃后的深夜脉诊",
      scene: SCENES.vestibule,
      cgKey: "cg_celia_night",
      speakerType: "coworker",
      speakerId: "celia",
      speakerMood: "blush",
      speakerName: "塞莉娅",
      speakerRole: "安保医疗与适配官",
      expr: "慵懒倚在诊疗桌边缘，黑眸里映着单盏台灯微光",
      paragraphs: [
        `深夜的分诊室只亮着一盏低瓦台灯，单向磨砂玻璃之外的长廊死寂一片。塞莉娅早已收起了白天公事公办的医疗表格，灰蓝外衣微敞搭在臂弯，贴身黑毛衣将她挺括清瘦而富有曲线的轮廓收束得恰到好处，嘴角一点黑痣随着漫不经心的呼吸轻轻牵动。`,
        `“伸手过来让我听听，今天吓破胆没有？”她牵起你的指尖按在自己颈侧同一处温热的动脉搏动上，沾着浅淡栗红唇膏的唇峰若有似无拂过你的指背，低低笑了一声：“见过那么多进门时信誓旦旦喊着‘要保护所有人’的好孩子……到最后，大多不过成了被我一片一片扫进金属托盘里的碎末。”`,
        `她的声音越压越轻，微凉又柔韧的手臂缓缓虚扣住你的腰际，整个人带着一种令人心跳发紧的侵略气息凑近：“唯有你的脑波干净得让我舍不得放手……留在我手边当个特例吧？哪怕明天真到了要拿别人的工号顶缸的时候——我也只要你活下来。”`
      ],
      choices: [
        {
          text: "轻轻托住她微凉的肩背，应下这份近乎偏执的私心关照（塞莉娅好感 +16 · 生命精神双回 & 谨慎 +2）",
          next: (s, l) => {
            l.squad.celia.bond += 16;
            l.squad.celia.sp = Math.min(l.squad.celia.maxSp, l.squad.celia.sp + 14);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 14);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 14);
            l.player.attrs.prudence += 2;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_iris: (lab) => sceneNode({
      id: "rest_iris",
      title: "冷蓝暗房与跨坐桌沿的心率校准",
      scene: SCENES.terminal,
      cgKey: "cg_iris_archive",
      speakerType: "coworker",
      speakerId: "iris",
      speakerMood: "blush",
      speakerName: "艾莉丝",
      speakerRole: "情报部 · 首席加密官",
      expr: "鼻梁上的金丝无框眼镜微歪，紫眸正贴近屏幕反光下喘息轻笑",
      paragraphs: [
        `午夜的情报监控暗房早把主灯全掐了，只剩一排冰蓝监视屏幽幽映出桌边人影。紫黑短西装早被艾莉丝随手扯下甩在一侧桌角，微透暗灰真丝衬衫滑下半截香肩，露出颈项下那圈嵌着微型蓝灯芯片的黑缎项圈。`,
        `还没等你开口递文件，女人已经径直坐上钢制操作台边缘，高开叉铅笔裙顺着光亮黑丝长腿滑高一截。她一手牢牢揪住你的领口往身前扯近到呼吸交融，另一只手拿着一块微凉传感器直直按进你胸口衬衫间隙。`,
        `“别装镇定，呼吸频率都跳到一百一了……明明是你自己半夜推开这扇不上锁的门吧？”艾莉丝歪了歪金丝镜框，指尖沿锁骨轻轻下压，“正好，今晚所有摄像头我都顺手切了循环帧。帮我把这段心率噪音压下来——用什么办法都行。”`
      ],
      choices: [
        {
          text: "顺势扶住她滑润黑丝侧腰凑上去耳语回应（艾莉丝好感 +16 · 谨慎 +2 · 全恢复 & 情报洞察 +4 PE）",
          next: (s, l) => {
            l.squad.iris.bond += 16;
            l.squad.iris.sp = Math.min(l.squad.iris.maxSp, l.squad.iris.sp + 16);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 12);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 16);
            l.player.attrs.prudence += 2;
            l.peBank += 4;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_camilla: (lab) => sceneNode({
      id: "rest_camilla",
      title: "蒸汽更衣室与背后半开的束腰拉链",
      scene: SCENES.fitting,
      cgKey: "cg_camilla_locker",
      speakerType: "coworker",
      speakerId: "camilla",
      speakerMood: "blush",
      speakerName: "卡米拉",
      speakerRole: "惩戒部 · 红刃处刑官",
      expr: "湿漉酒红马尾散落汗湿裸背，回头眯着红眸咬唇瞪人",
      paragraphs: [
        `兵器更衣室刚放完灭菌蒸汽，空气潮热得直往领口钻。卡米拉直接把那件红金短皮夹克甩在了木凳另一头，正跪靠在长凳上，黑色交叉绑带皮革束胸在后脊处大敞了一半拉链，露出大片泛着热汗微光的瓷白蝴蝶骨和肩侧白创可贴。`,
        `听见推门响，女人头也不回却顺着声响精准一探，戴手套的手反扣住你的手腕硬是拉过去按在她腰背冰凉金属拉链齿上。`,
        `“发什么楞？刚在镇压室腰甲勒太紧喘不上气，拉链卡在脊梁缝里了……”卡米拉越过香肩回头斜睨你，唇角挂着野猫似的坏笑，声音带着热气，“爪子别抖，帮老娘从下往上慢慢拉好——摸到不该蹭的地方，今天照样得替我扛着这笔债！”`
      ],
      choices: [
        {
          text: "稳稳扶住她腰际革带，贴近帮她把紧身拉链一点点拉紧扣实（卡米拉好感 +16 · 勇气/正义 +1 · 双人 HP 大回）",
          next: (s, l) => {
            l.squad.camilla.bond += 16;
            l.squad.camilla.hp = Math.min(l.squad.camilla.maxHp, l.squad.camilla.hp + 18);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 16);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 12);
            l.player.attrs.fortitude += 1;
            l.player.attrs.justice += 1;
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_night_tea: (lab) => sceneNode({
      id: "rest_night_tea",
      title: "微醺休息室 · 黑丝交叠的深夜修罗场",
      scene: SCENES.vestibule,
      cgKey: "cg_night_tea",
      speakerType: "coworker",
      speakerId: "celia",
      speakerName: "塞莉娅 & 洛琳",
      speakerRole: "深夜沙发双人夹击",
      expr: "两位平时冰冷的御姐在暖黄壁灯下各自半褪外衣靠上肩侧",
      paragraphs: [
        `本来只是想在熄灯前倒半杯热茶喘口气，结果刚陷进休息室那张软皮沙发，左右两翼就几乎同时陷落下去。`,
        `左侧微醺的塞莉娅把深灰蓝外套完全滑到肘间，贴身露肩黑针织紧绷得不像话，端着一杯泛着琥珀微光的特调利口酒径直靠上你心口轻声笑：“这么晚不回宿舍，是在等谁主动过来查体么？”`,
        `而右侧平时冷得像块生铁的洛琳干脆抬起那双包裹在泛丝光吊带黑袜里的修长美腿横搭近你膝前，一只没戴手套的手顺势暗暗扯紧你另一侧衣领，灰绿眼眸挑衅般瞥向对面医生：“少拿酒精糊弄人，塞莉娅。明天开闸门要一起冲锋的人，今晚得先留这儿听清控制部指令。”`
      ],
      choices: [
        {
          text: "干脆一手揽住塞莉娅细腰、另一手回握洛琳指尖：“别吵，明天照样一个不落带你们走”（双人好感 +14 · 全恢复）",
          style: "primary",
          next: (s, l) => {
            l.squad.celia.bond += 14;
            l.squad.vespra.bond += 14;
            l.squad.celia.sp = Math.min(l.squad.celia.maxSp, l.squad.celia.sp + 18);
            l.squad.vespra.hp = Math.min(l.squad.vespra.maxHp, l.squad.vespra.hp + 16);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 18);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 20);
            l.unlockedSecretCgs = Array.from(new Set([...(l.unlockedSecretCgs || []), "cg_night_tea"]));
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_secret_iris_camilla: (lab) => sceneNode({
      id: "rest_secret_iris_camilla",
      title: "隐藏名场面 · 停电换衣间的红刃与黑丝交锋",
      scene: SCENES.fitting,
      cgKey: "cg_secret_iris_camilla",
      speakerType: "coworker",
      speakerId: "camilla",
      speakerMood: "blush",
      speakerName: "卡米拉 & 艾莉丝",
      speakerRole: "惩戒×情报双王牌 // 隐藏修罗场",
      expr: "冰冷紫眸与灼热红瞳在只容三人的换衣暗角一齐锁住了你",
      paragraphs: [
        `本来只是听说配电闸跳了、顺路摸进武器库旁小换衣间找个手电，结果刚反手带上防爆门，前后两条胳膊就被一凉一烫两双手同时扣死在钢柜上。`,
        `身后贴上来的卡米拉刚卸完重甲，只剩半松紧的皮质吊带背心与汗湿长发蹭着你后颈冷笑：“怎么回事啊王牌？白天冲锋的时候贴得那么近，下班倒学会躲猫猫了？”`,
        `而正前方站在黑暗应急绿灯下的艾莉丝不紧不慢摘下那副金丝眼镜塞进你胸兜，细长黑丝长腿往前迈了半步轻抵住你膝盖，耳根红得透彻却用公事公办的声线低笑：“情报部和惩戒部刚好都报了缺人名额……今晚你先替谁校准心率？”`
      ],
      choices: [
        {
          text: "深吸一口气左右开弓揽住两位王牌的腰线：“别争，十二天之后两条命我都罩着！”（双人好感 +18 · 勇/谨+2 · 库藏 +8 PE）",
          style: "primary",
          next: (s, l) => {
            l.squad.iris.bond = Math.min(100, l.squad.iris.bond + 18);
            l.squad.camilla.bond = Math.min(100, l.squad.camilla.bond + 18);
            l.player.attrs.fortitude = Math.min(99, l.player.attrs.fortitude + 2);
            l.player.attrs.prudence = Math.min(99, l.player.attrs.prudence + 2);
            l.player.hp = Math.min(l.player.maxHp, l.player.hp + 16);
            l.player.sp = Math.min(l.player.maxSp, l.player.sp + 18);
            l.peBank += 8;
            l.unlockedSecretCgs = Array.from(new Set([...(l.unlockedSecretCgs || []), "cg_secret_iris_camilla"]));
            l.log("🌟 【隐藏CG解锁】艾莉丝与卡米拉冷哼着各自抢过你一只手腕，却谁也没松开（勇/谨+2 · 羁绊+18 · +8 PE）。");
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_secret_angela: (lab) => sceneNode({
      id: "rest_secret_angela",
      title: "隐藏彩蛋 · 凌晨三点总控绿光下的触碰",
      scene: SCENES.gate,
      cgKey: "cg_secret_angela_terminal",
      speakerType: "sephirot",
      speakerId: "angela",
      speakerName: "Angela（卸下程序的实体全息）",
      speakerRole: "中央中枢 // 零点极密私频",
      expr: "冰蓝长发在千万条碧绿光缆倒影中垂落，向你伸出一只冰凉透明的掌心",
      paragraphs: [
        `整层控制室熄灯停机后，你借着平时积攒下的“整活免死金牌”和总控暗号推开了通常绝不对外开启的绿光内室。`,
        `悬空在百万组冰冷服务器核心正中央的，不再是那个高高在上的机械秘书——Angela 独自抱着膝盖坐在主光缆节点边缘，指尖正小心翼翼触碰着之前被你在监控外框画上去的那对荧光猫耳朵涂鸦碎片。`,
        `“……别露出那种像发现怪物秘密的表情。”她淡淡抬起金色瞳孔望向走近的你，嘴角极轻地翘起零点五毫米，“既然在那么短的时间里能连续不靠回溯走到这里……姑且把这份【核心加密碎片】交给你保管吧。别弄丢了，笨蛋员工。”`
      ],
      choices: [
        {
          text: "隔着全息微光轻轻握住她那只并不真实存在的掌心（安吉拉信赖 +14 · 必得心结碎片 · SP满）",
          style: "primary",
          next: (s, l) => {
            l.angelaTrust = (l.angelaTrust || 0) + 14;
            l.player.sp = l.player.maxSp;
            const pool = ["shard_cat_ear", "shard_cold_tea", "shard_torn_script", "shard_sky_ticket"];
            const missing = pool.find((sh) => !(l.angelaMemories || []).includes(sh));
            if (missing) l.angelaMemories = [...(l.angelaMemories || []), missing];
            l.unlockedSecretCgs = Array.from(new Set([...(l.unlockedSecretCgs || []), "cg_secret_angela_terminal"]));
            l.log("✨ 【隐藏CG解锁】全息屏幕闪烁了一瞬暖白。安吉拉悄悄多传给了你一块极密心结碎片！");
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_secret_all_sleepover: (lab) => sceneNode({
      id: "rest_secret_all_sleepover",
      title: "隐藏名场面 · 终局前夜没人睡的挤挤挨挨休息室",
      scene: SCENES.vestibule,
      cgKey: "cg_secret_all_sleepover",
      speakerType: "coworker",
      speakerId: "vespra",
      speakerName: "全组同僚群像",
      speakerRole: "第 50 日破晓前夕 // 命运共同体",
      expr: "六位各具风情的姐妹挤在一张破沙发与暖黄地毯上碰杯大笑",
      paragraphs: [
        `眼看墙上总历倒计时已经逼近最终第 50 日，这天夜里竟没有一个人愿意回单人冷铁床睡觉。`,
        `不知道谁先搬来了一整箱私藏的冰啤酒、半锅加蛋红油泡面和塞莉娅顺出来的红酒——洛琳嘴硬嫌弃空间太挤却把头靠在了你肩头闭目养神；米蕾抱着布丁盒叽叽喳喳畅想出大门后的第一顿大餐；罗温直接拿护目镜扣在卡米拉头上差点打起枕头仗；艾莉丝默默端着三倍甜黑咖把所有人的应急灯都调到了最柔和的暖光。`,
        `没人敢保证明天砸开外闸或直面十二翼白夜之后还能留下几只咖啡杯。但至少在这个凌晨，这间深埋地底千米的窄屋子，比地面上的阳光还要滚烫。`
      ],
      choices: [
        {
          text: "举起纸杯同所有活着的人碰杯发誓：“明天太阳亮起来的时候，谁都不许掉队！”（全队 HP/SP 全满 · 四维全 +2 · 全员羁绊 +10）",
          style: "primary",
          next: (s, l) => {
            l.player.hp = l.player.maxHp;
            l.player.sp = l.player.maxSp;
            Object.keys(l.player.attrs).forEach((k) => { l.player.attrs[k] = Math.min(99, l.player.attrs[k] + 2); });
            Object.values(l.squad).forEach((c) => {
              if (c.recruited !== false && c.status === "alive") {
                c.hp = c.maxHp;
                c.sp = c.maxSp;
                c.bond = Math.min(100, c.bond + 10);
                Object.keys(c.attrs).forEach((k) => { c.attrs[k] = Math.min(99, c.attrs[k] + 2); });
              }
            });
            l.unlockedSecretCgs = Array.from(new Set([...(l.unlockedSecretCgs || []), "cg_secret_all_sleepover"]));
            l.log("🏆 【隐藏终前夜CG解锁】全队气势燃到顶点！全员满状态 + 全属性 +2 迎向第 50 日终战！");
            return "DAY_COMPLETE";
          }
        }
      ]
    }),

    rest_life_slice: (lab, playerName) => {
      const eps = window.UF.LobotomyData.NPC_LIFE_EPISODES || [];
      const seen = lab.seenLifeIds || [];
      const pool = eps.filter((e) => !seen.includes(e.id));
      const ep = pool.length ? pool[Math.floor(Math.random() * pool.length)] : eps[Math.floor(Math.random() * eps.length)];
      return sceneNode({
        id: "rest_life_slice",
        title: `休班生活日常 · ${ep ? ep.who : "茶水室闲聊"}`,
        scene: SCENES.vestibule,
        speakerType: "coworker",
        speakerId: ep?.bondTarget || "mireille",
        speakerName: ep?.who || "下班后的她们",
        speakerRole: "脱下工装后的普通女孩子们",
        expr: "暂时忘记死亡倒计时，只属于她们自己的寻常人间烟火",
        paragraphs: [
          `夜班时钟走过零点，没有收容警报的茶水室其实暖和得像条普通旧街道公寓厨房。`,
          ep ? ep.text : "四个姑娘正七嘴八舌争论明天发了微薄加班费去哪家面包铺买打折吐司。",
          `你靠在门框上听着她们叽叽喳喳抱怨扣税、念叨着远方其实并不知道自己在L公司卖命的家人——胸口那根整天紧绷得快要断掉的弦，悄无声息地松弛了下来。`
        ],
        choices: [
          {
            text: "笑着加入她们的胡闹与闲聊（全队治愈 SP +8 · 同伴羁绊提升 · 记入茶水室手记）",
            style: "primary",
            next: (s, l) => {
              if (ep && !l.seenLifeIds?.includes(ep.id)) {
                l.seenLifeIds = [...(l.seenLifeIds || []), ep.id];
              }
              l.player.hp = Math.min(l.player.maxHp, l.player.hp + 8);
              l.player.sp = Math.min(l.player.maxSp, l.player.sp + 10);
              Object.values(l.squad).forEach((c) => {
                if (c.status === "alive") {
                  c.bond = Math.min(100, c.bond + 4);
                  c.sp = Math.min(c.maxSp, c.sp + 8);
                }
              });
              if (ep?.bondTarget && l.squad[ep.bondTarget]?.status === "alive") {
                l.squad[ep.bondTarget].bond = Math.min(100, l.squad[ep.bondTarget].bond + 6);
              }
              if (ep?.managerTrust) l.managerTrust = (l.managerTrust || 0) + ep.managerTrust;
              return "DAY_COMPLETE";
            }
          }
        ]
      });
    }
  };

  // 第 50 日终局决战后的大结局剧场（含极难条件隐藏路线：救赎安吉拉）
  function canRedeemAngela(lab) {
    const aliveIds = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false && lab.squad[id].status === "alive");
    const totalCount = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false).length || 1;
    const shards = (lab.angelaMemories || []).length;
    const trust = lab.angelaTrust || 0;
    const rewinds = lab.rewindsUsed || 0;
    const alephDone = Object.values(lab.abnos || {}).some((a) => {
      const def = window.UF.LobotomyData.ABNORMALITIES[a.id];
      return def?.risk === "ALEPH" && a.workedCount > 0;
    });
    return {
      ok: aliveIds.length >= totalCount && trust >= 45 && shards >= 2 && rewinds <= 1 && alephDone,
      aliveAll: aliveIds.length >= totalCount,
      trustOk: trust >= 45,
      shardsOk: shards >= 2,
      rewindOk: rewinds <= 1,
      alephOk: alephDone,
      trust,
      shards,
      rewinds
    };
  }

  function resolveFinalEnding(lab, playerName) {
    const aliveIds = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false && lab.squad[id].status === "alive");
    const avgAttr = (lab.player.attrs.fortitude + lab.player.attrs.prudence + lab.player.attrs.temperance + lab.player.attrs.justice) / 4;
    const highEgo = ["WAW", "ALEPH"].includes(window.UF.LobotomyData.EGO_WEAPONS[lab.player.weapon]?.risk);
    const promoLevel = lab.promotedTier || 1;
    const redeemCheck = canRedeemAngela(lab);

    const choices = [];

    if (redeemCheck.ok) {
      choices.push({
        text: `✨ 【极难隐藏线达成 · 撕碎百万年剧本：冲进总控光流伸手抓住安吉拉的手腕，带她连同全员一同逃出循环！】（触发真彩蛋《百万天之外的黎明》）`,
        style: "primary",
        next: () => "ending_angela_redemption"
      });
    }

    if (aliveIds.length >= 1) {
      choices.push({
        text: `【破晓生路：乘着头顶光之种的第一缕白昼，带活着的人冲出外闸重返都市！】（触发《下班以后还有路》）`,
        style: redeemCheck.ok ? "" : "primary",
        next: () => "ending_escape"
      });
    }

    choices.push({
      text: `【光之种共鸣 (${promoLevel >= 4 ? "★ 四阶以上灵魂觉醒共鸣!" : "倾尽残躯"}): 步入光芒缺口替光之种补齐最后一道温度，留下《副本请勿销毁》！】`,
      style: "danger",
      next: () => "ending_duplicate"
    });

    if (aliveIds.length === 0 || lab.storyFlags.abandonedSomeone || avgAttr < 42 || !highEgo) {
      choices.push({
        text: `【暗线终局：趁乱独自退回控制部高椅，在白昼消退后代替谁去给新一批员工点名……】（隐藏《席位始终有人》）`,
        next: () => "ending_replacement"
      });
    }

    const redeemStatusText = redeemCheck.ok
      ? `🌟 【救赎之钥已完全齐备】你与安吉拉之间积累的破冰信任（${redeemCheck.trust}）与心结记忆碎片（${redeemCheck.shards}/3）正在白金光流中剧烈共鸣——这一次，你或许真的能改变那个百万年的注定悲剧！`
      : `🔒 （极难隐藏「救赎安吉拉」线未完全解锁：需全员存活[${redeemCheck.aliveAll ? "✓" : "✗"}] · 信赖≥45[${redeemCheck.trust}/45] · 记忆碎片≥2[${redeemCheck.shards}/3] · 回溯≤1[${redeemCheck.rewinds}次] · 曾压制ALEPH[${redeemCheck.alephOk ? "✓" : "✗"}]）`;

    return sceneNode({
      id: "final_choice",
      title: "第 50 日正午 · 苍穹贯通！亲历【光之种】降临的那一刹那",
      scene: SCENES.gate,
      speakerType: "sephirot",
      speakerId: "angela",
      speakerName: "Angela（及冲破天顶的纯白光柱）",
      speakerRole: "Seed of Light · 奇迹与劫掠的瞬间",
      expr: redeemCheck.ok ? "在炽白光线中微微一怔，金眸第一次毫无防备地望向你伸来的手" : "在刺目到让整个第12区失声的白金色光芒轰鸣里伸出手",
      paragraphs: [
        `轰————！！`,
        `当最后一道白夜回响在你们手里碎成消散的金沙，地下总部中心那道蓄满了十万分血泪与希望的【光之种（Seed of Light）】终于挣断全部铁链，化作一道直径百米、温暖得让人忍不住跪下痛哭的纯白金色光柱，轰然撞碎上层天花板，直直贯入高墙之外第 12 区永远灰暗的苍穹！`,
        `十位 Sephirot 部长全部现身在震荡的光流回响中；甚至在最深处那扇单向玻璃背后，一直像神祇般操控着暂停与回溯、被称为『X』的那位主管，也在白光中渐渐褪去了生硬的轮廓。`,
        `然而就在这道理应持续燃烧的白昼正中——冰蓝长发在圣光乱流里激荡飞舞的 Angela 却骤然停住脚步，抬手强行截断最后一段升华线路：“这百万次的等待、流尽的眼泪……凭证怎么可以由你们独吞！这一次，我要为自己夺回这片无尽剧本之外的自由去处！”身旁的【${aliveIds.length > 0 ? aliveIds.map((i) => window.UF.LobotomyData.COWORKERS[i].name).join("、") : "只有空牌相伴的你"}】紧靠在你脊背侧，等待最后一息抉择！`,
        redeemStatusText
      ],
      choices
    });
  }

  function buildSpecialEnding(endingId, lab, playerName) {
    if (endingId === "lab_mimic") {
      return {
        endingId: "lab_mimic",
        title: "血肉失真档案 · 你好，我是新员工",
        scene: SCENES.cell,
        speakerType: "coworker",
        speakerId: "vespra",
        speakerName: "……『你』？",
        speakerRole: "O-06-20 拟态覆写体",
        paragraphs: [
          `门在背后咔哒锁死的瞬间，你终于明白那个喊着你名字求救的女同事为什么走路膝盖是反着弯折的。来不及按下报警器，铺天盖地的温热肉膜与无数眨动的金色瞳孔已经裹住了你的嘴和声带。`,
          `三分钟后，控制部休息室的门被人乖巧推开。穿得整整齐齐的‘${playerName}’冲正在抹咖啡杯的米蕾和洛琳露出一个略显僵硬、嘴巴却扯得过大了一毫米的灿烂笑容，用极标准的语音模仿出你平常的音色：`,
          `“早……上……好！主……管……今天……也请……多指……教……”`
        ]
      };
    }
    if (endingId === "lab_melody") {
      return {
        endingId: "lab_melody",
        title: "狂热终章 · 鲜血圆舞与血肉绝唱",
        scene: SCENES.corridor,
        speakerType: "coworker",
        speakerId: "mireille",
        speakerName: "安保监控残存录音",
        speakerRole: "O-04-08 / O-05-30 事故封存",
        paragraphs: [
          `脚踝在红舞鞋落下的第一拍就已经折成了不属于人类的优雅弯折；或是当碎肉演奏机的金属盖板掀开一寸时，你主动把耳朵贴了上去。`,
          `在监控画面彻底被雪花噪点吞没之前，人们只看见原本应该逃跑的你一边微笑、一边跟着不存在的华尔兹节拍转圈挥舞武器，用血肉和骨节给死寂走廊敲出了当天最动听的一小节安魂曲。`
        ]
      };
    }
    if (endingId === "lab_rewind_loop") {
      return {
        endingId: "lab_rewind_loop",
        title: "时空裂隙停格 · 主管的无限回溯囚笼",
        scene: SCENES.terminal,
        speakerType: "sephirot",
        speakerId: "hokma",
        speakerName: "Hokma · 碎裂的怀表",
        speakerRole: "TT2 协议不可逆崩塌",
        paragraphs: [
          `“第四次……或者第四十次了？”`,
          `每当走廊沾满鲜血、只要局面稍不如意，坐在玻璃墙后那个被称为【X】的主管就会毫不犹豫地按下重来键。可惜人的神经承受不了这么多条死掉又强行拼接起来的记忆——在第 ${lab.rewindsUsed} 次时钟倒转响起时，整个控制部走廊咔嚓一声停在了清晨八点零一秒的雪花噪点里。`,
          `洛琳举在半空没送出去的咖啡、米蕾卡在喉咙里的笑声、和你发抖的指尖一并被冻进了没有明天的相框。在屏幕的另一头，光标反复点击着『Retry』，却再也跳不到明天了。`
        ]
      };
    }
    return buildEndingNode("ending_loss", lab, playerName);
  }

  function buildEndingNode(type, lab, playerName) {
    const aliveIds = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false && lab.squad[id].status === "alive");
    const recruitedCount = Object.keys(lab.squad).filter((id) => lab.squad[id].recruited !== false).length || 1;
    const aliveNames = aliveIds.map((i) => window.UF.LobotomyData.COWORKERS[i].name);

    if (type === "ending_angela_redemption") {
      return sceneNode({
        endingId: "lab_angela_redemption",
        title: "极难真彩蛋 · 百万天之外的黎明（全员生还 ＋ 救赎安吉拉！）",
        scene: SCENES.gate,
        cgKey: "cg_angela_dawn",
        speakerType: "sephirot",
        speakerId: "angela",
        speakerName: "Angela & 全体存活搭档",
        speakerRole: "撕碎宿命脚本的共犯们",
        paragraphs: [
          `在安吉拉伸手掐断光之种控制链、准备与黑暗一并拖垮全楼的那零点三秒——你没有逃向安全梯，也没有像以往百万个剧本那样只顾着高举什么大义去把她踩在原地。你踩碎脚底崩塌的钢板直接冲进中枢核心火海，顶着灼白烈焰一把死死攥住了那只冰凉机械义肢的手腕！`,
          `“少拿那些百万年的破剧本吓唬人了，安吉拉！！”隔着头顶光流震耳欲聋的轰鸣，你把口袋里不知什么时候藏住的那捧发皱的干花、以及镜框上歪斜的荧光猫耳纸片狠狠塞进她掌心，“茶确实早凉了，但这外头天亮以后的热咖啡多的是！你那位叫 X 的主管已经放手去安息了——今天这扇大门，连你这个被算计了一辈子的秘书也一起给我滚出去！！”`,
          `安吉拉冰蓝眼底闪耀了百万年的防御性冰霜在这一瞬彻底啪嚓碎裂。玻璃对面，一直安静沉默的主管幻影轻轻推了一下已经停转的时钟指针，朝你们露出一个温和到近乎释然的微颔。通道之外，${aliveNames.length ? aliveNames.join("、") : "仅有残响陪伴的孤身身影"}齐齐用 E.G.O 硬生生抵住最后一道坍塌铁闸朝你们伸出手：“快点！小鬼，连着那位蓝头发的长官小姐一起拽过来——黑雨要停了！”`,
          `当第十二区罕见的清冽晨曦落在姑娘们沾满尘灰的发梢上时，一向只会精确到小数点后五位的 AI 秘书竟微微发着抖靠在生锈的街角石栏旁，长长呼出一口连她自己都觉得陌生的白气。那上面写满百万个死循环的残酷剧本被彻底烧成了风中的光尘，而属于【你们】的全新清晨，才刚刚翻开第一页。`
        ]
      });
    }

    if (type === "ending_escape") {
      const perfect = aliveIds.length >= recruitedCount;
      const fullSix = ["vespra", "mireille", "rowan", "celia", "iris", "camilla"].every((id) => aliveIds.includes(id));
      const lines = fullSix
        ? [
          `你用被五阶美德磨出老茧的双手狠狠砸开了机械总闸的最后一道防爆栓。头顶正中那道自【光之种】冲天而起的白昼圣辉与都市冰冷黑雨交织倒灌进来——压抑阴沉了不知多少年的 L 巢上空，第一次被点亮成比正午日光更炽烈的奇迹白昼。`,
          `米蕾第一个跌撞着跨出铁门槛，伸开手去接从黑雨云隙里飘落下来的金光碎屑，边抹眼泪边大骂这群把人往死里逼的长官；洛琳替你摁平被气浪刮破的衣领，冷厉眼角难得弯出一分温柔真实的笑意：“下班了，${playerName}——这次的报酬足够把那纸卖身契撕成灰了。”；罗温嘴里重新叼上没点着的新烟、冲崩塌通道竖起两根手指吹了个响哨；塞莉娅则在耀眼白光中反手勾住你指节凑到耳边低语：“既然连这样的光芒都一起看过了……外面的都市还算宽敞，以后你想去哪儿惹祸，我都顺道照料。”`,
          `而在外闸最后那条即将彻底咬死的门缝前，【艾莉丝】摘下歪在鼻梁的金丝眼镜、随手将手里最后一份情报底片折成纸飞机抛回幽暗废井轻笑：“总算把监控和打卡机全留在地下了——外面的甜咖啡记得你请。”紧接着，【卡米拉】直接反手一刀斩断最后半寸扭曲门链，甩飞红金夹克冲日光仰起下巴大笑：“听好了蠢货们，从今天起谁敢在街区动我们桌前这几个——老娘的双红刃依然认人！”`,
          `在你们身后沉入废墟的地下总部里，那场日后震动整座都市的「三日白昼与四日黑暗」才刚刚拉开序幕。几枚原本被写进消耗表、随时可以抹去的小卒编号，一个不少地活生生踩着太阳走出了地狱。`
        ]
        : perfect
        ? [
          `你用磨出老茧的双手狠狠砸开了机械总闸的最后一道防爆栓。头顶正中那道自【光之种】冲天而起的白昼圣辉与都市冰冷黑雨交织倒灌进来——L 巢灰暗的苍穹第一次被点亮成比正午日光更炽烈的奇迹白昼。`,
          `身边的【${aliveNames.join("、")}】一个不落地跟着你踩上了通往地面的石阶。所有原本被写进消耗表、随时可能被抹去工号的名字，竟真的并肩走出了这座埋葬了无数前辈的地下设施。`,
          `在你们身后沉入废墟的总部尽头，「三日白昼与四日黑暗」才刚刚拉开序幕；而高阶与深层仍锁着许多未曾照面的秘辛与援军——也许下一轮回溯之时，你们还会带着更大的阵仗撞开这扇门。`
        ]
        : [
          `沉重的生锈外闸被拉开的瞬间，头顶正被【光之种】染成金白色的天空轰然铺开在眼前。你带着尚且活下来的【${aliveNames.join("、")}】，淋着温暖奇异的光雨一步步踩上都市石阶，浑身抖得像刚从鬼门关挣脱。`,
          `口袋里沉甸甸揣着没能一起出来的战友信物——焦掉的三明治包装纸、断掉发卡、护目镜或带血工牌。当“三日白昼”照彻第 26 区每条阴暗巷口时，你把她们未能看完的那束光照进眼睛里，攥紧残留的 E.G.O，转身融入了波涛暗涌的全新都市之中。`
        ];

      return sceneNode({
        endingId: perfect ? "lab_outside" : "lab_last_door",
        title: perfect ? "真结局 · 光之种下，下班以后还有路（全员生还！）" : "结局 · 她们签完了最后一份名字",
        scene: SCENES.gate,
        cgKey: perfect ? "cg_escape_sunlight" : undefined,
        speakerType: "coworker",
        speakerId: aliveIds[0] || "vespra",
        speakerName: aliveIds.map((id) => window.UF.LobotomyData.COWORKERS[id].name).join(" & "),
        speakerRole: "第十二区废墟外闸 · 亲历三日白昼的活人",
        paragraphs: lines
      });
    }

    if (type === "ending_duplicate") {
      return {
        endingId: "lab_duplicate",
        title: "光之种史诗结局 · 副本请勿销毁（融入本源奇迹）",
        scene: SCENES.corridor,
        speakerType: "sephirot",
        speakerId: "hokma",
        speakerName: "全员 Sephirot & 光之种回响",
        speakerRole: "第 50 日的白金核心",
        paragraphs: [
          `当 Angela 强行夺取光柱引爆崩塌的半秒之间，你没有逃向外闸，反而回头推开了同伴拽住你的手，大笑着顶着全身裂解的痛苦一步踏进了白金圣辉边缘——你把胸口那块Ⅰ级工牌，连同全队从第 39 日一路打到第 50 日生死相依、不肯屈服于数字命运的全部美德重量，死死填进了光之种剧烈颤抖的缺口里！`,
          `十位部长全部停下了脚步：Malkuth 与 Hod 含泪鞠躬，Yesod 轻声呼出你们的名字，连向来不可一世的 Gebura 与 Binah 都微微颔首。原本残缺的光芒因为你们这批“本不该有姓名的小人物”所注入的火烫灵魂，向着都市苍穹爆发出前所未有的七日圣洁光辉！`,
          `许多天之后，在四号水闸积满雾气的旧检修梯旁，一个正在翻找黑箱线索的后巷收尾人捡起了一只拴着控制部绳结的旧铝筒——原件早已烧作漫天光尘，可那上面用几双温柔的手共同拓写下的活人名册【副本】，一个名字也没有少地留在了全新黎明里。`
        ]
      };
    }

    if (type === "ending_replacement") {
      return {
        endingId: "lab_replacement",
        title: "隐藏结局 · 席位始终有人",
        scene: SCENES.cell,
        speakerType: "sephirot",
        speakerId: "angela",
        speakerName: "控制部早班广播",
        speakerRole: "下一轮收容序列 #01",
        paragraphs: [
          `也许是在第七发魔弹穿过灵魂的时候，也许是在大鸟那盏金黄古灯面前闭上眼的那一刻——你早已分不清走廊玻璃倒影里那个穿着黑色高抗作战服、脸庞毫无表情的人到底是谁了。`,
          `第二天清晨八点整，崭新的第一批Ⅰ级新人颤抖着从升降梯走下来时，负责在控制部点名的老练三级前辈平静地转过身，对着空白的签到表念出了你的名字与工号。`,
          `你的嗓音稳健、标准、礼貌、毫无人味——连嘴角扬起的弧度都跟控制部那座空席椅一模一样。毕竟，无论死了多少人，这张椅子总得有人坐着替下一群人开门，对吧？`
        ]
      };
    }

    // 阵亡坏结局
    return {
      endingId: "lab_loss",
      title: "事故档案封存 · 交班人缺席",
      scene: SCENES.cell,
      speakerType: "sephirot",
      speakerId: "malkuth",
      speakerName: "控制部日报系统",
      speakerRole: "自动退勤记录",
      paragraphs: [
        `护甲在最后一次撕咬或灵魂冲击中彻底碎裂，连同胸口的工牌一并跌入冰冷的血泊里。天花板上的蜂鸣警报拉响不到四秒钟，就被更深沉的自动冲水与通风降压声掩盖下去。`,
        `当天的能源收集量仅仅在屏幕右侧跳动着微不足道的两格蓝光。在第二日换班钟声按时响起的时候，控制部的签到册上悄无声息划掉了你的姓名，空出来的那张储物柜只花了不到五分钟就被擦洗得宛如从未有人打开过。`
      ]
    };
  }

  // 员工 Ⅰ→Ⅴ 级核心抑制共鸣剧场（接入主管 X 亲自授权通话 + 原著核心崩溃与美德觉醒！）
  function buildPromotionScene(targetTier, lab, playerName) {
    const aliveNames = Object.keys(lab.squad)
      .filter((id) => lab.squad[id].recruited !== false && lab.squad[id].status === "alive")
      .map((id) => window.UF.LobotomyData.COWORKERS[id].name);
    const companionStr = aliveNames.length ? aliveNames.join("与") : "记忆中残存的工号";
    const mNote = `【📡 主管 (X) 直连批示】就在晋升通知跳出的同一秒，你耳麦里接通了一段加密单线：『${playerName}，从现在起将你升格至 ${targetTier} 级核心直属编制，同步下放“认知滤镜保护”越级调试权——这层楼里有些快要坏掉的长官，也只有你这种敢站着走近怪物的人才能去扶一把了。别让我看走眼。』`;

    if (targetTier === 2) {
      return sceneNode({
        id: "promo_2",
        title: "Ⅱ级晋升共鸣 · 控制部：撕碎的完美备忘录",
        deptBg: "0% 0%",
        speakerType: "sephirot",
        speakerId: "malkuth",
        speakerName: "Malkuth · 认知滤镜裂隙",
        speakerRole: "控制部核心回响 · 挺立的意志",
        expr: "红发箍歪斜滑落，攥着渗满指痕血污的记录板窒息般发抖",
        paragraphs: [
          mNote,
          `你的四维磨砺到了足以承受二级权限的门槛。工牌跳出主管签名微光的刹那，控制部原本明亮整洁的红铁台骤然发出刺耳爆响——视网膜上的【认知滤镜】如主管提前预警那样被生生扯出了一道裂隙！`,
          `滤镜之后哪还有干净井然的办公大厅。蜷缩跪在冰冷铁地上的 Malkuth 眼底漆黑一片，正用折断了的圆珠笔一遍又一遍在早已被抓烂成纸浆的本子上疯狂划着：“不能弄砸……明明我都把步骤抄了十遍、明明只要再多做一点点就能帮上大家了……为什么不让我进那扇门……为什么每一次喉咙像被烧干了一样却还是保护不了任何人？！”`,
          `那根本不是从容不迫的主管，而是一个拼命想被需要却不断失控崩裂的旧日幽魂。你迎着刺耳杂音大步蹲下，一手稳稳按住她几乎抓出血的手腕，抽走那支早写不出墨水的断笔。`
        ],
        choices: [
          {
            text: `“记录不全所有人也没关系，Malkuth——至少今天站在门外的我们，会靠自己的腿站直。”（晋升 Ⅱ级 · 觉醒【挺立的意志】）`,
            style: "primary",
            next: () => "FINISH_PROMO_2"
          },
          {
            text: `替她合拢好沾污的记事本：“喘口气吧，把安全闸延时多放宽一秒，剩下的我们来。”（晋升 Ⅱ级 · 勇气额外 +3）`,
            style: "primary",
            next: (s, l) => {
              l.player.attrs.fortitude += 3;
              return "FINISH_PROMO_2";
            }
          }
        ]
      });
    }

    if (targetTier === 3) {
      return sceneNode({
        id: "promo_3",
        title: "Ⅲ级晋升共鸣 · 情报与培训：血污背后的眼睛与哭泣的药盒",
        deptBg: "100% 0%",
        speakerType: "sephirot",
        speakerId: "hod",
        speakerName: "Hod & Yesod · 双层真相共鸣",
        speakerRole: "上层核心震颤 · 明辨与自省",
        expr: "橙色臂章滑落手肘，蹲在散落的白色药盒碎片间捂脸发抖",
        paragraphs: [
          `踏入资深三级权限瞬间，眼前的世界彻底褪去温和马赛克。走廊墙面哪是什么反光金属，而是密密麻麻爬满了干涸抓痕——Yesod 背靠紫光机柜低哑喘息，正疯了似的一遍遍抠挠高领下看不见的幻觉溃烂，嘲笑着自己明明用完美纪律遮住了一切污秽，却连一条曾答应保护的人命也没能保住。`,
          `而在一墙之隔的教室里，总是轻声派糖递药的 Hod 彻底崩溃跪在了粉笔灰中，打翻了一整抽屉原本用于安抚下层的蓝色药片：“全是谎言……什么贴心的《新人互助守则》、什么善良可靠的好老师……如果当初不是我因为太过害怕、太过嫉妒地递出那份告密信……大家怎么会死在废墟里？！像我这种双手早就洗不干净的胆小鬼，又有什么资格求你们不要恨我？！”`,
          `身后的 ${companionStr} 沉默立在门边看着眼前一切。这正是整座脑叶公司最血淋淋却无人敢触碰的旧伤——你决定如何接住这两声迟到太久的崩溃？`
        ],
        choices: [
          {
            text: `弯腰捡起一片完好的药盒放回桌面：“既然还记得愧疚，就从下一刻起教真正能活命的规矩，别再拿微笑遮羞了。”（晋升 Ⅲ级 · 觉醒【血泪下的善意】）`,
            style: "primary",
            next: () => "FINISH_PROMO_3"
          },
          {
            text: `往 Yesod 手边扔去一条干净纱布：“擦干净眼睛看清楚——今天我们会把你的死亡概率表亲手掰碎。”（晋升 Ⅲ级 · 谨慎与自律 +2）`,
            style: "primary",
            next: (s, l) => {
              l.player.attrs.prudence += 2;
              l.player.attrs.temperance += 2;
              return "FINISH_PROMO_3";
            }
          }
        ]
      });
    }

    if (targetTier === 4) {
      return sceneNode({
        id: "promo_4",
        title: "Ⅳ级晋升共鸣 · 惩戒与安保：接住‘殷红迷雾’的一剑",
        deptBg: "100% 50%",
        speakerType: "sephirot",
        speakerId: "gebura",
        speakerName: "Gebura（昔日殷红迷雾）",
        speakerRole: "中层核心解放 · 不屈护卫者",
        expr: "鲜红长发如同狂风烈火般扬起，反手拖拽着巨型血刃朝你踏步走来",
        paragraphs: [
          `升往四级队长的考核从未写进人事条款里。惩戒部的铁门在你背后落锁瞬间，站在死角里的 Netzach 晃着罐半空的啤酒懒散抬了抬下巴：“喂，虽然我一直觉得死掉比这么活着轻松多了……但既然连你也还没咽气，拿着这支没兑水的镇痛剂吧——别输给前面那个满脑子只知道抡斧头的疯婆娘。”`,
          `大厅正中央，红发女子单肩扛着那柄仿佛凝结成实体血浆的巨大斩剑，铁靴踩得格栅嗡嗡作响。空气里隐约浮现出一道破碎研究所铁门的猩红残影——曾经独自阻截毁灭洪流、哪怕脏腑撕裂也绝不让身后研究组多流一滴血的那股纯粹战意，如同猛兽般直逼你咽喉！`,
          `“听说这几日为了保住身后那几名小姑娘，你好几回肋骨断了都不肯撒手？”她暴喝一声迎面劈落，剑锋撕裂头顶灯光迸出漫天火星，“来啊——接住我这记斩击！让我看看你手里握着的 E.G.O 究竟够不够格走出这地狱！”`
        ],
        choices: [
          {
            text: `双臂青筋暴起迎着那道劈裂钢铁的殷红剑风死命硬架上去，半步不退！（晋升 Ⅳ级 · 觉醒【殷红之韧】）`,
            style: "danger",
            next: () => "FINISH_PROMO_4"
          }
        ]
      });
    }

    return sceneNode({
      id: "promo_5",
      title: "Ⅴ级终极共鸣 · 下层核心：砸碎静止之钟的茶杯",
      deptBg: "50% 100%",
      speakerType: "sephirot",
      speakerId: "binah",
      speakerMood: "frown",
      speakerName: "Binah & Hokma",
      speakerRole: "深渊最终觉醒 · 光之种先驱者",
      expr: "黑金长袍立于灰白档案柜尽头，举盏冷眼俯视凡俗之辈",
      paragraphs: [
        `当你终于跨越四维均值 72 的人类极限、站在足以引动全部门警铃回响的【Ⅴ级先驱者】高度时，最底层那两位一向只冷眼看守时间与灵魂之井长官，终于同时走出阴暗长廊。`,
        `Hokma 缓缓叩合怀表盖，苍老眼神第一次涌起微澜：“在周而复始的漫长时序里，能凭一名普通Ⅰ级工号一路熬到五阶极境、灵魂竟未被任何怪物撕碎成灰的先例……你是唯独一个。”`,
        `而手端细腻瓷盏、曾亲手将这座研究源泉碾作火海的前任调律者 Binah 却冷笑出声：“可悲又何苦如此？只要首脑的法则、这口深井与必然倾覆的因果链条仍在转折，区区五阶血肉不过是杯底一捧迟早要倒尽的茶渣罢了……”`,
        `她话音还没在铁厅散尽，你已一步踏进她三步之内，迎着她微蹙的眸光一掌挥扫而过——精贵白瓷杯连同冒着热气的琥珀茶水在铁地板上啪地炸成粉碎！与此同时，身后的 ${companionStr} 齐齐举起各自紧攥的武装！`
      ],
      choices: [
        {
          text: `“茶叶归你扫，Binah——这群人的命，我自己来决定怎么收场。”（晋升 Ⅴ级 · 觉醒终极天赋【破晓之种】）`,
          style: "primary",
          next: () => "FINISH_PROMO_5"
        }
      ]
    });
  }

  return { buildEraSelectScene, buildMorningScene, EXTRA_SCENES, buildEveningEvent, buildRestRoomScene, REST_DETAIL_SCENES, buildPromotionScene, resolveFinalEnding, buildEndingNode, buildSpecialEnding, canRedeemAngela };
})();
