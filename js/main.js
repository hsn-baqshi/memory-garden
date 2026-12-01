(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const STORAGE_KEY = "poppy-memory-v1";
  const ROUNDS_PER_LEVEL = 5;
  const LEVELS_PER_GAME = 8;
  const FRIEND_EVERY = 4;
  const FAST = new URLSearchParams(location.search).has("fast");
  const PRAISE_TEXT = ["Wonderful!", "You did it!", "Sparkling!", "What a memory!"];

  const FRIENDS = [
    { id: "duck", name: "Duck", image: "assets/animal-duck.png", nameKey: "duck-name" },
    { id: "cat", name: "Cat", image: "assets/animal-cat.png", nameKey: "cat-name" },
    { id: "unicorn", name: "Unicorn", image: "assets/friend-unicorn.png", nameKey: "unicorn-name" },
    { id: "horse", name: "Horse", image: "assets/animal-horse.png", nameKey: "horse-name" },
    { id: "princess", name: "Princess", image: "assets/friend-princess.png", nameKey: "princess-name" },
    { id: "owl", name: "Owl", image: "assets/animal-owl.png", nameKey: "owl-name" },
    { id: "butterfly", name: "Butterfly", image: "assets/letter-butterfly.png", nameKey: "item-butterfly" },
    { id: "frog", name: "Frog", image: "assets/animal-frog.png", nameKey: "frog-name" },
    { id: "bird", name: "Bird", image: "assets/animal-bird.png", nameKey: "bird-name" },
    { id: "sheep", name: "Sheep", image: "assets/animal-sheep.png", nameKey: "sheep-name" },
  ];

  const ITEMS = [
    { id: "apple", name: "Apple", image: "assets/letter-apple.png", nameKey: "item-apple" },
    { id: "flower", name: "Flower", image: "assets/letter-flower.png", nameKey: "item-flower" },
    { id: "moon", name: "Moon", image: "assets/letter-moon.png", nameKey: "item-moon" },
    { id: "sun", name: "Sun", image: "assets/letter-sun.png", nameKey: "item-sun" },
    { id: "rainbow", name: "Rainbow", image: "assets/letter-rainbow.png", nameKey: "item-rainbow" },
    { id: "kite", name: "Kite", image: "assets/letter-kite.png", nameKey: "item-kite" },
    { id: "icecream", name: "Ice cream", image: "assets/letter-icecream.png", nameKey: "item-icecream" },
    { id: "jellyfish", name: "Jellyfish", image: "assets/letter-jellyfish.png", nameKey: "item-jellyfish" },
    { id: "whale", name: "Whale", image: "assets/letter-whale.png", nameKey: "item-whale" },
    { id: "butterfly", name: "Butterfly", image: "assets/letter-butterfly.png", nameKey: "item-butterfly" },
    { id: "garden", name: "Garden", image: "assets/letter-garden.png", nameKey: "item-garden" },
    { id: "nest", name: "Nest", image: "assets/letter-nest.png", nameKey: "item-nest" },
    { id: "shell", name: "Shell", image: "assets/item-shell.png", nameKey: "item-shell" },
  ];

  const WISH_IDS = ["apple", "flower", "moon", "sun", "rainbow", "kite", "icecream", "shell"];
  const WISH_ITEMS = ITEMS.filter((item) => WISH_IDS.includes(item.id));
  const WISH_FRIENDS = FRIENDS.slice(0, 5);

  const FRIEND_BY_ID = Object.fromEntries(FRIENDS.map((friend) => [friend.id, friend]));

  const ACTIVITIES = [
    {
      id: "peek", name: "Peek-a-Boo Meadow", subtitle: "Who is hiding?",
      icon: { src: "assets/animal-duck.png" }, color: "rose",
    },
    {
      id: "windows", name: "Castle Windows", subtitle: "Copy the light pattern",
      icon: { svg: "i-window" }, color: "lavender",
    },
    {
      id: "mirror", name: "Mirror Lake", subtitle: "Where was the treasure?",
      icon: { src: "assets/item-shell.png" }, color: "aqua",
    },
    {
      id: "lantern", name: "Lantern Trail", subtitle: "Remember the order",
      icon: { svg: "i-lantern" }, color: "gold",
    },
    {
      id: "wish", name: "Wish Garden", subtitle: "Who wants what?",
      icon: { src: "assets/letter-moon.png" }, color: "mint",
    },
  ];
  const ACTIVITY_BY_ID = Object.fromEntries(ACTIVITIES.map((activity) => [activity.id, activity]));

  const screens = {
    home: $("#home-screen"), levels: $("#levels-screen"),
    game: $("#game-screen"), treasure: $("#treasure-screen"),
  };
  const activityGrid = $("#activity-grid");
  const continueTitle = $("#continue-title");
  const continueSubtitle = $("#continue-subtitle");
  const continueButton = $("#continue-button");
  const homeStars = $("#home-stars");
  const homeFriends = $("#home-friends");
  const treasureCount = $("#treasure-count");
  const levelGrid = $("#level-grid");
  const levelTitle = $("#level-title");
  const levelEyebrow = $("#level-eyebrow");
  const levelSubtitle = $("#level-subtitle");
  const levelStars = $("#level-stars");
  const gameScreen = screens.game;
  const gameChip = $("#game-chip");
  const instructionText = $("#instruction-text");
  const roundProgress = $("#round-progress");
  const stageContent = $("#stage-content");
  const roundReward = $("#round-reward");
  const rewardVisual = $("#reward-visual");
  const rewardTitle = $("#reward-title");
  const rewardSubtitle = $("#reward-subtitle");
  const rewardWord = $("#reward-word");
  const celebration = $("#celebration");
  const celebrationTitle = $("#celebration-title");
  const celebrationMessage = $("#celebration-message");
  const celebrationFriend = $("#celebration-friend");
  const celebrationFriendVisual = $("#celebration-friend-visual");
  const celebrationFriendName = $("#celebration-friend-name");
  const nextLevelButton = $("#next-level-button");
  const playAgainButton = $("#play-again-button");
  const celebrationHomeButton = $("#celebration-home");
  const friendGrid = $("#friend-grid");
  const treasureStars = $("#treasure-stars");
  const announcer = $("#announcer");
  const sparkleLayer = $("#sparkle-layer");

  let currentScreen = "home";
  let currentActivityIndex = 0;
  let currentLevelIndex = 0;
  let currentRoundIndex = 0;
  let currentRounds = [];
  let currentRound = null;
  let roundResolved = false;
  let acceptingInput = false;
  let runToken = 0;
  let rewardTimer = 0;
  let hintTimer = 0;
  let celebrationContext = null;
  let attemptCounter = 0;

  const progress = loadProgress();

  function loadProgress() {
    const empty = { stars: {} };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!raw || typeof raw !== "object") return empty;
      return { stars: raw.stars && typeof raw.stars === "object" ? raw.stars : {} };
    } catch {
      return empty;
    }
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
  }

  function starKey(activityId, level) { return `${activityId}-${level}`; }
  function starsFor(activityId, level) { return Number(progress.stars[starKey(activityId, level)] || 0); }
  function setStars(activityId, level) {
    progress.stars[starKey(activityId, level)] = 3;
    saveProgress();
  }

  function completedLevels() {
    return ACTIVITIES.reduce((sum, activity) => (
      sum + Array.from({ length: LEVELS_PER_GAME }, (_, level) => starsFor(activity.id, level) > 0).filter(Boolean).length
    ), 0);
  }

  function totalStars() {
    return Object.values(progress.stars).reduce((sum, value) => sum + (Number(value) > 0 ? 3 : 0), 0);
  }

  function friendCount() {
    return Math.min(FRIENDS.length, Math.floor(completedLevels() / FRIEND_EVERY));
  }

  function activityCompletion(activityId) {
    return Array.from({ length: LEVELS_PER_GAME }, (_, level) => starsFor(activityId, level) > 0).filter(Boolean).length;
  }

  function activityStars(activityId) {
    return Array.from({ length: LEVELS_PER_GAME }, (_, level) => starsFor(activityId, level)).reduce((a, b) => a + b, 0);
  }

  function nextTarget() {
    for (let activityIndex = 0; activityIndex < ACTIVITIES.length; activityIndex += 1) {
      for (let level = 0; level < LEVELS_PER_GAME; level += 1) {
        if (starsFor(ACTIVITIES[activityIndex].id, level) === 0) return { activityIndex, level };
      }
    }
    return { activityIndex: 0, level: 0 };
  }

  function hashSeed(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return function random() {
      value += 0x6D2B79F5;
      let result = value;
      result = Math.imul(result ^ (result >>> 15), result | 1);
      result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
      return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(list, random) { return list[Math.floor(random() * list.length)]; }

  function shuffle(list, random) {
    const result = [...list];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
  }

  function uniqueSample(list, count, random) {
    return shuffle(list, random).slice(0, Math.max(0, Math.min(count, list.length)));
  }

  function sleep(ms) { return new Promise((resolve) => window.setTimeout(resolve, ms)); }

  function narrate(keys) {
    if (!keys) return;
    if (Array.isArray(keys)) window.PoppyAudio?.narrateSequence(keys);
    else window.PoppyAudio?.narrate(keys);
  }

  function haptic(pattern = 8) {
    try { navigator.vibrate?.(pattern); } catch { /* optional */ }
  }

  function announce(message) {
    announcer.textContent = "";
    window.setTimeout(() => { announcer.textContent = message; }, 30);
  }

  function setInstruction(text) { instructionText.textContent = text; }

  function sparkleAt(x, y, count = 7, spread = 90) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * 0.4;
      const distance = spread * (0.6 + Math.random() * 0.6);
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle";
      sparkle.style.left = `${x}px`;
      sparkle.style.top = `${y}px`;
      sparkle.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      sparkle.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
      sparkle.style.setProperty("--delay", `${Math.random() * 120}ms`);
      sparkle.style.background = pick(["#ffd76c", "#f7a3c2", "#bfa4e8", "#9fe0c0", "#ffffff"], Math.random);
      sparkleLayer.appendChild(sparkle);
      window.setTimeout(() => sparkle.remove(), 900);
    }
  }

  function burstAround(element, count = 10) {
    const box = element.getBoundingClientRect();
    sparkleAt(box.left + box.width / 2, box.top + box.height / 2, count, Math.max(box.width, box.height) * 0.9);
  }

  function rippleAt(x, y, color = "#fff6cf") {
    const ripple = document.createElement("span");
    ripple.className = "tap-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.background = color;
    sparkleLayer.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 620);
  }

  function showScreen(name) {
    currentScreen = name;
    Object.entries(screens).forEach(([screenName, screen]) => { screen.hidden = screenName !== name; });
    document.body.dataset.screen = name;
    if (name !== "home") {
      cancelRun();
    }
  }

  function cancelRun() {
    runToken += 1;
    acceptingInput = false;
    window.clearTimeout(rewardTimer);
    window.clearTimeout(hintTimer);
    window.PoppyAudio?.stopNarration();
  }

  function updateSoundButtons() {
    const enabled = window.PoppyAudio?.isEnabled() ?? true;
    $$(".sound-button svg, .game-sound svg").forEach((icon) => {
      icon.innerHTML = `<use href="#${enabled ? "i-sound" : "i-mute"}"></use>`;
    });
    $("#sound-button").setAttribute("aria-label", enabled ? "Sound on" : "Sound off");
    $("#game-sound").setAttribute("aria-label", enabled ? "Sound on" : "Sound off");
  }

  function openHome() {
    cancelRun();
    closeCelebration(false);
    renderHome();
    showScreen("home");
  }

  function renderHome() {
    const target = nextTarget();
    continueTitle.textContent = completedLevels() ? "Keep playing" : "Let's play";
    continueSubtitle.textContent = `${ACTIVITIES[target.activityIndex].name} · Level ${target.level + 1}`;
    homeStars.textContent = String(totalStars());
    homeFriends.textContent = String(friendCount());
    treasureCount.textContent = `${friendCount()} / ${FRIENDS.length}`;

    activityGrid.innerHTML = ACTIVITIES.map((activity, index) => {
      const done = activityCompletion(activity.id);
      const stars = activityStars(activity.id);
      const isNext = target.activityIndex === index;
      const icon = activity.icon.src
        ? `<img src="${activity.icon.src}" alt="" draggable="false">`
        : `<svg viewBox="0 0 64 80" aria-hidden="true"><use href="#${activity.icon.svg}"></use></svg>`;
      return `
        <button class="activity-card activity-${activity.color} ${isNext ? "activity-next" : ""}" type="button" data-activity="${index}" aria-label="${activity.name}. ${done} of ${LEVELS_PER_GAME} levels. ${stars} stars.">
          <span class="activity-icon">${icon}</span>
          <span class="activity-copy">
            <strong>${activity.name}</strong>
            <span>${activity.subtitle}</span>
            <span class="activity-progress" aria-hidden="true"><i style="width:${Math.round((done / LEVELS_PER_GAME) * 100)}%"></i></span>
          </span>
          <span class="activity-side">
            <span class="activity-stars"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#i-star"></use></svg>${stars}</span>
            <span class="activity-count">${done}/${LEVELS_PER_GAME}</span>
          </span>
        </button>`;
    }).join("");

    $$(".activity-card").forEach((button) => {
      button.addEventListener("click", () => {
        window.PoppyAudio?.ensureContext();
        openLevels(Number(button.dataset.activity));
      });
      button.addEventListener("pointerdown", (event) => sparkleAt(event.clientX, event.clientY, 4, 40));
    });
  }

  function openLevels(activityIndex) {
    cancelRun();
    currentActivityIndex = activityIndex;
    renderLevels();
    showScreen("levels");
    window.setTimeout(() => narrate("choose-level"), 150);
    announce(`${ACTIVITIES[activityIndex].name}. Choose a level.`);
  }

  function renderLevels() {
    const activity = ACTIVITIES[currentActivityIndex];
    levelEyebrow.textContent = "Princess Poppy's Memory Garden";
    levelTitle.textContent = activity.name;
    levelSubtitle.textContent = activity.subtitle;
    levelStars.textContent = String(activityStars(activity.id));
    const nextLevel = Array.from({ length: LEVELS_PER_GAME }, (_, level) => level)
      .find((level) => starsFor(activity.id, level) === 0);
    levelGrid.innerHTML = Array.from({ length: LEVELS_PER_GAME }, (_, level) => {
      const stars = starsFor(activity.id, level);
      const earned = stars > 0;
      const isNext = level === nextLevel;
      return `
        <button class="level-card ${earned ? "level-complete" : ""} ${isNext ? "level-next" : ""}" type="button" data-level="${level}" aria-label="Level ${level + 1}. ${earned ? "Three stars earned." : "Ready to play."}">
          <span class="level-number">${level + 1}</span>
          <span class="level-stars" aria-hidden="true"><i>★</i><i>★</i><i>★</i></span>
          ${isNext ? '<span class="level-play" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-play"></use></svg></span>' : ""}
        </button>`;
    }).join("");
    $$(".level-card").forEach((button) => {
      button.addEventListener("click", () => {
        window.PoppyAudio?.ensureContext();
        startLevel(Number(button.dataset.level));
      });
    });
  }

  function openTreasure() {
    cancelRun();
    renderTreasure();
    showScreen("treasure");
    window.setTimeout(() => narrate("sticker-earned"), 200);
  }

  function renderTreasure() {
    const earned = friendCount();
    treasureStars.textContent = String(totalStars());
    friendGrid.innerHTML = FRIENDS.map((friend, index) => {
      const has = index < earned;
      return `
        <div class="friend-slot ${has ? "friend-collected" : "friend-locked"}" role="listitem" aria-label="${has ? friend.name : `Friend ${index + 1}, still to meet`}">
          <span class="friend-image"><img src="${friend.image}" alt="" draggable="false" ${has ? "" : 'class="silhouette"'}></span>
          <span class="friend-name">${has ? friend.name : "?"}</span>
        </div>`;
    }).join("");
  }

  function createRounds(activityId, levelIndex, attempt) {
    const random = mulberry32(hashSeed(`memory-${activityId}-${levelIndex}-attempt-${attempt}`));
    const rounds = [];
    for (let index = 0; index < ROUNDS_PER_LEVEL; index += 1) {
      const round = { activityId, level: levelIndex, index, random: mulberry32(hashSeed(`memory-${activityId}-${levelIndex}-${attempt}-${index}`)) };
      if (activityId === "peek") buildPeekRound(round, random);
      else if (activityId === "windows") buildWindowsRound(round, random);
      else if (activityId === "mirror") buildMirrorRound(round, random);
      else if (activityId === "lantern") buildLanternRound(round, random);
      else buildWishRound(round, random);
      rounds.push(round);
    }
    return rounds;
  }

  function favoritePool() { return FRIENDS.slice(0, 5); }

  function peekPool(level) {
    return level >= 3 ? [...favoritePool(), ...ITEMS] : favoritePool();
  }

  function buildPeekRound(round) {
    const random = round.random;
    const itemCount = Math.min(6, 3 + Math.floor((round.level) / 2));
    const pool = peekPool(round.level);
    const items = uniqueSample(pool, itemCount, random);
    const hidden = pick(items, random);
    const others = pool.filter((item) => !items.some((placed) => placed.id === item.id));
    const distractors = uniqueSample(others, 2, random);
    round.kind = "peek";
    round.items = items;
    round.hidden = hidden;
    round.choices = shuffle([hidden, ...distractors], random);
    round.peekMs = Math.max(1400, 4100 - round.level * 320);
    round.answerKeys = [hidden.nameKey, "great-memory"].filter(Boolean);
    round.rewardTitle = `The ${hidden.name.toLowerCase()} was hiding!`;
    round.rewardSubtitle = "What a memory!";
    round.rewardWord = hidden.name;
    round.rewardVisual = { type: "image", src: hidden.image };
  }

  function buildWindowsRound(round) {
    const random = round.random;
    const steps = Math.min(7, 3 + Math.floor(round.level / 2));
    const sequence = [];
    for (let index = 0; index < steps; index += 1) {
      if (index < 4) {
        const available = [0, 1, 2, 3].filter((value) => !sequence.includes(value));
        sequence.push(pick(available.length ? available : [0, 1, 2, 3], random));
      } else {
        sequence.push(Math.floor(random() * 4));
      }
    }
    round.kind = "windows";
    round.sequence = sequence;
    round.stepMs = Math.max(320, 620 - round.level * 32);
    round.answerKeys = ["great-memory"];
    round.rewardTitle = "You remembered the pattern!";
    round.rewardSubtitle = "Castle magic!";
    round.rewardVisual = { type: "symbol", href: "i-window" };
  }

  function buildMirrorRound(round) {
    const random = round.random;
    const size = round.level < 3 ? 2 : 3;
    const pool = [...ITEMS, ...favoritePool()];
    const treasure = pick(pool, random);
    const cell = Math.floor(random() * (size * size));
    round.kind = "mirror";
    round.size = size;
    round.cell = cell;
    round.treasure = treasure;
    round.peekMs = Math.max(1100, 3100 - round.level * 240);
    round.answerKeys = [treasure.nameKey, "great-memory"].filter(Boolean);
    round.rewardTitle = `The ${treasure.name.toLowerCase()} was here!`;
    round.rewardSubtitle = "Mirror Lake magic!";
    round.rewardWord = treasure.name;
    round.rewardVisual = { type: "image", src: treasure.image };
  }

  function buildLanternRound(round) {
    const random = round.random;
    const length = Math.min(5, 3 + Math.floor(round.level / 3));
    const pool = [...favoritePool(), ...ITEMS].slice(0, 8);
    const sequence = uniqueSample(pool, length, random);
    round.kind = "lantern";
    round.sequence = sequence;
    round.tray = shuffle(sequence, random);
    round.showMs = Math.max(600, 1150 - round.level * 55);
    round.answerKeys = [...sequence.map((item) => item.nameKey).filter(Boolean), "great-memory"];
    round.rewardTitle = "You remembered the order!";
    round.rewardSubtitle = "Lantern light!";
    round.rewardVisual = { type: "symbol", href: "i-lantern" };
  }

  function buildWishRound(round) {
    const random = round.random;
    const pairCount = Math.min(WISH_FRIENDS.length, 2 + Math.floor(round.level / 2));
    const friends = uniqueSample(WISH_FRIENDS, pairCount, random);
    const items = uniqueSample(WISH_ITEMS, pairCount, random);
    const pairs = friends.map((friend, index) => ({ friend, item: items[index] }));
    const target = pick(pairs, random);
    const mode = round.level === 0 || round.index % 2 === 0 ? "what" : "who";
    const others = pairs.filter((pair) => pair !== target);
    let choices;
    if (mode === "what") {
      const distractors = others.map((pair) => pair.item);
      const spare = WISH_ITEMS.filter((item) => !items.some((used) => used.id === item.id));
      choices = [target.item, ...uniqueSample(distractors, 2, random)];
      if (choices.length < 3) choices.push(...uniqueSample(spare, 3 - choices.length, random));
    } else {
      const distractors = others.map((pair) => pair.friend);
      const spare = WISH_FRIENDS.filter((friend) => !friends.some((used) => used.id === friend.id));
      choices = [target.friend, ...uniqueSample(distractors, 2, random)];
      if (choices.length < 3) choices.push(...uniqueSample(spare, 3 - choices.length, random));
    }
    const sentence = `The ${target.friend.name.toLowerCase()} wants the ${target.item.name.toLowerCase()}.`;
    round.kind = "wish";
    round.pairs = pairs;
    round.mode = mode;
    round.target = target;
    round.choices = shuffle(choices, random);
    round.sentence = sentence;
    round.sentenceKey = `wish-${target.friend.id}-${target.item.id}`;
    round.questionText = mode === "what"
      ? `What does the ${target.friend.name.toLowerCase()} want?`
      : `Who wants the ${target.item.name.toLowerCase()}?`;
    round.questionKey = mode === "what"
      ? `wish-what-${target.friend.id}`
      : `wish-who-${target.item.id}`;
    round.peekMs = Math.max(2200, 5600 - round.level * 380);
    round.answerKeys = [round.sentenceKey, "great-memory"];
    round.rewardTitle = sentence.replace(/.$/, "!");
    round.rewardSubtitle = "Wish Garden magic!";
    round.rewardWord = target.item.name;
    round.rewardVisual = { type: "image", src: target.item.image };
  }

  function startLevel(levelIndex) {
    const activity = ACTIVITIES[currentActivityIndex];
    cancelRun();
    closeCelebration(false);
    currentLevelIndex = levelIndex;
    currentRoundIndex = 0;
    roundResolved = false;
    attemptCounter += 1;
    currentRounds = createRounds(activity.id, levelIndex, attemptCounter);
    currentRound = null;
    gameChip.textContent = `${activity.name} · Level ${levelIndex + 1}`;
    roundProgress.innerHTML = Array.from({ length: ROUNDS_PER_LEVEL }, () => '<span class="round-dot" aria-hidden="true">★</span>').join("");
    updateRoundProgress();
    document.body.dataset.activity = activity.id;
    showScreen("game");
    gameScreen.dataset.sequence = "";
    gameScreen.dataset.answer = "";
    window.PoppyAudio?.ensureContext();
    announce(`${activity.name}, level ${levelIndex + 1}. ${activity.subtitle}`);
    renderRound();
  }

  function updateRoundProgress() {
    [...roundProgress.children].forEach((dot, index) => {
      dot.classList.toggle("done", index < currentRoundIndex);
      dot.classList.toggle("current", index === currentRoundIndex);
    });
    roundProgress.setAttribute("aria-label", `${currentRoundIndex} of ${ROUNDS_PER_LEVEL} rounds done`);
  }

  function renderRound() {
    window.clearTimeout(rewardTimer);
    window.clearTimeout(hintTimer);
    roundResolved = false;
    acceptingInput = false;
    currentRound = currentRounds[currentRoundIndex];
    const token = ++runToken;
    roundReward.hidden = true;
    roundReward.classList.remove("show");
    stageContent.hidden = false;
    stageContent.className = `stage-content stage-${currentRound.kind}`;
    stageContent.innerHTML = "";
    gameScreen.dataset.sequence = "";
    gameScreen.dataset.answer = "";
    gameScreen.dataset.round = String(currentRoundIndex);
    updateRoundProgress();
    if (currentRound.kind === "peek") runPeek(currentRound, token);
    else if (currentRound.kind === "windows") runWindows(currentRound, token);
    else if (currentRound.kind === "mirror") runMirror(currentRound, token);
    else if (currentRound.kind === "lantern") runLantern(currentRound, token);
    else runWish(currentRound, token);
  }

  function stale(token) { return token !== runToken || currentScreen !== "game"; }

  function guard(token) {
    if (token !== runToken || currentScreen !== "game" || roundResolved) return true;
    return false;
  }

  function cardMarkup(item, className = "") {
    return `<span class="picture-card ${className}"><img src="${item.image}" alt="" draggable="false"><span class="picture-name">${item.name}</span></span>`;
  }

  async function runPeek(round, token) {
    setInstruction("Look carefully!");
    narrate("peek-look");
    stageContent.innerHTML = `
      <div class="peek-scene" style="--count:${round.items.length}">
        ${round.items.map((item, index) => `
          <div class="peek-item" data-item="${item.id}" style="--i:${index}">
            ${cardMarkup(item)}
            <span class="peek-cover" aria-hidden="true"><span>?</span></span>
          </div>`).join("")}
      </div>
      <div class="peek-caption">Remember who is here…</div>`;
    await sleep(FAST ? 120 : round.peekMs);
    if (guard(token)) return;

    const hiddenEl = stageContent.querySelector(`.peek-item[data-item="${round.hidden.id}"]`);
    hiddenEl?.classList.add("is-hiding");
    stageContent.querySelector(".peek-caption").textContent = "Who is hiding?";
    setInstruction("Who is hiding?");
    narrate("who-hiding");
    await sleep(FAST ? 60 : 520);
    if (guard(token)) return;

    stageContent.insertAdjacentHTML("beforeend", `
      <div class="peek-choices" role="group" aria-label="Who is hiding?">
        ${round.choices.map((item) => `
          <button class="answer-button peek-choice" type="button" data-correct="${item.id === round.hidden.id}" data-value="${item.id}" aria-label="${item.name}">
            <img src="${item.image}" alt="" draggable="false"><span>${item.name}</span>
          </button>`).join("")}
      </div>`);

    acceptingInput = true;
    $$(".peek-choice").forEach((button) => {
      button.addEventListener("click", () => {
        if (!acceptingInput || guard(token)) return;
        const choice = round.choices.find((item) => item.id === button.dataset.value);
        if (button.dataset.correct === "true") {
          acceptingInput = false;
          button.classList.add("correct");
          finishMiniRound(round, token, button);
        } else {
          gentleWrong(button, token, async () => {
            hiddenEl?.classList.add("peek-reveal");
            await sleep(FAST ? 60 : 1500);
            hiddenEl?.classList.remove("peek-reveal");
          }, "Who is hiding?");
        }
        
      });
    });
    if (round.level === 0) scheduleHint();
  }

  async function runWindows(round, token) {
    gameScreen.dataset.sequence = round.sequence.join(",");
    stageContent.innerHTML = `
      <div class="windows-board">
        ${[0, 1, 2, 3].map((index) => `
          <button class="castle-window" type="button" data-window="${index}" aria-label="Window ${index + 1}">
            <span class="window-glow" aria-hidden="true"></span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><use href="#i-window"></use></svg>
          </button>`).join("")}
      </div>
      <div class="windows-caption">Watch the windows…</div>`;
    setInstruction("Watch the windows!");
    narrate("windows-watch");
    await sleep(FAST ? 60 : 420);

    const play = async (ms) => {
      for (const index of round.sequence) {
        if (guard(token)) return false;
        const windowEl = stageContent.querySelector(`[data-window="${index}"]`);
        windowEl?.classList.add("lit");
        window.PoppyAudio?.bloom(index + 2);
        await sleep(FAST ? 40 : ms);
        windowEl?.classList.remove("lit");
        await sleep(FAST ? 20 : 190);
      }
      return !guard(token);
    };

    if (!(await play(round.stepMs))) return;
    setInstruction("Your turn!");
    narrate("your-turn");
    await sleep(FAST ? 40 : 420);
    if (guard(token)) return;
    acceptingInput = true;
    stageContent.querySelector(".windows-caption").textContent = "Tap them in the same order!";
    let step = 0;
    const scheduleWindowHint = () => {
      window.clearTimeout(hintTimer);
      if (FAST || round.level !== 0) return;
      hintTimer = window.setTimeout(() => {
        if (!acceptingInput || roundResolved) return;
        stageContent.querySelector(`[data-window="${round.sequence[step]}"]`)?.classList.add("hint");
      }, 4200);
    };
    scheduleWindowHint();

    const replay = async () => {
      acceptingInput = false;
      step = 0;
      stageContent.querySelectorAll(".castle-window").forEach((el) => el.classList.remove("lit", "correct"));
      stageContent.querySelector(".windows-caption").textContent = "Watch again…";
      narrate("look-again");
      await sleep(FAST ? 40 : 500);
      if (!(await play(round.stepMs))) return;
      if (guard(token)) return;
      stageContent.querySelector(".windows-caption").textContent = "Your turn!";
      narrate("your-turn");
      await sleep(FAST ? 40 : 380);
      acceptingInput = true;
    };

    $$(".castle-window").forEach((button) => {
      button.addEventListener("click", () => {
        if (!acceptingInput || guard(token)) return;
        const index = Number(button.dataset.window);
        if (index === round.sequence[step]) {
          button.classList.add("correct", "lit");
          window.PoppyAudio?.bloom(index + 2);
          haptic(5);
          step += 1;
          button.classList.remove("hint");
          window.setTimeout(() => button.classList.remove("lit"), 260);
          if (step >= round.sequence.length) {
            acceptingInput = false;
            finishMiniRound(round, token, button);
          } else {
            scheduleWindowHint();
          }
        } else {
          button.classList.add("wrong");
          window.PoppyAudio?.miss();
          haptic(7);
          gentleWrong(button, token, replay, "Your turn!");
        }
      });
    });
  }

  async function runMirror(round, token) {
    gameScreen.dataset.answer = String(round.cell);
    stageContent.innerHTML = `
      <div class="mirror-words">Remember where the treasure is…</div>
      <div class="mirror-grid" style="--size:${round.size}">
        ${Array.from({ length: round.size * round.size }, (_, index) => `
          <button class="mirror-cell" type="button" data-cell="${index}" aria-label="Water spot ${index + 1}">
            <span class="water-shine" aria-hidden="true"></span>
            ${index === round.cell ? `<img src="${round.treasure.image}" alt="" draggable="false" class="mirror-treasure">` : ""}
          </button>`).join("")}
      </div>`;
    setInstruction("Remember where the treasure is!");
    narrate("mirror-look");
    await sleep(FAST ? 100 : round.peekMs);
    if (guard(token)) return;

    stageContent.querySelector(".mirror-treasure")?.remove();
    stageContent.querySelector(".mirror-grid").classList.add("is-covered");
    stageContent.querySelector(".mirror-words").textContent = "Where was the treasure?";
    setInstruction("Where was the treasure?");
    narrate("where-treasure");
    await sleep(FAST ? 40 : 400);
    if (guard(token)) return;
    acceptingInput = true;

    const reveal = async () => {
      const cell = stageContent.querySelector(`[data-cell="${round.cell}"]`);
      cell?.classList.add("is-revealed");
      if (cell && !cell.querySelector("img")) {
        const image = document.createElement("img");
        image.src = round.treasure.image;
        image.alt = "";
        image.draggable = false;
        image.className = "mirror-treasure";
        cell.appendChild(image);
      }
      stageContent.querySelector(".mirror-words").textContent = "Here it was! Look again…";
      await sleep(FAST ? 60 : 1500);
      cell?.classList.remove("is-revealed");
      cell?.querySelector("img")?.remove();
      stageContent.querySelector(".mirror-words").textContent = "Where was the treasure?";
    };

    $$(".mirror-cell").forEach((button) => {
      button.addEventListener("click", () => {
        if (!acceptingInput || guard(token)) return;
        if (Number(button.dataset.cell) === round.cell) {
          acceptingInput = false;
          button.classList.add("correct");
          if (!button.querySelector("img")) {
            const image = document.createElement("img");
            image.src = round.treasure.image;
            image.alt = "";
            image.draggable = false;
            image.className = "mirror-treasure";
            button.appendChild(image);
          }
          finishMiniRound(round, token, button);
        } else {
          gentleWrong(button, token, reveal, "Where was the treasure?");
        }
      });
    });
    if (round.level === 0) scheduleHint();
  }

  async function runLantern(round, token) {
    gameScreen.dataset.sequence = round.sequence.map((item) => item.id).join(",");
    stageContent.innerHTML = `
      <div class="lantern-stage">
        <div class="lantern-glow-ring" aria-hidden="true"></div>
        <div class="lantern-card-slot"></div>
        <div class="lantern-caption">Watch the lanterns…</div>
      </div>`;
    setInstruction("Watch the lanterns!");
    narrate("lantern-look");
    await sleep(FAST ? 40 : 450);
    const slot = stageContent.querySelector(".lantern-card-slot");
    const caption = stageContent.querySelector(".lantern-caption");

    const showSequence = async () => {
      for (const item of round.sequence) {
        if (guard(token)) return false;
        slot.innerHTML = `<div class="lantern-card">${cardMarkup(item)}</div>`;
        slot.classList.add("is-showing");
        window.PoppyAudio?.bloom(FRIENDS.findIndex((friend) => friend.id === item.id) + 1);
        await sleep(FAST ? 40 : round.showMs);
        slot.classList.remove("is-showing");
        await sleep(FAST ? 20 : 150);
      }
      slot.innerHTML = "";
      return !guard(token);
    };

    if (!(await showSequence())) return;
    caption.textContent = "Now tap them in the same order!";
    setInstruction("Now tap them in the same order!");
    narrate("lantern-order");
    await sleep(FAST ? 40 : 400);
    if (guard(token)) return;

    stageContent.insertAdjacentHTML("beforeend", `
      <div class="lantern-slots" aria-hidden="true">
        ${round.sequence.map(() => '<span class="lantern-slot"></span>').join("")}
      </div>
      <div class="lantern-tray" role="group" aria-label="Tap the pictures in order">
        ${round.tray.map((item) => `
          <button class="answer-button lantern-choice" type="button" data-choice="${item.id}" data-correct="false" aria-label="${item.name}">
            <img src="${item.image}" alt="" draggable="false"><span>${item.name}</span>
          </button>`).join("")}
      </div>`);
    acceptingInput = true;
    let step = 0;
    const scheduleLanternHint = () => {
      window.clearTimeout(hintTimer);
      if (FAST || round.level !== 0) return;
      hintTimer = window.setTimeout(() => {
        if (!acceptingInput || roundResolved) return;
        stageContent.querySelector(`.lantern-choice[data-choice="${round.sequence[step]?.id}"]`)?.classList.add("hint");
      }, 4200);
    };
    scheduleLanternHint();
    const markExpected = () => {
      const expected = round.sequence[step];
      $$(".lantern-choice").forEach((button) => {
        button.dataset.correct = expected && button.dataset.choice === expected.id && !button.classList.contains("placed") ? "true" : "false";
      });
    };
    markExpected();

    const slots = $$(".lantern-slot");
    const resetTray = () => {
      step = 0;
      slots.forEach((slotEl) => { slotEl.innerHTML = ""; slotEl.classList.remove("filled"); });
      $$(".lantern-choice").forEach((button) => {
        button.classList.remove("placed", "correct", "wrong");
        button.disabled = false;
      });
      markExpected();
    };

    const replay = async () => {
      acceptingInput = false;
      resetTray();
      caption.textContent = "Watch again…";
      narrate("look-again");
      await sleep(FAST ? 40 : 450);
      if (!(await showSequence())) return;
      caption.textContent = "Now tap them in the same order!";
      narrate("lantern-order");
      await sleep(FAST ? 40 : 380);
      acceptingInput = true;
    };

    $$(".lantern-choice").forEach((button) => {
      button.addEventListener("click", () => {
        if (!acceptingInput || guard(token)) return;
        const item = round.sequence[step];
        if (item && button.dataset.choice === item.id) {
          button.classList.add("placed");
          button.disabled = true;
          const slotEl = slots[step];
          if (slotEl) {
            slotEl.innerHTML = `<img src="${item.image}" alt="" draggable="false">`;
            slotEl.classList.add("filled");
          }
          window.PoppyAudio?.bloom(step + 2);
          haptic(5);
          step += 1;
          button.classList.remove("hint");
          markExpected();
          if (step >= round.sequence.length) {
            acceptingInput = false;
            finishMiniRound(round, token, button);
          } else {
            scheduleLanternHint();
          }
        } else {
          button.classList.add("wrong");
          window.PoppyAudio?.miss();
          haptic(7);
          gentleWrong(button, token, replay, "Now tap them in the same order!");
        }
      });
    });
  }

  async function runWish(round, token) {
    const target = round.target;
    stageContent.innerHTML = `
      <div class="wish-board" data-pairs="${round.pairs.length}">
        ${round.pairs.map((pair, index) => `
          <div class="wish-pair" data-friend="${pair.friend.id}" data-item="${pair.item.id}" style="--i:${index}">
            <div class="wish-pair-pictures">
              <span class="wish-person"><img src="${pair.friend.image}" alt="" draggable="false"><span class="wish-word">${pair.friend.name.toLowerCase()}</span></span>
              <span class="wish-heart" aria-hidden="true">&hearts;</span>
              <span class="wish-thing"><img src="${pair.item.image}" alt="" draggable="false"><span class="wish-word">${pair.item.name.toLowerCase()}</span></span>
            </div>
            <span class="wish-sentence">The ${pair.friend.name.toLowerCase()} wants the ${pair.item.name.toLowerCase()}.</span>
          </div>`).join("")}
      </div>
      <div class="wish-question" hidden>
        <span class="wish-question-visual"><img src="${round.mode === "what" ? target.friend.image : target.item.image}" alt="" draggable="false"></span>
        <span class="wish-question-copy">
          <span class="wish-question-label">${round.mode === "what" ? "Remember" : "Who?"}</span>
          <strong>${round.questionText}</strong>
        </span>
      </div>
      <div class="wish-caption">Remember what each friend wants.</div>`;
    setInstruction("Listen to the wishes!");
    const pairElements = [...stageContent.querySelectorAll(".wish-pair")];
    pairElements.forEach((element) => element.classList.add("is-waiting"));
    const speak = (key, index) => new Promise((resolve) => {
      const element = pairElements[index];
      element?.classList.add("is-speaking");
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        element?.classList.remove("is-speaking");
        element?.classList.add("is-heard");
        resolve();
      };
      window.PoppyAudio?.narrateSequence([key], finish);
      window.setTimeout(finish, 2800);
    });
    if (FAST) {
      await sleep(120);
    } else {
      await Promise.all([speak("wish-look", -1), sleep(700)]);
      for (let index = 0; index < round.pairs.length; index += 1) {
        if (guard(token)) return;
        const pair = round.pairs[index];
        await Promise.all([
          speak(`wish-${pair.friend.id}-${pair.item.id}`, index),
          sleep(900),
        ]);
      }
      await sleep(500);
    }
    if (guard(token)) return;

    stageContent.classList.add("wish-covered");
    stageContent.querySelector(".wish-question").hidden = false;
    stageContent.querySelector(".wish-caption").textContent = round.questionText;
    setInstruction(round.questionText);
    narrate(round.questionKey);
    await sleep(FAST ? 40 : 420);
    if (guard(token)) return;

    stageContent.insertAdjacentHTML("beforeend", `
      <div class="wish-choices" role="group" aria-label="${round.questionText}">
        ${round.choices.map((choice) => `
          <button class="answer-button wish-choice" type="button" data-correct="${choice.id === (round.mode === "what" ? target.item.id : target.friend.id)}" data-value="${choice.id}" aria-label="${choice.name}">
            <img src="${choice.image}" alt="" draggable="false"><span>${choice.name}</span>
          </button>`).join("")}
      </div>`);
    gameScreen.dataset.answer = round.mode === "what" ? target.item.id : target.friend.id;
    gameScreen.dataset.sequence = round.pairs.map((pair) => `${pair.friend.id}:${pair.item.id}`).join(",");
    gameScreen.dataset.mode = round.mode;
    acceptingInput = true;

    const flashAgain = async () => {
      stageContent.classList.remove("wish-covered");
      await sleep(FAST ? 60 : 1700);
      stageContent.classList.add("wish-covered");
    };

    document.querySelectorAll(".wish-choice").forEach((button) => {
      button.addEventListener("click", () => {
        if (!acceptingInput || guard(token)) return;
        if (button.dataset.correct === "true") {
          acceptingInput = false;
          button.classList.add("correct");
          stageContent.classList.remove("wish-covered");
          stageContent.querySelector(`.wish-pair[data-friend="${target.friend.id}"][data-item="${target.item.id}"]`)?.classList.add("is-revealed");
          finishMiniRound(round, token, button);
        } else {
          gentleWrong(button, token, flashAgain, round.questionText);
        }
      });
    });
    if (round.level === 0) scheduleHint();
  }

  function scheduleHint() {
    window.clearTimeout(hintTimer);
    if (FAST || currentLevelIndex !== 0) return;
    hintTimer = window.setTimeout(() => {
      if (roundResolved || currentScreen !== "game" || !acceptingInput) return;
      const correct = stageContent.querySelector('[data-correct="true"]');
      if (!correct) return;
      correct.classList.add("hint");
      window.setTimeout(() => correct.classList.remove("hint"), 2600);
    }, 4200);
  }

  function gentleWrong(button, token, retry, instruction) {
    if (!acceptingInput) return;
    acceptingInput = false;
    button.classList.add("wrong");
    window.PoppyAudio?.miss();
    haptic(7);
    const box = button.getBoundingClientRect();
    rippleAt(box.left + box.width / 2, box.top + box.height / 2, "#d9b8ef");
    setInstruction("Good try! Let's look again.");
    window.PoppyAudio?.narrateSequence(["try-again"], async () => {
      if (guard(token)) return;
      await sleep(500);
      if (guard(token)) return;
      button.classList.remove("wrong");
      setInstruction(instruction);
      acceptingInput = true;
      retry();
    });
    window.setTimeout(() => {
      if (guard(token)) return;
      button.classList.remove("wrong");
    }, 2400);
  }

  function finishMiniRound(round, token, element) {
    if (roundResolved) return;
    roundResolved = true;
    acceptingInput = false;
    window.clearTimeout(hintTimer);
    if (element) {
      const check = document.createElement("span");
      check.className = "answer-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      element.appendChild(check);
      burstAround(element, 12);
      const box = element.getBoundingClientRect();
      sparkleAt(box.left + box.width / 2, box.top, 4, 50);
    }
    window.PoppyAudio?.correct(currentRoundIndex);
    haptic([12, 34, 16]);
    setInstruction(PRAISE_TEXT[currentRoundIndex % PRAISE_TEXT.length]);

    const reveal = () => {
      if (currentScreen === "game" && roundResolved) showRoundReward(round);
    };
    if (FAST) {
      rewardTimer = window.setTimeout(reveal, 80);
      return;
    }
    let shown = false;
    window.PoppyAudio?.narrateSequence(round.answerKeys);
    // Let her see and hear the answer, then bring in the reward card.
    rewardTimer = window.setTimeout(() => {
      if (!shown) { shown = true; reveal(); }
    }, 1600);
  }

  function showRoundReward(round) {
    stageContent.hidden = true;
    renderRewardVisual(round.rewardVisual);
    rewardTitle.textContent = round.rewardTitle;
    rewardSubtitle.textContent = round.rewardSubtitle;
    rewardWord.hidden = !round.rewardWord;
    rewardWord.innerHTML = round.rewardWord
      ? `<small>English word</small><em>${round.rewardWord.toLowerCase()}</em>`
      : "";
    roundReward.hidden = false;
    requestAnimationFrame(() => roundReward.classList.add("show"));
    window.clearTimeout(rewardTimer);
    rewardTimer = window.setTimeout(() => {
      if (currentScreen !== "game") return;
      advanceRound();
    }, FAST ? 80 : 2200);
  }

  function renderRewardVisual(visual) {
    rewardVisual.innerHTML = "";
    rewardVisual.className = `reward-visual reward-${visual.type}`;
    if (visual.type === "image") {
      const image = document.createElement("img");
      image.src = visual.src;
      image.alt = "";
      image.draggable = false;
      rewardVisual.appendChild(image);
      return;
    }
    if (visual.type === "number") {
      rewardVisual.innerHTML = `<span class="reward-number">${visual.value}</span>`;
      return;
    }
    rewardVisual.innerHTML = `<svg viewBox="0 0 64 80" aria-hidden="true"><use href="#${visual.href}"></use></svg>`;
  }

  function advanceRound() {
    currentRoundIndex += 1;
    updateRoundProgress();
    if (currentRoundIndex >= currentRounds.length) {
      completeLevel();
      return;
    }
    window.setTimeout(() => {
      if (currentScreen === "game") renderRound();
    }, FAST ? 40 : 220);
  }

  function completeLevel() {
    const activity = ACTIVITIES[currentActivityIndex];
    const before = completedLevels();
    setStars(activity.id, currentLevelIndex);
    const after = completedLevels();
    const newFriend = Math.floor(after / FRIEND_EVERY) > Math.floor(before / FRIEND_EVERY)
      ? FRIENDS[Math.floor(after / FRIEND_EVERY) - 1]
      : null;
    const allDone = after >= ACTIVITIES.length * LEVELS_PER_GAME;

    celebrationTitle.textContent = allDone ? "Memory Garden complete!" : "Hooray!";
    celebrationMessage.textContent = allDone
      ? "You remembered everything! What a magical memory!"
      : `You finished ${activity.name}, level ${currentLevelIndex + 1}!`;
    celebrationFriend.hidden = !newFriend;
    if (newFriend) {
      celebrationFriendVisual.innerHTML = `<img src="${newFriend.image}" alt="" draggable="false">`;
      celebrationFriendName.textContent = newFriend.name;
    }
    const next = nextLevelAfter();
    nextLevelButton.textContent = allDone || !next ? "Back to the garden" : "Next level";
    celebrationContext = { allDone, next };
    celebration.hidden = false;
    requestAnimationFrame(() => celebration.classList.add("show"));
    window.PoppyAudio?.ensureContext();
    window.PoppyAudio?.celebrate();
    const narration = ["level-complete"];
    if (newFriend) narration.push("sticker-earned");
    if (allDone) narration.push("memory-complete");
    if (!FAST) window.setTimeout(() => window.PoppyAudio?.narrateSequence(narration), 450);
  }

  function nextLevelAfter() {
    if (currentLevelIndex + 1 < LEVELS_PER_GAME) {
      return { activityIndex: currentActivityIndex, level: currentLevelIndex + 1 };
    }
    if (currentActivityIndex + 1 < ACTIVITIES.length) {
      return { activityIndex: currentActivityIndex + 1, level: 0 };
    }
    return null;
  }

  function closeCelebration(restoreFocus = true) {
    celebration.classList.remove("show");
    celebration.hidden = true;
    if (restoreFocus) celebrationContext = null;
  }

  function initEvents() {
    $("#sound-button").addEventListener("click", () => {
      window.PoppyAudio?.toggle();
      updateSoundButtons();
    });
    $("#game-sound").addEventListener("click", () => {
      window.PoppyAudio?.toggle();
      updateSoundButtons();
    });
    continueButton.addEventListener("click", () => {
      window.PoppyAudio?.ensureContext();
      const target = nextTarget();
      currentActivityIndex = target.activityIndex;
      startLevel(target.level);
    });
    $("#treasure-button").addEventListener("click", openTreasure);
    $("#levels-back").addEventListener("click", openHome);
    $("#levels-home").addEventListener("click", openHome);
    $("#treasure-back").addEventListener("click", openHome);
    $("#treasure-home").addEventListener("click", openHome);
    $("#game-home").addEventListener("click", openHome);
    $("#prompt-button").addEventListener("click", () => {
      if (!currentRound) return;
      if (currentRound.kind === "peek") narrate(["peek-look", "who-hiding"]);
      else if (currentRound.kind === "windows") narrate("windows-watch");
      else if (currentRound.kind === "mirror") narrate(["mirror-look", "where-treasure"]);
      else if (currentRound.kind === "lantern") narrate(["lantern-look", "lantern-order"]);
      else if (currentRound.kind === "wish") {
        if (acceptingInput) narrate(currentRound.questionKey);
        else narrate(["wish-look", ...currentRound.pairs.map((pair) => `wish-${pair.friend.id}-${pair.item.id}`)]);
      }
    });
    nextLevelButton.addEventListener("click", () => {
      const context = celebrationContext;
      closeCelebration();
      if (!context || context.allDone || !context.next) {
        openHome();
        return;
      }
      currentActivityIndex = context.next.activityIndex;
      startLevel(context.next.level);
    });
    playAgainButton.addEventListener("click", () => {
      closeCelebration();
      startLevel(currentLevelIndex);
    });
    celebrationHomeButton.addEventListener("click", () => {
      closeCelebration();
      openHome();
    });
    window.addEventListener("pointerdown", () => window.PoppyAudio?.ensureContext(), { once: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelRun();
      }
    });
    window.addEventListener("resize", () => {
      if (currentScreen === "home") renderHome();
      else if (currentScreen === "levels") renderLevels();
    });
  }

  function init() {
    initEvents();
    updateSoundButtons();
    renderHome();
    showScreen("home");
    window.setTimeout(() => narrate("welcome"), 500);
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  init();
})();
