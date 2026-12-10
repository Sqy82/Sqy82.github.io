(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  if (!canvas || !canvas.getContext) {
    return;
  }

  var ctx = canvas.getContext("2d");
  var banks = window.WORD_BANKS || {
    transition: Array.isArray(window.WORD_BANK) ? window.WORD_BANK : []
  };
  var levelInfo = window.WORD_LEVELS || [
    { id: "primary", label: "小学基础词", short: "小学", hint: "" },
    { id: "junior", label: "初中词汇", short: "初中", hint: "" },
    { id: "senior", label: "高中词汇", short: "高中", hint: "" },
    { id: "transition", label: "四六级词汇", short: "四六级", hint: "" }
  ];
  var aliases = window.WORD_ALIASES || {};
  var wordGraph = window.WORD_GRAPH || {};
  if (!banks.transition || !banks.transition.length) {
    return;
  }

  var MAX_HP = 5;
  var STEP = 8;
  var FIRST_ENCOUNTER = 24;
  var NEXT_BASE = 40;
  var NEXT_RANDOM = 24;
  var STORAGE_BEST = "qingyun-best-v1";
  var STORAGE_CONTAINMENT = "qingyun-containment-v1";
  var STORAGE_AUTO = "qingyun-autosave-v1";
  var STORAGE_SLOTS = "qingyun-slots-v1";
  var STORAGE_DIFFICULTY = "qingyun-difficulty-v1";
  var STORAGE_INSIGHT = "qingyun-insight-v1";
  var PALETTE = ["#ff5d6c", "#ff4fd8", "#9b6cff", "#43e4ff"];
  var MILESTONES = [
    { at: 100, text: "一破 · 卧龙出山" },
    { at: 200, text: "二破 · 雷动九天" },
    { at: 300, text: "三破 · 星火燎原" },
    { at: 400, text: "四破 · 万剑归宗" },
    { at: 500, text: "五连 · 诛天灭地" }
  ];
  var TIME_QUOTES = [
    { text: "及时当勉励，岁月不待人。", from: "陶渊明" },
    { text: "日月忽其不淹兮，春与秋其代序。", from: "屈原《离骚》" },
    { text: "往者不可谏，来者犹可追。", from: "《论语》" },
    { text: "机不可失，时不再来。", from: "古语" },
    { text: "盛年不重来，一日难再晨。", from: "陶渊明" },
    { text: "一寸光阴一寸金，寸金难买寸光阴。", from: "古语" },
    { text: "少壮不努力，老大徒伤悲。", from: "《长歌行》" }
  ];
  var QUOTE_DURATION = 2000;
  var TOAST_DURATION = 2000;

  var dom = {
    shell: document.getElementById("gameShell"),
    hpPips: document.getElementById("hpPips"),
    killCount: document.getElementById("killCount"),
    distanceCount: document.getElementById("distanceCount"),
    bestCount: document.getElementById("bestCount"),
    difficultySelect: document.getElementById("difficultySelect"),
    comboBadge: document.getElementById("comboBadge"),
    scoreText: document.getElementById("scoreText"),
    levelText: document.getElementById("levelText"),
    levelFill: document.getElementById("levelFill"),
    collectText: document.getElementById("collectText"),
    nextReward: document.getElementById("nextReward"),
    containmentCount: document.getElementById("containmentCount"),
    helpBtn: document.getElementById("helpBtn"),
    resetBtn: document.getElementById("resetBtn"),
    containmentBtn: document.getElementById("containmentBtn"),
    insightBtn: document.getElementById("insightBtn"),
    insightCount: document.getElementById("insightCount"),
    saveBtn: document.getElementById("saveBtn"),
    audioBtn: document.getElementById("audioBtn"),
    volumeRange: document.getElementById("volumeRange"),
    gameTip: document.getElementById("gameTip"),
    timeQuote: document.getElementById("timeQuote"),
    targetStrip: document.getElementById("targetStrip"),
    answerForm: document.getElementById("answerForm"),
    answerInput: document.getElementById("answerInput"),
    fireBtn: document.getElementById("fireBtn"),
    bowBtn: document.getElementById("bowBtn"),
    lightningBtn: document.getElementById("lightningBtn"),
    meteorBtn: document.getElementById("meteorBtn"),
    swordBtn: document.getElementById("swordBtn"),
    hammerBtn: document.getElementById("hammerBtn"),
    axeBtn: document.getElementById("axeBtn"),
    railgunBtn: document.getElementById("railgunBtn"),
    sideBtn: document.getElementById("sideBtn"),
    advanceBtn: document.getElementById("advanceBtn"),
    milestone: document.getElementById("milestone"),
    toast: document.getElementById("gameToast"),
    flashRed: document.getElementById("flashRed"),
    startOverlay: document.getElementById("startOverlay"),
    startBtn: document.getElementById("startBtn"),
    continueBtn: document.getElementById("continueBtn"),
    openSaveFromStart: document.getElementById("openSaveFromStart"),
    containmentModal: document.getElementById("containmentModal"),
    containmentClose: document.getElementById("containmentClose"),
    containmentTab: document.getElementById("containmentTab"),
    insightTab: document.getElementById("insightTab"),
    containmentPanel: document.getElementById("containmentPanel"),
    insightPanel: document.getElementById("insightPanel"),
    containmentList: document.getElementById("containmentList"),
    containmentForm: document.getElementById("containmentForm"),
    containmentEn: document.getElementById("containmentEn"),
    containmentCn: document.getElementById("containmentCn"),
    containmentQuote: document.getElementById("containmentQuote"),
    clearContainment: document.getElementById("clearContainment"),
    helpModal: document.getElementById("helpModal"),
    helpClose: document.getElementById("helpClose"),
    saveModal: document.getElementById("saveModal"),
    saveClose: document.getElementById("saveClose"),
    saveSlots: document.getElementById("saveSlots"),
    autosaveText: document.getElementById("autosaveText"),
    continueFromSave: document.getElementById("continueFromSave"),
    difficultyPicker: document.getElementById("difficultyPicker"),
    difficultyHint: document.getElementById("difficultyHint"),
    difficultySelectStart: document.getElementById("difficultySelectStart"),
    loadStatus: document.getElementById("loadStatus"),
    openInsightFromStart: document.getElementById("openInsightFromStart"),
    insightTotal: document.getElementById("insightTotal"),
    insightDue: document.getElementById("insightDue"),
    insightAccuracy: document.getElementById("insightAccuracy"),
    insightList: document.getElementById("insightList"),
    insightReview: document.getElementById("insightReview"),
    insightLevel: document.getElementById("insightLevel"),
    insightWord: document.getElementById("insightWord"),
    insightMeaningHint: document.getElementById("insightMeaningHint"),
    insightForm: document.getElementById("insightForm"),
    insightInput: document.getElementById("insightInput"),
    insightFeedback: document.getElementById("insightFeedback"),
    insightGraph: document.getElementById("insightGraph"),
    insightNext: document.getElementById("insightNext"),
    insightStart: document.getElementById("insightStart"),
    dock: document.querySelector(".game-dock")
  };

  var state = {
    started: false,
    over: false,
    hp: MAX_HP,
    kills: 0,
    distance: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    xp: 0,
    level: 1,
    achievements: {},
    best: readNumber(STORAGE_BEST, 0),
    difficulty: readText(STORAGE_DIFFICULTY, "junior"),
    nextEncounter: FIRST_ENCOUNTER,
    weapon: "bow",
    side: "left",
    enemies: [],
    meteors: [],
    particles: [],
    attacks: [],
    deaths: [],
    containment: loadContainment(),
    milestoneIndex: 0,
    scroll: 0,
    shake: 0,
    time: 0,
    composing: false,
    answerStartedAt: 0,
    modalOpen: false,
    nextId: 1,
    flash: 0
  };

  var VW = 1;
  var VH = 1;
  var DPR = 1;
  var stars = [];
  var tipTimer = 0;
  var toastTimer = 0;
  var milestoneTimer = 0;
  var quoteTimer = 0;
  var autosaveTimer = 0;
  var quoteIndex = 0;
  var insightData = loadInsightData();
  var insightQueue = [];
  var insightIndex = 0;
  var insightStartedAt = 0;
  var insightComposing = false;
  var audio = new SynthAudio();
  var debug = new URLSearchParams(window.location.search).has("debug");

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function normalizeAnswer(value) {
    return String(value)
      .replace(/[\s，。！？、；：,.!?;:'"“”‘’（）()【】\[\]《》<>]/g, "")
      .replace(/[的地]$/, "")
      .toLowerCase();
  }

  function matchesMeaning(value, meaning) {
    var candidates = [meaning].concat(aliases[meaning] || []);
    return candidates.some(function (candidate) {
      var normalized = normalizeAnswer(candidate);
      return (
        normalized === value ||
        (value.length >= 2 &&
          (normalized.indexOf(value) >= 0 || value.indexOf(normalized) >= 0))
      );
    });
  }

  function readNumber(key, fallback) {
    try {
      var value = Number(window.localStorage.getItem(key));
      return Number.isFinite(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeNumber(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function readText(key, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      return value || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeText(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function currentBank() {
    return banks[state.difficulty] || banks.transition || [];
  }

  function applyLargeBanks() {
    var large = window.WORD_BANKS_LARGE || {};
    Object.keys(large).forEach(function (key) {
      if (Array.isArray(large[key]) && large[key].length) {
        banks[key] = large[key];
      }
    });
    var extra = window.WORD_GRAPH_EXTRA || {};
    Object.keys(extra).forEach(function (key) {
      if (!wordGraph[key]) wordGraph[key] = extra[key];
    });
    if (typeof updateDifficultyUI === "function") updateDifficultyUI();
  }

  function loadContainment() {
    try {
      var raw = window.localStorage.getItem(STORAGE_CONTAINMENT);
      var data = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(data)) return [];
      return data.filter(function (item) {
        return item && typeof item.en === "string" && Array.isArray(item.cn);
      });
    } catch (error) {
      return [];
    }
  }

  function saveContainment() {
    try {
      window.localStorage.setItem(
        STORAGE_CONTAINMENT,
        JSON.stringify(state.containment)
      );
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function serializeRun() {
    return {
      version: 1,
      savedAt: Date.now(),
      weapon: state.weapon,
      side: state.side,
      difficulty: state.difficulty,
      kills: state.kills,
      distance: state.distance,
      score: state.score,
      combo: state.combo,
      bestCombo: state.bestCombo,
      xp: state.xp,
      level: state.level,
      achievements: state.achievements,
      nextEncounter: state.nextEncounter,
      scroll: state.scroll,
      milestoneIndex: state.milestoneIndex,
      best: Math.max(state.best, state.kills),
      containment: state.containment.slice(),
      meteors: state.meteors.map(function (item) {
        return { en: item.en, side: item.side, color: item.color };
      }),
      enemies: state.enemies.map(function (enemy) {
        return {
          en: enemy.en,
          meanings: enemy.meanings.slice(),
          used: enemy.used.slice(),
          p: enemy.p,
          lane: enemy.lane,
          speed: enemy.speed,
          color: enemy.color,
          kind: enemy.kind
        };
      })
    };
  }

  function isValidSave(data) {
    return Boolean(
      data &&
        typeof data === "object" &&
        Array.isArray(data.enemies) &&
        typeof data.kills === "number" &&
        typeof data.distance === "number" &&
        data.enemies.every(function (enemy) {
          return (
            enemy &&
            typeof enemy.en === "string" &&
            Array.isArray(enemy.meanings) &&
            enemy.meanings.length
          );
        })
    );
  }

  function readSave(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return isValidSave(data) ? data : null;
    } catch (error) {
      return null;
    }
  }

  function writeSave(key, data) {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      return false;
    }
  }

  function readSlots() {
    try {
      var raw = window.localStorage.getItem(STORAGE_SLOTS);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (error) {
      return {};
    }
  }

  function writeSlots(slots) {
    return writeSave(STORAGE_SLOTS, slots);
  }

  function slotSummary(data) {
    if (!isValidSave(data)) return "空存档位";
    var date = data.savedAt ? new Date(data.savedAt) : null;
    var timeText =
      date && !isNaN(date.getTime())
        ? date.toLocaleString("zh-CN", {
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
          })
        : "未知时间";
    var names = { bow: "弓箭", lightning: "闪电", meteor: "陨石" };
    return (
      "击杀 " +
      data.kills +
      " · 里程 " +
      data.distance +
      " · " +
      (names[data.weapon] || "弓箭") +
      " · " +
      timeText
    );
  }

  function refreshContinueUI() {
    var auto = readSave(STORAGE_AUTO);
    if (auto) {
      dom.continueBtn.hidden = false;
      dom.continueBtn.textContent =
        "继续上次 · 击杀 " + auto.kills + " · 里程 " + auto.distance;
      dom.autosaveText.textContent = slotSummary(auto);
      dom.continueFromSave.disabled = false;
    } else {
      dom.continueBtn.hidden = true;
      dom.autosaveText.textContent = "暂无进度";
      dom.continueFromSave.disabled = true;
    }
  }

  function writeAutosave() {
    if (!state.started || state.over) return;
    var ok = writeSave(STORAGE_AUTO, serializeRun());
    if (ok) refreshContinueUI();
  }

  function scheduleAutosave() {
    if (!state.started) return;
    window.clearTimeout(autosaveTimer);
    autosaveTimer = window.setTimeout(writeAutosave, 280);
  }

  function loadRun(data, source) {
    if (!isValidSave(data)) {
      toast("这个存档无法读取", 2000);
      return false;
    }

    closeModals();
    state.started = true;
    state.over = false;
    state.hp = MAX_HP;
    state.kills = Math.max(0, Number(data.kills) || 0);
    state.distance = Math.max(0, Number(data.distance) || 0);
    state.score = Math.max(0, Number(data.score) || 0);
    state.combo = Math.max(0, Number(data.combo) || 0);
    state.bestCombo = Math.max(0, Number(data.bestCombo) || 0);
    state.xp = Math.max(0, Number(data.xp) || 0);
    state.level = Math.max(
      1,
      Number(data.level) || 1 + Math.floor(state.xp / 100)
    );
    state.achievements =
      data.achievements && typeof data.achievements === "object"
        ? data.achievements
        : {};
    state.nextEncounter =
      Number(data.nextEncounter) > state.distance
        ? Number(data.nextEncounter)
        : state.distance + NEXT_BASE;
    state.scroll = Number(data.scroll) || 0;
    state.milestoneIndex = Math.max(0, Number(data.milestoneIndex) || 0);
    state.best = Math.max(state.best, Number(data.best) || 0, state.kills);
    state.side = data.side === "right" ? "right" : "left";
    state.difficulty = banks[data.difficulty] ? data.difficulty : state.difficulty;
    state.weapon = ["bow", "lightning", "meteor", "sword", "hammer", "axe", "railgun"].indexOf(data.weapon) >= 0
      ? data.weapon
      : "bow";
    state.containment = Array.isArray(data.containment)
      ? data.containment.filter(function (item) {
          return item && typeof item.en === "string" && Array.isArray(item.cn);
        })
      : state.containment;
    state.meteors = Array.isArray(data.meteors)
      ? data.meteors.slice(0, 28).filter(function (item) {
          return item && typeof item.en === "string";
        })
      : [];

    var maxId = 1;
    state.enemies = data.enemies
      .filter(function (enemy) {
        return enemy && typeof enemy.en === "string" && Array.isArray(enemy.meanings);
      })
      .map(function (enemy) {
        var used = Array.isArray(enemy.used)
          ? enemy.used.filter(function (index) {
              return Number.isFinite(index) && index >= 0 && index < enemy.meanings.length;
            })
          : [];
        var id = maxId++;
        return {
          id: id,
          en: enemy.en,
          meanings: enemy.meanings.slice(),
          used: used,
          p: clamp(Number(enemy.p) || 0.1, 0, 0.96),
          lane: clamp(Number(enemy.lane) || 0, -0.3, 0.3),
          speed: clamp(Number(enemy.speed) || 0.008, 0.004, 0.02),
          color: typeof enemy.color === "string" ? enemy.color : "#ff5d6c",
          kind: ["slime", "box", "spike", "bug"].indexOf(enemy.kind) >= 0 ? enemy.kind : "slime",
          flash: 0,
          wobble: rand(0, Math.PI * 2),
          dead: false
        };
      });
    state.nextId = maxId + 1;
    state.particles = [];
    state.attacks = [];
    state.deaths = [];
    state.shake = 0;
    state.modalOpen = false;

    dom.startOverlay.hidden = true;
    dom.answerInput.disabled = false;
    setWeapon(state.weapon);
    updateHUD();
    updateTargets();
    updateDifficultyUI();
    renderContainment();
    refreshContinueUI();
    audio.start();
    setTip("已读取" + (source || "存档") + " · 继续前进");
    writeAutosave();
    if (window.matchMedia("(pointer: fine)").matches) {
      dom.answerInput.focus({ preventScroll: true });
    }
    return true;
  }

  function renderSaveSlots() {
    var slots = readSlots();
    dom.saveSlots.innerHTML = "";

    [1, 2, 3].forEach(function (index) {
      var data = slots[index];
      var card = document.createElement("div");
      card.className = "save-slot";

      var head = document.createElement("div");
      head.className = "save-slot-head";
      var title = document.createElement("strong");
      title.textContent = "存档位 " + index;
      var time = document.createElement("span");
      time.textContent = isValidSave(data) ? "已有进度" : "空";
      head.appendChild(title);
      head.appendChild(time);

      var text = document.createElement("p");
      text.className = "save-slot-text";
      text.textContent = slotSummary(data);

      var actions = document.createElement("div");
      actions.className = "save-slot-actions";

      var save = document.createElement("button");
      save.type = "button";
      save.className = "btn btn-ghost btn-small";
      save.textContent = "保存";
      save.disabled = !state.started;
      save.addEventListener("click", function () {
        saveToSlot(index);
      });

      var load = document.createElement("button");
      load.type = "button";
      load.className = "btn btn-primary btn-small";
      load.textContent = "读取";
      load.disabled = !isValidSave(data);
      load.addEventListener("click", function () {
        loadFromSlot(index);
      });

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-ghost btn-small";
      remove.textContent = "删除";
      remove.disabled = !isValidSave(data);
      remove.addEventListener("click", function () {
        deleteSlot(index);
      });

      actions.appendChild(save);
      actions.appendChild(load);
      actions.appendChild(remove);
      card.appendChild(head);
      card.appendChild(text);
      card.appendChild(actions);
      dom.saveSlots.appendChild(card);
    });
  }

  function saveToSlot(index) {
    if (!state.started) {
      toast("开始游戏后才能保存", 2000);
      return;
    }
    var slots = readSlots();
    slots[index] = serializeRun();
    if (writeSlots(slots)) {
      renderSaveSlots();
      refreshContinueUI();
      toast("已保存到存档位 " + index, 2000);
    } else {
      toast("保存失败：浏览器存储不可用", 2000);
    }
  }

  function loadFromSlot(index) {
    var data = readSlots()[index];
    if (loadRun(data, "存档位 " + index)) {
      toast("已读取存档位 " + index, 2000);
    }
  }

  function deleteSlot(index) {
    var slots = readSlots();
    delete slots[index];
    writeSlots(slots);
    renderSaveSlots();
    refreshContinueUI();
    toast("已删除存档位 " + index, 2000);
  }

  function openSaveModal() {
    state.modalOpen = true;
    dom.helpModal.hidden = true;
    dom.containmentModal.hidden = true;
    refreshContinueUI();
    renderSaveSlots();
    dom.saveModal.hidden = false;
    dom.saveClose.focus();
  }

  /* ---------- 洞悉：本地知识图谱 + 艾宾浩斯复习 ---------- */
  function loadInsightData() {
    try {
      var raw = window.localStorage.getItem(STORAGE_INSIGHT);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (error) {
      return {};
    }
  }

  function saveInsightData() {
    try {
      window.localStorage.setItem(STORAGE_INSIGHT, JSON.stringify(insightData));
    } catch (error) {
      /* 本地存储不可用时静默降级 */
    }
  }

  function insightRecords() {
    return Object.keys(insightData)
      .map(function (key) {
        return insightData[key];
      })
      .filter(function (record) {
        return record && record.en;
      });
  }

  function insightDueCount() {
    var now = Date.now();
    return insightRecords().filter(function (record) {
      return Number(record.nextReview) <= now;
    }).length;
  }

  function updateInsightBadge() {
    if (dom.insightCount) {
      dom.insightCount.textContent = String(insightDueCount());
    }
  }

  function recordInsight(en, level, correct, reactionMs, meanings) {
    if (!en) return;
    var key = (level || state.difficulty) + "|" + en;
    var now = Date.now();
    var record = insightData[key] || {
      en: en,
      level: level || state.difficulty,
      attempts: 0,
      correct: 0,
      wrong: 0,
      streak: 0,
      bestStreak: 0,
      ease: 2.4,
      interval: 0,
      lastSeen: 0,
      nextReview: 0,
      cn: []
    };

    if (meanings && meanings.length) record.cn = meanings.slice();
    record.attempts += 1;
    if (correct) {
      record.correct += 1;
      record.streak += 1;
      record.bestStreak = Math.max(record.bestStreak || 0, record.streak);
      if (reactionMs > 0 && reactionMs < 3500) {
        record.ease = Math.min(3.2, record.ease + 0.08);
      } else if (reactionMs > 9000) {
        record.ease = Math.max(1.3, record.ease - 0.08);
      }
      record.interval = record.interval
        ? Math.min(30 * 24 * 60 * 60 * 1000, record.interval * record.ease)
        : 10 * 60 * 1000;
    } else {
      record.wrong += 1;
      record.streak = 0;
      record.ease = Math.max(1.3, record.ease - 0.15);
      record.interval = 5 * 60 * 1000;
    }
    record.lastSeen = now;
    record.nextReview = now + record.interval;
    insightData[key] = record;
    saveInsightData();
    updateInsightBadge();
  }

  function formatNextReview(record) {
    if (!record.nextReview || record.nextReview <= Date.now()) return "现在";
    var date = new Date(record.nextReview);
    return date.toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function renderInsight() {
    var records = insightRecords().sort(function (a, b) {
      return (a.nextReview || 0) - (b.nextReview || 0);
    });
    var total = records.length;
    var correct = records.reduce(function (sum, record) {
      return sum + (record.correct || 0);
    }, 0);
    var attempts = records.reduce(function (sum, record) {
      return sum + (record.attempts || 0);
    }, 0);
    dom.insightTotal.textContent = String(total);
    dom.insightDue.textContent = String(insightDueCount());
    dom.insightAccuracy.textContent = attempts
      ? Math.round((correct / attempts) * 100) + "%"
      : "--";
    dom.insightList.innerHTML = "";
    dom.insightStart.disabled = total === 0;

    if (!total) {
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "还没有记忆记录。先打几只词兽，或把不会的词直接收容。";
      dom.insightList.appendChild(empty);
      return;
    }

    records.slice(0, 20).forEach(function (record) {
      var row = document.createElement("div");
      row.className = "insight-row";
      var title = document.createElement("strong");
      title.textContent = record.en;
      var meta = document.createElement("span");
      var info = getLevelInfo(record.level);
      var accuracy = record.attempts
        ? Math.round((record.correct / record.attempts) * 100)
        : 0;
      meta.textContent =
        info.short +
        " · 正确率 " +
        accuracy +
        "% · 下次 " +
        formatNextReview(record);
      if (record.nextReview <= Date.now()) meta.textContent += " · 待复习";
      row.appendChild(title);
      row.appendChild(meta);
      dom.insightList.appendChild(row);
    });
  }

  function openInsight() {
    state.modalOpen = true;
    dom.helpModal.hidden = true;
    dom.saveModal.hidden = true;
    dom.containmentPanel.hidden = true;
    dom.insightPanel.hidden = false;
    dom.containmentTab.classList.remove("active");
    dom.insightTab.classList.add("active");
    dom.insightReview.hidden = true;
    dom.insightStart.hidden = false;
    renderInsight();
    dom.containmentModal.hidden = false;
    dom.containmentClose.focus();
  }

  function insightMeanings(record) {
    if (record.cn && record.cn.length) return record.cn;
    var pool = banks[record.level] || [];
    var found = pool.filter(function (word) {
      return word.en === record.en;
    })[0];
    return found ? found.cn : [];
  }

  function renderInsightGraph(en) {
    dom.insightGraph.innerHTML = "";
    var graph = wordGraph[en];
    if (!graph) {
      var none = document.createElement("span");
      none.className = "graph-chip";
      none.textContent = "暂无图谱记录 · 先记住核心释义";
      dom.insightGraph.appendChild(none);
      return;
    }
    var map = document.createElement("div");
    map.className = "graph-map";
    var center = document.createElement("span");
    center.className = "graph-center";
    center.textContent = en;
    map.appendChild(center);
    var vertices = [
      ["词根", graph.root || "—"],
      ["同义", (graph.synonyms || [])[0] || "—"],
      ["反义", (graph.antonyms || [])[0] || "—"],
      ["场景", graph.scene || "—"],
      ["关联", (graph.related || [])[0] || "—"],
      ["记忆", graph.memory || "—"]
    ];
    vertices.forEach(function (vertex, index) {
      var node = document.createElement("span");
      node.className = "graph-vertex g" + (index + 1);
      node.textContent = vertex[0] + " · " + vertex[1];
      map.appendChild(node);
    });
    dom.insightGraph.appendChild(map);

    var items = [
      ["词根", graph.root],
      ["词缀", graph.affixes],
      ["同义词", (graph.synonyms || []).join(" / ")],
      ["反义词", (graph.antonyms || []).join(" / ")],
      ["场景", graph.scene],
      ["记忆法", graph.memory],
      ["关联词", (graph.related || []).join(" / ")]
    ];
    items.forEach(function (item) {
      var chip = document.createElement("span");
      chip.className = "graph-chip";
      var label = document.createElement("b");
      label.textContent = item[0] + " ";
      chip.appendChild(label);
      chip.appendChild(document.createTextNode(item[1] || "—"));
      dom.insightGraph.appendChild(chip);
    });
  }

  function renderInsightCard() {
    var record = insightQueue[insightIndex];
    if (!record) {
      dom.insightReview.hidden = true;
      dom.insightStart.hidden = false;
      dom.insightFeedback.textContent = "本轮复习完成。";
      renderInsight();
      return;
    }
    dom.insightReview.hidden = false;
    dom.insightStart.hidden = true;
    dom.insightLevel.textContent = getLevelInfo(record.level).label;
    dom.insightWord.textContent = record.en;
    dom.insightMeaningHint.textContent = "请回忆它的中文释义";
    dom.insightInput.value = "";
    dom.insightInput.disabled = false;
    dom.insightFeedback.textContent = "";
    dom.insightGraph.innerHTML = "";
    dom.insightNext.hidden = true;
    insightStartedAt = Date.now();
    dom.insightInput.focus();
  }

  function startInsightReview() {
    insightQueue = insightRecords().sort(function (a, b) {
      return (a.nextReview || 0) - (b.nextReview || 0);
    });
    if (!insightQueue.length) {
      toast("暂无复习记录", 2000);
      return;
    }
    insightIndex = 0;
    renderInsightCard();
  }

  function submitInsightReview() {
    var record = insightQueue[insightIndex];
    if (!record || dom.insightInput.disabled || insightComposing) return;
    var value = normalizeAnswer(dom.insightInput.value);
    if (!value) return;
    var meanings = insightMeanings(record);
    var correct = meanings.some(function (meaning) {
      return matchesMeaning(value, meaning);
    });
    recordInsight(
      record.en,
      record.level,
      correct,
      Date.now() - insightStartedAt,
      meanings
    );
    var latest = insightData[record.level + "|" + record.en] || record;
    dom.insightInput.disabled = true;
    dom.insightNext.hidden = false;
    dom.insightFeedback.textContent = correct
      ? "正确 · 下次复习 " + formatNextReview(latest)
      : "再记一次 · 正确答案：" + meanings.join(" / ");
    renderInsightGraph(record.en);
    updateInsightBadge();
  }

  function nextInsightReview() {
    insightIndex += 1;
    renderInsightCard();
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    VW = Math.max(320, rect.width || window.innerWidth);
    VH = Math.max(480, rect.height || window.innerHeight - 62);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(VW * DPR);
    canvas.height = Math.round(VH * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    stars = [];
    for (var i = 0; i < 80; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.55,
        size: rand(0.4, 1.8),
        phase: rand(0, Math.PI * 2)
      });
    }
  }

  function enemyBottom() {
    var dockTop = dom.dock ? dom.dock.offsetTop : VH - 190;
    return Math.max(VH * 0.5, Math.min(VH * 0.82, dockTop - 18));
  }

  function roadMetrics() {
    return {
      horizon: VH * 0.15,
      bottom: enemyBottom(),
      center: VW / 2
    };
  }

  function project(progress) {
    var m = roadMetrics();
    var t = Math.pow(clamp(progress, 0, 1), 1.45);
    return {
      t: t,
      y: lerp(m.horizon, m.bottom, t),
      half: lerp(VW * 0.045, VW * 0.43, t)
    };
  }

  function playerPoint() {
    var m = roadMetrics();
    return {
      x: state.side === "left" ? VW * 0.09 : VW * 0.91,
      y: m.bottom - 4
    };
  }

  function enemyPoint(enemy) {
    var m = roadMetrics();
    var p = project(enemy.p);
    return {
      x: m.center + enemy.lane * p.half * 0.82,
      y: p.y,
      t: p.t,
      size: 12 + p.t * 24
    };
  }

  function toast(message, duration) {
    dom.toast.textContent = message;
    dom.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      dom.toast.classList.remove("show");
    }, TOAST_DURATION);
  }

  function showTimeQuote(forcedText, forcedFrom) {
    var quote = forcedText
      ? { text: forcedText, from: forcedFrom || "" }
      : TIME_QUOTES[quoteIndex++ % TIME_QUOTES.length];
    var text = "「" + quote.text + "」" + (quote.from ? " —— " + quote.from : "");
    dom.timeQuote.textContent = text;
    if (dom.containmentQuote) dom.containmentQuote.textContent = text;
    dom.timeQuote.classList.add("show");
    if (dom.containmentQuote) dom.containmentQuote.classList.add("show");
    window.clearTimeout(quoteTimer);
    quoteTimer = window.setTimeout(function () {
      dom.timeQuote.classList.remove("show");
      if (dom.containmentQuote) dom.containmentQuote.classList.remove("show");
    }, QUOTE_DURATION);
  }

  function setTip(message) {
    dom.gameTip.textContent = message;
    window.clearTimeout(tipTimer);
    tipTimer = window.setTimeout(function () {
      if (state.started && !state.over) {
        dom.gameTip.textContent = "按 ↑ 前进 · 输入中文释义 · Enter 发射";
      }
    }, TOAST_DURATION);
  }

  function shake(amount) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    state.shake = Math.min(14, state.shake + amount);
  }

  function flashRed() {
    dom.flashRed.classList.remove("show");
    void dom.flashRed.offsetWidth;
    dom.flashRed.classList.add("show");
    window.setTimeout(function () {
      dom.flashRed.classList.remove("show");
    }, 520);
  }

  function updateHUD() {
    var pips = "";
    for (var i = 0; i < MAX_HP; i++) {
      pips += '<i class="' + (i < state.hp ? "" : "off") + '"></i>';
    }
    dom.hpPips.innerHTML = pips;
    dom.killCount.textContent = String(state.kills);
    dom.distanceCount.textContent = String(state.distance);
    dom.bestCount.textContent = String(Math.max(state.best, state.kills));
    dom.containmentCount.textContent = String(state.containment.length);
    updateMotivation();
  }

  function updateMotivation() {
    dom.comboBadge.textContent = "连击 ×" + state.combo;
    dom.comboBadge.classList.toggle("active", state.combo >= 3);
    dom.scoreText.textContent = "得分 " + state.score;
    dom.levelText.textContent = "词力 Lv." + state.level;
    dom.levelFill.style.width = (state.xp % 100) + "%";
    dom.collectText.textContent = "收藏 " + state.meteors.length + " 词";

    var next = "";
    if (state.bestCombo < 5) next = "下一奖励：连击 5";
    else if (state.kills < 10) next = "下一目标：击杀 10";
    else if (state.meteors.length < 10) next = "下一目标：图鉴 10 词";
    else if (state.kills < 50) next = "下一目标：击杀 50";
    else next = "下一目标：词力升级";
    dom.nextReward.textContent = next;
  }

  function breakCombo() {
    if (state.combo > 0) {
      state.combo = 0;
      updateHUD();
    }
  }

  function awardHit(isKill) {
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += (isKill ? 100 : 35) + state.combo * 10;
    state.xp += isKill ? 20 : 8;
    var nextLevel = 1 + Math.floor(state.xp / 100);
    if (nextLevel > state.level) {
      state.level = nextLevel;
      toast("词力升级 · Lv." + state.level, 2000);
      burst({ x: VW / 2, y: VH * 0.3 }, 24, "#9dff6a");
    }
    checkAchievements();
    updateHUD();
  }

  function unlockAchievement(key, label) {
    if (state.achievements[key]) return;
    state.achievements[key] = true;
    toast("成就解锁 · " + label, 2000);
    burst({ x: VW / 2, y: VH * 0.26 }, 16, "#ffd166");
  }

  function checkAchievements() {
    if (state.kills >= 1) unlockAchievement("first", "初斩");
    if (state.bestCombo >= 5) unlockAchievement("combo5", "五连击");
    if (state.bestCombo >= 10) unlockAchievement("combo10", "十连击");
    if (state.kills >= 20) unlockAchievement("kill20", "二十斩");
    if (state.kills >= 50) unlockAchievement("kill50", "五十斩");
    if (state.meteors.length >= 10) unlockAchievement("collect10", "图鉴十词");
  }

  function updateTargets() {
    dom.targetStrip.innerHTML = "";

    if (!state.started) {
      var idle = document.createElement("span");
      idle.className = "target-empty";
      idle.textContent = "点击「开始防线」，然后按 ↑ 寻找第一处词兽";
      dom.targetStrip.appendChild(idle);
      return;
    }

    if (!state.enemies.length) {
      var empty = document.createElement("span");
      empty.className = "target-empty";
      var remain = Math.max(0, state.nextEncounter - state.distance);
      empty.textContent =
        "道路清空 · 下一处裂隙还差 " + remain + " 格 · 按 ↑ 前进";
      dom.targetStrip.appendChild(empty);
      return;
    }

    state.enemies.forEach(function (enemy) {
      var tag = document.createElement("span");
      tag.className =
        "target-word" + (enemy.meanings.length > 1 ? " is-shield" : "");
      var name = document.createElement("b");
      name.textContent = enemy.en;
      tag.appendChild(name);
      var shield = document.createElement("span");
      if (enemy.meanings.length > 1) {
        var usedNames = enemy.used
          .map(function (index) {
            return enemy.meanings[index];
          })
          .join(" / ");
        shield.textContent =
          "已破 " +
          enemy.used.length +
          "/" +
          enemy.meanings.length +
          (usedNames ? " · " + usedNames : "");
      } else {
        shield.textContent = "普通";
      }
      tag.appendChild(shield);

      var shelter = document.createElement("button");
      shelter.type = "button";
      shelter.className = "target-shelter";
      shelter.textContent = "收容";
      shelter.setAttribute("data-enemy-id", String(enemy.id));
      shelter.setAttribute("aria-label", "直接把 " + enemy.en + " 放入收容所");
      tag.appendChild(shelter);
      dom.targetStrip.appendChild(tag);
    });
  }

  function availableWords() {
    var used = state.enemies.map(function (enemy) {
      return enemy.en;
    });
    return currentBank().filter(function (word) {
      return used.indexOf(word.en) < 0;
    });
  }

  function pickWord() {
    var pool = availableWords();
    if (!pool.length) pool = currentBank();
    var normal = pool.filter(function (word) {
      return word.cn.length === 1;
    });
    var shielded = pool.filter(function (word) {
      return word.cn.length > 1;
    });
    var allowShield = state.kills >= 3 && Math.random() < 0.38;
    var source = allowShield && shielded.length ? shielded : normal.length ? normal : pool;
    return pick(source);
  }

  function spawnWave() {
    var count = state.kills < 3 ? 1 : Math.random() < 0.3 ? 2 : 1;
    var first = true;

    for (var i = 0; i < count; i++) {
      var word = pickWord();
      var shielded = word.cn.length > 1;
      var enemy = {
        id: state.nextId++,
        en: word.en,
        meanings: word.cn.slice(),
        used: [],
        p: first ? 0.02 : 0.08,
        lane: count === 1 ? rand(-0.22, 0.22) : i % 2 ? 0.25 : -0.25,
        speed: shielded ? rand(0.0055, 0.008) : rand(0.0065, 0.01),
        color: shielded ? "#ff4fd8" : PALETTE[(state.nextId + i) % PALETTE.length],
        kind: ["slime", "box", "spike", "bug"][(state.nextId + i) % 4],
        flash: 0,
        wobble: rand(0, Math.PI * 2),
        dead: false
      };
      state.enemies.push(enemy);
      first = false;
    }

    setTip("前方出现词兽 · 输入对应的中文释义");
    toast("裂隙震动，词兽出现", 1500);
    updateTargets();
  }

  function advance() {
    if (!state.started || state.over || state.modalOpen) return;

    if (state.enemies.length) {
      toast("先清掉路上的词兽，再继续前进");
      shake(2);
      return;
    }

    state.distance += STEP;
    state.scroll += STEP;

    if (state.distance >= state.nextEncounter) {
      spawnWave();
      state.nextEncounter =
        state.distance + NEXT_BASE + Math.floor(Math.random() * NEXT_RANDOM);
    } else {
      var remain = state.nextEncounter - state.distance;
      toast("前行 " + STEP + " 格 · 距下一处裂隙 " + remain + " 格", 1300);
    }

    updateHUD();
    updateTargets();
    scheduleAutosave();
  }

  function currentTarget(value) {
    var best = null;
    state.enemies.forEach(function (enemy) {
      enemy.meanings.forEach(function (meaning, index) {
        if (enemy.used.indexOf(index) >= 0) return;
        if (!matchesMeaning(value, meaning)) return;
        if (!best || enemy.p > best.enemy.p) {
          best = { enemy: enemy, index: index };
        }
      });
    });
    return best;
  }

  function usedMeaningMatch(value) {
    return state.enemies.some(function (enemy) {
      return enemy.meanings.some(function (meaning, index) {
        return enemy.used.indexOf(index) >= 0 && matchesMeaning(value, meaning);
      });
    });
  }

  function submitAnswer() {
    if (!state.started || state.over || state.modalOpen || state.composing) {
      return;
    }

    var raw = dom.answerInput.value;
    if (!raw.trim()) return;
    var value = normalizeAnswer(raw);
    var reactionMs = state.answerStartedAt
      ? Date.now() - state.answerStartedAt
      : 0;
    state.answerStartedAt = 0;

    var target = currentTarget(value);
    if (target) {
      dom.answerInput.value = "";
      strike(target.enemy, target.index, reactionMs);
      return;
    }

    if (usedMeaningMatch(value)) {
      toast("这个释义已经击破过了，换另一个意思");
    } else {
      toast("未命中 · 可以试试近义词，标点不用管");
    }
    breakCombo();
    var nearest = null;
    state.enemies.forEach(function (enemy) {
      if (!nearest || enemy.p > nearest.p) nearest = enemy;
    });
    if (nearest) {
      recordInsight(nearest.en, state.difficulty, false, reactionMs, nearest.meanings);
    }
    shake(2);
  }

  function strike(enemy, meaningIndex, reactionMs) {
    var from = playerPoint();
    var to = enemyPoint(enemy);
    var durations = {
      bow: 0.28,
      lightning: 0.2,
      meteor: 0.5,
      sword: 0.32,
      hammer: 0.42,
      axe: 0.34,
      railgun: 0.22
    };
    var shakes = {
      bow: 3,
      lightning: 5,
      meteor: 9,
      sword: 4,
      hammer: 9,
      axe: 6,
      railgun: 5
    };
    state.attacks.push({
      type: state.weapon,
      from: from,
      to: to,
      t: 0,
      duration: durations[state.weapon] || 0.3,
      seed: Math.random() * 20
    });

    enemy.flash = 1;
    if (enemy.used.indexOf(meaningIndex) < 0) {
      enemy.used.push(meaningIndex);
    recordInsight(
      enemy.en,
      state.difficulty,
      true,
      reactionMs || 0,
      enemy.meanings
    );
    }
    shake(shakes[state.weapon] || 3);

    if (enemy.used.length >= enemy.meanings.length) {
      enemy.dead = true;
      state.kills += 1;
      state.best = Math.max(state.best, state.kills);
      writeNumber(STORAGE_BEST, state.best);
      addMeteor(enemy);
      addDeath(enemy, state.weapon, to);
      if (state.weapon === "lightning") {
        burst(to, 32, "#c9d4dc");
      } else if (state.weapon === "meteor") {
        burst(to, 34, "#ff8a3d");
        burst(to, 18, "#ffd166");
      } else if (state.weapon === "sword") {
        burst(to, 22, "#bff6ff");
      } else if (state.weapon === "hammer") {
        burst(to, 28, "#ffd166");
      } else if (state.weapon === "axe") {
        burst(to, 24, "#ff7a5c");
      } else if (state.weapon === "railgun") {
        burst(to, 26, "#7fd8ff");
      } else {
        burst(to, 16, "#ffd166");
      }
      shake(10);
      toast("「" + enemy.en + "」击破", 1200);
      state.enemies = state.enemies.filter(function (item) {
        return item !== enemy;
      });
      checkMilestones();
    } else {
      burst(to, 10, "#ff4fd8");
      toast(
        "护盾破碎 · " +
          enemy.en +
          " 还剩 " +
          (enemy.meanings.length - enemy.used.length) +
          " 层",
        1400
      );
    }

    awardHit(enemy.used.length >= enemy.meanings.length);
    updateHUD();
    updateTargets();
    scheduleAutosave();
  }

  function addDeath(enemy, weapon, point) {
    state.deaths.push({
      type:
        weapon === "bow"
          ? "arrow"
          : weapon === "lightning"
          ? "ash"
          : weapon === "meteor"
          ? "burn"
          : weapon === "sword"
          ? "slash"
          : weapon === "hammer"
          ? "crush"
          : weapon === "axe"
          ? "cleave"
          : "disintegrate",
      kind: enemy.kind || "slime",
      x: point.x,
      y: point.y,
      size: point.size,
      color: enemy.color,
      life: 1.5,
      max: 1.5,
      angle: rand(-0.5, 0.5)
    });
  }

  function addMeteor(enemy) {
    state.meteors.unshift({
      en: enemy.en,
      side: state.meteors.length % 2 === 0 ? -1 : 1,
      color: enemy.color
    });
    if (state.meteors.length > 28) state.meteors.pop();
  }

  function checkMilestones() {
    var milestone = MILESTONES[state.milestoneIndex];
    if (milestone && state.kills >= milestone.at) {
      showMilestone(milestone.text);
      state.milestoneIndex += 1;
    }
  }

  function showMilestone(text) {
    dom.milestone.textContent = text;
    dom.milestone.classList.remove("show");
    void dom.milestone.offsetWidth;
    dom.milestone.classList.add("show");
    window.clearTimeout(milestoneTimer);
    milestoneTimer = window.setTimeout(function () {
      dom.milestone.classList.remove("show");
    }, 1550);
    shake(11);
    burst(
      { x: VW / 2, y: VH * 0.25 },
      46,
      "#ffd166"
    );
  }

  function burst(point, count, color) {
    for (var i = 0; i < count; i++) {
      var angle = rand(0, Math.PI * 2);
      var speed = rand(40, 260);
      state.particles.push({
        x: point.x,
        y: point.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: rand(0.35, 0.9),
        max: 0.9,
        size: rand(1, 3.4),
        color: Math.random() < 0.25 ? "#ffffff" : color
      });
    }
  }

  function leak(enemy) {
    enemy.dead = true;
    state.enemies = state.enemies.filter(function (item) {
      return item !== enemy;
    });
    addContainment(enemy);
    recordInsight(enemy.en, state.difficulty, false, 0, enemy.meanings);
    shake(3);
    toast("「" + enemy.en + "」溜走了，已进入收容所 · 无敌，不扣血", 2200);
    breakCombo();
    updateHUD();
    updateTargets();
    scheduleAutosave();
  }

  function addContainment(enemy) {
    var exists = state.containment.some(function (item) {
      return item.en === enemy.en && item.cn.join("|") === enemy.meanings.join("|");
    });
    if (!exists) {
      state.containment.unshift({
        en: enemy.en,
        cn: enemy.meanings.slice()
      });
      saveContainment();
    }
  }

  function sendToShelter(enemy) {
    if (!enemy || !state.started || state.modalOpen) return;
    addContainment(enemy);
    recordInsight(enemy.en, state.difficulty, false, 0, enemy.meanings);
    state.enemies = state.enemies.filter(function (item) {
      return item !== enemy;
    });
    updateHUD();
    updateTargets();
    scheduleAutosave();
    toast("已直接收容「" + enemy.en + "」 · 不用等它走过来", 2000);
  }

  function renderContainment() {
    dom.containmentList.innerHTML = "";

    if (!state.containment.length) {
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "收容所目前是空的。漏掉的词会出现在这里。";
      dom.containmentList.appendChild(empty);
      return;
    }

    state.containment.forEach(function (item, index) {
      var row = document.createElement("div");
      row.className = "word-row";
      row.setAttribute("data-index", String(index));

      var en = document.createElement("span");
      en.className = "word-en";
      en.textContent = String(index + 1).padStart(2, "0") + " · " + item.en;

      var cn = document.createElement("span");
      cn.className = "word-cn";
      cn.textContent = item.cn.join(" / ");

      var actions = document.createElement("span");
      actions.className = "word-actions";

      var hit = document.createElement("button");
      hit.type = "button";
      hit.className = "word-hit";
      hit.textContent = "打击";
      hit.setAttribute("aria-label", "打击收容所单词 " + item.en);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "word-delete";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "删除 " + item.en);

      actions.appendChild(hit);
      actions.appendChild(remove);
      row.appendChild(en);
      row.appendChild(cn);
      row.appendChild(actions);
      dom.containmentList.appendChild(row);
    });
  }

  function openContainment() {
    state.modalOpen = true;
    dom.helpModal.hidden = true;
    dom.saveModal.hidden = true;
    dom.containmentPanel.hidden = false;
    dom.insightPanel.hidden = true;
    dom.containmentTab.classList.add("active");
    dom.insightTab.classList.remove("active");
    renderContainment();
    dom.containmentModal.hidden = false;
    dom.containmentClose.focus();
  }

  function openHelp() {
    state.modalOpen = true;
    dom.containmentModal.hidden = true;
    dom.saveModal.hidden = true;
    dom.helpModal.hidden = false;
    dom.helpClose.focus();
  }

  function closeModals() {
    state.modalOpen = false;
    dom.containmentModal.hidden = true;
    dom.helpModal.hidden = true;
    dom.saveModal.hidden = true;
    if (state.started && !dom.answerInput.disabled) {
      dom.answerInput.focus();
    }
  }

  function resetRun() {
    closeModals();
    state.over = false;
    state.started = false;
    state.hp = MAX_HP;
    state.kills = 0;
    state.distance = 0;
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.xp = 0;
    state.level = 1;
    state.achievements = {};
    state.nextEncounter = FIRST_ENCOUNTER;
    state.enemies = [];
    state.meteors = [];
    state.particles = [];
    state.attacks = [];
    state.deaths = [];
    state.milestoneIndex = 0;
    state.scroll = 0;
    state.shake = 0;
    state.flash = 0;
    state.modalOpen = false;
    dom.answerInput.value = "";
    dom.answerInput.disabled = false;
    updateHUD();
    updateTargets();
    toast("新的一局 · 主角满血无敌", 1500);
    startRun();
  }

  function startRun() {
    if (state.started || state.over) return;
    state.started = true;
    dom.startOverlay.hidden = true;
    dom.answerInput.disabled = false;
    audio.start();
    updateHUD();
    updateTargets();
    scheduleAutosave();
    setTip("按 ↑ 前进 · 第 24 格（3 次）触发第一处裂隙");
    if (window.matchMedia("(pointer: fine)").matches) {
      dom.answerInput.focus({ preventScroll: true });
    }
  }

  function setWeapon(weapon) {
    state.weapon = weapon;
    var buttons = {
      bow: dom.bowBtn,
      lightning: dom.lightningBtn,
      meteor: dom.meteorBtn,
      sword: dom.swordBtn,
      hammer: dom.hammerBtn,
      axe: dom.axeBtn,
      railgun: dom.railgunBtn
    };
    Object.keys(buttons).forEach(function (key) {
      buttons[key].classList.toggle("active", key === weapon);
      buttons[key].setAttribute("aria-pressed", String(key === weapon));
    });
    var names = {
      bow: "弓箭",
      lightning: "闪电",
      meteor: "陨石",
      sword: "仙剑",
      hammer: "流星锤",
      axe: "斧头",
      railgun: "电磁枪"
    };
    toast("切换武器：" + names[weapon], 1000);
    scheduleAutosave();
  }

  function getLevelInfo(id) {
    for (var i = 0; i < levelInfo.length; i++) {
      if (levelInfo[i].id === id) return levelInfo[i];
    }
    return levelInfo[1] || levelInfo[0];
  }

  function updateDifficultyUI() {
    var info = getLevelInfo(state.difficulty);
    if (dom.difficultySelect) dom.difficultySelect.value = state.difficulty;
    if (dom.difficultySelectStart) {
      dom.difficultySelectStart.value = state.difficulty;
    }
    if (dom.difficultyHint) {
      dom.difficultyHint.textContent =
        info.label + "：" + info.hint + " · " + currentBank().length + " 词";
    }
    if (dom.loadStatus) {
      dom.loadStatus.textContent =
        "词库已加载 · " + currentBank().length + " 词 · " + info.label;
      dom.loadStatus.classList.add("ready");
    }
    if (dom.difficultyPicker) {
      dom.difficultyPicker
        .querySelectorAll("[data-difficulty]")
        .forEach(function (button) {
          button.classList.toggle(
            "active",
            button.getAttribute("data-difficulty") === state.difficulty
          );
        });
    }
  }

  function setDifficulty(id) {
    if (!banks[id]) return;
    state.difficulty = id;
    writeText(STORAGE_DIFFICULTY, id);
    updateDifficultyUI();
    if (state.started) {
      toast("下一波切换为 " + getLevelInfo(id).label, 2000);
    }
  }

  function toggleSide() {
    state.side = state.side === "left" ? "right" : "left";
    toast(
      state.side === "left" ? "主角回到左侧" : "主角换到右侧",
      1000
    );
    scheduleAutosave();
  }

  function toggleAudio() {
    if (audio.playing) {
      audio.stop();
      dom.audioBtn.textContent = "♪ 开启";
      dom.audioBtn.setAttribute("aria-pressed", "false");
    } else {
      audio.start();
      dom.audioBtn.textContent = "♪ 音乐";
      dom.audioBtn.setAttribute("aria-pressed", "true");
    }
  }

  function updateEnemies(dt) {
    state.enemies.forEach(function (enemy) {
      if (enemy.dead) return;
      enemy.p += enemy.speed * dt;
      enemy.flash = Math.max(0, enemy.flash - dt * 4);
      enemy.wobble += dt * 1.4;
      if (enemy.p >= 0.97) {
        leak(enemy);
      }
    });
  }

  function updateParticles(dt) {
    state.particles.forEach(function (particle) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 90 * dt;
      particle.vx *= 0.985;
    });
    state.particles = state.particles.filter(function (particle) {
      return particle.life > 0;
    });

    state.attacks.forEach(function (attack) {
      attack.t += dt;
    });
    state.attacks = state.attacks.filter(function (attack) {
      return attack.t < attack.duration;
    });

    state.deaths.forEach(function (death) {
      death.life -= dt;
    });
    state.deaths = state.deaths.filter(function (death) {
      return death.life > 0;
    });
  }

  function drawStars(time) {
    ctx.save();
    stars.forEach(function (star) {
      var alpha = 0.25 + Math.sin(time * 0.0012 + star.phase) * 0.18;
      ctx.fillStyle = "rgba(120, 220, 255," + alpha.toFixed(3) + ")";
      ctx.fillRect(star.x * VW, star.y * VH, star.size, star.size);
    });
    ctx.restore();
  }

  function drawRoad(time) {
    var m = roadMetrics();
    var topHalf = VW * 0.035;
    var bottomHalf = VW * 0.47;
    var visualBottom = VH * 0.99;

    var haze = ctx.createRadialGradient(
      m.center,
      m.horizon,
      0,
      m.center,
      m.horizon,
      VW * 0.62
    );
    haze.addColorStop(0, "rgba(67, 228, 255, 0.13)");
    haze.addColorStop(0.38, "rgba(65, 110, 220, 0.05)");
    haze.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, VW, VH * 0.7);

    var road = ctx.createLinearGradient(0, m.horizon, 0, visualBottom);
    road.addColorStop(0, "rgba(20, 38, 58, 0.55)");
    road.addColorStop(0.5, "rgba(8, 20, 34, 0.8)");
    road.addColorStop(1, "rgba(3, 8, 14, 0.95)");
    ctx.fillStyle = road;
    ctx.beginPath();
    ctx.moveTo(m.center - topHalf, m.horizon);
    ctx.lineTo(m.center + topHalf, m.horizon);
    ctx.lineTo(m.center + bottomHalf, visualBottom);
    ctx.lineTo(m.center - bottomHalf, visualBottom);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(67, 228, 255, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.shadowColor = "rgba(67, 228, 255, 0.45)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(m.center - topHalf, m.horizon);
    ctx.lineTo(m.center - bottomHalf, visualBottom);
    ctx.moveTo(m.center + topHalf, m.horizon);
    ctx.lineTo(m.center + bottomHalf, visualBottom);
    ctx.stroke();
    ctx.shadowBlur = 0;

    var phase = (state.scroll * 0.012 + time * 0.00025) % 1;
    ctx.strokeStyle = "rgba(67, 228, 255, 0.13)";
    ctx.lineWidth = 1;
    for (var i = 0; i < 22; i++) {
      var t = ((i / 22 + phase) % 1);
      var y = lerp(m.horizon, visualBottom, Math.pow(t, 1.45));
      var half = lerp(topHalf, bottomHalf, t);
      ctx.beginPath();
      ctx.moveTo(m.center - half, y);
      ctx.lineTo(m.center + half, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.strokeStyle = "rgba(255, 79, 216, 0.42)";
    ctx.lineWidth = 1;
    ctx.setLineDash([10, 18]);
    ctx.beginPath();
    ctx.moveTo(m.center, m.horizon);
    ctx.lineTo(m.center, visualBottom);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "rgba(255, 79, 216, 0.16)";
    ctx.fillRect(m.center - 1, m.horizon, 2, visualBottom - m.horizon);
  }

  function drawMeteors() {
    var m = roadMetrics();
    state.meteors.forEach(function (meteor, index) {
      var progress = 0.12 + ((index * 0.028 + state.scroll * 0.006) % 0.72);
      var p = project(progress);
      var side = meteor.side;
      var x = m.center + side * (p.half * 0.98 + 30);
      var y = p.y;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side * 0.05);
      ctx.font =
        "700 " +
        Math.round(9 + p.t * 10) +
        'px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var width = ctx.measureText(meteor.en).width;
      var maxWidth = VW * 0.19;
      if (width > maxWidth) {
        ctx.scale(maxWidth / width, 1);
      }
      ctx.fillStyle = "rgba(3, 9, 16, 0.95)";
      ctx.fillText(meteor.en, 3, 3);
      ctx.fillText(meteor.en, 2, 2);
      ctx.fillStyle = meteor.color;
      ctx.globalAlpha = 0.85;
      ctx.shadowColor = meteor.color;
      ctx.shadowBlur = 10;
      ctx.fillText(meteor.en, 0, 0);
      ctx.globalAlpha = 1;
      ctx.restore();
    });
  }

  function roundRectPath(x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.arc(x + width - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + width, y + height - r);
    ctx.arc(x + width - r, y + height - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + height);
    ctx.arc(x + r, y + height - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    ctx.closePath();
  }

  function monsterPath(kind, size) {
    if (kind === "box") {
      roundRectPath(-size * 0.82, -size * 0.82, size * 1.64, size * 1.64, size * 0.28);
      return;
    }
    if (kind === "spike") {
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.05);
      ctx.lineTo(size * 0.92, size * 0.78);
      ctx.quadraticCurveTo(0, size * 1.05, -size * 0.92, size * 0.78);
      ctx.closePath();
      return;
    }
    if (kind === "bug") {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.9, 0, Math.PI * 2);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(-size, size * 0.58);
    ctx.bezierCurveTo(
      -size * 1.05,
      -size * 0.78,
      size * 1.05,
      -size * 0.78,
      size,
      size * 0.58
    );
    ctx.quadraticCurveTo(0, size * 1.04, -size, size * 0.58);
    ctx.closePath();
  }

  function drawMonsterBody(kind, size, color, alpha, flash) {
    ctx.save();
    ctx.globalAlpha = alpha;
    monsterPath(kind, size);
    ctx.fillStyle = flash ? "rgba(255,255,255,0.92)" : color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = "#07111c";
      ctx.beginPath();
      ctx.arc(-size * 0.28, -size * 0.05, size * 0.1, 0, Math.PI * 2);
      ctx.arc(size * 0.28, -size * 0.05, size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.beginPath();
      ctx.arc(-size * 0.25, -size * 0.09, size * 0.04, 0, Math.PI * 2);
      ctx.arc(size * 0.31, -size * 0.09, size * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEnemy(enemy) {
    var point = enemyPoint(enemy);
    var x = point.x;
    var y = point.y;
    var size = point.size;
    var remaining = enemy.meanings.length - enemy.used.length;
    var bob = Math.sin(enemy.wobble * 1.4) * 2.2;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(Math.sin(enemy.wobble) * 0.06);

    if (remaining > 0 && enemy.meanings.length > 1) {
      for (var ring = 0; ring < remaining; ring++) {
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          size + 7 + ring * 4,
          size * 0.78 + 7 + ring * 4,
          0,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = "rgba(255, 79, 216, 0.34)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    drawMonsterBody(enemy.kind, size, enemy.color, 0.92, enemy.flash > 0.4);

    if (enemy.kind === "box") {
      ctx.strokeStyle = enemy.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.82);
      ctx.lineTo(0, -size * 1.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -size * 1.2, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = enemy.color;
      ctx.fill();
    } else if (enemy.kind === "bug") {
      ctx.strokeStyle = enemy.color;
      ctx.lineWidth = 1.4;
      for (var leg = -1; leg <= 1; leg++) {
        ctx.beginPath();
        ctx.moveTo(-size * 0.6, size * 0.35 + leg * 3);
        ctx.lineTo(-size * 1.05, size * 0.58 + leg * 4);
        ctx.moveTo(size * 0.6, size * 0.35 + leg * 3);
        ctx.lineTo(size * 1.05, size * 0.58 + leg * 4);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-size * 0.3, -size * 0.7);
      ctx.lineTo(-size * 0.5, -size * 1.15);
      ctx.moveTo(size * 0.3, -size * 0.7);
      ctx.lineTo(size * 0.5, -size * 1.15);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.font =
      "700 " +
      Math.round(10 + point.t * 5) +
      'px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(232, 245, 255, 0.94)";
    ctx.shadowColor = enemy.color;
    ctx.shadowBlur = 10;
    ctx.fillText(enemy.en.toUpperCase(), x, y - size - 15);
    if (enemy.meanings.length > 1) {
      ctx.font = '600 9px "Cascadia Code", Consolas, monospace';
      ctx.fillStyle = "#ff9be8";
      ctx.fillText("SHIELD " + remaining, x, y + size + 17);
    }
    ctx.restore();
  }

  function drawDeaths() {
    state.deaths.forEach(function (death) {
      var alpha = clamp(death.life / death.max, 0, 1);
      ctx.save();
      ctx.translate(death.x, death.y);
      ctx.rotate(death.angle * (1 - alpha));

      if (death.type === "arrow") {
        drawMonsterBody(death.kind, death.size * 0.9, death.color, alpha * 0.55, false);
        ctx.save();
        ctx.rotate(-0.55);
        ctx.strokeStyle = "#ffd166";
        ctx.fillStyle = "#ffd166";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#ffd166";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-death.size * 1.35, -death.size * 0.95);
        ctx.lineTo(death.size * 0.22, -death.size * 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(death.size * 0.22, -death.size * 0.1);
        ctx.lineTo(death.size * 0.02, -death.size * 0.25);
        ctx.lineTo(death.size * 0.17, -death.size * 0.3);
        ctx.lineTo(death.size * 0.38, -death.size * 0.02);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-death.size * 1.35, -death.size * 0.95);
        ctx.lineTo(-death.size * 1.52, -death.size * 1.1);
        ctx.moveTo(-death.size * 1.35, -death.size * 0.95);
        ctx.lineTo(-death.size * 1.48, -death.size * 0.82);
        ctx.stroke();
        ctx.restore();
      } else if (death.type === "ash") {
        ctx.globalAlpha = alpha * 0.8;
        drawMonsterBody(death.kind, death.size * 0.85, "#9aa5ad", alpha * 0.6, false);
        ctx.fillStyle = "rgba(170, 180, 190, 0.55)";
        for (var i = 0; i < 6; i++) {
          var angle = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.arc(
            Math.cos(angle) * death.size * 1.2,
            Math.sin(angle) * death.size * 0.8,
            2 + (1 - alpha) * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else if (death.type === "slash") {
        drawMonsterBody(death.kind, death.size * 0.9, death.color, alpha * 0.6, false);
        ctx.strokeStyle = "rgba(190, 246, 255, " + (alpha * 0.95) + ")";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#7fe8ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(-death.size * 1.2, -death.size * 1.25);
        ctx.lineTo(death.size * 1.15, death.size * 1.1);
        ctx.moveTo(-death.size * 1.05, death.size * 0.8);
        ctx.lineTo(death.size * 0.9, -death.size * 1.0);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (death.type === "crush") {
        ctx.save();
        ctx.scale(1.15, 0.28);
        drawMonsterBody(death.kind, death.size, death.color, alpha * 0.7, false);
        ctx.restore();
        ctx.strokeStyle = "rgba(255, 209, 102, " + (alpha * 0.8) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, death.size * 0.55, death.size * 1.2, death.size * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (death.type === "cleave") {
        drawMonsterBody(death.kind, death.size * 0.9, death.color, alpha * 0.5, false);
        ctx.strokeStyle = "rgba(255, 122, 60, " + (alpha * 0.9) + ")";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -death.size * 1.3);
        ctx.lineTo(0, death.size * 1.3);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-death.size * 0.8, -death.size * 0.7);
        ctx.lineTo(death.size * 0.7, death.size * 0.75);
        ctx.stroke();
      } else if (death.type === "disintegrate") {
        ctx.globalAlpha = alpha * 0.65;
        drawMonsterBody(death.kind, death.size * 0.9, "#5abdf0", alpha * 0.5, false);
        ctx.strokeStyle = "rgba(120, 220, 255, " + (alpha * 0.8) + ")";
        ctx.lineWidth = 1;
        for (var cell = 0; cell < 10; cell++) {
          var cx = (cell % 5 - 2) * death.size * 0.4;
          var cy = (Math.floor(cell / 5) - 0.5) * death.size * 0.7;
          ctx.strokeRect(
            cx - death.size * 0.13,
            cy - death.size * 0.13,
            death.size * 0.26,
            death.size * 0.26
          );
        }
      } else {
        ctx.globalAlpha = alpha;
        drawMonsterBody(death.kind, death.size * 0.9, "#3b1c14", alpha * 0.9, false);
        ctx.strokeStyle = "rgba(255, 122, 45, " + (alpha * 0.9) + ")";
        ctx.lineWidth = 2;
        for (var flame = 0; flame < 4; flame++) {
          var fx = (flame - 1.5) * death.size * 0.45;
          ctx.beginPath();
          ctx.moveTo(fx - 4, death.size * 0.65);
          ctx.quadraticCurveTo(
            fx,
            -death.size * (0.5 + Math.sin(state.time * 0.01 + flame) * 0.2),
            fx + 4,
            death.size * 0.65
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    });
  }

  function drawPlayer(time) {
    var p = playerPoint();
    var bob = Math.sin(time * 0.004) * 2;

    ctx.save();
    ctx.translate(p.x, p.y + bob);

    var aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
    aura.addColorStop(0, "rgba(67, 228, 255, 0.28)");
    aura.addColorStop(1, "rgba(67, 228, 255, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(12, 6);
    ctx.lineTo(0, 18);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fillStyle = "rgba(6, 20, 30, 0.95)";
    ctx.fill();
    ctx.strokeStyle = "#43e4ff";
    ctx.lineWidth = 1.4;
    ctx.shadowColor = "#43e4ff";
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(0, -8, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.font = '600 9px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(67, 228, 255, 0.75)";
    ctx.fillText("YOU", 0, 34);
    ctx.restore();
  }

  function drawAttacks() {
    state.attacks.forEach(function (attack) {
      var t = clamp(attack.t / attack.duration, 0, 1);
      var x = lerp(attack.from.x, attack.to.x, t);
      var y = lerp(attack.from.y, attack.to.y, t);

      if (attack.type === "bow") {
        var trailStart = clamp(t - 0.24, 0, 1);
        var sx = lerp(attack.from.x, attack.to.x, trailStart);
        var sy = lerp(attack.from.y, attack.to.y, trailStart);
        var gradient = ctx.createLinearGradient(sx, sy, x, y);
        gradient.addColorStop(0, "rgba(255, 209, 102, 0)");
        gradient.addColorStop(0.6, "rgba(255, 200, 90, 0.5)");
        gradient.addColorStop(1, "rgba(255, 245, 200, 0.95)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(x, y);
        ctx.stroke();

        var angle = Math.atan2(attack.to.y - attack.from.y, attack.to.x - attack.from.x);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = "#ffe7a3";
        ctx.fillStyle = "#ffe7a3";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#ffd166";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(9, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.lineTo(6, -3.5);
        ctx.lineTo(6, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-19, -4);
        ctx.moveTo(-14, 0);
        ctx.lineTo(-19, 4);
        ctx.stroke();
        ctx.restore();
      } else if (attack.type === "lightning") {
        ctx.save();
        ctx.strokeStyle = "rgba(195, 246, 255, 0.98)";
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#52d7ff";
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.moveTo(attack.from.x, attack.from.y - 46);
        var segments = 8;
        for (var i = 1; i <= segments; i++) {
          var ratio = i / segments;
          var jitter = i === segments ? 0 : Math.sin(attack.seed + i * 2.3) * 16;
          ctx.lineTo(
            lerp(attack.from.x, attack.to.x, ratio) + jitter,
            lerp(attack.from.y - 46, attack.to.y, ratio) + jitter * 0.25
          );
        }
        ctx.stroke();
        ctx.strokeStyle = "rgba(82, 215, 255, 0.45)";
        ctx.lineWidth = 8;
        ctx.globalAlpha = 0.35;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(220, 250, 255, 0.95)";
        ctx.fill();
        ctx.restore();
      } else if (attack.type === "sword") {
        var swordX = lerp(attack.from.x, attack.to.x, t);
        var swordY =
          lerp(attack.from.y, attack.to.y, t) -
          Math.sin(t * Math.PI) * 54;
        var swordTail = clamp(t - 0.25, 0, 1);
        var stX = lerp(attack.from.x, attack.to.x, swordTail);
        var stY =
          lerp(attack.from.y, attack.to.y, swordTail) -
          Math.sin(swordTail * Math.PI) * 54;
        var swordTrail = ctx.createLinearGradient(stX, stY, swordX, swordY);
        swordTrail.addColorStop(0, "rgba(67, 228, 255, 0)");
        swordTrail.addColorStop(0.6, "rgba(120, 235, 255, 0.55)");
        swordTrail.addColorStop(1, "rgba(225, 255, 255, 0.95)");
        ctx.strokeStyle = swordTrail;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(stX, stY);
        ctx.lineTo(swordX, swordY);
        ctx.stroke();
        ctx.save();
        ctx.translate(swordX, swordY);
        ctx.rotate(t * Math.PI * 2.6 + attack.seed);
        ctx.fillStyle = "#dffcff";
        ctx.strokeStyle = "rgba(67, 228, 255, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#43e4ff";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(3, 10);
        ctx.lineTo(0, 15);
        ctx.lineTo(-3, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7de9ff";
        ctx.fillRect(-8, 8, 16, 2.5);
        ctx.fillRect(-1.5, 10, 3, 8);
        ctx.restore();
      } else if (attack.type === "hammer") {
        var hx = lerp(attack.from.x, attack.to.x, t);
        var hy = lerp(attack.from.y, attack.to.y, t);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 209, 102, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(attack.from.x, attack.from.y);
        var chainSegments = 7;
        for (var chain = 1; chain <= chainSegments; chain++) {
          var chainRatio = chain / chainSegments;
          ctx.lineTo(
            lerp(attack.from.x, hx, chainRatio) +
              Math.sin(chainRatio * 12 + attack.seed) * 5,
            lerp(attack.from.y, hy, chainRatio)
          );
        }
        ctx.stroke();
        ctx.translate(hx, hy);
        ctx.rotate(t * Math.PI * 5 + attack.seed);
        ctx.fillStyle = "#ffb84d";
        ctx.strokeStyle = "#fff0b0";
        ctx.shadowColor = "#ff9f2e";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (var spike = 0; spike < 8; spike++) {
          var spikeAngle = (Math.PI * 2 * spike) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(spikeAngle) * 13, Math.sin(spikeAngle) * 13);
          ctx.lineTo(Math.cos(spikeAngle) * 19, Math.sin(spikeAngle) * 19);
          ctx.stroke();
        }
        ctx.restore();
      } else if (attack.type === "axe") {
        var ax = lerp(attack.from.x, attack.to.x, t);
        var ay = lerp(attack.from.y, attack.to.y, t);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(t * Math.PI * 8 + attack.seed);
        ctx.fillStyle = "#ff8a5c";
        ctx.strokeStyle = "#ffe0c2";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#ff6b35";
        ctx.shadowBlur = 16;
        ctx.fillRect(-2.5, -1, 5, 26);
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.quadraticCurveTo(20, -18, 25, 2);
        ctx.quadraticCurveTo(15, 12, 0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (attack.type === "railgun") {
        ctx.save();
        ctx.strokeStyle = "rgba(120, 225, 255, 0.35)";
        ctx.lineWidth = 9;
        ctx.shadowColor = "#65d8ff";
        ctx.shadowBlur = 26;
        ctx.beginPath();
        ctx.moveTo(attack.from.x, attack.from.y - 12);
        ctx.lineTo(attack.to.x, attack.to.y);
        ctx.stroke();
        ctx.strokeStyle = "rgba(240, 255, 255, 0.95)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(attack.from.x, attack.from.y - 12);
        ctx.lineTo(attack.to.x, attack.to.y);
        ctx.stroke();
        for (var ring = 0; ring < 3; ring++) {
          ctx.beginPath();
          ctx.arc(
            lerp(attack.from.x, attack.to.x, 0.3 + ring * 0.22),
            lerp(attack.from.y - 12, attack.to.y, 0.3 + ring * 0.22),
            3 + ring * 2,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        ctx.restore();
      } else {
        var arcY = Math.min(attack.from.y, attack.to.y) - 70;
        var currentX = lerp(attack.from.x, attack.to.x, t);
        var currentY =
          (1 - t) * (1 - t) * attack.from.y +
          2 * (1 - t) * t * arcY +
          t * t * attack.to.y;
        ctx.save();
        var tail = clamp(t - 0.35, 0, 1);
        var tailX = lerp(attack.from.x, attack.to.x, tail);
        var tailY =
          (1 - tail) * (1 - tail) * attack.from.y +
          2 * (1 - tail) * tail * arcY +
          tail * tail * attack.to.y;
        var fire = ctx.createLinearGradient(tailX, tailY, currentX, currentY);
        fire.addColorStop(0, "rgba(255, 90, 30, 0)");
        fire.addColorStop(0.5, "rgba(255, 120, 40, 0.55)");
        fire.addColorStop(1, "rgba(255, 236, 160, 0.95)");
        ctx.strokeStyle = fire;
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();

        var rock = ctx.createRadialGradient(
          currentX - 3,
          currentY - 3,
          1,
          currentX,
          currentY,
          14
        );
        rock.addColorStop(0, "#fff1b0");
        rock.addColorStop(0.45, "#ff9a3d");
        rock.addColorStop(1, "#c9421f");
        ctx.fillStyle = rock;
        ctx.shadowColor = "#ff7a2d";
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(currentX, currentY, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2b1410";
        ctx.beginPath();
        ctx.arc(currentX + 2, currentY - 1, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
  }

  function drawParticles() {
    state.particles.forEach(function (particle) {
      var alpha = clamp(particle.life / particle.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function draw(time) {
    ctx.clearRect(0, 0, VW, VH);
    ctx.fillStyle = "#020409";
    ctx.fillRect(0, 0, VW, VH);

    var shakeX = state.shake ? (Math.random() * 2 - 1) * state.shake : 0;
    var shakeY = state.shake ? (Math.random() * 2 - 1) * state.shake : 0;
    if (state.shake > 0) {
      state.shake *= 0.86;
      if (state.shake < 0.25) state.shake = 0;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);
    drawStars(time);
    drawRoad(time);
    drawMeteors();

    state.enemies.slice().forEach(function (enemy) {
      drawEnemy(enemy);
    });

    drawPlayer(time);
    drawAttacks();
    drawParticles();
    drawDeaths();
    ctx.restore();
  }

  function loop(timestamp) {
    if (!state.lastTime) state.lastTime = timestamp;
    var dt = Math.min(0.05, (timestamp - state.lastTime) / 1000);
    state.lastTime = timestamp;
    state.time = timestamp;

    if (state.started && !state.over && !state.modalOpen) {
      updateEnemies(dt);
      updateParticles(dt);
    } else if (state.started && !state.over) {
      state.lastTime = timestamp;
    }

    draw(timestamp);
    window.requestAnimationFrame(loop);
  }

  /* ---------- 音频 ---------- */
  function SynthAudio() {
    this.ctx = null;
    this.master = null;
    this.noise = null;
    this.playing = false;
    this.timer = null;
    this.step = 0;
    this.volume = 0.45;
  }

  SynthAudio.prototype.init = function () {
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume * 0.5;
        var compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 18;
        compressor.ratio.value = 5;
        this.master.connect(compressor);
        compressor.connect(this.ctx.destination);

        var length = this.ctx.sampleRate;
        var buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        var data = buffer.getChannelData(0);
        for (var i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noise = buffer;
      } catch (error) {
        return false;
      }
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return true;
  };

  SynthAudio.prototype.start = function () {
    if (!this.init()) return;
    this.playing = true;
    if (!this.timer) {
      var self = this;
      this.timer = window.setInterval(function () {
        self.tick();
      }, 150);
    }
    this.tick();
  };

  SynthAudio.prototype.stop = function () {
    this.playing = false;
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  };

  SynthAudio.prototype.setVolume = function (value) {
    this.volume = clamp(value, 0, 1);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        this.volume * 0.5,
        this.ctx.currentTime,
        0.05
      );
    }
  };

  SynthAudio.prototype.tick = function () {
    if (!this.playing || !this.ctx) return;
    var index = this.step++;
    var time = this.ctx.currentTime + 0.03;
    try {
      if (index % 4 === 0) this.kick(time);
      if (index % 8 === 4) this.noiseHit(time, 0.1, 0.16, 1300);
      if (index % 2 === 0) this.noiseHit(time, 0.03, 0.055, 6200);
      if (index % 2 === 0) {
        var bassNotes = [55, 55, 49, 55, 65.41, 65.41, 49, 73.42];
        this.tone("sawtooth", bassNotes[(index >> 1) % bassNotes.length], time, 0.14, 0.055, 260);
      }
      if (state.kills > 10 && index % 2 === 1) {
        var arp = [440, 523.25, 659.25, 783.99, 659.25, 523.25];
        this.tone("triangle", arp[index % arp.length], time, 0.08, 0.022, 1800);
      }
    } catch (error) {
      /* 音频节点失败时不影响游戏 */
    }
  };

  SynthAudio.prototype.kick = function (time) {
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + 0.18);
  };

  SynthAudio.prototype.noiseHit = function (time, duration, volume, frequency) {
    if (!this.noise) return;
    var source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    var filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = frequency;
    var gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(time);
    source.stop(time + duration + 0.02);
  };

  SynthAudio.prototype.tone = function (type, frequency, time, duration, volume, cutoff) {
    var osc = this.ctx.createOscillator();
    var filter = this.ctx.createBiquadFilter();
    var gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, time);
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  };

  /* ---------- 事件 ---------- */
  dom.startBtn.addEventListener("click", startRun);
  dom.continueBtn.addEventListener("click", function () {
    var data = readSave(STORAGE_AUTO);
    if (data) loadRun(data, "自动存档");
  });
  dom.openSaveFromStart.addEventListener("click", openSaveModal);
  dom.insightBtn.addEventListener("click", openInsight);
  dom.openInsightFromStart.addEventListener("click", openInsight);
  dom.insightStart.addEventListener("click", startInsightReview);
  dom.insightNext.addEventListener("click", nextInsightReview);
  dom.insightForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitInsightReview();
  });
  dom.insightInput.addEventListener("compositionstart", function () {
    insightComposing = true;
  });
  dom.insightInput.addEventListener("compositionend", function () {
    insightComposing = false;
  });
  dom.insightInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && (insightComposing || event.isComposing)) {
      event.preventDefault();
    }
  });
  dom.continueFromSave.addEventListener("click", function () {
    var data = readSave(STORAGE_AUTO);
    if (data) loadRun(data, "自动存档");
  });
  dom.saveBtn.addEventListener("click", openSaveModal);
  dom.saveClose.addEventListener("click", closeModals);
  dom.saveModal.addEventListener("click", function (event) {
    if (event.target === dom.saveModal) closeModals();
  });
  dom.resetBtn.addEventListener("click", resetRun);
  dom.helpBtn.addEventListener("click", openHelp);
  dom.containmentBtn.addEventListener("click", openContainment);
  dom.containmentClose.addEventListener("click", closeModals);
  dom.containmentTab.addEventListener("click", function () {
    dom.containmentPanel.hidden = false;
    dom.insightPanel.hidden = true;
    dom.containmentTab.classList.add("active");
    dom.insightTab.classList.remove("active");
    renderContainment();
  });
  dom.insightTab.addEventListener("click", openInsight);
  dom.helpClose.addEventListener("click", closeModals);
  dom.containmentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var en = dom.containmentEn.value.trim();
    var raw = dom.containmentCn.value.trim();
    var meanings = raw
      .split(/[\/,，、;；]/)
      .map(function (item) {
        return item.trim();
      })
      .filter(function (item) {
        return item.length > 0;
      });

    if (!en || !meanings.length) {
      toast("英文单词和中文释义都要填写", 2000);
      return;
    }

    var duplicated = state.containment.some(function (item) {
      return (
        item.en.toLowerCase() === en.toLowerCase() &&
        item.cn.join("|") === meanings.join("|")
      );
    });
    if (duplicated) {
      toast("收容所里已经有这个词了", 2000);
      return;
    }

    state.containment.unshift({ en: en, cn: meanings });
    recordInsight(en, state.difficulty, false, 0, meanings);
    saveContainment();
    renderContainment();
    updateHUD();
    dom.containmentEn.value = "";
    dom.containmentCn.value = "";
    toast("已加入收容所 · 只复习，不能二次打击", 2000);
  });
  dom.containmentList.addEventListener("click", function (event) {
    var row = event.target.closest ? event.target.closest(".word-row") : null;
    if (!row) return;

    var remove = event.target.closest(".word-delete");
    if (remove) {
      event.stopPropagation();
      var index = Number(row.getAttribute("data-index"));
      if (!Number.isFinite(index) || !state.containment[index]) return;
      var removed = state.containment[index];
      state.containment.splice(index, 1);
      saveContainment();
      renderContainment();
      updateHUD();
      toast("已移除「" + removed.en + "」", 1800);
      return;
    }

    row.classList.remove("hit");
    void row.offsetWidth;
    row.classList.add("hit");
    window.setTimeout(function () {
      row.classList.remove("hit");
    }, 320);
    showTimeQuote();
    toast("收容所单词默认无敌 · 只能删除", 2000);
  });
  dom.clearContainment.addEventListener("click", function () {
    if (!window.confirm("确定清空收容所记录吗？")) return;
    state.containment = [];
    saveContainment();
    renderContainment();
    updateHUD();
    toast("收容所已清空", 1200);
  });
  dom.containmentModal.addEventListener("click", function (event) {
    if (event.target === dom.containmentModal) closeModals();
  });
  dom.helpModal.addEventListener("click", function (event) {
    if (event.target === dom.helpModal) closeModals();
  });

  dom.advanceBtn.addEventListener("click", advance);
  dom.sideBtn.addEventListener("click", toggleSide);
  dom.difficultyPicker.addEventListener("click", function (event) {
    var button = event.target.closest
      ? event.target.closest("[data-difficulty]")
      : null;
    if (button) setDifficulty(button.getAttribute("data-difficulty"));
  });
  dom.difficultySelect.addEventListener("change", function () {
    setDifficulty(dom.difficultySelect.value);
  });
  dom.difficultySelectStart.addEventListener("change", function () {
    setDifficulty(dom.difficultySelectStart.value);
  });
  dom.bowBtn.addEventListener("click", function () {
    setWeapon("bow");
  });
  dom.lightningBtn.addEventListener("click", function () {
    setWeapon("lightning");
  });
  dom.meteorBtn.addEventListener("click", function () {
    setWeapon("meteor");
  });
  dom.swordBtn.addEventListener("click", function () {
    setWeapon("sword");
  });
  dom.hammerBtn.addEventListener("click", function () {
    setWeapon("hammer");
  });
  dom.axeBtn.addEventListener("click", function () {
    setWeapon("axe");
  });
  dom.railgunBtn.addEventListener("click", function () {
    setWeapon("railgun");
  });
  dom.answerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitAnswer();
  });
  dom.targetStrip.addEventListener("click", function (event) {
    var button = event.target.closest
      ? event.target.closest(".target-shelter")
      : null;
    if (!button) return;
    var id = Number(button.getAttribute("data-enemy-id"));
    var enemy = null;
    state.enemies.forEach(function (item) {
      if (item.id === id) enemy = item;
    });
    if (enemy) sendToShelter(enemy);
  });
  dom.answerInput.addEventListener("compositionstart", function () {
    state.composing = true;
  });
  dom.answerInput.addEventListener("compositionend", function () {
    state.composing = false;
  });
  dom.answerInput.addEventListener("input", function () {
    if (!dom.answerInput.value) {
      state.answerStartedAt = 0;
    } else if (!state.answerStartedAt) {
      state.answerStartedAt = Date.now();
    }
  });
  dom.answerInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && (state.composing || event.isComposing)) {
      event.preventDefault();
    }
  });
  dom.audioBtn.addEventListener("click", toggleAudio);
  dom.volumeRange.addEventListener("input", function () {
    audio.setVolume(Number(dom.volumeRange.value) / 100);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (state.modalOpen) closeModals();
      return;
    }

    if (state.modalOpen) return;

    if (event.key === "ArrowUp") {
      event.preventDefault();
      advance();
      return;
    }

    var active = document.activeElement;
    var typing = active === dom.answerInput;

    if (event.key === "1" && !state.composing) {
      event.preventDefault();
      setWeapon("bow");
      return;
    }
    if (event.key === "2" && !state.composing) {
      event.preventDefault();
      setWeapon("lightning");
      return;
    }
    if (event.key === "3" && !state.composing) {
      event.preventDefault();
      setWeapon("meteor");
      return;
    }
    if (event.key === "4" && !state.composing) {
      event.preventDefault();
      setWeapon("sword");
      return;
    }
    if (event.key === "5" && !state.composing) {
      event.preventDefault();
      setWeapon("hammer");
      return;
    }
    if (event.key === "6" && !state.composing) {
      event.preventDefault();
      setWeapon("axe");
      return;
    }
    if (event.key === "7" && !state.composing) {
      event.preventDefault();
      setWeapon("railgun");
      return;
    }

    if (typing) return;

    if (event.key.toLowerCase() === "b") toggleSide();

    if (debug && event.key.toLowerCase() === "k") {
      state.kills += 10;
      state.best = Math.max(state.best, state.kills);
      writeNumber(STORAGE_BEST, state.best);
      checkMilestones();
      updateHUD();
      toast("DEBUG · +10 KILLS", 900);
    }
  });

  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", function () {
    window.setTimeout(resize, 250);
  });
  window.addEventListener("pagehide", writeAutosave);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") writeAutosave();
  });

  /* ---------- 初始化 ---------- */
  resize();
  if (!banks[state.difficulty]) state.difficulty = "junior";
  applyLargeBanks();
  window.addEventListener("qingyun-worddata-ready", applyLargeBanks);
  updateDifficultyUI();
  updateInsightBadge();
  updateHUD();
  updateTargets();
  renderContainment();
  refreshContinueUI();
  dom.answerInput.disabled = true;
  dom.audioBtn.setAttribute("aria-pressed", "false");
  dom.bowBtn.setAttribute("aria-pressed", "true");
  dom.lightningBtn.setAttribute("aria-pressed", "false");
  dom.meteorBtn.setAttribute("aria-pressed", "false");
  dom.swordBtn.setAttribute("aria-pressed", "false");
  dom.hammerBtn.setAttribute("aria-pressed", "false");
  dom.axeBtn.setAttribute("aria-pressed", "false");
  dom.railgunBtn.setAttribute("aria-pressed", "false");
  window.requestAnimationFrame(loop);

  if (debug) {
    window.QY_DEBUG = {
      start: startRun,
      reset: resetRun,
      setDifficulty: setDifficulty,
      openInsight: openInsight,
      startInsight: startInsightReview,
      recordInsight: recordInsight,
      advance: advance,
      serialize: serializeRun,
      load: loadRun,
      openContainment: openContainment,
      openHelp: openHelp,
      closeModals: closeModals,
      quote: showTimeQuote,
      input: function (value) {
        dom.answerInput.value = value;
        submitAnswer();
      },
      update: function (dt) {
        if (state.started && !state.over && !state.modalOpen) {
          updateEnemies(dt);
          updateParticles(dt);
        }
      },
      draw: function () {
        draw(1200);
      },
      addKills: function (count) {
        state.kills += Number(count) || 10;
        checkMilestones();
        updateHUD();
        updateTargets();
      },
      spawn: spawnWave,
      state: state
    };
  }
})();
