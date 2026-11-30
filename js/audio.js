// Project Moon 风格多轨复调 WebAudio 配乐合成器 + 官方原曲（OST）直连挂载引擎
// 支持：
// 1. 22 首全场景/多声部程序化音乐（混响/延迟/钢琴/八音盒/弦乐Pad/行走爵士贝斯/警报铜管/打击乐）
// 2. 自动读取 IndexedDB 中玩家一键导入的官方原曲 MP3/OGG/WAV/FLAC（支持文件夹批量匹配）
// 3. 可选通过 assets/bgm/tracks.json 或自定义 URL 挂载官方原曲，平滑交叉淡入淡出（Crossfade）

window.UF = window.UF || {};

window.UF.BGM_TRACKS = [
  // —— 都市生存篇（12首）——
  {
    id: "title",
    group: "都市 · 主线与城区",
    name: "灰雨序曲 · 26区夜眺",
    mood: "封面 / 雨夜极简忧郁钢琴",
    officialRef: "Library of Ruina - Lobby / OpTheme1",
    keywords: ["lobby", "optheme", "title", "theme01", "序曲", "大厅"]
  },
  {
    id: "day_t",
    group: "都市 · 主线与城区",
    name: "无色发条圆舞曲",
    mood: "T区 · 发条秒针与灰白极简三拍子",
    officialRef: "Library of Ruina - Tiphereth Battle 1",
    keywords: ["tiphereth", "clock", "t_corp", "无色", "发条", "钟表"]
  },
  {
    id: "day_w",
    group: "都市 · 主线与城区",
    name: "味之巷甜腥霓虹",
    mood: "W区 · 幽暗半音阶与冷库暗流",
    officialRef: "Library of Ruina - Yesod Battle 1 / Urban Myth",
    keywords: ["yesod", "urban myth", "warp", "w_corp", "味之巷"]
  },
  {
    id: "day_k",
    group: "都市 · 主线与城区",
    name: "再生玻璃的滴答",
    mood: "K区 · 冰冷玻璃泛音与实验废液",
    officialRef: "Library of Ruina - Netzach Battle 1",
    keywords: ["netzach", "k_corp", "glass", "再生"]
  },
  {
    id: "day_u",
    group: "都市 · 主线与城区",
    name: "白雾巨湖与远笛",
    mood: "U区 · 潮汐雾笛与深水大提琴",
    officialRef: "Limbus Company - Great Lake / Hod 1",
    keywords: ["hod", "lake", "u_corp", "fog", "大湖"]
  },
  {
    id: "day_j",
    group: "都市 · 主线与城区",
    name: "金红轮盘摇摆夜",
    mood: "J区 · 赌场暗黑爵士行走贝斯",
    officialRef: "Library of Ruina - Chesed Battle 1",
    keywords: ["chesed", "casino", "j_corp", "jazz", "赌场"]
  },
  {
    id: "tavern",
    group: "都市 · 主线与城区",
    name: "暗巷留声机 · 微醺蓝调",
    mood: "暗巷酒馆 · 慵懒爵士电钢与沙锤",
    officialRef: "Library of Ruina - Malkuth 1 / Jazz",
    keywords: ["malkuth", "tavern", "bar", "blues", "酒馆"]
  },
  {
    id: "safehouse",
    group: "都市 · 主线与城区",
    name: "铁栓之后的八音盒",
    mood: "安全屋 / 深夜喘息 · 温暖钢片琴",
    officialRef: "Lobotomy - Story1 / Angela",
    keywords: ["story1", "story 1", "safehouse", "rest", "八音盒", "安全屋"]
  },
  {
    id: "tension",
    group: "都市 · 主线与城区",
    name: "红标追缉 · 指令逼近",
    mood: "五指交涉与调查冲突 · 悬疑紧迫弦乐",
    officialRef: "Library of Ruina - Urban Plague / Finger",
    keywords: ["urban plague", "plague", "tension", "index", "thumb", "追缉"]
  },
  {
    id: "clash",
    group: "都市 · 主线与城区",
    name: "三合拼点交锋！",
    mood: "月计拼点博弈 · 高速节奏与切分剑鸣",
    officialRef: "Library of Ruina - Keter Battle 1 / Roland",
    keywords: ["keter", "roland", "gone angels", "string theocracy", "battle", "clash", "拼点"]
  },
  {
    id: "sweeper",
    group: "都市 · 主线与城区",
    name: "03:13 深宵清道夫",
    mood: "深夜禁足清场 · 重低音心跳与金属警戒",
    officialRef: "Library of Ruina - Sweeper / Emergency1",
    keywords: ["sweeper", "night in the backstreets", "清道夫", "深宵"]
  },
  {
    id: "ending",
    group: "都市 · 主线与城区",
    name: "高墙之外的晨曦",
    mood: "终局尾声 · 阔朗弦乐与黎明钢琴",
    officialRef: "Mili - Children of the City / Poems of a Machine",
    keywords: ["children of the city", "poems of a machine", "between two worlds", "ending", "晨曦"]
  },

  // —— 脑叶公司总部篇（10首，贴合白班与一二三号警报升阶）——
  {
    id: "lab_neutral_1",
    group: "脑叶公司 · 总部收容",
    name: "管理白班 · Neutral 01",
    mood: "Day 1~4 常规工作 · 冷峻极简电钢与微弱荧光灯感",
    officialRef: "Lobotomy Corp - Neutral01 / Neutral02",
    keywords: ["neutral01", "neutral 01", "neutral1", "neutral 1", "neutral02", "neutral 02"]
  },
  {
    id: "lab_neutral_2",
    group: "脑叶公司 · 总部收容",
    name: "深层收容 · Neutral 03",
    mood: "Day 5~10 常规工作 · 中下层精密电子脉冲",
    officialRef: "Lobotomy Corp - Neutral03 / Neutral04",
    keywords: ["neutral03", "neutral 03", "neutral3", "neutral04", "neutral 04", "neutral4"]
  },
  {
    id: "lab_story",
    group: "脑叶公司 · 总部收容",
    name: "中枢备忘录 · Story & Angela",
    mood: "早会 / 部长对话 / 档案叙事 · 高冷古典键琴",
    officialRef: "Lobotomy Corp - Story1 / Story2 / Angela",
    keywords: ["angela", "story2", "story 2", "story3", "story 3", "story5"]
  },
  {
    id: "lab_sephirah_chill",
    group: "脑叶公司 · 总部收容",
    name: "安保部茶歇 · 下班钟前",
    mood: "巡检工单 / 茶水角小憩 · 柔和微醺键盘",
    officialRef: "Lobotomy Corp - Story4 / Chesed",
    keywords: ["story4", "story 4", "patrol", "coffee", "巡检", "茶歇"]
  },
  {
    id: "lab_first_warning",
    group: "脑叶公司 · 总部收容",
    name: "一号警报 · First Warning",
    mood: "初阶异想体出逃 / 黎明考验 · 经典急促警报脉冲",
    officialRef: "Lobotomy Corp - First Warning (Emergency1)",
    keywords: ["first warning", "first_warning", "emergency1", "emergency 1", "trumpet 1", "一号警报"]
  },
  {
    id: "lab_second_warning",
    group: "脑叶公司 · 总部收容",
    name: "二号警报 · Second Warning",
    mood: "WAW 级出逃 / 正午与黄昏考验 · 重拍电子摇滚",
    officialRef: "Lobotomy Corp - Second Warning (Emergency2)",
    keywords: ["second warning", "second_warning", "emergency2", "emergency 2", "trumpet 2", "二号警报"]
  },
  {
    id: "lab_third_warning",
    group: "脑叶公司 · 总部收容",
    name: "三号警报 · Third Warning",
    mood: "ALEPH 级白夜降临 / 第50日决战 · 末日丧钟咆哮",
    officialRef: "Lobotomy Corp - Third Warning (Emergency3)",
    keywords: ["third warning", "third_warning", "emergency3", "emergency 3", "trumpet 3", "三号警报"]
  },
  {
    id: "lab_core_alert",
    group: "脑叶公司 · 总部收容",
    name: "逆卡巴拉核心过载",
    mood: "设施熔毁危机 Lv.2+ · 不协和深井警笛",
    officialRef: "Lobotomy Corp - Hokma / Binah / Theme",
    keywords: ["binah", "hokma", "meltdown", "theme_0", "熔毁"]
  },
  {
    id: "lab_breach_boss",
    group: "脑叶公司 · 总部收容",
    name: "猩红死斗 · Red Mist",
    mood: "高危镇压BOSS战 · 重金属失真脉冲与弦切",
    officialRef: "Lobotomy Corp - Gebura Suppression / Red Mist",
    keywords: ["gebura", "red mist", "crimson", "suppression", "boss"]
  },
  {
    id: "lab_dawn_seed",
    group: "脑叶公司 · 总部收容",
    name: "光之种破晓 · Seed of Light",
    mood: "第50日凯旋真结局 · 壮阔光明交响变奏",
    officialRef: "Lobotomy Corp - Never Frozen Bottom Flows / Day 50",
    keywords: ["never frozen", "seed of light", "day 50", "clear", "光之种"]
  }
];

const TRACK_ALIASES = {
  lab_shift: "lab_neutral_1",
  lab_alarm: "lab_first_warning",
  night: "sweeper"
};

class OSTStore {
  constructor() {
    this.dbName = "urban_fracture_ost_db";
    this.storeName = "tracks";
    this.dbPromise = null;
  }

  open() {
    if (this.dbPromise) return this.dbPromise;
    if (!window.indexedDB) return Promise.resolve(null);
    this.dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(this.dbName, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName, { keyPath: "trackId" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  async getAll() {
    const db = await this.open();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, "readonly");
        const req = tx.objectStore(this.storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  async put(record) {
    const db = await this.open();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, "readwrite");
        tx.objectStore(this.storeName).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async remove(trackId) {
    const db = await this.open();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, "readwrite");
        tx.objectStore(this.storeName).delete(trackId);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  async clearAll() {
    const db = await this.open();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(this.storeName, "readwrite");
        tx.objectStore(this.storeName).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }
}

class UrbanAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.bgmBus = null;
    this.bgmGain = null;
    this.reverbSend = null;
    this.delaySend = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.muted = false;
    this.volume = 0.45;
    this.currentTheme = null;
    this.lockedTheme = null;
    this.loopTimer = null;
    this.step = 0;
    this.activeNodes = [];

    // 官方原曲音源池：trackId -> { sourceType: 'file'|'url', label: string, url: string, revoke?: boolean }
    this.customSources = {};
    this.store = new OSTStore();
    this.htmlAudio = null;
    this.activeFileTrackId = null;
    this.activeSourceMode = "synth"; // 'synth' | 'ost'
    this.onChangeListeners = new Set();

    try {
      const settings = JSON.parse(localStorage.getItem("urban_fracture_audio") || "{}");
      if (typeof settings.muted === "boolean") this.muted = settings.muted;
      if (typeof settings.volume === "number" && Number.isFinite(settings.volume)) {
        this.volume = Math.max(0, Math.min(1, settings.volume));
      }
      if (settings.urlBindings && typeof settings.urlBindings === "object") {
        Object.entries(settings.urlBindings).forEach(([tid, rec]) => {
          if (rec && rec.url) {
            this.customSources[tid] = { sourceType: "url", label: rec.label || "外链原曲", url: rec.url, revoke: false };
          }
        });
      }
    } catch {}

    this._hydrateSavedOst();
  }

  async _hydrateSavedOst() {
    try {
      const rows = await this.store.getAll();
      rows.forEach((row) => {
        if (row && row.trackId && row.blob) {
          const prev = this.customSources[row.trackId];
          if (prev?.revoke && prev.url) URL.revokeObjectURL(prev.url);
          const url = URL.createObjectURL(row.blob);
          this.customSources[row.trackId] = {
            sourceType: "file",
            label: row.fileName || "本地官方原曲",
            url,
            revoke: true
          };
        }
      });
      if (rows.length && this.currentTheme && this.customSources[this.currentTheme]) {
        this.setTheme(this.currentTheme, true);
      }
      this._emitChange();
    } catch {}
  }

  onChange(fn) {
    if (typeof fn === "function") this.onChangeListeners.add(fn);
  }

  _emitChange() {
    const info = this.getStatusSummary();
    this.onChangeListeners.forEach((fn) => {
      try { fn(info); } catch {}
    });
  }

  getStatusSummary() {
    const meta = this.getCurrentTrackMeta();
    const bound = this.customSources[meta.id];
    return {
      track: meta,
      locked: Boolean(this.lockedTheme),
      muted: this.muted,
      mode: bound ? "ost" : "synth",
      sourceLabel: bound ? bound.label : "多轨编曲合成"
    };
  }

  ensureContext() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();

        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.volume;
        this.master.connect(this.ctx.destination);

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 3.2;
        this.compressor.attack.value = 0.01;
        this.compressor.release.value = 0.18;
        this.compressor.connect(this.master);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.62;
        this.bgmGain.connect(this.compressor);

        this.bgmBus = this.ctx.createGain();
        this.bgmBus.gain.value = 0.9;
        this.bgmBus.connect(this.bgmGain);

        // 立体声空间大厅脉冲混响
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.34;
        const convolver = this.ctx.createConvolver();
        convolver.buffer = this._createReverbImpulse(2.1, 2.8);
        convolver.connect(this.bgmGain);
        this.reverbSend.connect(convolver);

        // 柔和 Ping-Pong 式延迟
        this.delaySend = this.ctx.createGain();
        this.delaySend.gain.value = 0.22;
        const delay = this.ctx.createDelay(1.0);
        delay.delayTime.value = 0.36;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.32;
        const delayFilter = this.ctx.createBiquadFilter();
        delayFilter.type = "lowpass";
        delayFilter.frequency.value = 1600;
        this.delaySend.connect(delay);
        delay.connect(delayFilter);
        delayFilter.connect(fb);
        fb.connect(delay);
        delayFilter.connect(this.bgmGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.72;
        this.sfxGain.connect(this.compressor);

        // 摇滚/战斗曲专用：电子管过载失真 + 音箱箱体滤波器（4x12 Cab LP）
        this.guitarBus = this.ctx.createGain();
        this.guitarBus.gain.value = 0.55;
        this.overdrive = this.ctx.createWaveShaper();
        this.overdrive.curve = this._createDistortionCurve(26);
        this.overdrive.oversample = "4x";
        const cabFilter = this.ctx.createBiquadFilter();
        cabFilter.type = "lowpass";
        cabFilter.frequency.value = 3400;
        cabFilter.Q.value = 0.9;
        this.guitarBus.connect(this.overdrive);
        this.overdrive.connect(cabFilter);
        cabFilter.connect(this.bgmGain);
        if (this.reverbSend) cabFilter.connect(this.reverbSend);

        this.noiseBuffer = this._createNoiseBuffer(1.5);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  _createDistortionCurve(amount = 24) {
    const k = amount;
    const n = 44100;
    const curve = new Float32Array(n);
    const deg = Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  _createNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _createReverbImpulse(duration, decay) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * duration);
    const impulse = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const chan = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        chan[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  unlock() {
    if (this.ensureContext()) {
      if (this.htmlAudio && this.htmlAudio.paused && !this.muted && this.activeFileTrackId) {
        this.htmlAudio.play().catch(() => {});
      } else if (!this.loopTimer && !this.activeFileTrackId && (this.lockedTheme || this.currentTheme)) {
        const t = this.lockedTheme || this.currentTheme;
        this.currentTheme = null;
        this.setTheme(t, true);
      }
    }
  }

  applyPreferences() {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.06);
    }
    if (this.htmlAudio) {
      this.htmlAudio.muted = this.muted;
      this.htmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.78));
    }
    try {
      const urlBindings = {};
      Object.entries(this.customSources).forEach(([tid, rec]) => {
        if (rec?.sourceType === "url") urlBindings[tid] = { label: rec.label, url: rec.url };
      });
      localStorage.setItem("urban_fracture_audio", JSON.stringify({
        muted: this.muted,
        volume: this.volume,
        urlBindings
      }));
    } catch {}
    this._emitChange();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.applyPreferences();
    if (!this.muted && this.htmlAudio && this.activeFileTrackId) {
      this.htmlAudio.play().catch(() => {});
    }
    return this.muted;
  }

  setVolume(val) {
    if (!Number.isFinite(val)) return;
    this.volume = Math.max(0, Math.min(1, val));
    this.applyPreferences();
  }

  lockTrack(trackId) {
    const resolved = trackId ? (TRACK_ALIASES[trackId] || trackId) : null;
    this.lockedTheme = resolved;
    if (resolved) this.setTheme(resolved, true);
    else this._emitChange();
  }

  getCurrentTrackMeta() {
    const rawId = this.lockedTheme || this.currentTheme || "title";
    const id = TRACK_ALIASES[rawId] || rawId;
    return window.UF.BGM_TRACKS.find((t) => t.id === id) || window.UF.BGM_TRACKS[0];
  }

  // 智能匹配并绑定玩家导入的本地官方原曲文件（存入 IndexedDB）
  async bindLocalOstFiles(fileList, explicitTrackId = null) {
    const files = Array.from(fileList || []).filter((f) => /\.(mp3|ogg|wav|flac|m4a|aac|webm)$/i.test(f.name));
    if (!files.length) return { matched: 0, total: 0, details: [] };

    const details = [];
    if (explicitTrackId && files[0]) {
      const f = files[0];
      await this._saveTrackBlob(explicitTrackId, f);
      details.push({ trackId: explicitTrackId, fileName: f.name });
      return { matched: 1, total: files.length, details };
    }

    const usedFiles = new Set();
    // 第一轮：按官方原曲关键词精准匹配
    for (const track of window.UF.BGM_TRACKS) {
      const hit = files.find((f) => {
        if (usedFiles.has(f)) return false;
        const low = f.name.toLowerCase();
        if (low.includes(track.id.toLowerCase())) return true;
        return (track.keywords || []).some((kw) => low.includes(kw.toLowerCase()));
      });
      if (hit) {
        usedFiles.add(hit);
        await this._saveTrackBlob(track.id, hit);
        details.push({ trackId: track.id, trackName: track.name, fileName: hit.name });
      }
    }

    if (this.currentTheme) this.setTheme(this.currentTheme, true);
    this._emitChange();
    return { matched: details.length, total: files.length, details };
  }

  async _saveTrackBlob(trackId, file) {
    const prev = this.customSources[trackId];
    if (prev?.revoke && prev.url) URL.revokeObjectURL(prev.url);
    const url = URL.createObjectURL(file);
    this.customSources[trackId] = {
      sourceType: "file",
      label: file.name,
      url,
      revoke: true
    };
    await this.store.put({ trackId, fileName: file.name, blob: file });
    if ((this.lockedTheme || this.currentTheme) === trackId) {
      this.setTheme(trackId, true);
    } else {
      this._emitChange();
    }
  }

  bindTrackUrl(trackId, url, label = "自定义原曲链接") {
    if (!trackId || !url) return;
    const prev = this.customSources[trackId];
    if (prev?.revoke && prev.url) URL.revokeObjectURL(prev.url);
    this.customSources[trackId] = { sourceType: "url", label, url, revoke: false };
    this.applyPreferences();
    if ((this.lockedTheme || this.currentTheme) === trackId) {
      this.setTheme(trackId, true);
    }
  }

  async unbindTrack(trackId) {
    const prev = this.customSources[trackId];
    if (prev?.revoke && prev.url) URL.revokeObjectURL(prev.url);
    delete this.customSources[trackId];
    await this.store.remove(trackId);
    this.applyPreferences();
    if ((this.lockedTheme || this.currentTheme) === trackId) {
      this.setTheme(trackId, true);
    }
  }

  async clearAllCustomOst() {
    Object.values(this.customSources).forEach((rec) => {
      if (rec?.revoke && rec.url) URL.revokeObjectURL(rec.url);
    });
    this.customSources = {};
    await this.store.clearAll();
    this.applyPreferences();
    if (this.currentTheme) this.setTheme(this.currentTheme, true);
  }

  stopBGM() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.activeNodes.forEach((n) => {
      try { n.stop(); } catch {}
    });
    this.activeNodes = [];
    if (this.htmlAudio) {
      try {
        this.htmlAudio.pause();
        this.htmlAudio.currentTime = 0;
      } catch {}
    }
    this.activeFileTrackId = null;
  }

  _registerNode(node) {
    this.activeNodes.push(node);
    node.onended = () => {
      const idx = this.activeNodes.indexOf(node);
      if (idx !== -1) this.activeNodes.splice(idx, 1);
      try { node.disconnect(); } catch {}
    };
  }

  // 音色 1：立式/电钢琴（基频+泛音+击弦瞬态）
  playPiano(freq, dur, gain = 0.14, { warm = 2200, reverb = true } = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    const out = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(warm, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, warm * 0.45), now + dur);

    out.gain.setValueAtTime(0.0001, now);
    out.gain.linearRampToValueAtTime(gain, now + 0.012);
    out.gain.exponentialRampToValueAtTime(gain * 0.36, now + dur * 0.35);
    out.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    out.connect(filter);
    filter.connect(this.bgmBus);
    if (reverb && this.reverbSend) filter.connect(this.reverbSend);
    if (this.delaySend) filter.connect(this.delaySend);

    [
      { mult: 1, type: "triangle", g: 0.72 },
      { mult: 2, type: "sine", g: 0.24 },
      { mult: 3, type: "sine", g: 0.08 }
    ].forEach((h) => {
      const osc = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.mult, now);
      hg.gain.value = h.g;
      osc.connect(hg);
      hg.connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.06);
      this._registerNode(osc);
    });
  }

  // 音色 2：八音盒 / 钢片琴
  playMusicBox(freq, dur = 0.85, gain = 0.1) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const h2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = "sine";
    h2.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    h2.frequency.setValueAtTime(freq * 4, now);
    const h2g = this.ctx.createGain();
    h2g.gain.setValueAtTime(0.16, now);
    h2g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(env);
    h2.connect(h2g);
    h2g.connect(env);
    env.connect(this.bgmBus);
    if (this.reverbSend) env.connect(this.reverbSend);

    osc.start(now);
    h2.start(now);
    osc.stop(now + dur + 0.04);
    h2.stop(now + 0.12);
    this._registerNode(osc);
    this._registerNode(h2);
  }

  // 音色 3：月亮计划式弦乐 / 大提琴 Pad（双失谐锯齿+呼吸低通）
  playPad(freqs, dur, gain = 0.065, cutoff = 1100) {
    if (!this.ctx || this.muted || this.ctx.state !== "running") return;
    const list = Array.isArray(freqs) ? freqs : [freqs];
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff * 0.55, now);
    filter.frequency.linearRampToValueAtTime(cutoff, now + dur * 0.4);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.65, now + dur);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + Math.min(0.45, dur * 0.35));
    env.gain.setValueAtTime(gain * 0.85, now + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    env.connect(filter);
    filter.connect(this.bgmBus);
    if (this.reverbSend) filter.connect(this.reverbSend);

    list.forEach((f) => {
      if (!f) return;
      [-6, 6].forEach((det) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(env);
        osc.start(now);
        osc.stop(now + dur + 0.06);
        this._registerNode(osc);
      });
    });
  }

  // 音色 4：厚实贝斯 / 工业合成脉冲
  playBass(freq, dur, { gain = 0.17, grit = false, cutoff = 420 } = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc1.type = "triangle";
    osc2.type = grit ? "sawtooth" : "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(grit ? freq * 2 : freq * 0.5, now);

    filter.type = "lowpass";
    filter.Q.value = grit ? 3.5 : 1.0;
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.38), now + dur);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(this.bgmBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.04);
    osc2.stop(now + dur + 0.04);
    this._registerNode(osc1);
    this._registerNode(osc2);
  }

  // 音色 5：警报脉冲 / 厚重铜管齐奏
  playAlertTone(freq, dur, gain = 0.09) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    [-7, 7].forEach((det) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(det, now);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(Math.min(4800, freq * 2.4), now);
      filter.Q.value = 1.9;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain * 0.65, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.bgmBus);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + dur + 0.04);
      this._registerNode(osc);
    });
  }

  // 音色 6：高燃失真电吉他 / 主音（Overdrive WaveShaper + 双失谐叠音）
  playDistortedLead(freq, dur, gain = 0.11, { octave = false } = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const targetBus = this.guitarBus || this.bgmBus;
    const now = this.ctx.currentTime;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.012);
    env.gain.setValueAtTime(gain * 0.85, now + dur * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    env.connect(targetBus);

    const layers = [
      { mult: 1, det: -8, type: "sawtooth", g: 0.55 },
      { mult: 1, det: 8, type: "sawtooth", g: 0.55 },
      { mult: 0.5, det: 0, type: "square", g: octave ? 0.38 : 0.2 }
    ];
    if (octave) layers.push({ mult: 2, det: 4, type: "sawtooth", g: 0.25 });

    layers.forEach((l) => {
      const osc = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      osc.type = l.type;
      osc.frequency.setValueAtTime(freq * l.mult, now);
      osc.detune.setValueAtTime(l.det, now);
      lg.gain.value = l.g;
      osc.connect(lg);
      lg.connect(env);
      osc.start(now);
      osc.stop(now + dur + 0.05);
      this._registerNode(osc);
    });
  }

  // 音色 7：脑叶警报重铜管齐奏（多音/五度强力和弦 Brass）
  playBrass(freqs, dur, gain = 0.085) {
    if (!this.ctx || this.muted || this.ctx.state !== "running") return;
    const list = Array.isArray(freqs) ? freqs : [freqs];
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.linearRampToValueAtTime(2400, now + Math.min(0.08, dur * 0.25));
    filter.frequency.exponentialRampToValueAtTime(980, now + dur);
    filter.Q.value = 1.6;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.032);
    env.gain.setValueAtTime(gain * 0.78, now + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    env.connect(filter);
    filter.connect(this.bgmBus);
    if (this.reverbSend) filter.connect(this.reverbSend);

    list.forEach((f) => {
      if (!f) return;
      [-9, 9].forEach((det) => {
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(det, now);
        osc.connect(env);
        osc.start(now);
        osc.stop(now + dur + 0.05);
        this._registerNode(osc);
      });
    });
  }

  // 音色 8：教堂末日丧钟 / 金属泛音钟
  playBell(freq, dur = 1.4, gain = 0.1) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    const partials = [
      { mult: 0.5, g: 0.55, d: dur },
      { mult: 1.0, g: 0.75, d: dur * 0.9 },
      { mult: 2.0, g: 0.36, d: dur * 0.65 },
      { mult: 2.41, g: 0.24, d: dur * 0.5 },
      { mult: 3.01, g: 0.16, d: dur * 0.35 }
    ];
    partials.forEach((p) => {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * p.mult, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain * p.g, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
      osc.connect(env);
      env.connect(this.bgmBus);
      if (this.reverbSend) env.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + p.d + 0.05);
      this._registerNode(osc);
    });
  }

  // 音色 9：高速脉冲琶音 / 拨弦副声部
  playArp(freq, dur, gain = 0.06, bright = false) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !freq) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    osc.type = bright ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(bright ? 3200 : 1900, now);
    flt.frequency.exponentialRampToValueAtTime(600, now + dur);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(flt);
    flt.connect(env);
    env.connect(this.bgmBus);
    if (this.delaySend) env.connect(this.delaySend);
    osc.start(now);
    osc.stop(now + dur + 0.03);
    this._registerNode(osc);
  }

  // 音色 10：强力实时乐队鼓组与机械钟表脉冲（支持单鼓或数组齐发）
  playPerc(kindInput, gain = 0.16) {
    if (!this.ctx || this.muted || this.ctx.state !== "running" || !kindInput) return;
    const kinds = Array.isArray(kindInput) ? kindInput : [kindInput];
    const now = this.ctx.currentTime;

    kinds.forEach((kind) => {
      if (!kind) return;
      if (kind === "kick") {
        // Sub-bass punch + click transient
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.13);
        env.gain.setValueAtTime(gain * 1.15, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.connect(env);
        env.connect(this.bgmBus);
        osc.start(now);
        osc.stop(now + 0.26);
        this._registerNode(osc);
      } else if (kind === "snare") {
        // 腔体共鸣 + 军鼓沙砾噪
        const body = this.ctx.createOscillator();
        const bodyEnv = this.ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(210, now);
        body.frequency.exponentialRampToValueAtTime(108, now + 0.08);
        bodyEnv.gain.setValueAtTime(gain * 0.52, now);
        bodyEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        body.connect(bodyEnv);
        bodyEnv.connect(this.bgmBus);
        body.start(now);
        body.stop(now + 0.13);
        this._registerNode(body);

        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 2150;
          bp.Q.value = 0.9;
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(gain * 0.72, now);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          src.connect(bp);
          bp.connect(env);
          env.connect(this.bgmBus);
          if (this.reverbSend) env.connect(this.reverbSend);
          src.start(now);
          src.stop(now + 0.18);
          this._registerNode(src);
        }
      } else if (kind === "tom") {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(86, now + 0.18);
        env.gain.setValueAtTime(gain * 0.85, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.connect(env);
        env.connect(this.bgmBus);
        if (this.reverbSend) env.connect(this.reverbSend);
        osc.start(now);
        osc.stop(now + 0.26);
        this._registerNode(osc);
      } else if (kind === "crash" && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 3900;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(gain * 0.55, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        src.connect(hp);
        hp.connect(env);
        env.connect(this.bgmBus);
        if (this.reverbSend) env.connect(this.reverbSend);
        src.start(now);
        src.stop(now + 0.9);
        this._registerNode(src);
      } else if ((kind === "hat" || kind === "openhat" || kind === "tick" || kind === "rim") && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = (kind === "tick" || kind === "rim") ? "bandpass" : "highpass";
        hp.frequency.value = kind === "tick" ? 3600 : (kind === "rim" ? 2400 : 6400);
        const dur = kind === "openhat" ? 0.22 : (kind === "tick" ? 0.032 : 0.065);
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(gain * (kind === "openhat" ? 0.32 : 0.26), now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(hp);
        hp.connect(env);
        env.connect(this.bgmBus);
        src.start(now);
        src.stop(now + dur + 0.02);
        this._registerNode(src);
      }
    });
  }

  _tryPlayCustomOst(trackId) {
    const rec = this.customSources[trackId];
    if (!rec || !rec.url) return false;
    try {
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio();
        this.htmlAudio.loop = true;
      }
      this.htmlAudio.src = rec.url;
      this.htmlAudio.muted = this.muted;
      this.htmlAudio.volume = Math.max(0, Math.min(1, this.volume * 0.78));
      this.activeFileTrackId = trackId;
      this.activeSourceMode = "ost";
      if (!this.muted) {
        this.htmlAudio.play().catch(() => {});
      }
      this._emitChange();
      return true;
    } catch {
      return false;
    }
  }

  setTheme(rawTheme, force = false) {
    let theme = TRACK_ALIASES[rawTheme] || rawTheme || "title";
    if (!force && this.lockedTheme) theme = this.lockedTheme;
    if (this.currentTheme === theme && (this.loopTimer || this.activeFileTrackId === theme)) return;

    this.currentTheme = theme;
    this.stopBGM();
    this.step = 0;

    // 优先检查玩家是否挂载了官方原曲
    if (this._tryPlayCustomOst(theme)) return;

    this.activeSourceMode = "synth";
    this._emitChange();
    if (!this.ensureContext()) return;

    // 工具音阶表（Hz）
    const N = {
      E1: 41.20, F1: 43.65, Fs1: 46.25, G1: 49.00, Ab1: 51.91, A1: 55.00, Bb1: 58.27, B1: 61.74,
      C2: 65.41, Cs2: 69.30, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Ab2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
      C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
      C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
      C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
      C6: 1046.50, D6: 1174.66, Eb6: 1244.51, E6: 1318.51
    };

    const scoreBook = {
      title: {
        stepMs: 420,
        leadInst: "piano",
        melody: [N.A4, 0, N.E5, N.D5, N.C5, 0, N.B4, N.A4, N.F4, 0, N.C5, N.B4, N.A4, 0, N.E4, 0,
                 N.A4, 0, N.E5, N.F5, N.E5, 0, N.D5, N.C5, N.B4, 0, N.G4, N.E4, N.A4, 0, 0, 0],
        bass:   [N.A2, 0, 0, 0, N.E3, 0, 0, 0, N.F2, 0, 0, 0, N.C3, 0, 0, 0,
                 N.D2, 0, 0, 0, N.A2, 0, 0, 0, N.E2, 0, 0, 0, N.A2, 0, 0, 0],
        chords: { 0: [N.A3, N.C4, N.E4], 8: [N.F3, N.A3, N.C4], 16: [N.D3, N.F3, N.A3], 24: [N.E3, N.G3, N.B3] },
        drums:  [0, 0, "hat", 0, 0, 0, "hat", 0]
      },
      day_t: {
        stepMs: 310,
        leadInst: "piano",
        melody: [N.E4, N.B4, N.G4, N.E4, N.C5, N.B4, N.E4, N.B4, N.G4, N.D5, N.C5, N.B4,
                 N.A4, N.E5, N.C5, N.A4, N.D5, N.C5, N.B4, N.Fs4, N.G4, N.A4, N.B4, 0],
        bass:   [N.E3, 0, 0, N.B2, 0, 0, N.C3, 0, 0, N.G2, 0, 0,
                 N.A2, 0, 0, N.E2, 0, 0, N.B2, 0, 0, N.E2, 0, 0],
        chords: { 0: [N.E3, N.G3, N.B3], 6: [N.C3, N.E3, N.G3], 12: [N.A2, N.C3, N.E3], 18: [N.B2, N.Fs3, N.A3] },
        drums:  ["tick", 0, "tick", "tick", 0, "tick"]
      },
      day_w: {
        stepMs: 360,
        leadInst: "piano",
        melody: [N.D4, 0, N.F4, N.Ab4, N.G4, 0, N.F4, 0, N.D4, N.Eb4, N.G4, 0, N.Cs4, 0, N.A3, 0],
        bass:   [N.D2, 0, N.D2, 0, N.G2, 0, N.F2, 0, N.Bb2, 0, N.G2, 0, N.A2, 0, N.A2, 0],
        chords: { 0: [N.D3, N.F3, N.Ab3], 8: [N.Bb2, N.D3, N.G3], 12: [N.A2, N.Cs3, N.E3] },
        gritBass: true,
        drums:  ["kick", 0, "tick", "hat", "kick", 0, "snare", 0]
      },
      day_k: {
        stepMs: 390,
        leadInst: "musicbox",
        melody: [N.E5, 0, N.B4, N.Cs5, 0, N.A4, N.E5, 0, N.Fs5, 0, N.D5, 0, N.Cs5, N.B4, N.A4, 0],
        bass:   [N.A2, 0, 0, N.E3, 0, 0, N.Fs2, 0, 0, N.D3, 0, 0, N.E2, 0, 0, 0],
        chords: { 0: [N.A3, N.Cs4, N.E4], 8: [N.Fs3, N.A3, N.D4] },
        drums:  [0, 0, 0, "hat", 0, 0, 0, "hat"]
      },
      day_u: {
        stepMs: 460,
        leadInst: "piano",
        melody: [N.C4, 0, N.G4, 0, N.Eb4, N.D4, N.C4, 0, N.Bb3, 0, N.F4, 0, N.Eb4, N.D4, N.C4, 0],
        bass:   [N.C2, 0, 0, 0, N.G2, 0, 0, 0, N.Ab2, 0, 0, 0, N.G2, 0, N.G2, 0],
        chords: { 0: [N.C3, N.Eb3, N.G3], 8: [N.Ab2, N.C3, N.Eb3], 12: [N.G2, N.B2, N.D3] },
        drums:  ["kick", 0, 0, 0, 0, 0, "hat", 0]
      },
      day_j: {
        stepMs: 260,
        leadInst: "piano",
        melody: [N.G4, N.Bb4, N.D5, 0, N.C5, N.Bb4, N.G4, 0, N.F4, N.Ab4, N.C5, 0, N.Bb4, N.A4, N.G4, 0],
        bass:   [N.G2, 0, N.B2, N.D3, N.F3, 0, N.D3, N.B2, N.C3, 0, N.Eb3, N.G3, N.D3, 0, N.Fs3, N.A2],
        chords: { 0: [N.G3, N.Bb3, N.F4], 8: [N.C3, N.Eb3, N.Bb3] },
        drums:  ["kick", "hat", "snare", "hat", "kick", "hat", "snare", "hat"]
      },
      tavern: {
        stepMs: 360,
        leadInst: "piano",
        melody: [N.E4, N.G4, N.B4, 0, N.A4, N.G4, N.E4, 0, N.D4, N.F4, N.A4, 0, N.G4, N.F4, N.D4, 0,
                 N.C4, N.E4, N.G4, N.B4, N.A4, 0, N.G4, 0, N.B4, N.A4, N.G4, N.Fs4, N.E4, 0, 0, 0],
        bass:   [N.A2, 0, N.E3, 0, N.A2, 0, N.G2, 0, N.D3, 0, N.A2, 0, N.D3, 0, N.G2, 0,
                 N.C3, 0, N.G2, 0, N.F2, 0, N.C3, 0, N.B2, 0, N.E2, 0, N.A2, 0, N.E2, 0],
        chords: { 0: [N.A3, N.C4, N.G4], 8: [N.D3, N.F3, N.C4], 16: [N.C3, N.E3, N.B3], 24: [N.E3, N.G3, N.B3] },
        drums:  ["kick", 0, "hat", "snare", 0, "hat", "kick", "hat"]
      },
      safehouse: {
        stepMs: 420,
        leadInst: "musicbox",
        melody: [N.G4, N.C5, N.E5, 0, N.D5, N.C5, N.A4, 0, N.F4, N.A4, N.C5, 0, N.B4, N.G4, N.E4, 0,
                 N.G4, N.C5, N.E5, N.G5, N.F5, N.E5, N.D5, 0, N.C5, N.B4, N.A4, N.B4, N.C5, 0, 0, 0],
        bass:   [N.C3, 0, 0, 0, N.A2, 0, 0, 0, N.F2, 0, 0, 0, N.G2, 0, 0, 0,
                 N.C3, 0, 0, 0, N.F2, 0, 0, 0, N.G2, 0, 0, 0, N.C3, 0, 0, 0],
        chords: { 0: [N.C4, N.E4, N.G4], 8: [N.F3, N.A3, N.C4], 16: [N.C4, N.E4, N.G4], 24: [N.G3, N.B3, N.D4] },
        drums:  []
      },
      tension: {
        stepMs: 220,
        leadInst: "alert",
        melody: [N.D4, 0, N.Eb4, 0, N.D4, 0, N.Bb4, N.A4, N.D4, 0, N.Eb4, 0, N.G4, N.Fs4, N.D4, 0],
        bass:   [N.D2, N.D2, 0, N.D2, N.Eb2, N.Eb2, 0, N.D2, N.D2, N.D2, 0, N.C2, N.Bb2, 0, N.A2, 0],
        chords: { 0: [N.D3, N.A3, N.Eb4], 8: [N.C3, N.G3, N.Bb3] },
        gritBass: true,
        drums:  ["kick", "tick", "snare", "tick", "kick", "kick", "snare", "hat"]
      },
      clash: {
        stepMs: 170,
        leadInst: "piano",
        melody: [N.E4, N.G4, N.B4, N.E5, N.D5, N.B4, N.C5, N.A4, N.B4, N.G4, N.A4, N.Fs4, N.G4, N.A4, N.B4, N.E5,
                 N.E5, N.Fs5, N.G5, N.E5, N.D5, N.C5, N.B4, N.A4, N.G4, N.B4, N.E5, N.Fs5, N.G5, N.Fs5, N.E5, 0],
        bass:   [N.E2, N.E2, N.B2, N.E2, N.C3, N.C3, N.G2, N.A2, N.G2, N.G2, N.D2, N.Fs2, N.E2, N.G2, N.B2, N.E3,
                 N.C3, N.C3, N.G2, N.C3, N.D3, N.D3, N.A2, N.B2, N.E2, N.B2, N.E3, N.D3, N.B2, N.A2, N.G2, N.Fs2],
        chords: { 0: [N.E3, N.B3, N.E4], 8: [N.G3, N.D4, N.B4], 16: [N.C3, N.G3, N.E4], 24: [N.B2, N.Fs3, N.D4] },
        gritBass: true,
        drums:  ["kick", "hat", "snare", "hat", "kick", "kick", "snare", "hat"]
      },
      sweeper: {
        stepMs: 280,
        leadInst: "alert",
        melody: [N.A3, 0, N.Bb3, 0, 0, N.E4, N.Eb4, 0, N.A3, 0, N.C4, 0, N.B3, 0, N.F3, 0],
        bass:   [N.A2, 0, N.A2, 0, N.Bb2, 0, N.A2, 0, N.F2, 0, N.F2, 0, N.E2, 0, N.E2, 0],
        chords: { 0: [N.A2, N.E3, N.Bb3], 8: [N.F2, N.C3, N.E3] },
        gritBass: true,
        drums:  ["kick", "tick", 0, "tick", "kick", "tick", "snare", "tick"]
      },
      ending: {
        stepMs: 420,
        leadInst: "piano",
        melody: [N.C5, 0, N.G4, N.E4, N.F4, N.G4, N.A4, 0, N.B4, N.C5, N.D5, 0, N.E5, 0, N.C5, 0,
                 N.F5, N.E5, N.D5, N.C5, N.D5, N.C5, N.B4, N.G4, N.A4, N.B4, N.C5, 0, N.G5, 0, 0, 0],
        bass:   [N.C3, 0, 0, N.G2, N.F2, 0, 0, N.C3, N.G2, 0, 0, N.D3, N.A2, 0, N.E3, 0,
                 N.F2, 0, 0, N.C3, N.G2, 0, 0, N.D3, N.F2, 0, N.G2, 0, N.C3, 0, 0, 0],
        chords: { 0: [N.C4, N.E4, N.G4], 8: [N.G3, N.B3, N.D4], 16: [N.F3, N.A3, N.C4], 24: [N.G3, N.C4, N.E4] },
        drums:  ["kick", 0, "hat", 0, "kick", 0, "snare", 0]
      },

      // —— 脑叶公司总部多轨交响摇滚版（64步双乐段 · 强战斗冲击） ——
      lab_neutral_1: {
        stepMs: 360,
        leadInst: "piano",
        melody: [
          N.E4, 0, N.B4, 0, N.G4, N.Fs4, N.E4, 0,   N.E4, 0, N.C5, 0, N.B4, N.A4, N.G4, 0,
          N.A4, 0, N.E4, N.G4, N.Fs4, 0, N.D4, 0,   N.E4, N.G4, N.B4, 0, N.A4, N.G4, N.Fs4, 0,
          N.G4, 0, N.D5, 0, N.C5, N.B4, N.A4, 0,    N.C5, 0, N.E5, 0, N.D5, N.C5, N.B4, 0,
          N.A4, N.B4, N.C5, 0, N.B4, N.A4, N.G4, N.Fs4, N.E4, 0, N.B3, 0, 0, 0, 0, 0
        ],
        arp: [
          N.B4, N.E5, N.G5, N.E5, N.B4, N.E5, N.G5, 0,  N.C5, N.E5, N.G5, N.E5, N.B4, N.E5, N.G5, 0,
          N.A4, N.C5, N.E5, N.C5, N.A4, N.D5, N.Fs5, 0, N.G4, N.B4, N.E5, N.B4, N.Fs4, N.B4, N.Eb5, 0,
          N.G4, N.B4, N.D5, N.B4, N.A4, N.D5, N.Fs5, 0, N.C5, N.E5, N.G5, N.E5, N.B4, N.D5, N.G5, 0,
          N.A4, N.C5, N.E5, N.C5, N.B4, N.Eb5, N.Fs5, 0, N.E4, N.G4, N.B4, N.E5, 0, 0, 0, 0
        ],
        bass: [
          N.E2, 0, 0, 0, N.E2, 0, N.B2, 0,  N.C2, 0, 0, 0, N.B2, 0, N.G2, 0,
          N.A1, 0, 0, 0, N.D2, 0, N.A2, 0,  N.E2, 0, 0, 0, N.B1, 0, N.Fs2, 0
        ],
        chords: {
          0: [N.E3, N.G3, N.B3], 8: [N.C3, N.E3, N.G3], 16: [N.A2, N.C3, N.E3], 24: [N.E3, N.G3, N.B3],
          32: [N.G3, N.B3, N.D4], 40: [N.C3, N.E3, N.G3], 48: [N.A2, N.C3, N.E3], 56: [N.E3, N.G3, N.B3]
        },
        drums: ["kick", 0, "tick", "hat", 0, "tick", "rim", "hat"]
      },
      lab_neutral_2: {
        stepMs: 285,
        leadInst: "piano",
        melody: [
          N.C5, 0, N.G4, N.Eb4, 0, N.D4, N.C4, 0,   N.Ab4, 0, N.G4, N.Eb4, N.F4, 0, N.D4, 0,
          N.C5, N.B4, N.G4, 0, N.Eb4, N.D4, N.C4, 0, N.G4, 0, N.F4, N.Eb4, N.D4, 0, 0, 0,
          N.Eb5, 0, N.C5, N.G4, N.Ab4, 0, N.G4, 0,  N.F4, N.G4, N.Ab4, N.Bb4, N.C5, 0, N.G4, 0,
          N.F5, N.Eb5, N.D5, N.C5, N.B4, N.C5, N.D5, 0, N.C5, 0, N.G4, 0, 0, 0, 0, 0
        ],
        arp: [
          N.G5, N.Eb5, N.C5, N.Eb5, N.G5, N.Eb5, N.C5, 0, N.Ab5, N.Eb5, N.C5, N.Eb5, N.G5, N.D5, N.B4, 0,
          N.G5, N.Eb5, N.C5, N.Eb5, N.F5, N.C5, N.Ab4, 0, N.G5, N.D5, N.B4, N.D5, N.G5, 0, 0, 0
        ],
        bass: [
          N.C2, 0, N.G2, 0, N.C2, 0, N.G2, 0,   N.Ab1, 0, N.Eb2, 0, N.G2, 0, N.D3, 0,
          N.C2, 0, N.G2, 0, N.F2, 0, N.C3, 0,   N.G2, 0, N.D2, 0, N.B2, 0, N.G2, 0
        ],
        chords: {
          0: [N.C3, N.Eb3, N.G3], 8: [N.Ab2, N.C3, N.Eb3], 16: [N.C3, N.G3, N.C4], 24: [N.G2, N.B2, N.D3],
          32: [N.Eb3, N.G3, N.Bb3], 40: [N.F2, N.Ab2, N.C3], 48: [N.D3, N.F3, N.Ab3], 56: [N.C3, N.Eb3, N.G3]
        },
        drums: ["kick", "tick", "hat", "tick", "snare", "tick", "hat", "rim"]
      },
      lab_story: {
        stepMs: 375,
        leadInst: "piano",
        melody: [
          N.D5, 0, N.A4, N.F4, N.G4, 0, N.E4, 0,    N.F4, N.A4, N.D5, 0, N.Cs5, 0, N.A4, 0,
          N.Bb4, 0, N.A4, N.G4, N.A4, 0, N.F4, 0,   N.G4, N.E4, N.D4, 0, N.A4, 0, 0, 0,
          N.F5, 0, N.E5, N.D5, N.C5, 0, N.A4, 0,    N.Bb4, N.D5, N.G5, 0, N.F5, 0, N.E5, 0,
          N.D5, N.C5, N.Bb4, N.A4, N.G4, N.A4, N.E4, 0, N.D4, 0, N.A3, 0, 0, 0, 0, 0
        ],
        arp: [
          N.A4, N.D5, N.F5, 0, N.G4, N.Cs5, N.E5, 0, N.F4, N.A4, N.D5, 0, N.E4, N.A4, N.Cs5, 0,
          N.G4, N.Bb4, N.D5, 0, N.F4, N.A4, N.D5, 0, N.E4, N.G4, N.Cs5, 0, N.D4, N.F4, N.A4, 0
        ],
        bass: [
          N.D2, 0, 0, 0, N.A1, 0, 0, 0,   N.Bb1, 0, 0, 0, N.A1, 0, 0, 0,
          N.G1, 0, 0, 0, N.D2, 0, 0, 0,   N.A1, 0, 0, 0, N.D2, 0, 0, 0
        ],
        chords: {
          0: [N.D3, N.F3, N.A3], 8: [N.Bb2, N.D3, N.F3], 16: [N.G2, N.Bb2, N.D3], 24: [N.A2, N.Cs3, N.E3],
          32: [N.D3, N.F3, N.C4], 40: [N.G2, N.Bb2, N.D3], 48: [N.A2, N.E3, N.A3], 56: [N.D3, N.F3, N.A3]
        },
        drums: [0, 0, 0, 0, "tick", 0, 0, 0]
      },
      lab_sephirah_chill: {
        stepMs: 360,
        leadInst: "piano",
        melody: [
          N.F4, N.A4, N.C5, 0, N.E5, N.D5, N.C5, 0,  N.G4, N.Bb4, N.D5, 0, N.C5, N.A4, N.F4, 0,
          N.D4, N.F4, N.A4, N.C5, N.Bb4, N.A4, N.G4, 0, N.A4, N.G4, N.F4, N.E4, N.F4, 0, 0, 0,
          N.A4, N.C5, N.F5, 0, N.E5, N.D5, N.C5, 0,  N.Bb4, N.D5, N.F5, 0, N.E5, N.C5, N.G4, 0,
          N.C5, N.Bb4, N.A4, N.G4, N.F4, N.E4, N.D4, 0, N.F4, 0, N.C4, 0, 0, 0, 0, 0
        ],
        arp: [N.C5, 0, N.E5, N.F5, N.A5, 0, N.G5, 0, N.Bb4, 0, N.D5, N.F5, N.E5, 0, N.C5, 0],
        bass: [
          N.F2, 0, N.C3, 0, N.A2, 0, N.E3, 0,   N.G2, 0, N.D3, 0, N.C3, 0, N.G2, 0,
          N.D2, 0, N.A2, 0, N.Bb2, 0, N.F2, 0,  N.C3, 0, N.G2, 0, N.F2, 0, N.C2, 0
        ],
        chords: {
          0: [N.F3, N.A3, N.E4], 8: [N.G3, N.Bb3, N.F4], 16: [N.D3, N.F3, N.C4], 24: [N.C3, N.E3, N.Bb3],
          32: [N.F3, N.A3, N.C4], 40: [N.Bb2, N.D3, N.F3], 48: [N.C3, N.E3, N.G3], 56: [N.F3, N.A3, N.C4]
        },
        drums: ["kick", 0, "hat", 0, "rim", "hat", "snare", "tick"]
      },
      lab_first_warning: {
        stepMs: 175,
        leadInst: "alert",
        brightArp: true,
        melody: [
          N.E4, N.G4, N.E4, 0, N.Bb4, 0, N.A4, N.G4,   N.E4, N.G4, N.E4, 0, N.B4, 0, N.Bb4, 0,
          N.E4, N.G4, N.B4, N.E5, N.Eb5, 0, N.B4, 0,   N.A4, N.G4, N.Fs4, N.G4, N.E4, 0, N.B3, 0,
          N.E5, N.G5, N.E5, 0, N.Bb5, 0, N.A5, N.G5,   N.E5, N.G5, N.E5, 0, N.B5, 0, N.Bb5, 0,
          N.C5, N.E5, N.G5, N.B5, N.A5, N.G5, N.Fs5, N.G5, N.E5, 0, N.B4, 0, N.E5, 0, 0, 0
        ],
        arp: [
          N.E5, N.B5, N.G5, N.B5, N.E5, N.B5, N.Bb5, N.B5, N.E5, N.B5, N.G5, N.B5, N.Eb5, N.B5, N.Fs5, N.B5
        ],
        bass: [
          N.E2, N.E2, 0, N.E2, N.Bb2, 0, N.A2, N.G2,  N.E2, N.E2, 0, N.E2, N.B2, 0, N.Bb2, N.A2,
          N.E2, N.E2, N.G2, N.B2, N.C3, 0, N.B2, 0,   N.A2, N.G2, N.Fs2, 0, N.E2, 0, N.B1, 0
        ],
        chords: {
          0: [N.E3, N.Bb3, N.E4], 8: [N.E3, N.B3, N.G4], 16: [N.C3, N.G3, N.Eb4], 24: [N.B2, N.Fs3, N.A3],
          32: [N.E3, N.Bb3, N.E4], 40: [N.E3, N.B3, N.G4], 48: [N.C3, N.G3, N.Eb4], 56: [N.B2, N.Fs3, N.B3]
        },
        brassChords: { 0: [N.E3, N.B3], 16: [N.C3, N.G3], 24: [N.B2, N.Fs3], 32: [N.E3, N.B3], 48: [N.C3, N.G3], 56: [N.B2, N.Fs3] },
        gritBass: true,
        drums: [
          ["kick", "crash"], "hat", "snare", "hat", "kick", "kick", ["snare", "rim"], "openhat",
          "kick", "hat", "snare", "hat", "kick", "tom", "snare", "hat"
        ]
      },
      lab_second_warning: {
        stepMs: 148,
        leadInst: "guitar",
        brightArp: true,
        melody: [
          N.D5, N.D5, N.F5, N.D5, N.Ab5, 0, N.G5, N.F5,   N.D5, N.C5, N.D5, N.F5, N.E5, 0, N.A4, 0,
          N.D5, N.F5, N.G5, N.Ab5, N.G5, N.F5, N.D5, 0,   N.C5, N.Bb4, N.A4, N.G4, N.A4, 0, N.D5, 0,
          N.A5, N.A5, N.Bb5, N.A5, N.G5, N.F5, N.E5, N.D5, N.F5, N.G5, N.A5, N.Bb5, N.A5, 0, N.Cs5, 0,
          N.D6, 0, N.C6, N.Bb5, N.A5, N.G5, N.F5, N.E5,   N.D5, N.F5, N.A5, N.D6, N.A5, 0, N.D5, 0
        ],
        arp: [
          N.D5, N.A5, N.F5, N.A5, N.Ab5, N.D5, N.F5, N.D5, N.C5, N.G5, N.E5, N.G5, N.A4, N.E5, N.Cs5, N.E5
        ],
        bass: [
          N.D2, N.D2, N.D3, N.D2, N.Ab2, N.Ab2, N.G2, N.F2,  N.D2, N.D2, N.C2, N.D2, N.A1, N.A1, N.E2, N.A2,
          N.Bb1, N.Bb1, N.F2, N.Bb2, N.C2, N.C2, N.G2, N.C3, N.A1, N.A1, N.G2, N.E2, N.D2, N.A2, N.D3, N.A2
        ],
        chords: {
          0: [N.D3, N.Ab3, N.F4], 8: [N.A2, N.E3, N.Cs4], 16: [N.Bb2, N.F3, N.D4], 24: [N.A2, N.E3, N.A3],
          32: [N.D3, N.F3, N.A3], 40: [N.Bb2, N.D3, N.F3], 48: [N.G2, N.Bb2, N.D3], 56: [N.A2, N.E3, N.A3]
        },
        brassChords: { 0: [N.D3, N.A3], 16: [N.Bb2, N.F3], 32: [N.D3, N.A3], 48: [N.G2, N.D3], 56: [N.A2, N.E3] },
        gritBass: true,
        drums: [
          ["kick", "crash"], "hat", "snare", "kick", "kick", "hat", "snare", "openhat",
          "kick", "hat", "snare", "kick", ["kick", "tom"], "tom", ["snare", "crash"], "hat"
        ]
      },
      lab_third_warning: {
        stepMs: 136,
        leadInst: "guitar",
        octaveLead: true,
        brightArp: true,
        melody: [
          N.C5, 0, N.Eb5, N.Fs5, N.G5, 0, N.Fs5, N.Eb5,   N.C5, N.B4, N.C5, N.Eb5, N.D5, 0, N.G4, 0,
          N.Ab5, 0, N.G5, N.Fs5, N.Eb5, N.D5, N.C5, N.B4,  N.C5, N.Eb5, N.G5, N.B5, N.C6, 0, N.G5, 0,
          N.C6, N.B5, N.C6, N.Eb6, N.D6, N.C6, N.B5, N.Ab5, N.G5, N.Fs5, N.G5, N.B5, N.C6, 0, N.G5, 0,
          N.Ab5, N.G5, N.Fs5, N.Eb5, N.D5, N.C5, N.B4, N.G4, N.C5, N.Eb5, N.G5, N.B5, N.C6, 0, 0, 0
        ],
        arp: [
          N.C5, N.G5, N.Eb5, N.G5, N.Fs5, N.C6, N.Eb5, N.C6, N.Ab5, N.Eb5, N.C5, N.Eb5, N.G5, N.D5, N.B4, N.D5
        ],
        bass: [
          N.C2, N.C2, N.G2, N.C2, N.Fs2, N.Fs2, N.G2, N.Eb2,  N.C2, N.C2, N.B1, N.C2, N.G1, N.G1, N.D2, N.G2,
          N.Ab1, N.Ab1, N.Eb2, N.Ab2, N.F1, N.F1, N.C2, N.F2, N.G1, N.G1, N.D2, N.G2, N.C2, N.G2, N.C3, N.G2
        ],
        chords: {
          0: [N.C3, N.Fs3, N.Eb4], 8: [N.G2, N.D3, N.B3], 16: [N.Ab2, N.Eb3, N.C4], 24: [N.G2, N.B2, N.G3],
          32: [N.C3, N.Eb3, N.G3], 40: [N.G2, N.B2, N.D3], 48: [N.Ab2, N.C3, N.Eb3], 56: [N.G2, N.D3, N.G3]
        },
        brassChords: { 0: [N.C3, N.G3], 16: [N.Ab2, N.Eb3], 32: [N.C3, N.G3], 48: [N.Ab2, N.Eb3], 56: [N.G2, N.D3] },
        bells: { 0: N.C4, 16: N.Ab3, 32: N.C4, 48: N.G3 },
        gritBass: true,
        drums: [
          ["kick", "crash"], "kick", "snare", "hat", "kick", ["kick", "tom"], "snare", "openhat",
          "kick", "kick", "snare", "tom", "kick", "snare", ["snare", "crash"], "hat"
        ]
      },
      lab_core_alert: {
        stepMs: 215,
        leadInst: "alert",
        melody: [
          N.Fs4, 0, N.C5, 0, N.B4, N.Fs4, 0, N.G4,   N.Fs4, 0, N.C5, N.B4, N.A4, 0, N.Fs4, 0,
          N.E4, 0, N.B4, 0, N.A4, N.G4, N.Fs4, 0,    N.G4, N.A4, N.B4, 0, N.Cs5, 0, N.Fs4, 0,
          N.Fs5, 0, N.E5, N.D5, N.Cs5, 0, N.B4, 0,   N.A4, N.B4, N.C5, N.B4, N.A4, N.G4, N.Fs4, 0,
          N.E4, N.G4, N.B4, N.E5, N.Eb5, 0, N.B4, 0, N.Fs4, 0, N.C4, 0, 0, 0, 0, 0
        ],
        arp: [N.Fs5, N.C5, N.E5, N.C5, N.B4, N.Fs5, N.D5, N.Fs5],
        bass: [
          N.Fs1, N.Fs1, 0, N.C2, N.B1, 0, N.Fs1, 0,  N.Fs1, N.Fs1, 0, N.G1, N.A1, 0, N.Fs1, 0
        ],
        chords: {
          0: [N.Fs3, N.C4, N.E4], 8: [N.B2, N.Fs3, N.D4], 16: [N.E3, N.G3, N.B3], 24: [N.Fs3, N.Cs4, N.E4],
          32: [N.Fs3, N.A3, N.Cs4], 48: [N.E3, N.B3, N.Eb4], 56: [N.Fs3, N.C4, N.E4]
        },
        brassChords: { 0: [N.Fs2, N.C3], 32: [N.Fs2, N.Cs3] },
        bells: { 0: N.Fs3, 32: N.Fs3 },
        gritBass: true,
        drums: ["kick", "tick", "rim", "snare", "kick", "tick", "snare", "openhat"]
      },
      lab_breach_boss: {
        stepMs: 142,
        leadInst: "guitar",
        octaveLead: true,
        brightArp: true,
        melody: [
          // A 段：猩红压迫斩击 Riff
          N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.F5, N.D5,   N.E5, N.C5, N.D5, N.B4, N.C5, N.B4, N.A4, N.E4,
          N.A4, N.C5, N.E5, N.A5, N.Bb5, N.A5, N.G5, N.F5,  N.E5, N.D5, N.C5, N.B4, N.A4, 0, N.E5, 0,
          // B 段：八度高燃反击 Solo + 悲壮弦啸
          N.A5, 0, N.G5, N.A5, N.C6, 0, N.B5, N.A5,         N.F5, 0, N.E5, N.F5, N.A5, 0, N.G5, 0,
          N.E5, N.F5, N.G5, N.B5, N.A5, N.G5, N.F5, N.E5,   N.D5, N.E5, N.F5, N.Ab5, N.A5, 0, N.E5, 0
        ],
        arp: [
          N.A5, N.E5, N.C5, N.E5, N.F5, N.C5, N.A4, N.C5,  N.G5, N.D5, N.B4, N.D5, N.E5, N.B4, N.Ab4, N.B4
        ],
        bass: [
          N.A1, N.A1, N.E2, N.A1, N.F1, N.F1, N.C2, N.F1,  N.G1, N.G1, N.D2, N.G1, N.E1, N.E1, N.B1, N.E2,
          N.A1, N.A1, N.E2, N.A1, N.Bb1, N.Bb1, N.F2, N.Bb1, N.C2, N.C2, N.G2, N.C2, N.E2, N.B1, N.E2, N.Ab2
        ],
        chords: {
          0: [N.A3, N.E4, N.A4], 8: [N.G3, N.D4, N.B4], 16: [N.A3, N.E4, N.A4], 24: [N.E3, N.Ab3, N.B3],
          32: [N.A3, N.C4, N.E4], 40: [N.F3, N.A3, N.C4], 48: [N.G3, N.B3, N.D4], 56: [N.E3, N.Ab3, N.E4]
        },
        brassChords: { 0: [N.A2, N.E3], 16: [N.A2, N.E3], 32: [N.A2, N.E3], 40: [N.F2, N.C3], 48: [N.G2, N.D3], 56: [N.E2, N.B2] },
        gritBass: true,
        drums: [
          ["kick", "crash"], "hat", "snare", "hat", "kick", "kick", "snare", "openhat",
          "kick", "hat", "snare", "kick", "kick", "tom", ["snare", "tom"], "hat"
        ]
      },
      lab_dawn_seed: {
        stepMs: 320,
        leadInst: "piano",
        melody: [
          N.G4, N.B4, N.D5, 0, N.G5, N.Fs5, N.D5, 0,    N.E5, N.D5, N.C5, N.B4, N.A4, N.B4, N.D5, 0,
          N.G4, N.B4, N.D5, N.G5, N.A5, N.G5, N.Fs5, N.D5, N.E5, N.Fs5, N.G5, 0, N.B5, 0, N.A5, 0,
          N.G5, 0, N.Fs5, N.D5, N.E5, 0, N.C5, 0,       N.D5, N.E5, N.G5, N.B5, N.A5, 0, N.Fs5, 0,
          N.G5, N.A5, N.B5, N.D6, N.C6, N.B5, N.A5, N.G5, N.G5, 0, N.D5, 0, N.G5, 0, 0, 0
        ],
        arp: [
          N.G5, N.B5, N.D6, N.B5, N.G5, N.D5, N.B4, N.D5, N.E5, N.G5, N.C6, N.G5, N.Fs5, N.A5, N.D6, N.A5
        ],
        bass: [
          N.G2, 0, N.D3, 0, N.B2, 0, N.Fs3, 0,   N.C3, 0, N.G2, 0, N.D3, 0, N.A2, 0,
          N.G2, 0, N.D3, 0, N.E2, 0, N.B2, 0,    N.C3, 0, N.D3, 0, N.G2, 0, N.D3, 0
        ],
        chords: {
          0: [N.G3, N.B3, N.D4], 8: [N.C3, N.E3, N.G3], 16: [N.G3, N.B3, N.D4], 24: [N.D3, N.Fs3, N.A3],
          32: [N.G3, N.B3, N.D4], 40: [N.C3, N.E3, N.G3], 48: [N.G3, N.B3, N.D4], 56: [N.D3, N.Fs3, N.A3]
        },
        bells: { 0: N.G4, 32: N.G5 },
        drums: [["kick", "crash"], 0, "hat", 0, "kick", 0, "snare", "hat", "kick", 0, "hat", 0, "kick", "tom", "snare", "openhat"]
      }
    };

    const cfg = scoreBook[theme] || scoreBook.title;
    const len = cfg.melody.length;

    // 主题切换平滑渐入包络，避免日常/警报/战斗之间跳曲突兀爆音
    if (this.bgmGain && this.ctx) {
      const t0 = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(t0);
      this.bgmGain.gain.setValueAtTime(0.03, t0);
      this.bgmGain.gain.linearRampToValueAtTime(0.62, t0 + 0.34);
    }

    const tick = () => {
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      const idx = this.step % len;
      const melFreq = cfg.melody[idx];
      const basFreq = cfg.bass[idx % cfg.bass.length];
      const arpFreq = cfg.arp && cfg.arp.length ? cfg.arp[this.step % cfg.arp.length] : 0;
      const chord = cfg.chords ? cfg.chords[idx] : null;
      const brass = cfg.brassChords ? cfg.brassChords[idx] : null;
      const bellFreq = cfg.bells ? cfg.bells[idx] : 0;
      const drum = cfg.drums && cfg.drums.length ? cfg.drums[this.step % cfg.drums.length] : null;
      const stepSec = cfg.stepMs / 1000;

      if (chord) {
        this.playPad(chord, stepSec * 7.8, 0.044, cfg.gritBass ? 1420 : 1020);
      }
      if (brass) {
        this.playBrass(brass, stepSec * 4.5, 0.075);
      }
      if (bellFreq > 0) {
        this.playBell(bellFreq, stepSec * 9.5, 0.095);
      }
      if (arpFreq > 0) {
        this.playArp(arpFreq, stepSec * 1.15, cfg.brightArp ? 0.048 : 0.036, Boolean(cfg.brightArp));
      }
      if (melFreq > 0) {
        if (cfg.leadInst === "musicbox") {
          this.playMusicBox(melFreq, stepSec * 2.2, 0.11);
        } else if (cfg.leadInst === "guitar") {
          this.playDistortedLead(melFreq, stepSec * 1.65, 0.105, { octave: Boolean(cfg.octaveLead) });
        } else if (cfg.leadInst === "alert") {
          this.playAlertTone(melFreq, stepSec * 1.5, 0.082);
          this.playPiano(melFreq, stepSec * 1.3, 0.055, { warm: 2100 });
        } else {
          this.playPiano(melFreq, stepSec * 2.1, 0.115, { warm: 2350 });
        }
      }
      if (basFreq > 0) {
        this.playBass(basFreq, stepSec * 1.85, { gain: 0.165, grit: Boolean(cfg.gritBass), cutoff: cfg.gritBass ? 620 : 350 });
      }
      if (drum) {
        this.playPerc(drum, cfg.gritBass ? 0.165 : 0.13);
      }
      this.step += 1;
    };

    tick();
    this.loopTimer = setInterval(tick, cfg.stepMs);
  }

  duckBgm(targetLevel = 0.34, holdMs = 360) {
    if (!this.bgmGain || !this.ctx || this.muted || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(targetLevel, now, 0.025);
    clearTimeout(this._duckTimer);
    this._duckTimer = setTimeout(() => {
      if (!this.bgmGain || !this.ctx) return;
      this.bgmGain.gain.setTargetAtTime(0.62, this.ctx.currentTime, 0.16);
    }, holdMs);
  }

  playSfx(sfx) {
    if (!this.ensureContext() || this.muted || this.ctx.state !== "running") return;
    const jitter = (pct = 0.04) => 1 + (Math.random() * 2 - 1) * pct;
    const beep = (freq, dur, { type = "triangle", gain = 0.11, delayMs = 0, cutoff = 2400, slideTo = 0, wet = false } = {}) => {
      setTimeout(() => {
        if (!this.ctx || this.muted || this.ctx.state !== "running") return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();
        const f0 = freq * jitter(0.035);
        const g0 = gain * jitter(0.08);
        osc.type = type;
        osc.frequency.setValueAtTime(f0, t);
        if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo * jitter(0.03)), t + dur);
        flt.type = "lowpass";
        flt.frequency.setValueAtTime(cutoff, t);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(g0, t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(flt);
        flt.connect(env);
        env.connect(this.sfxGain);
        if (wet && this.reverbSend) env.connect(this.reverbSend);
        osc.start(t);
        osc.stop(t + dur + 0.04);
        this._registerNode(osc);
      }, delayMs);
    };
    const burstNoise = (dur, { filterType = "bandpass", freq = 1800, freqEnd = 0, q = 1.5, gain = 0.12, delayMs = 0 } = {}) => {
      if (!this.noiseBuffer) return;
      setTimeout(() => {
        if (!this.ctx || this.muted || this.ctx.state !== "running") return;
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.playbackRate.value = jitter(0.07);
        const flt = this.ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(freq, t);
        if (freqEnd > 0) flt.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), t + dur);
        flt.Q.value = q;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(gain * jitter(0.08), t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(flt);
        flt.connect(env);
        env.connect(this.sfxGain);
        src.start(t);
        src.stop(t + dur + 0.03);
        this._registerNode(src);
      }, delayMs);
    };

    if (sfx === "click") {
      beep(740, 0.055, { type: "triangle", gain: 0.085, cutoff: 2100 });
    } else if (sfx === "page") {
      beep(340, 0.08, { type: "sine", gain: 0.075, cutoff: 1000 });
    } else if (sfx === "coin") {
      beep(987.77, 0.11, { type: "sine", gain: 0.11, cutoff: 3200, wet: true });
      beep(1318.51, 0.21, { type: "sine", gain: 0.11, delayMs: 72, cutoff: 3400, wet: true });
    } else if (sfx === "knowledge") {
      this.duckBgm(0.45, 320);
      beep(523.25, 0.18, { type: "triangle", gain: 0.1, cutoff: 2600, wet: true });
      beep(659.25, 0.22, { type: "triangle", gain: 0.1, delayMs: 90, cutoff: 2800, wet: true });
      beep(783.99, 0.30, { type: "sine", gain: 0.1, delayMs: 180, cutoff: 3000, wet: true });
    } else if (sfx === "danger") {
      this.duckBgm(0.32, 420);
      beep(138.59, 0.22, { type: "sawtooth", gain: 0.13, cutoff: 640 });
      beep(116.54, 0.28, { type: "sawtooth", gain: 0.13, delayMs: 135, cutoff: 520 });
    } else if (sfx === "heal") {
      beep(587.33, 0.14, { type: "sine", gain: 0.1, cutoff: 2600, wet: true });
      beep(880.0, 0.24, { type: "sine", gain: 0.1, delayMs: 85, cutoff: 3200, wet: true });
    } else if (sfx === "achievement") {
      this.duckBgm(0.34, 520);
      beep(783.99, 0.12, { type: "triangle", gain: 0.12, cutoff: 3200, wet: true });
      beep(1046.5, 0.15, { type: "sine", gain: 0.12, delayMs: 95, cutoff: 3600, wet: true });
      beep(1318.51, 0.28, { type: "sine", gain: 0.13, delayMs: 190, cutoff: 3800, wet: true });
    } else if (sfx === "slash") {
      burstNoise(0.11, { filterType: "bandpass", freq: 3400, freqEnd: 900, q: 1.4, gain: 0.15 });
      beep(540, 0.10, { type: "sawtooth", gain: 0.08, cutoff: 2200, slideTo: 180 });
    } else if (sfx === "parry") {
      beep(1480, 0.09, { type: "triangle", gain: 0.12, cutoff: 4200, wet: true });
      beep(2110, 0.18, { type: "sine", gain: 0.11, delayMs: 18, cutoff: 4800, wet: true });
      burstNoise(0.05, { filterType: "highpass", freq: 4200, gain: 0.08 });
    } else if (sfx === "crit") {
      this.duckBgm(0.28, 460);
      beep(125, 0.22, { type: "sine", gain: 0.18, cutoff: 480, slideTo: 42 });
      burstNoise(0.16, { filterType: "bandpass", freq: 2600, freqEnd: 520, q: 1.1, gain: 0.18 });
      beep(1680, 0.19, { type: "triangle", gain: 0.1, delayMs: 35, cutoff: 4400, slideTo: 740, wet: true });
    } else if (sfx === "shield") {
      beep(260, 0.14, { type: "triangle", gain: 0.12, cutoff: 900, slideTo: 390, wet: true });
      beep(420, 0.16, { type: "sine", gain: 0.08, delayMs: 30, cutoff: 1400 });
    } else if (sfx === "pulse") {
      beep(660, 0.09, { type: "sine", gain: 0.075, cutoff: 1800, wet: true });
    }
  }
}

window.UF.Audio = new UrbanAudioEngine();
window.UF.AudioEngine = window.UF.Audio;
