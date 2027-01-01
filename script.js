/* =====================================================================
   script.js — New Year Magic 2027 Orchestrator
   Connects Three.js 3D Sky, Fireworks, Drone, 6-Mode Gallery, Audio,
   Easter Eggs, Envelope Letter, Countdown & Grand Finale
   ===================================================================== */

(() => {
  "use strict";

  const CFG = window.NYM_CONFIG;
  if (!CFG) return;

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia &&
    window.matchMedia("(pointer: coarse)").matches;
  const hasGSAP = () => typeof window.gsap !== "undefined" && !prefersReducedMotion;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const getByPath = (obj, path) =>
    path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const state = {
    scene: 1,
    totalScenes: 7,
    isTransitioning: false,
    boxOpened: false,
    envelopeOpened: false,
    letterFinished: false,
    musicEnabled: false,
    musicAutoStarted: false,
    voiceEnabled: Boolean(CFG.music.voiceNarrationDefault),
    lightboxIndex: 0,
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2
  };

  let timers = {
    type: [],
    countdown: null,
    finale: null,
    ambientFw: null,
    shooting: null,
    toast: null
  };

  const dom = {
    curtain: $("#opening-curtain"),
    threeCanvas: $("#three-canvas"),
    fxCanvas: $("#fx-canvas"),
    lanternLayer: $("#lantern-layer"),
    bgPhotos: $("#floating-photos-bg"),
    easterLayer: $("#easter-stars-layer"),
    eggToast: $("#egg-toast"),
    hudBrand: $("#hud-brand"),
    progressNav: $("#step-progress"),
    progressFill: $("#progress-fill"),
    sparkBtn: $("#spark-btn"),
    fullscreenBtn: $("#fullscreen-btn"),
    finaleFullscreenBtn: $("#finale-fullscreen-btn"),
    voiceToggle: $("#voice-toggle"),
    voiceLabel: $("#voice-label"),
    musicToggle: $("#music-toggle"),
    musicLabel: $("#music-label"),
    finaleMusicBtn: $("#finale-music-btn"),
    finaleMusicLabel: $("#finale-music-label"),
    sections: $$(".step-section"),
    startBtn: $("#start-magic-btn"),
    welcomeWords: $("#welcome-words"),
    galleryMount: $("#gallery-mount"),
    wishesGrid: $("#wishes-grid"),
    giftBoxBtn: $("#gift-box-btn"),
    boxEmerging: $("#box-emerging-photos"),
    boxRevealCard: $("#box-reveal-card"),
    boxHint: $("#box-hint"),
    boxContinueBtn: $("#box-continue-btn"),
    boxNextBtn: $("#box-next-btn"),
    envelopeStage: $("#envelope-stage"),
    envelopeBtn: $("#envelope-btn"),
    envelopeHint: $("#envelope-hint"),
    letterOpenWrap: $("#letter-open-wrap"),
    letterScroll: $("#letter-scroll"),
    letterBody: $("#letter-body"),
    typeCursor: $("#type-cursor"),
    letterSignature: $("#letter-signature"),
    fastFinishBtn: $("#fast-finish-letter-btn"),
    letterNextWrap: $("#letter-next-wrap"),
    oneLastSurpriseBtn: $("#one-last-surprise-btn"),
    countdownPhase: $("#countdown-phase"),
    countdownNumber: $("#countdown-number"),
    finalePhase: $("#finale-phase"),
    replayBtn: $("#replay-journey-btn"),
    celebrateBtn: $("#celebrate-again-btn"),
    lightbox: $("#memory-lightbox"),
    lightboxBackdrop: $("#lightbox-backdrop"),
    lightboxClose: $("#lightbox-close"),
    lightboxImg: $("#lightbox-img"),
    lightboxDate: $("#lightbox-date"),
    lightboxTitle: $("#lightbox-title"),
    lightboxCaption: $("#lightbox-caption"),
    lightboxPrev: $("#lightbox-prev"),
    lightboxNext: $("#lightbox-next"),
    cursorRing: $("#cursor-ring"),
    cursorDot: $("#cursor-dot")
  };

  /* Audio Engine (Custom MP3 OR Built-in Cinematic Web Audio Soundtrack) */
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.customAudio = null;
      this.playing = false;
      this.loopTimer = null;
      this.bar = 0;
      this.lastPop = 0;
      this.chords = [
        [53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67],
        [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [48, 55, 60, 64]
      ];
      this.arps = [
        [72, 76, 79, 84], [74, 79, 83, 86], [71, 76, 79, 83], [72, 76, 81, 84],
        [69, 74, 77, 81], [71, 74, 79, 83], [72, 76, 79, 84], [76, 79, 84, 88]
      ];
    }
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = state.musicEnabled ? CFG.music.volume : 0;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    unlock() {
      this.ensure();
      if (CFG.music.enabledByDefault && !state.musicAutoStarted) {
        state.musicAutoStarted = true;
        this.setEnabled(true);
      }
    }
    setEnabled(on) {
      state.musicEnabled = on;
      if (CFG.music.customAudioUrl) {
        if (!this.customAudio) {
          this.customAudio = new Audio(CFG.music.customAudioUrl);
          this.customAudio.loop = true;
          this.customAudio.volume = CFG.music.volume;
          this.customAudio.addEventListener("error", () => {
            CFG.music.customAudioUrl = "";
            if (state.musicEnabled) this.startSynth();
          });
        }
        if (on) this.customAudio.play().catch(() => {});
        else this.customAudio.pause();
      } else {
        const ctx = this.ensure();
        if (ctx && this.master) {
          const t = ctx.currentTime;
          this.master.gain.cancelScheduledValues(t);
          this.master.gain.linearRampToValueAtTime(on ? CFG.music.volume : 0, t + 0.35);
        }
        if (on) this.startSynth();
        else this.stopSynth();
      }
      updateAudioUI();
    }
    toggle() {
      this.ensure();
      state.musicAutoStarted = true;
      this.setEnabled(!state.musicEnabled);
    }
    freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    startSynth() {
      if (this.playing) return;
      this.playing = true;
      const playBar = () => {
        if (!this.playing || !state.musicEnabled) return;
        const ctx = this.ensure();
        if (!ctx || !this.master) return;
        const i = this.bar % this.chords.length;
        const now = ctx.currentTime + 0.04;
        this.chords[i].forEach((n) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sine"; o.frequency.value = this.freq(n);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.03, now + 0.65);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 3.5);
        });
        this.arps[i].forEach((n, k) => {
          const st = now + k * 0.42;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "triangle"; o.frequency.value = this.freq(n);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.045, st + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 1.55);
          o.connect(g); g.connect(this.master); o.start(st); o.stop(st + 1.65);
        });
        this.bar++;
        this.loopTimer = setTimeout(playBar, 3200);
      };
      playBar();
    }
    stopSynth() {
      this.playing = false;
      clearTimeout(this.loopTimer);
    }
    chime(freq = 784, dur = 0.45) {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      const ctx = this.ensure(); if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 1.12, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
    }
    celebrateChord() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => setTimeout(() => this.chime(f, 0.72), i * 70));
    }
    pop(grand = false) {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      const now = performance.now();
      if (now - this.lastPop < 145) return;
      this.lastPop = now;
      const ctx = this.ensure(); if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(grand ? 132 : 172, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.24);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(grand ? 0.08 : 0.038, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.28);
    }
  }

  /* Optional Voice Narration */
  const voice = {
    supported: () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    stop() { if (this.supported()) try { window.speechSynthesis.cancel(); } catch (_) {} },
    speak(text, force = false) {
      if (!this.supported() || (!state.voiceEnabled && !force)) return;
      this.stop();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = CFG.music.voiceRate || 1.0;
      u.pitch = CFG.music.voicePitch || 1.1;
      u.volume = 0.85;
      try { window.speechSynthesis.speak(u); } catch (_) {}
    }
  };

  /* Three.js 3D Starfield + Floating Crystal Stars (with Canvas2D fallback) */
  class SkyEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.targetCamZ = 620;
      this.mode = "none";
      this.init();
    }
    init() {
      if (typeof window.THREE !== "undefined") {
        try {
          this.initThree();
          this.mode = "three";
          return;
        } catch (_) {}
      }
      this.init2D();
      this.mode = "2d";
    }
    initThree() {
      const THREE = window.THREE;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 3000);
      this.camera.position.z = 620;
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);

      const tex = this.circleTex();
      const n = window.innerWidth < 680 ? 900 : 1800;
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      const pal = [new THREE.Color(0xffffff), new THREE.Color(CFG.theme.goldBright), new THREE.Color(CFG.theme.blueSoft), new THREE.Color(0xd8b4fe)];
      for (let i = 0; i < n; i++) {
        pos[i * 3] = rand(-1180, 1180); pos[i * 3 + 1] = rand(-880, 880); pos[i * 3 + 2] = rand(-1300, 450);
        const c = pick(pal); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      this.stars = new THREE.Points(g, new THREE.PointsMaterial({
        size: 3.4, map: tex, vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      this.scene.add(this.stars);

      // 3D floating golden/violet crystal octahedrons
      this.crystals = [];
      const cGeo = new THREE.OctahedronGeometry(10, 0);
      for (let i = 0; i < (window.innerWidth < 680 ? 8 : 14); i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xffd166 : 0xa855f7,
          wireframe: true,
          transparent: true,
          opacity: 0.24
        });
        const mesh = new THREE.Mesh(cGeo, mat);
        mesh.position.set(rand(-520, 520), rand(-300, 300), rand(-380, 180));
        mesh.scale.setScalar(rand(0.55, 1.4));
        mesh.userData = { speed: rand(0.25, 0.75), baseY: mesh.position.y, phase: rand(0, 6.28) };
        this.crystals.push(mesh);
        this.scene.add(mesh);
      }
    }
    circleTex() {
      const c = document.createElement("canvas"); c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgba(255,255,255,0.72)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
      return new window.THREE.CanvasTexture(c);
    }
    init2D() {
      this.ctx = this.canvas.getContext("2d");
      this.resize2D();
      const cols = ["#fff", CFG.theme.goldBright, CFG.theme.blueSoft, "#d8b4fe"];
      this.stars2d = Array.from({ length: window.innerWidth < 680 ? 140 : 280 }, () => ({
        x: Math.random(), y: Math.random(), r: rand(0.6, 2.2), a: rand(0.28, 0.95), p: rand(0, 6.28), s: rand(0.8, 2.4), c: pick(cols)
      }));
    }
    resize2D() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(window.innerWidth * dpr);
      this.canvas.height = Math.floor(window.innerHeight * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize() {
      if (this.mode === "three") {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      } else this.resize2D();
    }
    setDepthForScene(scene) {
      this.targetCamZ = scene === 7 ? 420 : 630 - (scene - 1) * 32;
    }
    update(dt, t) {
      const nx = state.mouseX / window.innerWidth - 0.5;
      const ny = state.mouseY / window.innerHeight - 0.5;
      if (this.mode === "three") {
        this.camera.position.x += (nx * 68 - this.camera.position.x) * 0.035;
        this.camera.position.y += (-ny * 44 - this.camera.position.y) * 0.035;
        this.camera.position.z += (this.targetCamZ - this.camera.position.z) * 0.025;
        this.camera.lookAt(0, 0, 0);
        if (!prefersReducedMotion) {
          this.stars.rotation.y = t * 0.012;
          this.crystals.forEach((m) => {
            m.rotation.x += dt * 0.35 * m.userData.speed;
            m.rotation.y += dt * 0.48 * m.userData.speed;
            m.position.y = m.userData.baseY + Math.sin(t * m.userData.speed + m.userData.phase) * 18;
          });
        }
        this.renderer.render(this.scene, this.camera);
      } else {
        const w = window.innerWidth, h = window.innerHeight;
        this.ctx.clearRect(0, 0, w, h);
        for (const s of this.stars2d) {
          this.ctx.globalAlpha = prefersReducedMotion ? s.a : s.a * (0.62 + 0.38 * Math.sin(t * s.s + s.p));
          this.ctx.fillStyle = s.c;
          this.ctx.beginPath();
          this.ctx.arc(s.x * w - nx * 18, s.y * h - ny * 14, s.r, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
      }
    }
  }

  /* Hydrate Theme, Progress, Headline, Wishes, Easter Egg Stars */
  function hydrateUI() {
    const r = document.documentElement.style;
    const t = CFG.theme;
    r.setProperty("--bg-deep", t.bgDeep); r.setProperty("--bg-mid", t.bgMid);
    r.setProperty("--gold", t.gold); r.setProperty("--gold-bright", t.goldBright);
    r.setProperty("--purple", t.purple); r.setProperty("--blue", t.blue);
    r.setProperty("--blue-soft", t.blueSoft); r.setProperty("--silver", t.silver);
    r.setProperty("--rose", t.rose);
    document.title = CFG.siteTitle;

    $$("[data-config]").forEach((el) => {
      const v = getByPath(CFG, el.getAttribute("data-config"));
      if (typeof v === "string") el.textContent = v;
    });

    // 7 Progress dots
    CFG.labels.steps.forEach((lbl, i) => {
      const num = i + 1;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "progress-dot" + (num === 1 ? " is-active" : "");
      dot.dataset.goto = String(num);
      dot.dataset.label = `${num}. ${lbl}`;
      dot.setAttribute("aria-label", `Go to scene ${num}: ${lbl}`);
      dot.addEventListener("click", () => {
        audio.unlock();
        audio.chime(660);
        if (num === 7) startScene7Countdown();
        else goToScene(num);
      });
      dom.progressNav.appendChild(dot);
    });

    // Scene 2 3D golden letters
    dom.welcomeWords.innerHTML = "";
    CFG.welcome.headline.split(" ").forEach((w) => {
      const ws = document.createElement("span");
      ws.className = "welcome-word";
      for (const ch of w) {
        const ls = document.createElement("span");
        ls.className = "welcome-letter";
        ls.textContent = ch;
        ws.appendChild(ls);
      }
      dom.welcomeWords.appendChild(ws);
    });

    // Scene 4 Night Garden 6 flipping wish cards
    dom.wishesGrid.innerHTML = "";
    CFG.wishes.items.forEach((wish) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wish-flip-card";
      card.setAttribute("role", "listitem");
      card.style.setProperty("--wish-accent", wish.accent);
      card.innerHTML = `
        <div class="wish-flip-inner">
          <div class="wish-face wish-front glass-card">
            <span class="wish-icon">${wish.icon}</span>
            <h3 class="wish-title">${wish.title}</h3>
            <span class="wish-open-hint">${wish.frontHint}</span>
          </div>
          <div class="wish-face wish-back glass-card">
            <span class="wish-mini-label">${wish.icon} ${wish.title}</span>
            <p class="wish-msg">${wish.message}</p>
          </div>
        </div>
      `;
      card.addEventListener("click", () => {
        audio.unlock();
        card.classList.toggle("is-flipped");
        const rect = card.getBoundingClientRect();
        fx.spawnSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22, wish.accent);
        audio.chime(card.classList.contains("is-flipped") ? 880 : 620);
        if (card.classList.contains("is-flipped")) {
          drone.flyNearElement(card, rect.left > window.innerWidth / 2 ? "left" : "right");
          drone.setMood("excited", 1600);
          fx.launchFirework(rand(window.innerWidth * 0.16, window.innerWidth * 0.84), rand(window.innerHeight * 0.12, window.innerHeight * 0.34), "ring", [wish.accent, CFG.theme.goldBright]);
        }
      });
      dom.wishesGrid.appendChild(card);
    });

    // Hidden Easter Egg Stars
    const starCoords = [
      { left: "14%", top: "24%" },
      { left: "86%", top: "28%" },
      { left: "80%", top: "76%" },
      { left: "11%", top: "74%" }
    ];
    dom.easterLayer.innerHTML = "";
    CFG.easterEggs.forEach((msg, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "egg-star";
      btn.style.left = starCoords[i % starCoords.length].left;
      btn.style.top = starCoords[i % starCoords.length].top;
      btn.setAttribute("aria-label", `Hidden star message ${i + 1}`);
      btn.textContent = "✦";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.unlock();
        audio.chime(1046.5, 0.55);
        btn.classList.add("is-found");
        fx.spawnSparkBurst(e.clientX, e.clientY, 26, CFG.theme.goldBright);
        showToast(msg);
      });
      dom.easterLayer.appendChild(btn);
    });

    initLanterns();
    updateAudioUI();
    updateVoiceUI();
  }

  function showToast(msg, durationMs = 4200) {
    clearTimeout(timers.toast);
    dom.eggToast.textContent = msg;
    dom.eggToast.hidden = false;
    timers.toast = setTimeout(() => { dom.eggToast.hidden = true; }, durationMs);
  }

  function initLanterns() {
    if (prefersReducedMotion) return;
    dom.lanternLayer.innerHTML = "";
    const colors = [CFG.theme.gold, CFG.theme.purple, CFG.theme.blue, CFG.theme.goldBright];
    for (let i = 0; i < (window.innerWidth < 680 ? 12 : 20); i++) {
      const o = document.createElement("span");
      o.className = "floating-orb";
      const sz = rand(5, 13);
      o.style.width = `${sz}px`; o.style.height = `${sz}px`;
      o.style.left = `${rand(2, 98)}%`;
      o.style.setProperty("--orb-color", pick(colors));
      o.style.setProperty("--orb-opacity", rand(0.28, 0.6).toFixed(2));
      o.style.setProperty("--orb-drift", `${rand(-65, 65).toFixed(0)}px`);
      o.style.animationDuration = `${rand(14, 28).toFixed(1)}s`;
      o.style.animationDelay = `${rand(-24, 0).toFixed(1)}s`;
      dom.lanternLayer.appendChild(o);
    }
  }

  function spawnBackgroundPhotos(opacityClass = "is-soft") {
    const photos = gallery.getPhotos();
    dom.bgPhotos.className = `floating-photos-bg ${opacityClass}`;
    dom.bgPhotos.innerHTML = photos.slice(0, 8).map((p, i) => `
      <img src="${p.src}" alt="" class="bg-drift-photo" style="--bx:${(i * 13 + 6) % 88}%;--bdur:${(18 + (i % 4) * 5)}s;--bdel:${(-i * 3.1).toFixed(1)}s;--bdeg:${(i % 2 === 0 ? -8 : 8)}deg;" />
    `).join("");
  }

  function clearBackgroundPhotos() {
    dom.bgPhotos.innerHTML = "";
  }

  /* Clear Timers */
  function clearSceneTimers() {
    timers.type.forEach(clearTimeout);
    timers.type = [];
    clearInterval(timers.countdown);
    clearInterval(timers.finale);
    clearInterval(timers.ambientFw);
    clearInterval(timers.shooting);
    drone.clearDialogueQueue();
    gallery.stopTimers();
  }

  /* Scene Switcher */
  function updateProgress(scene) {
    document.body.setAttribute("data-scene", String(scene));
    dom.progressFill.style.width = `${((scene - 1) / (state.totalScenes - 1)) * 100}%`;
    $$(".progress-dot").forEach((d, i) => {
      const n = i + 1;
      d.classList.toggle("is-active", n === scene);
      d.classList.toggle("is-complete", n < scene);
    });
  }

  function goToScene(target) {
    const scene = clamp(target, 1, state.totalScenes);
    if (state.isTransitioning) return;
    clearSceneTimers();
    document.body.classList.remove("finale-active", "peaceful-mode");
    clearBackgroundPhotos();

    const prev = dom.sections.find((s) => Number(s.dataset.sceneIndex) === state.scene);
    const next = dom.sections.find((s) => Number(s.dataset.sceneIndex) === scene);
    if (!next) return;

    state.scene = scene;
    updateProgress(scene);
    sky.setDepthForScene(scene);
    if (scene !== 7) drone.flyToScene(scene, 1.05);

    const showNext = () => {
      dom.sections.forEach((s) => { s.hidden = s !== next; s.classList.toggle("is-active", s === next); });
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      if (hasGSAP()) window.gsap.fromTo(next, { opacity: 0, y: 24, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" });
      state.isTransitioning = false;
      enterScene(scene);
    };

    if (prev && prev !== next && hasGSAP()) {
      state.isTransitioning = true;
      window.gsap.to(prev, { opacity: 0, y: -20, duration: 0.34, ease: "power2.in", onComplete: showNext });
    } else showNext();
  }

  function enterScene(scene) {
    fx.setSceneEffects({
      snow: true,
      butterflies: scene === 4,
      hearts: scene === 6 || scene === 7
    });

    timers.shooting = setInterval(() => {
      if (Math.random() < (scene === 4 || scene === 7 ? 0.85 : 0.45)) fx.spawnShootingStar();
    }, scene === 4 ? 2200 : 4800);

    switch (scene) {
      case 1:
        drone.setBeaconColor(CFG.theme.blue);
        drone.setMood("happy");
        drone.saySequence(CFG.opening.droneLines, CFG.opening.droneLed, CFG.timing.openingLineIntervalMs);
        drone.setPointerTarget("#start-magic-btn");
        break;

      case 2:
        drone.setBeaconColor(CFG.theme.gold);
        drone.setMood("excited");
        drone.saySequence(CFG.welcome.droneLines, CFG.welcome.droneLed, 3200);
        drone.setPointerTarget("#scene-2 .btn-next");
        if (hasGSAP()) {
          window.gsap.fromTo(".welcome-letter", { opacity: 0, y: 40, rotateX: -72, scale: 0.8 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.72, stagger: 0.04, ease: "back.out(1.6)" });
        }
        setTimeout(() => drone.spin(), 450);
        fx.spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.25, 75, "rain");
        fx.launchFirework(window.innerWidth * 0.22, window.innerHeight * 0.2, "willow", [CFG.theme.gold, CFG.theme.goldBright]);
        fx.launchFirework(window.innerWidth * 0.78, window.innerHeight * 0.22, "double-ring", [CFG.theme.purple, CFG.theme.gold]);
        timers.ambientFw = setInterval(() => fx.launchFirework(undefined, undefined, null, null, false), 2600);
        break;

      case 3:
        gallery.render();
        drone.setBeaconColor(CFG.theme.purple);
        drone.setMood("happy");
        drone.saySequence(CFG.gallery.droneLines, CFG.gallery.droneLed, 3400);
        drone.setPointerTarget("#scene-3 .btn-next");
        timers.ambientFw = setInterval(() => fx.launchFirework(undefined, rand(60, 220), "peony"), 5400);
        break;

      case 4:
        drone.setBeaconColor(CFG.theme.blueSoft);
        drone.setMood("curious");
        drone.say(CFG.wishes.droneMessage, CFG.wishes.droneLed);
        drone.setPointerTarget("#scene-4 .btn-next");
        timers.ambientFw = setInterval(() => fx.launchFirework(undefined, rand(60, 240), "ring"), 3800);
        break;

      case 5:
        drone.setBeaconColor(CFG.theme.gold);
        if (state.boxOpened) {
          drone.setMood("love");
          drone.say(CFG.memoryBox.droneAfter, CFG.memoryBox.droneLedAfter);
          drone.setPointerTarget("#box-continue-btn");
        } else {
          drone.setMood("curious");
          drone.say(CFG.memoryBox.droneBefore, CFG.memoryBox.droneLedBefore);
          drone.setPointerTarget("#gift-box-btn");
        }
        timers.ambientFw = setInterval(() => fx.launchFirework(undefined, rand(60, 240)), 4400);
        break;

      case 6:
        document.body.classList.add("peaceful-mode");
        if (state.envelopeOpened) {
          showOpenLetter(state.letterFinished);
        } else {
          dom.envelopeStage.hidden = false;
          dom.letterOpenWrap.hidden = true;
          dom.envelopeHint.hidden = false;
          drone.setBeaconColor(CFG.theme.rose);
          drone.setMood("love");
          drone.say(CFG.letter.droneEnvelope, CFG.letter.droneLed);
          drone.setPointerTarget("#envelope-btn");
        }
        break;
    }
  }

  /* Special Memory Box Opening (photos emerge out of box!) */
  function openMemoryBox() {
    if (state.boxOpened) return;
    audio.unlock();
    state.boxOpened = true;
    dom.giftBoxBtn.classList.add("is-opened");
    dom.boxHint.textContent = "A keepsake full of light & memories ✨";

    const r = dom.giftBoxBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    // Fan photos floating outward from the gift box
    const sample = gallery.getPhotos().slice(0, 6);
    dom.boxEmerging.innerHTML = sample.map((p, i) => {
      const ang = -140 + (i / (sample.length - 1)) * 100;
      const dist = window.innerWidth < 680 ? 110 : 195;
      const dx = Math.sin((ang * Math.PI) / 180) * dist;
      const dy = -Math.cos((ang * Math.PI) / 180) * dist * 0.72 - 50;
      return `<img src="${p.src}" alt="" class="emerge-photo" style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--er:${((i - 2.5) * 9).toFixed(1)}deg;--edel:${(i * 0.08).toFixed(2)}s;" />`;
    }).join("");

    audio.celebrateChord();
    fx.spawnConfetti(cx, cy, 120, "cannon");
    fx.spawnSparkBurst(cx, cy, 52, CFG.theme.goldBright);
    fx.launchFirework(window.innerWidth * 0.25, window.innerHeight * 0.22, "double-ring", [CFG.theme.gold, CFG.theme.purple], true);
    fx.launchFirework(window.innerWidth * 0.75, window.innerHeight * 0.2, "heart", [CFG.theme.rose, CFG.theme.gold], true);

    drone.spin();
    drone.say(CFG.memoryBox.droneAfter, CFG.memoryBox.droneLedAfter);
    drone.setMood("love");

    setTimeout(() => {
      dom.giftBoxBtn.hidden = true;
      dom.boxRevealCard.hidden = false;
      dom.boxNextBtn.hidden = true;
      drone.setPointerTarget("#box-continue-btn");
    }, 850);
  }

  /* Animated Envelope & Typewriter Letter */
  function openEnvelope() {
    if (state.envelopeOpened) return;
    audio.unlock();
    audio.celebrateChord();
    state.envelopeOpened = true;
    dom.envelopeBtn.classList.add("is-opening");
    fx.spawnHeartShower(12);
    setTimeout(() => showOpenLetter(false), 780);
  }

  function showOpenLetter(instant = false) {
    dom.envelopeStage.hidden = true;
    dom.envelopeHint.hidden = true;
    dom.letterOpenWrap.hidden = false;
    spawnBackgroundPhotos("is-soft");
    fx.setSceneEffects({ hearts: true, snow: true, butterflies: false });
    drone.setPointerTarget(null);
    drone.say(CFG.letter.droneTyping, "♥");

    dom.letterBody.innerHTML = "";
    dom.typeCursor.classList.remove("is-done");
    dom.letterSignature.classList.remove("is-visible");
    dom.letterNextWrap.hidden = true;
    dom.fastFinishBtn.hidden = false;

    const finishLetter = () => {
      state.letterFinished = true;
      dom.typeCursor.classList.add("is-done");
      dom.letterSignature.classList.add("is-visible");
      dom.fastFinishBtn.hidden = true;
      dom.letterNextWrap.hidden = false;
      drone.say(CFG.letter.droneDone, "♥");
      drone.setPointerTarget("#one-last-surprise-btn");
      fx.spawnSparkBurst(window.innerWidth / 2, window.innerHeight * 0.65, 28, CFG.theme.gold);
    };

    if (instant || prefersReducedMotion) {
      CFG.letter.paragraphs.forEach((txt) => {
        const sp = document.createElement("span");
        sp.className = "letter-paragraph";
        sp.textContent = txt;
        dom.letterBody.appendChild(sp);
      });
      finishLetter();
      return;
    }

    dom.fastFinishBtn.onclick = () => {
      timers.type.forEach(clearTimeout);
      timers.type = [];
      dom.letterBody.innerHTML = "";
      CFG.letter.paragraphs.forEach((txt) => {
        const sp = document.createElement("span");
        sp.className = "letter-paragraph";
        sp.textContent = txt;
        dom.letterBody.appendChild(sp);
      });
      finishLetter();
    };

    let pIdx = 0, cIdx = 0, cur = null;
    const typeNext = () => {
      if (state.scene !== 6 || state.letterFinished) return;
      if (pIdx >= CFG.letter.paragraphs.length) { finishLetter(); return; }
      if (!cur) {
        cur = document.createElement("span");
        cur.className = "letter-paragraph";
        dom.letterBody.appendChild(cur);
      }
      const line = CFG.letter.paragraphs[pIdx];
      cIdx++;
      cur.textContent = line.slice(0, cIdx);
      dom.letterScroll.scrollTop = dom.letterScroll.scrollHeight;
      if (cIdx >= line.length) {
        pIdx++; cIdx = 0; cur = null;
        timers.type.push(setTimeout(typeNext, CFG.timing.typewriterParagraphPauseMs));
      } else {
        const ch = line[cIdx - 1];
        timers.type.push(setTimeout(typeNext, ch === "." || ch === "!" ? CFG.timing.typewriterCharMs * 4.5 : CFG.timing.typewriterCharMs));
      }
    };
    timers.type.push(setTimeout(typeNext, 420));
  }

  /* Scene 7: Dramatic 5-Second Countdown -> Spectacular Grand Finale */
  function startScene7Countdown() {
    clearSceneTimers();
    state.scene = 7;
    updateProgress(7);
    sky.setDepthForScene(7);
    document.body.classList.remove("peaceful-mode", "finale-active");
    dom.sections.forEach((s) => { s.hidden = s.dataset.sceneIndex !== "7"; s.classList.toggle("is-active", s.dataset.sceneIndex === "7"); });
    dom.countdownPhase.hidden = false;
    dom.finalePhase.hidden = true;
    clearBackgroundPhotos();
    fx.setSceneEffects({ hearts: true, snow: true, butterflies: false });

    drone.startOrbit("countdown");
    drone.say(CFG.finale.droneCountdown, String(CFG.timing.countdownStart));

    let count = CFG.timing.countdownStart || 5;
    const tick = (val) => {
      dom.countdownNumber.textContent = String(val);
      dom.countdownNumber.classList.remove("is-tick");
      void dom.countdownNumber.offsetWidth;
      dom.countdownNumber.classList.add("is-tick");
      $$(".countdown-pulse-ring").forEach((r) => { r.classList.remove("is-pulsing"); void r.offsetWidth; r.classList.add("is-pulsing"); });
      drone.setLed(String(val));
      audio.chime(val === 1 ? 880 : 440 + (5 - val) * 75, 0.55);
      fx.spawnSparkBurst(window.innerWidth / 2, window.innerHeight / 2, 28, val === 1 ? CFG.theme.goldBright : CFG.theme.purple);
      if (val <= 3) fx.launchFirework(undefined, rand(window.innerHeight * 0.14, window.innerHeight * 0.36), "ring");
    };
    tick(count);
    timers.countdown = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(timers.countdown);
        launchGrandFinale();
      } else tick(count);
    }, 1000);
  }

  function launchGrandFinale() {
    document.body.classList.add("finale-active");
    dom.countdownPhase.hidden = true;
    dom.finalePhase.hidden = false;
    if (hasGSAP()) window.gsap.fromTo(dom.finalePhase, { opacity: 0, scale: 0.85, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(1.4)" });

    spawnBackgroundPhotos("is-finale");
    drone.startOrbit("finale");
    drone.say(CFG.finale.droneFinale, "2027");
    fireFinaleSalvo();
    fx.spawnHeartShower(20);

    timers.finale = setInterval(() => {
      if (state.scene !== 7) return;
      for (let i = 0; i < (Math.random() < 0.45 ? 3 : 2); i++) {
        setTimeout(() => fx.launchFirework(rand(window.innerWidth * 0.08, window.innerWidth * 0.92), rand(window.innerHeight * 0.08, window.innerHeight * 0.45), null, null, true), i * 180);
      }
      if (Math.random() < 0.5) fx.spawnConfetti(window.innerWidth / 2, 0, 26, "rain");
      if (Math.random() < 0.5) fx.spawnShootingStar();
    }, 1350);
  }

  function fireFinaleSalvo() {
    audio.celebrateChord();
    fx.spawnConfetti(window.innerWidth * 0.24, window.innerHeight * 0.3, 68, "cannon");
    fx.spawnConfetti(window.innerWidth * 0.76, window.innerHeight * 0.3, 68, "cannon");
    fx.spawnConfetti(window.innerWidth * 0.5, -10, 52, "rain");
    const xs = [0.14, 0.32, 0.5, 0.68, 0.86];
    const pats = ["willow", "double-ring", "heart", "chrysanthemum", "willow"];
    xs.forEach((px, i) => setTimeout(() => fx.launchFirework(window.innerWidth * px, window.innerHeight * rand(0.14, 0.34), pats[i], null, true), i * 175));
  }

  function replayAll() {
    audio.unlock();
    audio.chime(659.25);
    clearSceneTimers();
    drone.stopOrbit();
    state.boxOpened = false;
    state.envelopeOpened = false;
    state.letterFinished = false;
    dom.giftBoxBtn.hidden = false;
    dom.giftBoxBtn.classList.remove("is-opened");
    dom.boxRevealCard.hidden = true;
    dom.boxNextBtn.hidden = false;
    dom.boxEmerging.innerHTML = "";
    dom.boxHint.textContent = CFG.memoryBox.hint;
    dom.envelopeBtn.classList.remove("is-opening");
    $$(".wish-flip-card").forEach((c) => c.classList.remove("is-flipped"));
    goToScene(1);
  }

  /* Lightbox */
  function openLightbox(idx) {
    const photos = gallery.getPhotos();
    state.lightboxIndex = ((idx % photos.length) + photos.length) % photos.length;
    const p = photos[state.lightboxIndex];
    dom.lightboxImg.src = p.src;
    dom.lightboxImg.alt = p.title;
    dom.lightboxDate.textContent = p.date;
    dom.lightboxTitle.textContent = p.title;
    dom.lightboxCaption.textContent = p.caption;
    dom.lightbox.hidden = false;
    dom.lightboxClose.focus();
  }
  const closeLightbox = () => { dom.lightbox.hidden = true; };

  /* UI Updates */
  function updateAudioUI() {
    dom.musicToggle.classList.toggle("is-on", state.musicEnabled);
    dom.musicToggle.setAttribute("aria-pressed", String(state.musicEnabled));
    dom.musicLabel.textContent = state.musicEnabled ? "Music On" : "Music Off";
    dom.finaleMusicLabel.textContent = state.musicEnabled ? CFG.labels.muteMusic : CFG.labels.unmuteMusic;
    dom.finaleMusicBtn.classList.toggle("is-on", state.musicEnabled);
  }

  function updateVoiceUI() {
    dom.voiceToggle.classList.toggle("is-on", state.voiceEnabled);
    dom.voiceToggle.setAttribute("aria-pressed", String(state.voiceEnabled));
    dom.voiceLabel.textContent = state.voiceEnabled ? CFG.labels.voiceOn : CFG.labels.voiceOff;
    if (!voice.supported()) {
      dom.voiceToggle.hidden = true;
      $("#bubble-speak-btn").hidden = true;
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function initCustomCursor() {
    if (isTouchDevice || prefersReducedMotion || !CFG.effects.cursorSparkles) return;
    document.body.classList.add("has-custom-cursor");
    let rx = state.mouseX, ry = state.mouseY, tick = 0;
    window.addEventListener("mousemove", (e) => {
      state.mouseX = e.clientX; state.mouseY = e.clientY;
      dom.cursorRing.style.opacity = "1"; dom.cursorDot.style.opacity = "1";
      dom.cursorDot.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
      if (++tick % 4 === 0) fx.spawnTrailSpark(e.clientX, e.clientY, Math.random() < 0.5 ? CFG.theme.gold : CFG.theme.blueSoft);
      drone.updateEyes(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener("mouseover", (e) => {
      dom.cursorRing.classList.toggle("is-hover", Boolean(e.target.closest("button, a, label, .polaroid-card, .wish-flip-card, .c3d-item, .egg-star")));
    });
    const loopC = () => {
      rx += (state.mouseX - rx) * 0.16; ry += (state.mouseY - ry) * 0.16;
      dom.cursorRing.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px) translate(-50%,-50%)`;
      requestAnimationFrame(loopC);
    };
    requestAnimationFrame(loopC);
  }

  function bindEvents() {
    dom.startBtn.addEventListener("click", () => {
      audio.unlock();
      audio.celebrateChord();
      drone.spin();
      goToScene(2);
    });
    dom.hudBrand.addEventListener("click", (e) => { e.preventDefault(); goToScene(1); });
    $$("[data-action='next']").forEach((b) => b.addEventListener("click", () => { audio.unlock(); audio.chime(784); goToScene(state.scene + 1); }));
    $$("[data-action='prev']").forEach((b) => b.addEventListener("click", () => { audio.unlock(); audio.chime(523.25); goToScene(state.scene - 1); }));

    dom.musicToggle.addEventListener("click", () => audio.toggle());
    dom.finaleMusicBtn.addEventListener("click", () => audio.toggle());
    dom.fullscreenBtn.addEventListener("click", toggleFullscreen);
    dom.finaleFullscreenBtn.addEventListener("click", toggleFullscreen);

    dom.voiceToggle.addEventListener("click", () => {
      audio.unlock();
      state.voiceEnabled = !state.voiceEnabled;
      updateVoiceUI();
      if (state.voiceEnabled && drone.currentMessage) voice.speak(drone.currentMessage, true);
      else voice.stop();
    });
    $("#bubble-speak-btn").addEventListener("click", (e) => {
      e.stopPropagation(); audio.unlock();
      if (drone.currentMessage) voice.speak(drone.currentMessage, true);
    });
    dom.sparkBtn.addEventListener("click", () => {
      audio.unlock();
      fx.launchFirework(rand(window.innerWidth * 0.15, window.innerWidth * 0.85), rand(window.innerHeight * 0.12, window.innerHeight * 0.38), null, null, true);
    });
    $("#drone-unit").addEventListener("click", (e) => {
      e.stopPropagation(); audio.unlock(); audio.chime(1046.5, 0.35); drone.handleTap();
    });

    dom.giftBoxBtn.addEventListener("click", openMemoryBox);
    dom.boxContinueBtn.addEventListener("click", () => { audio.unlock(); audio.chime(880); goToScene(6); });
    dom.envelopeBtn.addEventListener("click", openEnvelope);
    dom.oneLastSurpriseBtn.addEventListener("click", () => { audio.unlock(); audio.chime(880); startScene7Countdown(); });
    dom.replayBtn.addEventListener("click", replayAll);
    dom.celebrateBtn.addEventListener("click", () => { audio.unlock(); drone.spin(); fireFinaleSalvo(); fx.spawnHeartShower(16); });

    document.addEventListener("click", (e) => {
      if (e.target.closest("button, a, label, input, .glass-card, .polaroid-card, .wish-flip-card, .drone-bubble, .egg-star")) return;
      audio.unlock();
      fx.launchFirework(e.clientX, Math.min(e.clientY, window.innerHeight * 0.6));
    });

    dom.lightboxClose.addEventListener("click", closeLightbox);
    dom.lightboxBackdrop.addEventListener("click", closeLightbox);
    dom.lightboxPrev.addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    dom.lightboxNext.addEventListener("click", () => openLightbox(state.lightboxIndex + 1));

    window.addEventListener("keydown", (e) => {
      if (!dom.lightbox.hidden) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
        if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
        return;
      }
      if (e.key === "ArrowRight" && state.scene < 6) goToScene(state.scene + 1);
      if (e.key === "ArrowLeft" && state.scene > 1 && state.scene < 7) goToScene(state.scene - 1);
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        sky.resize(); fx.resize(); initLanterns();
        if (drone.orbitMode === "none") drone.flyToScene(state.scene, 0.5);
        drone.updatePointer();
      }, 120);
    });
    window.addEventListener("scroll", () => drone.updatePointer(), { passive: true });
  }

  let sky, fx, audio, drone, gallery;
  let lastT = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    sky.update(dt, now / 1000);
    fx.update(dt, now / 1000);
    drone.updateOrbit(dt);
    requestAnimationFrame(frame);
  }

  function boot() {
    audio = new AudioEngine();
    sky = new SkyEngine(dom.threeCanvas);
    fx = new window.NYMFireworks(dom.fxCanvas, CFG, (grand) => audio.pop(grand));
    drone = new window.NYMDrone({
      rig: $("#drone-rig"),
      unit: $("#drone-unit"),
      pointer: $("#drone-pointer"),
      bubble: $("#drone-bubble"),
      bubbleName: $("#drone-bubble-name"),
      bubbleText: $("#drone-bubble-text"),
      ledText: $("#drone-led-text"),
      pupilL: $("#drone-pupil-left"),
      pupilR: $("#drone-pupil-right"),
      beaconDot: $("#drone-beacon-dot")
    }, fx, CFG, () => showToast("Secret Unlocked: Nova sends you a shower of 2027 love! ❤️"));
    drone.setVoiceHandler((msg) => voice.speak(msg));

    gallery = new window.NYMGallery(dom.galleryMount, CFG, {
      onOpenLightbox: openLightbox,
      onPhotoFocus: (photo, el) => {
        if (state.scene === 3) {
          drone.say(`"${photo.title}" — ${photo.date}`, "SNAP", false);
          if (el) drone.flyNearElement(el, "right");
        }
      }
    });

    hydrateUI();
    bindEvents();
    initCustomCursor();
    updateProgress(1);
    requestAnimationFrame(frame);

    // Cinematic black screen -> slow starry reveal -> drone swoops toward visitor
    setTimeout(() => dom.curtain.classList.add("is-faded"), 220);
    setTimeout(() => {
      dom.curtain.hidden = true;
      fx.spawnShootingStar();
      const target = drone.getAnchorForScene(1);
      drone.x = window.innerWidth / 2 - 62;
      drone.y = -180;
      drone.scale = 0.45;
      drone.render();
      drone.flyTo(target.x, target.y, 1.55, 1);
      drone.bubble.setAttribute("data-pos", target.bubblePos);
      setTimeout(() => enterScene(1), 700);
    }, prefersReducedMotion ? 300 : CFG.timing.openingFadeMs);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
