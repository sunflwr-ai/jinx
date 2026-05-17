/**
 * Jaekyung's Heart Catch — Jinx BL mini-game
 */
(() => {
  "use strict";

  const BASE = (document.currentScript?.src || "").replace(/[^/]*$/, "") || "";

  const $ = (id) => document.getElementById(id);

  const canvas = $("game");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) {
    console.error("Canvas not found");
    return;
  }

  const els = {
    hud: $("hud"),
    start: $("start-screen"),
    over: $("game-over"),
    startBtn: $("start-btn"),
    restartBtn: $("restart-btn"),
    score: $("score"),
    combo: $("combo"),
    lives: $("lives"),
    timer: $("timer"),
    endQuote: $("end-quote"),
    finalScore: $("final-score"),
    overFace: $("game-over-face"),
    comboPopup: $("combo-popup"),
    blText: $("bl-text"),
    flash: $("flash"),
    speedLines: $("speed-lines"),
    petals: $("petals"),
    mobile: $("mobile-controls"),
    reaction: $("reaction-overlay"),
    reactionImg: $("reaction-img"),
    reactionCap: $("reaction-caption"),
    btnL: $("btn-left"),
    btnR: $("btn-right"),
    btnSwap: $("btn-swap"),
  };

  const isTouch =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    matchMedia("(hover: none) and (pointer: coarse)").matches;

  const CHARS = {
    jaekyung: "assets/jaekyung.png",
    smurf: "assets/jaekyung-smurf.png",
  };

  const REACT = {
    miss: { src: "assets/react-unimpressed.png", mood: "unimpressed", ms: 1400, lines: ["…You missed.", "Seriously?", "Side-eye.", "Not impressed."] },
    bad: { src: "assets/react-angry.png", mood: "angry", ms: 1600, lines: ["WRONG!", "That wasn't a heart!", "Focus!", "…Idiot."] },
    hurt: { src: "assets/react-disappointed.png", mood: "disappointed", ms: 1800, lines: ["…Disappointing.", "I expected better.", "Pathetic.", "Don't fail again."] },
  };

  const BL = {
    jaekyung: ["Not bad…", "Don't stare.", "Focus.", "…Cute.", "Heart caught."],
    smurf: ["WOOP WOOP!", "Classified.", "Snail approves.", "Delete this.", "Don't screenshot."],
  };

  const END = {
    win: '"You actually did it. …Don\'t get used to me saying that."',
    good: '"Not terrible. Try again when you\'re serious."',
    ok: '"Mediocre. But you tried."',
    lose: '"You dropped my hearts. …Disappointing."',
  };

  const images = {};
  function loadImage(key, path) {
    images[key] = new Image();
    images[key].src = BASE + path;
  }
  Object.entries(CHARS).forEach(([k, p]) => loadImage(k, p));
  Object.entries(REACT).forEach(([k, r]) => loadImage("react_" + k, r.src));
  loadImage("void", "assets/react-void.png");

  let W = 0;
  let H = 0;
  let scale = 1;
  let playing = false;
  let ended = false;
  let score = 0;
  let combo = 1;
  let maxCombo = 1;
  let lives = 3;
  let timeLeft = 60;
  let timerId = null;
  let spawnId = null;
  let reactTimer = null;
  let endTimer = null;
  let lastT = 0;
  let targetX = null;
  let selected = "jaekyung";
  let mood = 0;

  const keys = { left: false, right: false };
  const items = [];
  const parts = [];

  const player = { x: 0, y: 0, w: 100, h: 130, form: "jaekyung", swapCd: 0 };

  function asset(path) {
    return BASE + path;
  }

  function padBottom() {
    if (!isTouch || !playing) return 16;
    return els.mobile?.offsetHeight || 88;
  }

  function spriteSize(form) {
    const img = images[form];
    const maxH = Math.min(H * (isTouch ? 0.34 : 0.38), 200 * scale);
    if (!img?.complete || !img.naturalWidth) return { w: 100 * scale, h: maxH };
    const r = img.naturalWidth / img.naturalHeight;
    return { w: maxH * r, h: maxH };
  }

  function layout() {
    const vp = window.visualViewport;
    W = canvas.width = Math.floor(vp?.width || innerWidth);
    H = canvas.height = Math.floor(vp?.height || innerHeight);
    scale = Math.min(W / 800, H / 600, 1.2);
    const s = spriteSize(player.form);
    player.w = s.w;
    player.h = s.h;
    player.y = H - player.h - padBottom();
    player.x = Math.max(8, Math.min(W - player.w - 8, player.x || W / 2 - player.w / 2));
  }

  function playerSpeed() {
    return player.form === "smurf" ? 620 : 560;
  }

  function canvasX(cx) {
    const r = canvas.getBoundingClientRect();
    return ((cx - r.left) / r.width) * W;
  }

  function flash() {
    els.flash?.classList.add("on");
    setTimeout(() => els.flash?.classList.remove("on"), 70);
  }

  function say(text) {
    if (!els.blText) return;
    els.blText.textContent = text;
    els.blText.classList.remove("hidden");
    clearTimeout(say._t);
    say._t = setTimeout(() => els.blText.classList.add("hidden"), 2000);
  }

  function popup(text) {
    if (!els.comboPopup) return;
    els.comboPopup.textContent = text;
    els.comboPopup.classList.remove("hidden");
    els.comboPopup.classList.add("show");
    setTimeout(() => {
      els.comboPopup.classList.remove("show");
      setTimeout(() => els.comboPopup.classList.add("hidden"), 200);
    }, 550);
  }

  function hideReact() {
    clearTimeout(reactTimer);
    els.reaction?.classList.add("hidden");
    els.reaction?.classList.remove("show", "angry", "void");
    document.body.classList.remove("mood-sad");
  }

  function showReact(type, force) {
    const r = REACT[type];
    if (!r || !els.reaction || (!playing && !force)) return;
    clearTimeout(reactTimer);
    els.reaction.classList.remove("hidden", "angry", "void");
    els.reaction.classList.add("show");
    if (r.mood === "angry") els.reaction.classList.add("angry");
    if (els.reactionImg) els.reactionImg.src = asset(r.src);
    if (els.reactionCap) els.reactionCap.textContent = r.lines[(Math.random() * r.lines.length) | 0];
    document.body.classList.add("mood-sad");
    mood = 1;
    flash();
    reactTimer = setTimeout(hideReact, r.ms);
  }

  function particles(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const sp = 90 + Math.random() * 120;
      parts.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        life: 0.5 + Math.random() * 0.4,
        max: 1,
        sz: 3 + Math.random() * 4,
        color,
      });
    }
  }

  function spawn() {
    const r = Math.random();
    let type = "heart";
    if (r < 0.14) type = "bad";
    else if (r < 0.19) type = "mushroom";
    const w = Math.max(80, W - 60);
    items.push({
      x: 30 + Math.random() * w,
      y: -30,
      vy: (110 + Math.random() * 70 + score * 0.12) * scale,
      type,
      rot: Math.random() * 6.28,
      rs: (Math.random() - 0.5) * 3,
      sz: (type === "mushroom" ? 32 : 26 + Math.random() * 8) * scale,
    });
  }

  function swap(force) {
    if (player.swapCd > 0 && !force) return;
    player.form = player.form === "jaekyung" ? "smurf" : "jaekyung";
    player.swapCd = 0.35;
    const cx = player.x + player.w / 2;
    layout();
    player.x = cx - player.w / 2;
    particles(player.x + player.w / 2, player.y + player.h * 0.4, "#a29bfe", 16);
    flash();
    say(player.form === "smurf" ? "JINX CURSED!" : "Back to canon.");
    popup(player.form === "smurf" ? "WOOP!" : "STEP!");
    els.speedLines?.classList.add("on");
    setTimeout(() => els.speedLines?.classList.remove("on"), 300);
  }

  function loseLife(reason) {
    updateHud();
    if (lives <= 0) {
      playing = false;
      document.body.classList.remove("is-playing");
      showReact(reason === "bad" ? "bad" : "hurt", true);
      clearTimeout(endTimer);
      endTimer = setTimeout(finish, 750);
      return;
    }
    showReact(reason === "bad" ? "bad" : "miss");
    if (lives === 1) setTimeout(() => showReact("hurt"), 350);
  }

  function drawImg(key, x, y, w, h) {
    const img = images[key];
    if (img?.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
    else {
      ctx.fillStyle = "#6c5ce7";
      ctx.fillRect(x, y, w, h);
    }
  }

  function drawHeart(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#ff6b9d";
    ctx.shadowColor = "#ff6b9d";
    ctx.shadowBlur = 12;
    const h = s / 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.3);
    ctx.bezierCurveTo(0, -h * 0.5, -h, -h * 0.15, 0, h);
    ctx.bezierCurveTo(h, -h * 0.15, 0, -h * 0.5, 0, h * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function drawX(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#636e72";
    ctx.lineWidth = 3 * scale;
    ctx.lineCap = "round";
    const k = s * 0.35;
    ctx.beginPath();
    ctx.moveTo(-k, -k);
    ctx.lineTo(k, k);
    ctx.moveTo(k, -k);
    ctx.lineTo(-k, k);
    ctx.stroke();
    ctx.restore();
  }

  function drawShroom(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.12, s * 0.4, s * 0.28, 0, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = "#74b9ff";
    ctx.fillRect(-s * 0.07, 0, s * 0.14, s * 0.3);
    ctx.restore();
  }

  function drawPlayer() {
    const { x, y, w, h, form } = player;
    const cx = x + w / 2;
    const glow = form === "smurf" ? "rgba(116,185,255,0.3)" : "rgba(255,107,157,0.28)";
    const g = ctx.createRadialGradient(cx, y + h * 0.45, 8, cx, y + h * 0.45, w * 0.7);
    g.addColorStop(0, glow);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.48, w * 0.48, h * 0.42, 0, 0, 6.28);
    ctx.fill();

    ctx.save();
    if (mood > 0) ctx.filter = `saturate(${0.5 + (1 - mood) * 0.5}) brightness(0.9)`;
    ctx.shadowColor = form === "smurf" ? "#74b9ff" : "#ff6b9d";
    ctx.shadowBlur = 14;
    drawImg(form, x, y, w, h);
    ctx.restore();
  }

  function update(dt) {
    if (!playing) return;

    const move = (keys.left ? -1 : 0) + (keys.right ? 1 : 0);
    if (move) {
      player.x += move * playerSpeed() * dt;
    } else if (targetX != null) {
      const tx = Math.max(8, Math.min(W - player.w - 8, targetX - player.w / 2));
      player.x += (tx - player.x) * Math.min(1, dt * 16);
    }
    player.x = Math.max(8, Math.min(W - player.w - 8, player.x));
    player.swapCd = Math.max(0, player.swapCd - dt);
    mood = Math.max(0, mood - dt);

    const px = player.x + player.w / 2;
    const py = player.y + player.h * 0.42;
    const hit = player.w * (isTouch ? 0.3 : 0.22) + 10;

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.rot += it.rs * dt;

      if (Math.hypot(it.x - px, it.y - py) < it.sz + hit) {
        if (it.type === "heart") {
          score += Math.round(10 * combo * (player.form === "smurf" ? 1.5 : 1));
          combo = Math.min(combo + 1, 25);
          maxCombo = Math.max(maxCombo, combo);
          particles(it.x, it.y, "#ff6b9d");
          flash();
          if (combo % 5 === 0) {
            const lines = BL[player.form];
            say(lines[(Math.random() * lines.length) | 0]);
            popup(player.form === "smurf" ? `x${combo} WOOP!` : `x${combo} Doki!`);
            els.speedLines?.classList.add("on");
            setTimeout(() => els.speedLines?.classList.remove("on"), 350);
          }
        } else if (it.type === "mushroom") {
          swap(true);
          score += 20;
        } else {
          lives--;
          combo = 1;
          particles(it.x, it.y, "#636e72");
          say("Not a heart!");
          items.splice(i, 1);
          loseLife("bad");
          continue;
        }
        items.splice(i, 1);
        updateHud();
        continue;
      }

      if (it.y > H + 40) {
        if (it.type === "heart") {
          lives--;
          combo = 1;
          items.splice(i, 1);
          loseLife("miss");
          continue;
        }
        items.splice(i, 1);
      }
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) parts.splice(i, 1);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const grd = ctx.createLinearGradient(0, H * 0.55, 0, H);
    grd.addColorStop(0, "transparent");
    grd.addColorStop(1, "rgba(255,107,157,0.07)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);

    for (const it of items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      if (it.type === "heart") drawHeart(0, 0, it.sz);
      else if (it.type === "mushroom") drawShroom(0, 0, it.sz);
      else drawX(0, 0, it.sz);
      ctx.restore();
    }

    for (const p of parts) {
      ctx.globalAlpha = p.life / p.max;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.sz, 0, 6.28);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (playing || items.length) drawPlayer();
  }

  function loop(t) {
    const dt = Math.min((t - lastT) / 1000, 0.05);
    lastT = t;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function updateHud() {
    if (els.score) els.score.textContent = score;
    if (els.combo) els.combo.textContent = `×${combo}`;
    if (els.lives) els.lives.textContent = "❤".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
    if (els.timer) els.timer.textContent = Math.ceil(timeLeft);
  }

  function scheduleSpawn() {
    clearTimeout(spawnId);
    const delay = Math.max(400, 850 - score * 1.5);
    spawnId = setTimeout(() => {
      if (playing) {
        spawn();
        scheduleSpawn();
      }
    }, delay);
  }

  function start() {
    ended = false;
    playing = true;
    score = 0;
    combo = 1;
    maxCombo = 1;
    lives = 3;
    timeLeft = 60;
    items.length = 0;
    parts.length = 0;
    targetX = null;
    mood = 0;
    player.form = selected;
    hideReact();

    els.start?.classList.add("hidden");
    els.over?.classList.add("hidden");
    els.hud?.classList.remove("hidden");
    document.body.classList.add("is-playing");
    if (isTouch) els.mobile?.classList.remove("hidden");

    layout();
    updateHud();

    clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft--;
      updateHud();
      if (timeLeft <= 0) finish();
    }, 1000);

    spawn();
    scheduleSpawn();
  }

  function finish() {
    if (ended) return;
    ended = true;
    playing = false;
    clearInterval(timerId);
    clearTimeout(spawnId);
    clearTimeout(endTimer);
    document.body.classList.remove("is-playing");
    els.mobile?.classList.add("hidden");
    els.hud?.classList.add("hidden");
    keys.left = keys.right = false;
    targetX = null;

    els.reaction?.classList.remove("hidden");
    els.reaction?.classList.add("show", "void");
    if (els.reactionImg) els.reactionImg.src = asset("assets/react-void.png");
    if (els.reactionCap) els.reactionCap.textContent = "";
    document.body.classList.add("mood-sad");

    setTimeout(() => {
      hideReact();
      let quote = END.lose;
      let face = "assets/react-disappointed.png";
      if (lives > 0 && score >= 500) {
        quote = END.win;
        face = CHARS.jaekyung;
      } else if (score >= 300) {
        quote = END.good;
        face = REACT.miss.src;
      } else if (score >= 100) {
        quote = END.ok;
        face = REACT.miss.src;
      }
      if (els.overFace) els.overFace.src = asset(face);
      if (els.endQuote) els.endQuote.textContent = quote;
      if (els.finalScore) els.finalScore.textContent = `Score: ${score}  ·  Max combo: ×${maxCombo}`;
      els.over?.classList.remove("hidden");
      flash();
    }, 500);
  }

  function petal() {
    if (!els.petals) return;
    const p = document.createElement("div");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "%";
    p.style.width = p.style.height = 8 + Math.random() * 10 + "px";
    p.style.background = Math.random() > 0.5 ? "#ff6b9d" : "#e84393";
    p.style.animationDuration = 4 + Math.random() * 4 + "s";
    els.petals.appendChild(p);
    setTimeout(() => p.remove(), 9000);
  }

  document.querySelectorAll(".char-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".char-card").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      selected = btn.dataset.char || "jaekyung";
    });
  });

  els.startBtn?.addEventListener("click", start);
  els.restartBtn?.addEventListener("click", start);

  function bindBtn(btn, key) {
    if (!btn) return;
    const down = (e) => {
      e.preventDefault();
      keys[key] = true;
    };
    const up = (e) => {
      e.preventDefault();
      keys[key] = false;
    };
    btn.addEventListener("touchstart", down, { passive: false });
    btn.addEventListener("touchend", up);
    btn.addEventListener("mousedown", down);
    btn.addEventListener("mouseup", up);
    btn.addEventListener("mouseleave", up);
  }
  bindBtn(els.btnL, "left");
  bindBtn(els.btnR, "right");
  els.btnSwap?.addEventListener("click", (e) => {
    e.preventDefault();
    if (playing) swap(false);
  });

  canvas.addEventListener("mousemove", (e) => {
    if (playing) targetX = canvasX(e.clientX);
  });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (!playing || !e.touches[0]) return;
      const t = e.touches[0];
      if (e.target.closest("#mobile-controls, .bl-btn, #start-screen, #game-over, #char-picker")) return;
      e.preventDefault();
      targetX = canvasX(t.clientX);
    },
    { passive: false }
  );
  document.addEventListener("touchend", () => {
    targetX = null;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === " " && playing) {
      e.preventDefault();
      swap(false);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  window.addEventListener("resize", layout);
  visualViewport?.addEventListener("resize", layout);

  layout();
  setInterval(petal, 900);
  for (let i = 0; i < 8; i++) setTimeout(petal, i * 300);
  requestAnimationFrame(loop);
})();
