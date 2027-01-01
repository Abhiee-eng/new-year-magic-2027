/* =====================================================================
   New Year Magic 2027 — Interactive Cinematic Experience Engine
   ===================================================================== */

(() => {
  "use strict";

  const CFG = window.NYM_CONFIG;
  if (!CFG) {
    console.error("NYM_CONFIG missing. Ensure config.js loads before script.js.");
    return;
  }

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia &&
    window.matchMedia("(pointer: coarse)").matches;
  const hasGSAP = () => typeof window.gsap !== "undefined" && !prefersReducedMotion;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const getByPath = (obj, path) =>
    path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);

  /* Global App State */
  const state = {
    currentStep: 1,
    totalSteps: 6,
    isTransitioning: false,
    giftOpened: false,
    step6Phase: "letter", // "letter" | "countdown" | "finale"
    musicEnabled: false,
    musicAutoStarted: false,
    voiceEnabled: Boolean(CFG.music.voiceNarrationDefault),
    lightboxIndex: 0,
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2,
    pointerActive: false
  };

  /* Timer handles for clean cancellation */
  let typewriterTimers = [];
  let countdownInterval = null;
  let finaleSalvoTimer = null;
  let ambientFireworkTimer = null;
  let shootingStarTimer = null;
  let autoAdvanceTimer = null;
  let bubbleTypeTimer = null;
  let currentDroneMessage = "";

  /* DOM Cache */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const dom = {
    loadingScreen: $("#loading-screen"),
    loadingStatus: $("#loading-status"),
    loadingBarFill: $("#loading-bar-fill"),
    progressNav: $("#step-progress"),
    progressFill: $("#progress-fill"),
    musicToggle: $("#music-toggle"),
    musicLabel: $("#music-label"),
    finaleMusicBtn: $("#finale-music-btn"),
    finaleMusicLabel: $("#finale-music-label"),
    voiceToggle: $("#voice-toggle"),
    voiceLabel: $("#voice-label"),
    sparkBtn: $("#spark-btn"),
    hudBrand: $("#hud-brand"),
    sections: $$(".step-section"),
    startBtn: $("#start-journey-btn"),
    welcomeWords: $("#welcome-words"),
    welcomeStats: $("#welcome-stats"),
    memoryGrid: $("#memory-grid"),
    wishesGrid: $("#wishes-grid"),
    giftBoxBtn: $("#gift-box-btn"),
    giftRevealCard: $("#surprise-reveal-card"),
    surpriseHint: $("#surprise-hint"),
    surpriseContinueBtn: $("#surprise-continue-btn"),
    surpriseNextBtn: $("#surprise-next-btn"),
    letterPhase: $("#letter-phase"),
    letterScroll: $("#letter-scroll"),
    letterBody: $("#letter-body"),
    typeCursor: $("#type-cursor"),
    letterSignature: $("#letter-signature"),
    skipCountdownBtn: $("#skip-countdown-btn"),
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
    droneRig: $("#drone-rig"),
    droneUnit: $("#drone-unit"),
    dronePointer: $("#drone-pointer"),
    droneBubble: $("#drone-bubble"),
    droneBubbleName: $("#drone-bubble-name"),
    droneBubbleText: $("#drone-bubble-text"),
    bubbleSpeakBtn: $("#bubble-speak-btn"),
    droneLedText: $("#drone-led-text"),
    dronePupilLeft: $("#drone-pupil-left"),
    dronePupilRight: $("#drone-pupil-right"),
    droneBeaconDot: $("#drone-beacon-dot"),
    cursorRing: $("#cursor-ring"),
    cursorDot: $("#cursor-dot"),
    threeCanvas: $("#three-canvas"),
    fxCanvas: $("#fx-canvas"),
    lanternLayer: $("#lantern-layer")
  };

  /* ===================================================================
     1. Apply Theme & Hydrate Content From config.js
     =================================================================== */
  function applyThemeAndContent() {
    const root = document.documentElement.style;
    const t = CFG.theme;
    root.setProperty("--bg-deep", t.bgDeep);
    root.setProperty("--bg-mid", t.bgMid);
    root.setProperty("--bg-nebula", t.bgNebula);
    root.setProperty("--gold", t.gold);
    root.setProperty("--gold-bright", t.goldBright);
    root.setProperty("--gold-deep", t.goldDeep);
    root.setProperty("--purple", t.purple);
    root.setProperty("--purple-deep", t.purpleDeep);
    root.setProperty("--blue", t.blue);
    root.setProperty("--blue-soft", t.blueSoft);
    root.setProperty("--silver", t.silver);
    root.setProperty("--rose", t.rose);

    document.title = CFG.siteTitle;
    dom.droneBubbleName.textContent = CFG.droneName;

    $$("[data-config]").forEach((el) => {
      const value = getByPath(CFG, el.getAttribute("data-config"));
      if (typeof value === "string") {
        el.textContent = value;
      }
    });

    // Build Progress Dots
    CFG.labels.steps.forEach((label, idx) => {
      const stepNum = idx + 1;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "progress-dot" + (stepNum === 1 ? " is-active" : "");
      dot.setAttribute("data-goto", String(stepNum));
      dot.setAttribute("data-label", `${stepNum}. ${label}`);
      dot.setAttribute("aria-label", `Go to step ${stepNum}: ${label}`);
      dot.addEventListener("click", () => {
        audio.unlock();
        audio.playChime(660);
        goToStep(stepNum);
      });
      dom.progressNav.appendChild(dot);
    });

    // Build Step 2 animated golden letters
    const words = CFG.welcome.headline.split(" ");
    dom.welcomeWords.innerHTML = "";
    words.forEach((word) => {
      const wSpan = document.createElement("span");
      wSpan.className = "welcome-word";
      for (const ch of word) {
        const lSpan = document.createElement("span");
        lSpan.className = "welcome-letter";
        lSpan.textContent = ch;
        wSpan.appendChild(lSpan);
      }
      dom.welcomeWords.appendChild(wSpan);
    });

    // Build Welcome highlights
    dom.welcomeStats.innerHTML = "";
    CFG.welcome.highlights.forEach((item) => {
      const div = document.createElement("div");
      div.className = "stat-item";
      div.innerHTML = `
        <span class="stat-value">${escapeHtml(item.value)}</span>
        <span class="stat-label">${escapeHtml(item.label)}</span>
      `;
      dom.welcomeStats.appendChild(div);
    });

    // Build Memory Lane Cards
    dom.memoryGrid.innerHTML = "";
    CFG.memories.items.forEach((mem, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.setAttribute("role", "listitem");
      card.setAttribute("aria-label", `Open memory: ${mem.title}`);
      card.style.setProperty("--float-dur", `${(5.2 + (idx % 3) * 1.1).toFixed(1)}s`);
      card.style.setProperty("--float-delay", `${(-idx * 0.85).toFixed(2)}s`);
      card.style.setProperty("--tilt-deg", `${idx % 2 === 0 ? -0.9 : 0.9}deg`);
      card.innerHTML = `
        <div class="memory-media">
          <img src="${escapeAttr(mem.image)}" alt="${escapeAttr(mem.title)}" loading="eager" decoding="async" />
          <span class="memory-date-pill">${escapeHtml(mem.date)}</span>
        </div>
        <div class="memory-body">
          <h3 class="memory-title">${escapeHtml(mem.title)}</h3>
          <p class="memory-caption">${escapeHtml(mem.caption)}</p>
        </div>
      `;
      // Subtle fallback artwork if a user replaces a filename incorrectly
      const img = card.querySelector("img");
      img.addEventListener("error", () => {
        img.src = createFallbackPoster(mem.title, mem.date);
      });
      card.addEventListener("click", () => {
        audio.unlock();
        audio.playChime(740);
        openLightbox(idx);
      });
      // Soft 3D hover tilt on non-touch desktop
      if (!isTouchDevice && !prefersReducedMotion) {
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) translateY(-8px) scale(1.02)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      }
      dom.memoryGrid.appendChild(card);
    });

    // Build Wish Cards
    dom.wishesGrid.innerHTML = "";
    CFG.wishes.items.forEach((wish) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wish-card";
      card.setAttribute("role", "listitem");
      card.style.setProperty("--wish-accent", wish.accent);
      card.style.setProperty("--wish-accent-soft", wish.accentSoft);
      card.innerHTML = `
        <div class="wish-top">
          <span class="wish-icon" aria-hidden="true">${escapeHtml(wish.icon)}</span>
          <span class="wish-tag">${escapeHtml(wish.tag)}</span>
        </div>
        <h3 class="wish-title">${escapeHtml(wish.title)}</h3>
        <p class="wish-text">${escapeHtml(wish.text)}</p>
      `;
      card.addEventListener("click", () => {
        audio.unlock();
        audio.playChime(880);
        card.classList.remove("is-sparked");
        void card.offsetWidth;
        card.classList.add("is-sparked");
        const r = card.getBoundingClientRect();
        fx.spawnSparkBurst(r.left + r.width / 2, r.top + r.height / 2, 26, wish.accent);
        fx.launchFirework(rand(window.innerWidth * 0.18, window.innerWidth * 0.82), rand(window.innerHeight * 0.12, window.innerHeight * 0.38), "ring", [wish.accent, CFG.theme.goldBright]);
        drone.setMood("excited", 1800);
      });
      dom.wishesGrid.appendChild(card);
    });

    updateAudioUI();
    updateVoiceUI();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function createFallbackPoster(title, date) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="55%" stop-color="#3b0764"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <circle cx="400" cy="240" r="140" fill="#ffd166" opacity="0.16"/>
      <text x="400" y="295" text-anchor="middle" fill="#ffd166" font-family="Georgia,serif" font-size="38">${escapeHtml(title)}</text>
      <text x="400" y="345" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="20" opacity="0.75">${escapeHtml(date)}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ===================================================================
     2. Ambient Floating Lantern / Bokeh Orbs
     =================================================================== */
  function initLanterns() {
    if (prefersReducedMotion || !dom.lanternLayer) return;
    const colors = [CFG.theme.gold, CFG.theme.blue, CFG.theme.purple, CFG.theme.goldBright];
    const count = window.innerWidth < 680 ? 12 : 20;
    dom.lanternLayer.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const orb = document.createElement("span");
      orb.className = "floating-orb";
      const size = rand(5, 13);
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${rand(2, 98)}%`;
      orb.style.setProperty("--orb-color", pick(colors));
      orb.style.setProperty("--orb-opacity", rand(0.28, 0.62).toFixed(2));
      orb.style.setProperty("--orb-drift", `${rand(-70, 70).toFixed(0)}px`);
      orb.style.animationDuration = `${rand(14, 28).toFixed(1)}s`;
      orb.style.animationDelay = `${rand(-24, 0).toFixed(1)}s`;
      dom.lanternLayer.appendChild(orb);
    }
  }

  /* ===================================================================
     3. 3D Starry Sky Engine (Three.js with seamless Canvas2D Fallback)
     =================================================================== */
  class SkyEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.mode = "none";
      this.targetCamX = 0;
      this.targetCamY = 0;
      this.targetCamZ = 600;
      this.stars2d = [];
      this.init();
    }

    init() {
      if (typeof window.THREE !== "undefined") {
        try {
          this.initThree();
          this.mode = "three";
          return;
        } catch (err) {
          console.warn("WebGL unavailable, falling back to Canvas2D sky:", err);
        }
      }
      this.initCanvas2D();
      this.mode = "2d";
    }

    initThree() {
      const THREE = window.THREE;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 3000);
      this.camera.position.z = 600;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: false,
        powerPreference: "high-performance"
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);

      const starTex = this.createCircleTexture("#ffffff");
      const starCount = window.innerWidth < 680 ? 850 : 1700;
      const positions = new Float32Array(starCount * 3);
      const colors = new Float32Array(starCount * 3);
      const palette = [
        new THREE.Color(0xffffff),
        new THREE.Color(CFG.theme.goldBright),
        new THREE.Color(CFG.theme.blueSoft),
        new THREE.Color(0xd8b4fe)
      ];

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        positions[i3] = rand(-1150, 1150);
        positions[i3 + 1] = rand(-850, 850);
        positions[i3 + 2] = rand(-1300, 450);
        const col = pick(palette);
        colors[i3] = col.r;
        colors[i3 + 1] = col.g;
        colors[i3 + 2] = col.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: window.innerWidth < 680 ? 3.2 : 3.5,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      this.starField = new THREE.Points(geo, mat);
      this.scene.add(this.starField);

      // Soft golden/purple floating nebula dust layer
      const dustCount = window.innerWidth < 680 ? 65 : 130;
      const dPos = new Float32Array(dustCount * 3);
      const dCol = new Float32Array(dustCount * 3);
      const dPalette = [
        new THREE.Color(CFG.theme.gold),
        new THREE.Color(CFG.theme.purple),
        new THREE.Color(CFG.theme.blue)
      ];
      for (let i = 0; i < dustCount; i++) {
        const i3 = i * 3;
        dPos[i3] = rand(-850, 850);
        dPos[i3 + 1] = rand(-560, 560);
        dPos[i3 + 2] = rand(-400, 380);
        const col = pick(dPalette);
        dCol[i3] = col.r;
        dCol[i3 + 1] = col.g;
        dCol[i3 + 2] = col.b;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
      dGeo.setAttribute("color", new THREE.BufferAttribute(dCol, 3));
      const dMat = new THREE.PointsMaterial({
        size: 16,
        map: starTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.dustField = new THREE.Points(dGeo, dMat);
      this.scene.add(this.dustField);
    }

    createCircleTexture(color) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, color);
      g.addColorStop(0.35, "rgba(255,255,255,0.75)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new window.THREE.CanvasTexture(c);
    }

    initCanvas2D() {
      this.ctx = this.canvas.getContext("2d");
      this.resize2D();
      const count = window.innerWidth < 680 ? 150 : 280;
      const colors = ["#ffffff", CFG.theme.goldBright, CFG.theme.blueSoft, "#d8b4fe"];
      this.stars2d = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.6, 2.2),
        alpha: rand(0.25, 0.95),
        twinkleSpeed: rand(0.8, 2.6),
        phase: rand(0, Math.PI * 2),
        depth: rand(0.2, 1.0),
        color: pick(colors)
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
      } else if (this.mode === "2d") {
        this.resize2D();
      }
    }

    setStepDepth(step) {
      this.targetCamZ = 620 - (step - 1) * 48;
    }

    update(dt, timeSec) {
      const nx = state.mouseX / window.innerWidth - 0.5;
      const ny = state.mouseY / window.innerHeight - 0.5;

      if (this.mode === "three") {
        this.targetCamX = nx * 70;
        this.targetCamY = -ny * 45;
        this.camera.position.x += (this.targetCamX - this.camera.position.x) * 0.035;
        this.camera.position.y += (this.targetCamY - this.camera.position.y) * 0.035;
        this.camera.position.z += (this.targetCamZ - this.camera.position.z) * 0.025;
        this.camera.lookAt(0, 0, 0);

        if (!prefersReducedMotion) {
          this.starField.rotation.y = timeSec * 0.012;
          this.starField.rotation.x = Math.sin(timeSec * 0.08) * 0.04;
          this.dustField.rotation.y = -timeSec * 0.018;
          this.dustField.rotation.z = timeSec * 0.008;
        }
        this.renderer.render(this.scene, this.camera);
      } else if (this.mode === "2d") {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, w, h);
        for (const s of this.stars2d) {
          const twinkle = prefersReducedMotion ? 1 : 0.65 + 0.35 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
          const ox = -nx * 24 * s.depth;
          const oy = -ny * 18 * s.depth;
          ctx.globalAlpha = s.alpha * twinkle;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc((s.x * w + ox + w) % w, (s.y * h + oy + h) % h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  /* ===================================================================
     4. Fireworks, Confetti, Shooting Stars & Stardust Engine
     =================================================================== */
  class FxEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.shells = [];
      this.particles = [];
      this.rings = [];
      this.confetti = [];
      this.shootingStars = [];
      this.flashAlpha = 0;
      this.flashColor = "#ffd166";
      this.resize();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.floor(this.w * dpr);
      this.canvas.height = Math.floor(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    launchFirework(targetX, targetY, pattern = null, colors = null, grand = false) {
      if (prefersReducedMotion && !grand) return;
      const x = targetX !== undefined ? targetX : rand(this.w * 0.14, this.w * 0.86);
      const y = targetY !== undefined ? targetY : rand(this.h * 0.12, this.h * 0.44);
      const startX = x + rand(-65, 65);
      const startY = this.h + 10;
      const palette = colors || [pick(CFG.theme.fireworkPalette), pick(CFG.theme.fireworkPalette), "#ffffff"];
      const patterns = ["peony", "chrysanthemum", "willow", "ring", "double-ring", "heart"];
      const chosenPattern = pattern || pick(patterns);
      const speed = rand(0.68, 0.92);

      this.shells.push({
        x: startX,
        y: startY,
        startX,
        startY,
        targetX: x,
        targetY: y,
        progress: 0,
        duration: speed,
        color: palette[0],
        palette,
        pattern: chosenPattern,
        grand,
        trail: []
      });
    }

    explodeShell(shell) {
      const { targetX: x, targetY: y, palette, pattern, grand } = shell;
      const maxParticles = grand ? 1200 : 850;
      if (this.particles.length > maxParticles) return;

      this.flashAlpha = Math.max(this.flashAlpha, grand ? 0.14 : 0.06);
      this.flashColor = palette[0];

      if (grand || pattern === "ring" || pattern === "double-ring") {
        this.rings.push({
          x,
          y,
          r: 8,
          maxR: grand ? rand(110, 175) : rand(68, 110),
          color: palette[0],
          alpha: 0.72
        });
      }

      if (pattern === "heart") {
        const count = grand ? 72 : 52;
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = grand ? rand(0.18, 0.24) : rand(0.13, 0.18);
          this.particles.push({
            x, y,
            vx: hx * scale * 24,
            vy: hy * scale * 24,
            size: rand(2.2, 3.6),
            color: i % 3 === 0 ? "#ffffff" : (i % 2 === 0 ? "#fb7185" : CFG.theme.gold),
            alpha: 1,
            life: rand(1.15, 1.65),
            age: 0,
            gravity: 42,
            drag: 0.965,
            twinkle: true,
            trail: []
          });
        }
      } else if (pattern === "double-ring") {
        const outer = grand ? 58 : 40;
        for (let i = 0; i < outer; i++) {
          const a = (i / outer) * Math.PI * 2;
          const spd = grand ? 245 : 175;
          this.particles.push({
            x, y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(2, 3.3),
            color: palette[0],
            alpha: 1,
            life: rand(1.1, 1.55),
            age: 0,
            gravity: 58,
            drag: 0.965,
            twinkle: true,
            trail: []
          });
        }
        const inner = grand ? 36 : 24;
        for (let i = 0; i < inner; i++) {
          const a = (i / inner) * Math.PI * 2;
          const spd = grand ? 140 : 98;
          this.particles.push({
            x, y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(2, 3.1),
            color: palette[1] || CFG.theme.blueSoft,
            alpha: 1,
            life: rand(1.0, 1.4),
            age: 0,
            gravity: 50,
            drag: 0.962,
            twinkle: true,
            trail: []
          });
        }
      } else if (pattern === "ring") {
        const count = grand ? 56 : 38;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const spd = (grand ? 215 : 155) + rand(-14, 14);
          this.particles.push({
            x, y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: rand(2.1, 3.4),
            color: i % 4 === 0 ? "#ffffff" : palette[0],
            alpha: 1,
            life: rand(1.05, 1.5),
            age: 0,
            gravity: 52,
            drag: 0.965,
            twinkle: true,
            trail: []
          });
        }
      } else {
        const isWillow = pattern === "willow";
        const isChrys = pattern === "chrysanthemum";
        const count = grand ? (isWillow ? 76 : 86) : 54;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = rand(grand ? 60 : 40, grand ? 275 : 195);
          const col = isWillow ? (i % 4 === 0 ? "#fff8dc" : CFG.theme.gold) : pick(palette);
          this.particles.push({
            x, y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: isWillow ? rand(1.8, 2.8) : rand(1.9, 3.4),
            color: col,
            alpha: 1,
            life: isWillow ? rand(1.6, 2.25) : rand(0.95, 1.55),
            age: 0,
            gravity: isWillow ? 115 : 74,
            drag: isWillow ? 0.955 : 0.968,
            twinkle: isChrys || Math.random() < 0.45,
            trail: []
          });
        }
      }

      audio.playFireworkPop(grand);
    }

    spawnSparkBurst(x, y, count = 20, color = CFG.theme.gold) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = rand(45, 175);
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: rand(1.5, 3.2),
          color: i % 3 === 0 ? "#ffffff" : color,
          alpha: 1,
          life: rand(0.45, 0.9),
          age: 0,
          gravity: 90,
          drag: 0.95,
          twinkle: true,
          trail: []
        });
      }
    }

    spawnTrailSpark(x, y, color = CFG.theme.blueSoft) {
      if (prefersReducedMotion || this.particles.length > 900) return;
      this.particles.push({
        x: x + rand(-4, 4),
        y: y + rand(-4, 4),
        vx: rand(-18, 18),
        vy: rand(4, 28),
        size: rand(1.3, 2.8),
        color,
        alpha: 0.95,
        life: rand(0.32, 0.62),
        age: 0,
        gravity: 25,
        drag: 0.94,
        twinkle: false,
        trail: []
      });
    }

    spawnConfetti(originX, originY, count = 75, spreadMode = "cannon") {
      if (prefersReducedMotion) return;
      const palette = [CFG.theme.gold, CFG.theme.goldBright, CFG.theme.purple, CFG.theme.blue, CFG.theme.rose, "#f8fafc"];
      for (let i = 0; i < count; i++) {
        const isRain = spreadMode === "rain";
        this.confetti.push({
          x: isRain ? rand(0, this.w) : originX + rand(-25, 25),
          y: isRain ? rand(-40, -10) : originY + rand(-15, 15),
          vx: isRain ? rand(-45, 45) : rand(-280, 280),
          vy: isRain ? rand(85, 175) : rand(-420, -120),
          w: rand(5, 10),
          h: rand(3, 6),
          color: pick(palette),
          rot: rand(0, Math.PI * 2),
          vRot: rand(-8, 8),
          alpha: 1,
          age: 0,
          life: isRain ? rand(3.5, 5.5) : rand(2.2, 3.8),
          swayPhase: rand(0, Math.PI * 2)
        });
      }
      if (this.confetti.length > 260) {
        this.confetti.splice(0, this.confetti.length - 260);
      }
    }

    spawnShootingStar() {
      if (prefersReducedMotion) return;
      const startX = rand(this.w * 0.1, this.w * 0.92);
      const startY = rand(this.h * 0.04, this.h * 0.28);
      const angle = rand(Math.PI * 0.68, Math.PI * 0.84);
      const spd = rand(520, 780);
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * spd,
        vy: Math.abs(Math.sin(angle)) * spd * 0.65,
        length: rand(95, 170),
        age: 0,
        life: rand(0.65, 1.05),
        color: Math.random() < 0.5 ? CFG.theme.goldBright : CFG.theme.blueSoft
      });
    }

    update(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      // Subtle atmospheric flash on firework detonation
      if (this.flashAlpha > 0.004) {
        ctx.save();
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, this.w, this.h);
        ctx.restore();
        this.flashAlpha *= Math.pow(0.06, dt);
      }

      // Shooting stars
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const s = this.shootingStars[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const p = s.age / s.life;
        if (p >= 1) {
          this.shootingStars.splice(i, 1);
          continue;
        }
        const mag = Math.hypot(s.vx, s.vy) || 1;
        const tx = s.x - (s.vx / mag) * s.length;
        const ty = s.y - (s.vy / mag) * s.length;
        const alpha = Math.sin(p * Math.PI);
        const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
        grad.addColorStop(0, `rgba(255,255,255,${alpha})`);
        grad.addColorStop(0.25, s.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      }

      // Rising firework shells
      for (let i = this.shells.length - 1; i >= 0; i--) {
        const sh = this.shells[i];
        sh.progress += dt / sh.duration;
        const ease = 1 - Math.pow(1 - Math.min(sh.progress, 1), 2.4);
        sh.x = sh.startX + (sh.targetX - sh.startX) * ease;
        sh.y = sh.startY + (sh.targetY - sh.startY) * ease;
        sh.trail.push({ x: sh.x, y: sh.y });
        if (sh.trail.length > 9) sh.trail.shift();

        ctx.save();
        for (let t = 0; t < sh.trail.length; t++) {
          const pt = sh.trail[t];
          ctx.globalAlpha = (t / sh.trail.length) * 0.72;
          ctx.fillStyle = sh.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 + (t / sh.trail.length) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (sh.progress >= 1) {
          this.shells.splice(i, 1);
          this.explodeShell(sh);
        }
      }

      // Shockwave rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.r += (ring.maxR - ring.r) * Math.min(1, dt * 6.5);
        ring.alpha -= dt * 1.35;
        if (ring.alpha <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ring.alpha;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Explosion & stardust particles
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          this.particles.splice(i, 1);
          continue;
        }
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 4) p.trail.shift();

        const dragFactor = Math.pow(p.drag, dt * 60);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const lifeRatio = 1 - p.age / p.life;
        const flicker = p.twinkle ? (0.65 + 0.35 * Math.sin(p.age * 36 + i)) : 1;
        const alpha = Math.max(0, lifeRatio * flicker);

        if (p.trail.length > 1) {
          ctx.globalAlpha = alpha * 0.42;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.72;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + lifeRatio * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Metallic Confetti
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.age += dt;
        if (c.age >= c.life || c.y > this.h + 40) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.vy += 260 * dt;
        c.vx *= Math.pow(0.975, dt * 60);
        c.x += (c.vx + Math.sin(c.age * 4 + c.swayPhase) * 32) * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;

        const alpha = c.age > c.life * 0.72 ? (1 - (c.age - c.life * 0.72) / (c.life * 0.28)) : 1;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(Math.cos(c.rot * 1.4), 1);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }
  }

  /* ===================================================================
     5. Festive Music & Gentle SFX Engine (Custom MP3 OR Web Audio Synth)
     =================================================================== */
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.customAudio = null;
      this.isPlaying = false;
      this.loopTimer = null;
      this.stepIndex = 0;
      this.lastPopAt = 0;
      // Warm cinematic New Year progression (MIDI note numbers)
      this.chords = [
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 64], // G6
        [52, 55, 59, 62], // Em7
        [57, 60, 64, 67], // Am7
        [50, 53, 57, 60], // Dm7
        [55, 59, 62, 65], // G7
        [48, 52, 55, 59], // Cmaj7
        [48, 55, 60, 64]  // C(add9)
      ];
      this.arpNotes = [
        [72, 76, 79, 84],
        [74, 79, 83, 86],
        [71, 76, 79, 83],
        [72, 76, 81, 84],
        [69, 74, 77, 81],
        [71, 74, 79, 83],
        [72, 76, 79, 84],
        [76, 79, 84, 88]
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = state.musicEnabled ? CFG.music.volume : 0;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      this.ensureContext();
      if (CFG.music.enabledByDefault && !state.musicAutoStarted) {
        state.musicAutoStarted = true;
        this.setMusicEnabled(true);
      }
    }

    setMusicEnabled(enabled) {
      state.musicEnabled = enabled;
      if (CFG.music.customAudioUrl) {
        if (!this.customAudio) {
          this.customAudio = new Audio(CFG.music.customAudioUrl);
          this.customAudio.loop = true;
          this.customAudio.volume = CFG.music.volume;
          this.customAudio.addEventListener("error", () => {
            console.warn("Custom audio failed to load; falling back to synthesized music.");
            CFG.music.customAudioUrl = "";
            if (state.musicEnabled) this.startSynthLoop();
          });
        }
        if (enabled) {
          this.customAudio.play().catch(() => {});
        } else {
          this.customAudio.pause();
        }
      } else {
        const ctx = this.ensureContext();
        if (ctx && this.master) {
          const now = ctx.currentTime;
          this.master.gain.cancelScheduledValues(now);
          this.master.gain.linearRampToValueAtTime(enabled ? CFG.music.volume : 0, now + 0.35);
        }
        if (enabled) {
          this.startSynthLoop();
        } else {
          this.stopSynthLoop();
        }
      }
      updateAudioUI();
    }

    toggleMusic() {
      this.ensureContext();
      state.musicAutoStarted = true;
      this.setMusicEnabled(!state.musicEnabled);
    }

    midiToFreq(m) {
      return 440 * Math.pow(2, (m - 69) / 12);
    }

    startSynthLoop() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      const playBar = () => {
        if (!this.isPlaying || !state.musicEnabled) return;
        const ctx = this.ensureContext();
        if (!ctx || !this.master) return;
        const barIdx = this.stepIndex % this.chords.length;
        const chord = this.chords[barIdx];
        const arp = this.arpNotes[barIdx];
        const now = ctx.currentTime + 0.04;

        // Warm soft ambient pad chord
        chord.forEach((note) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = this.midiToFreq(note);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.032, now + 0.6);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          osc.connect(gain);
          gain.connect(this.master);
          osc.start(now);
          osc.stop(now + 3.5);
        });

        // Sparkling music-box / celesta arpeggio
        arp.forEach((note, i) => {
          const start = now + i * 0.42;
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc2.type = "sine";
          const f = this.midiToFreq(note);
          osc.frequency.value = f;
          osc2.frequency.value = f * 2;

          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.048, start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.5);

          const g2 = ctx.createGain();
          g2.gain.value = 0.25;
          osc.connect(gain);
          osc2.connect(g2);
          g2.connect(gain);
          gain.connect(this.master);
          osc.start(start);
          osc2.start(start);
          osc.stop(start + 1.6);
          osc2.stop(start + 1.6);
        });

        this.stepIndex++;
        this.loopTimer = window.setTimeout(playBar, 3200);
      };
      playBar();
    }

    stopSynthLoop() {
      this.isPlaying = false;
      if (this.loopTimer) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
    }

    playChime(freq = 784, duration = 0.45) {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    playCelebrateChord() {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        setTimeout(() => this.playChime(f, 0.7), idx * 75);
      });
    }

    playCountdownTick(num) {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      const freq = num === 1 ? 880 : 440 + (5 - num) * 70;
      this.playChime(freq, 0.55);
    }

    playFireworkPop(grand = false) {
      if (!state.musicEnabled || !CFG.music.sfxEnabled) return;
      const nowMs = performance.now();
      if (nowMs - this.lastPopAt < 140) return;
      this.lastPopAt = nowMs;
      const ctx = this.ensureContext();
      if (!ctx || !this.master) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(grand ? 130 : 170, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(grand ? 0.08 : 0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  /* ===================================================================
     6. Optional Voice Narration Engine (Web Speech API)
     =================================================================== */
  const voice = {
    supported: () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    stop() {
      if (this.supported()) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },
    speak(text, force = false) {
      if (!this.supported()) return;
      if (!state.voiceEnabled && !force) return;
      this.stop();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = CFG.music.voiceRate || 1.02;
      utter.pitch = CFG.music.voicePitch || 1.1;
      utter.volume = 0.85;
      try {
        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }
  };

  /* ===================================================================
     7. Mini Drone Guide Controller ("Nova")
     =================================================================== */
  class DroneController {
    constructor() {
      this.x = -240;
      this.y = 120;
      this.rot = 0;
      this.scale = 1;
      this.isOrbiting = false;
      this.orbitAngle = 0;
      this.pointerTarget = null;
      this.moodResetTimer = null;
      this.activeTweenRaf = null;
      this.trailTick = 0;
      this.render();
    }

    setLed(text) {
      if (dom.droneLedText) {
        dom.droneLedText.textContent = String(text).slice(0, 6);
      }
    }

    setMood(mood, revertMs = 0) {
      dom.droneRig.setAttribute("data-mood", mood);
      clearTimeout(this.moodResetTimer);
      if (revertMs > 0) {
        this.moodResetTimer = setTimeout(() => {
          dom.droneRig.setAttribute("data-mood", state.step6Phase === "finale" ? "love" : "happy");
        }, revertMs);
      }
    }

    setBeaconColor(color) {
      if (dom.droneBeaconDot) dom.droneBeaconDot.setAttribute("fill", color);
      dom.droneRig.style.setProperty("--drone-glow", color + "55");
    }

    say(message, ledText = null, speakNow = true) {
      currentDroneMessage = message;
      if (ledText) this.setLed(ledText);
      clearTimeout(bubbleTypeTimer);
      dom.droneBubble.classList.add("is-visible");

      if (prefersReducedMotion) {
        dom.droneBubbleText.textContent = message;
      } else {
        dom.droneBubbleText.textContent = "";
        let i = 0;
        const typeStep = () => {
          i += 2;
          dom.droneBubbleText.textContent = message.slice(0, i);
          if (i < message.length) {
            bubbleTypeTimer = setTimeout(typeStep, 18);
          }
        };
        typeStep();
      }
      if (speakNow) voice.speak(message);
    }

    spin() {
      dom.droneUnit.classList.remove("is-spinning");
      void dom.droneUnit.offsetWidth;
      dom.droneUnit.classList.add("is-spinning");
      const r = dom.droneUnit.getBoundingClientRect();
      fx.spawnSparkBurst(r.left + r.width / 2, r.top + r.height / 2, 24, CFG.theme.gold);
      this.setMood("excited", 1600);
      setTimeout(() => dom.droneUnit.classList.remove("is-spinning"), 950);
    }

    setPointerTarget(selector) {
      this.pointerTarget = selector ? $(selector) : null;
      this.updatePointer();
    }

    getAnchorForStep(step) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 680;
      const rigW = dom.droneRig.offsetWidth || (mobile ? 84 : 124);
      const rigH = dom.droneRig.offsetHeight || (mobile ? 64 : 94);

      if (mobile) {
        // Keep Nova prominently visible in the upper-left corner zone so text & buttons stay clear
        return {
          x: 14,
          y: 66,
          bubblePos: "right"
        };
      }

      switch (step) {
        case 1:
          return { x: vw * 0.5 - rigW * 0.5 - 150, y: Math.max(88, vh * 0.14), bubblePos: "right" };
        case 2:
          return { x: clamp(vw * 0.1, 24, 150), y: clamp(vh * 0.18, 86, 170), bubblePos: "right" };
        case 3:
          return { x: clamp(vw * 0.04, 18, 64), y: clamp(vh * 0.16, 84, 140), bubblePos: "right" };
        case 4:
          return { x: clamp(vw - rigW - 34, vw * 0.72, vw - 150), y: clamp(vh * 0.17, 84, 150), bubblePos: "left" };
        case 5:
          return { x: clamp(vw * 0.12, 26, 180), y: clamp(vh * 0.34, 110, vh - rigH - 120), bubblePos: "right" };
        case 6:
        default:
          return { x: clamp(vw * 0.06, 22, 110), y: clamp(vh * 0.28, 92, vh - rigH - 120), bubblePos: "right" };
      }
    }

    flyToStep(step, duration = 1.15) {
      this.stopOrbit();
      const anchor = this.getAnchorForStep(step);
      dom.droneBubble.setAttribute("data-pos", anchor.bubblePos);
      this.flyTo(anchor.x, anchor.y, duration);
    }

    flyTo(tx, ty, duration = 1.05) {
      if (this.activeTweenRaf) cancelAnimationFrame(this.activeTweenRaf);
      const sx = this.x;
      const sy = this.y;
      const dx = tx - sx;
      const tilt = clamp(dx * 0.045, -18, 18);

      if (prefersReducedMotion) {
        this.x = tx;
        this.y = ty;
        this.rot = 0;
        this.render();
        return;
      }

      if (hasGSAP()) {
        window.gsap.killTweensOf(this);
        window.gsap.to(this, {
          x: tx,
          y: ty,
          duration,
          ease: "power3.inOut",
          onUpdate: () => {
            this.render();
            this.trailTick++;
            if (this.trailTick % 2 === 0) {
              const rigW = dom.droneRig.offsetWidth || 100;
              const rigH = dom.droneRig.offsetHeight || 80;
              fx.spawnTrailSpark(this.x + rigW / 2, this.y + rigH * 0.72, pick([CFG.theme.blueSoft, CFG.theme.gold, "#c084fc"]));
            }
          },
          onComplete: () => {
            this.updatePointer();
          }
        });
        window.gsap.to(this, {
          rot: tilt,
          duration: duration * 0.35,
          ease: "power2.out",
          onComplete: () => {
            window.gsap.to(this, { rot: 0, duration: duration * 0.65, ease: "elastic.out(1, 0.55)" });
          }
        });
      } else {
        const startTime = performance.now();
        const durMs = duration * 1000;
        const step = (now) => {
          const p = Math.min(1, (now - startTime) / durMs);
          const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          this.x = sx + (tx - sx) * ease;
          this.y = sy + (ty - sy) * ease - Math.sin(p * Math.PI) * 32;
          this.rot = tilt * Math.sin(p * Math.PI);
          this.render();
          if (p % 0.04 < 0.025) {
            fx.spawnTrailSpark(this.x + 56, this.y + 62, CFG.theme.blueSoft);
          }
          if (p < 1) {
            this.activeTweenRaf = requestAnimationFrame(step);
          } else {
            this.rot = 0;
            this.render();
            this.updatePointer();
          }
        };
        this.activeTweenRaf = requestAnimationFrame(step);
      }
    }

    startOrbit() {
      this.isOrbiting = true;
      this.orbitAngle = -Math.PI / 2;
      dom.droneBubble.setAttribute("data-pos", window.innerWidth < 680 ? "bottom" : "top");
      this.setMood("love");
      this.setLed("2027");
      this.setBeaconColor(CFG.theme.gold);
      this.pointerTarget = null;
      this.updatePointer();
    }

    stopOrbit() {
      this.isOrbiting = false;
      this.scale = 1;
    }

    updateOrbit(dt) {
      if (!this.isOrbiting) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rigW = dom.droneRig.offsetWidth || 100;
      const rigH = dom.droneRig.offsetHeight || 80;
      const rx = Math.min(vw * 0.36, 360);
      const ry = Math.min(vh * 0.25, 195);
      const cx = vw / 2 - rigW / 2;
      const cy = vh * 0.44 - rigH / 2;

      this.orbitAngle += dt * (prefersReducedMotion ? 0.35 : 0.92);
      this.x = cx + Math.cos(this.orbitAngle) * rx;
      this.y = cy + Math.sin(this.orbitAngle) * ry;
      this.rot = Math.sin(this.orbitAngle) * 10;
      this.scale = 0.88 + (Math.sin(this.orbitAngle) + 1) * 0.14;
      this.render();

      this.trailTick++;
      if (this.trailTick % 2 === 0) {
        fx.spawnTrailSpark(
          this.x + rigW / 2,
          this.y + rigH / 2,
          pick([CFG.theme.gold, CFG.theme.purple, CFG.theme.blueSoft, CFG.theme.rose])
        );
      }
    }

    updateEyes() {
      if (!dom.dronePupilLeft || !dom.dronePupilRight) return;
      const r = dom.droneUnit.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const angle = Math.atan2(state.mouseY - cy, state.mouseX - cx);
      const dist = Math.min(3.5, Math.hypot(state.mouseX - cx, state.mouseY - cy) / 90);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      dom.dronePupilLeft.setAttribute("transform", `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      dom.dronePupilRight.setAttribute("transform", `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    }

    updatePointer() {
      if (!this.pointerTarget || this.isOrbiting || window.innerWidth < 680 || this.pointerTarget.offsetParent === null) {
        dom.dronePointer.classList.remove("is-visible");
        return;
      }
      const dr = dom.droneUnit.getBoundingClientRect();
      const tr = this.pointerTarget.getBoundingClientRect();
      const dx = (tr.left + tr.width / 2) - (dr.left + dr.width / 2);
      const dy = (tr.top + tr.height / 2) - (dr.top + dr.height / 2);
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      dom.dronePointer.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      dom.dronePointer.classList.add("is-visible");
    }

    render() {
      dom.droneRig.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0) rotate(${this.rot.toFixed(1)}deg) scale(${this.scale.toFixed(2)})`;
    }
  }

  /* ===================================================================
     8. Step Navigation & Section Choreography
     =================================================================== */
  function clearStepTimers() {
    typewriterTimers.forEach((id) => clearTimeout(id));
    typewriterTimers = [];
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    if (finaleSalvoTimer) {
      clearInterval(finaleSalvoTimer);
      finaleSalvoTimer = null;
    }
    if (ambientFireworkTimer) {
      clearInterval(ambientFireworkTimer);
      ambientFireworkTimer = null;
    }
    if (shootingStarTimer) {
      clearInterval(shootingStarTimer);
      shootingStarTimer = null;
    }
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function updateProgressHUD(step) {
    document.body.setAttribute("data-step", String(step));
    const pct = ((step - 1) / (state.totalSteps - 1)) * 100;
    dom.progressFill.style.width = `${pct}%`;

    $$(".progress-dot").forEach((dot, idx) => {
      const n = idx + 1;
      dot.classList.toggle("is-active", n === step);
      dot.classList.toggle("is-complete", n < step);
    });
  }

  function goToStep(targetStep) {
    const step = clamp(targetStep, 1, state.totalSteps);
    if (state.isTransitioning) return;

    clearStepTimers();
    document.body.classList.remove("finale-active");
    const prevEl = dom.sections.find((s) => Number(s.dataset.stepIndex) === state.currentStep);
    const nextEl = dom.sections.find((s) => Number(s.dataset.stepIndex) === step);
    if (!nextEl) return;

    state.currentStep = step;
    updateProgressHUD(step);
    sky.setStepDepth(step);
    drone.flyToStep(step, 1.1);

    const revealNext = () => {
      dom.sections.forEach((s) => {
        s.hidden = s !== nextEl;
        s.classList.toggle("is-active", s === nextEl);
      });
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      if (hasGSAP()) {
        window.gsap.fromTo(
          nextEl,
          { opacity: 0, y: 26, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" }
        );
      }
      state.isTransitioning = false;
      enterStep(step);
    };

    if (prevEl && prevEl !== nextEl && hasGSAP()) {
      state.isTransitioning = true;
      window.gsap.to(prevEl, {
        opacity: 0,
        y: -22,
        duration: 0.34,
        ease: "power2.in",
        onComplete: revealNext
      });
    } else {
      revealNext();
    }
  }

  function enterStep(step) {
    // Periodic subtle shooting stars across all steps
    shootingStarTimer = setInterval(() => {
      if (Math.random() < (step === 4 ? 0.9 : 0.45)) {
        fx.spawnShootingStar();
      }
    }, step === 4 ? 1900 : 4800);

    switch (step) {
      case 1:
        drone.setBeaconColor(CFG.theme.blue);
        drone.setMood("happy");
        drone.say(CFG.intro.droneMessage, CFG.intro.droneLed);
        drone.setPointerTarget("#start-journey-btn");
        ambientFireworkTimer = setInterval(() => {
          fx.launchFirework(rand(window.innerWidth * 0.12, window.innerWidth * 0.88), rand(window.innerHeight * 0.12, window.innerHeight * 0.36));
        }, 4200);
        break;

      case 2:
        drone.setBeaconColor(CFG.theme.gold);
        drone.setMood("excited");
        drone.say(CFG.welcome.droneMessage, CFG.welcome.droneLed);
        drone.setPointerTarget("#step-2 .btn-next");
        animateWelcomeHeadline();
        setTimeout(() => drone.spin(), 450);
        fx.spawnConfetti(window.innerWidth * 0.5, window.innerHeight * 0.25, 65, "rain");
        fx.launchFirework(window.innerWidth * 0.24, window.innerHeight * 0.22, "peony", [CFG.theme.gold, CFG.theme.goldBright, "#fff"]);
        fx.launchFirework(window.innerWidth * 0.76, window.innerHeight * 0.24, "ring", [CFG.theme.purple, CFG.theme.goldBright]);
        ambientFireworkTimer = setInterval(() => {
          fx.launchFirework(rand(window.innerWidth * 0.14, window.innerWidth * 0.86), rand(window.innerHeight * 0.12, window.innerHeight * 0.38));
        }, 2800);
        break;

      case 3:
        drone.setBeaconColor(CFG.theme.purple);
        drone.setMood("happy");
        drone.say(CFG.memories.droneMessage, CFG.memories.droneLed);
        drone.setPointerTarget("#step-3 .btn-next");
        if (hasGSAP()) {
          window.gsap.fromTo(
            "#memory-grid .memory-card",
            { opacity: 0, y: 34, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.09, ease: "back.out(1.2)" }
          );
        }
        ambientFireworkTimer = setInterval(() => {
          fx.launchFirework(rand(window.innerWidth * 0.12, window.innerWidth * 0.88), rand(window.innerHeight * 0.1, window.innerHeight * 0.3));
        }, 5200);
        break;

      case 4:
        drone.setBeaconColor(CFG.theme.blueSoft);
        drone.setMood("excited", 2200);
        drone.say(CFG.wishes.droneMessage, CFG.wishes.droneLed);
        drone.setPointerTarget("#step-4 .btn-next");
        fx.spawnShootingStar();
        if (hasGSAP()) {
          window.gsap.fromTo(
            "#wishes-grid .wish-card",
            { opacity: 0, y: 28, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: "power3.out" }
          );
        }
        ambientFireworkTimer = setInterval(() => {
          fx.launchFirework(rand(window.innerWidth * 0.12, window.innerWidth * 0.88), rand(window.innerHeight * 0.12, window.innerHeight * 0.35), pick(["ring", "willow", "peony"]));
        }, 3100);
        break;

      case 5:
        drone.setBeaconColor(CFG.theme.gold);
        if (state.giftOpened) {
          drone.setMood("excited");
          drone.say(CFG.surprise.droneMessageAfter, CFG.surprise.droneLedAfter);
          drone.setPointerTarget("#surprise-continue-btn");
        } else {
          drone.setMood("curious");
          drone.say(CFG.surprise.droneMessageBefore, CFG.surprise.droneLedBefore);
          drone.setPointerTarget("#gift-box-btn");
        }
        ambientFireworkTimer = setInterval(() => {
          fx.launchFirework(rand(window.innerWidth * 0.14, window.innerWidth * 0.86), rand(window.innerHeight * 0.12, window.innerHeight * 0.32));
        }, 4200);
        break;

      case 6:
        startStep6Letter();
        break;
    }

    setTimeout(() => drone.updatePointer(), 1200);
  }

  function animateWelcomeHeadline() {
    if (!hasGSAP()) return;
    window.gsap.fromTo(
      ".welcome-letter",
      { opacity: 0, y: 38, rotateX: -70, scale: 0.8 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.72, stagger: 0.04, ease: "back.out(1.6)" }
    );
  }

  /* ===================================================================
     9. Step 3 Lightbox Modal
     =================================================================== */
  function openLightbox(idx) {
    state.lightboxIndex = (idx + CFG.memories.items.length) % CFG.memories.items.length;
    const item = CFG.memories.items[state.lightboxIndex];
    dom.lightboxImg.src = item.image;
    dom.lightboxImg.alt = item.title;
    dom.lightboxImg.onerror = () => {
      dom.lightboxImg.src = createFallbackPoster(item.title, item.date);
    };
    dom.lightboxDate.textContent = item.date;
    dom.lightboxTitle.textContent = item.title;
    dom.lightboxCaption.textContent = item.caption;
    dom.lightbox.hidden = false;
    dom.lightboxClose.focus();
  }

  function closeLightbox() {
    dom.lightbox.hidden = true;
  }

  /* ===================================================================
     10. Step 5 Mystery Gift Box Reveal
     =================================================================== */
  function openGiftBox() {
    if (state.giftOpened) return;
    audio.unlock();
    state.giftOpened = true;
    dom.giftBoxBtn.classList.add("is-opened");
    dom.giftBoxBtn.setAttribute("aria-expanded", "true");
    dom.surpriseHint.textContent = "Magic unlocked ✨";

    const r = dom.giftBoxBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    audio.playCelebrateChord();
    fx.spawnConfetti(cx, cy - 20, 110, "cannon");
    fx.spawnSparkBurst(cx, cy - 10, 48, CFG.theme.goldBright);
    fx.launchFirework(window.innerWidth * 0.25, window.innerHeight * 0.24, "double-ring", [CFG.theme.gold, CFG.theme.purple], true);
    fx.launchFirework(window.innerWidth * 0.75, window.innerHeight * 0.22, "heart", [CFG.theme.rose, CFG.theme.gold], true);
    setTimeout(() => {
      fx.launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.16, "willow", [CFG.theme.gold, "#fff"], true);
    }, 380);

    drone.spin();
    drone.say(CFG.surprise.droneMessageAfter, CFG.surprise.droneLedAfter);
    drone.setMood("love", 2500);

    setTimeout(() => {
      dom.giftBoxBtn.hidden = true;
      dom.giftRevealCard.hidden = false;
      if (dom.surpriseNextBtn) dom.surpriseNextBtn.hidden = true;
      drone.setPointerTarget("#surprise-continue-btn");
      drone.updatePointer();
      // Gently advance drone slightly closer toward final section preview
      if (window.innerWidth >= 680) {
        drone.flyTo(window.innerWidth * 0.74, window.innerHeight * 0.28, 1.35);
        dom.droneBubble.setAttribute("data-pos", "left");
      }
      if (CFG.timing.autoAdvanceAfterRevealMs > 0) {
        autoAdvanceTimer = setTimeout(() => {
          if (state.currentStep === 5) goToStep(6);
        }, CFG.timing.autoAdvanceAfterRevealMs);
      }
    }, 620);
  }

  function resetGiftBox() {
    state.giftOpened = false;
    dom.giftBoxBtn.hidden = false;
    dom.giftBoxBtn.classList.remove("is-opened");
    dom.giftBoxBtn.setAttribute("aria-expanded", "false");
    dom.giftRevealCard.hidden = true;
    if (dom.surpriseNextBtn) dom.surpriseNextBtn.hidden = false;
    dom.surpriseHint.textContent = CFG.surprise.hint;
  }

  /* ===================================================================
     11. Step 6: Typewriter -> 5s Countdown -> Grand Fireworks Finale
     =================================================================== */
  function startStep6Letter() {
    state.step6Phase = "letter";
    document.body.classList.remove("finale-active");
    dom.letterPhase.hidden = false;
    dom.countdownPhase.hidden = true;
    dom.finalePhase.hidden = true;
    dom.letterBody.innerHTML = "";
    dom.typeCursor.classList.remove("is-done");
    dom.letterSignature.classList.remove("is-visible");

    drone.stopOrbit();
    drone.setBeaconColor(CFG.theme.rose);
    drone.setMood("love");
    drone.say(CFG.thankYou.droneMessageTyping, CFG.thankYou.droneLedTyping);
    drone.setPointerTarget(null);

    const paragraphs = CFG.thankYou.paragraphs;
    if (prefersReducedMotion) {
      paragraphs.forEach((p) => {
        const span = document.createElement("span");
        span.className = "letter-paragraph";
        span.textContent = p;
        dom.letterBody.appendChild(span);
      });
      dom.typeCursor.classList.add("is-done");
      dom.letterSignature.classList.add("is-visible");
      typewriterTimers.push(setTimeout(() => startCountdown(), 2400));
      return;
    }

    let pIdx = 0;
    let cIdx = 0;
    let currentP = null;

    const typeNext = () => {
      if (state.currentStep !== 6 || state.step6Phase !== "letter") return;
      if (pIdx >= paragraphs.length) {
        dom.typeCursor.classList.add("is-done");
        dom.letterSignature.classList.add("is-visible");
        fx.spawnSparkBurst(window.innerWidth / 2, window.innerHeight * 0.48, 28, CFG.theme.gold);
        typewriterTimers.push(setTimeout(() => startCountdown(), 2100));
        return;
      }

      if (!currentP) {
        currentP = document.createElement("span");
        currentP.className = "letter-paragraph";
        dom.letterBody.appendChild(currentP);
      }

      const text = paragraphs[pIdx];
      cIdx++;
      currentP.textContent = text.slice(0, cIdx);
      dom.letterScroll.scrollTop = dom.letterScroll.scrollHeight;

      if (cIdx >= text.length) {
        pIdx++;
        cIdx = 0;
        currentP = null;
        typewriterTimers.push(setTimeout(typeNext, CFG.timing.typewriterParagraphPauseMs));
      } else {
        const ch = text[cIdx - 1];
        const delay = ch === "." || ch === "!" ? CFG.timing.typewriterCharMs * 5 : (ch === "," ? CFG.timing.typewriterCharMs * 2.5 : CFG.timing.typewriterCharMs);
        typewriterTimers.push(setTimeout(typeNext, delay));
      }
    };

    typewriterTimers.push(setTimeout(typeNext, 420));
  }

  function startCountdown() {
    if (state.currentStep !== 6) return;
    typewriterTimers.forEach((id) => clearTimeout(id));
    typewriterTimers = [];
    if (countdownInterval) clearInterval(countdownInterval);

    state.step6Phase = "countdown";
    dom.letterPhase.hidden = true;
    dom.finalePhase.hidden = true;
    dom.countdownPhase.hidden = false;
    drone.say(CFG.thankYou.droneMessageCountdown, String(CFG.timing.countdownStart));
    drone.setMood("excited");

    let count = CFG.timing.countdownStart || 5;
    const renderTick = (val) => {
      dom.countdownNumber.textContent = String(val);
      dom.countdownNumber.classList.remove("is-tick");
      void dom.countdownNumber.offsetWidth;
      dom.countdownNumber.classList.add("is-tick");

      $$(".countdown-pulse-ring").forEach((ring) => {
        ring.classList.remove("is-pulsing");
        void ring.offsetWidth;
        ring.classList.add("is-pulsing");
      });

      drone.setLed(String(val));
      audio.playCountdownTick(val);
      fx.spawnSparkBurst(window.innerWidth / 2, window.innerHeight / 2, 22, val === 1 ? CFG.theme.goldBright : CFG.theme.purple);
      if (val <= 3) {
        fx.launchFirework(rand(window.innerWidth * 0.16, window.innerWidth * 0.84), rand(window.innerHeight * 0.15, window.innerHeight * 0.36), "ring");
      }
    };

    renderTick(count);
    countdownInterval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(countdownInterval);
        countdownInterval = null;
        startGrandFinale();
      } else {
        renderTick(count);
      }
    }, 1000);
  }

  function startGrandFinale() {
    state.step6Phase = "finale";
    document.body.classList.add("finale-active");
    dom.countdownPhase.hidden = true;
    dom.finalePhase.hidden = false;

    if (hasGSAP()) {
      window.gsap.fromTo(
        dom.finalePhase,
        { opacity: 0, scale: 0.86, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(1.4)" }
      );
    }

    drone.say(CFG.thankYou.droneMessageFinale, CFG.thankYou.droneLedFinale);
    drone.startOrbit();
    triggerGrandCelebrationBurst();

    if (finaleSalvoTimer) clearInterval(finaleSalvoTimer);
    finaleSalvoTimer = setInterval(() => {
      if (state.currentStep !== 6 || state.step6Phase !== "finale") return;
      const bursts = Math.random() < 0.4 ? 3 : 2;
      for (let i = 0; i < bursts; i++) {
        setTimeout(() => {
          fx.launchFirework(
            rand(window.innerWidth * 0.08, window.innerWidth * 0.92),
            rand(window.innerHeight * 0.08, window.innerHeight * 0.46),
            null,
            null,
            true
          );
        }, i * 180);
      }
      if (Math.random() < 0.45) {
        fx.spawnConfetti(window.innerWidth / 2, 0, 26, "rain");
      }
    }, 1350);
  }

  function triggerGrandCelebrationBurst() {
    audio.playCelebrateChord();
    fx.spawnConfetti(window.innerWidth * 0.25, window.innerHeight * 0.3, 60, "cannon");
    fx.spawnConfetti(window.innerWidth * 0.75, window.innerHeight * 0.3, 60, "cannon");
    fx.spawnConfetti(window.innerWidth * 0.5, -10, 50, "rain");
    const positions = [0.16, 0.34, 0.5, 0.66, 0.84];
    const patterns = ["willow", "double-ring", "heart", "chrysanthemum", "willow"];
    positions.forEach((px, i) => {
      setTimeout(() => {
        fx.launchFirework(window.innerWidth * px, window.innerHeight * rand(0.14, 0.34), patterns[i], null, true);
      }, i * 190);
    });
  }

  function replayJourney() {
    audio.unlock();
    audio.playChime(659.25);
    clearStepTimers();
    drone.stopOrbit();
    resetGiftBox();
    document.body.classList.remove("finale-active");
    goToStep(1);
  }

  /* ===================================================================
     12. HUD Controls & Custom Cursor
     =================================================================== */
  function updateAudioUI() {
    dom.musicToggle.classList.toggle("is-on", state.musicEnabled);
    dom.musicToggle.setAttribute("aria-pressed", String(state.musicEnabled));
    const text = state.musicEnabled ? CFG.labels.muteMusic : CFG.labels.unmuteMusic;
    dom.musicLabel.textContent = state.musicEnabled ? "Music On" : "Music Off";
    dom.finaleMusicLabel.textContent = text;
    dom.finaleMusicBtn.classList.toggle("is-on", state.musicEnabled);
  }

  function updateVoiceUI() {
    dom.voiceToggle.classList.toggle("is-on", state.voiceEnabled);
    dom.voiceToggle.setAttribute("aria-pressed", String(state.voiceEnabled));
    dom.voiceLabel.textContent = state.voiceEnabled ? CFG.labels.voiceOn : CFG.labels.voiceOff;
    if (!voice.supported()) {
      dom.voiceToggle.hidden = true;
      dom.bubbleSpeakBtn.hidden = true;
    }
  }

  function initCustomCursor() {
    if (isTouchDevice || prefersReducedMotion) return;
    document.body.classList.add("has-custom-cursor");
    let rx = state.mouseX;
    let ry = state.mouseY;
    let trailCount = 0;

    window.addEventListener("mousemove", (e) => {
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.pointerActive = true;
      dom.cursorRing.style.opacity = "1";
      dom.cursorDot.style.opacity = "1";
      dom.cursorDot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;

      trailCount++;
      if (trailCount % 5 === 0) {
        fx.spawnTrailSpark(e.clientX, e.clientY, Math.random() < 0.5 ? CFG.theme.gold : CFG.theme.blueSoft);
      }
      drone.updateEyes();
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      dom.cursorRing.style.opacity = "0";
      dom.cursorDot.style.opacity = "0";
    });

    document.addEventListener("mouseover", (e) => {
      const interactive = e.target.closest("button, a, .memory-card, .wish-card");
      dom.cursorRing.classList.toggle("is-hover", Boolean(interactive));
    });

    const tickCursor = () => {
      rx += (state.mouseX - rx) * 0.16;
      ry += (state.mouseY - ry) * 0.16;
      dom.cursorRing.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) translate(-50%, -50%)`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }

  /* ===================================================================
     13. Bind Events
     =================================================================== */
  function bindEvents() {
    dom.startBtn.addEventListener("click", () => {
      audio.unlock();
      audio.playCelebrateChord();
      drone.spin();
      goToStep(2);
    });

    dom.hudBrand.addEventListener("click", (e) => {
      e.preventDefault();
      audio.unlock();
      goToStep(1);
    });

    $$("[data-action='next']").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.unlock();
        audio.playChime(784);
        goToStep(state.currentStep + 1);
      });
    });

    $$("[data-action='prev']").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.unlock();
        audio.playChime(523.25);
        goToStep(state.currentStep - 1);
      });
    });

    dom.musicToggle.addEventListener("click", () => audio.toggleMusic());
    dom.finaleMusicBtn.addEventListener("click", () => audio.toggleMusic());

    dom.voiceToggle.addEventListener("click", () => {
      audio.unlock();
      state.voiceEnabled = !state.voiceEnabled;
      updateVoiceUI();
      if (state.voiceEnabled && currentDroneMessage) {
        voice.speak(currentDroneMessage, true);
      } else {
        voice.stop();
      }
    });

    dom.bubbleSpeakBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.unlock();
      if (currentDroneMessage) voice.speak(currentDroneMessage, true);
    });

    dom.sparkBtn.addEventListener("click", () => {
      audio.unlock();
      fx.launchFirework(rand(window.innerWidth * 0.16, window.innerWidth * 0.84), rand(window.innerHeight * 0.14, window.innerHeight * 0.4), null, null, true);
    });

    dom.droneUnit.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.unlock();
      audio.playChime(1046.5, 0.35);
      drone.spin();
      const prevLed = dom.droneLedText.textContent;
      drone.setLed("♥");
      drone.setMood("love", 1800);
      setTimeout(() => {
        if (dom.droneLedText.textContent === "♥") drone.setLed(prevLed);
      }, 1700);
    });

    dom.giftBoxBtn.addEventListener("click", openGiftBox);
    dom.surpriseContinueBtn.addEventListener("click", () => {
      audio.unlock();
      audio.playChime(880);
      goToStep(6);
    });

    dom.skipCountdownBtn.addEventListener("click", () => {
      audio.unlock();
      startCountdown();
    });

    dom.replayBtn.addEventListener("click", replayJourney);
    dom.celebrateBtn.addEventListener("click", () => {
      audio.unlock();
      drone.spin();
      triggerGrandCelebrationBurst();
    });

    // Click open sky to launch a firework anywhere
    document.addEventListener("click", (e) => {
      if (e.target.closest("button, a, .glass-card, .memory-card, .wish-card, .lightbox-card, .drone-bubble")) return;
      audio.unlock();
      fx.launchFirework(e.clientX, Math.min(e.clientY, window.innerHeight * 0.6));
    });

    // Lightbox events
    dom.lightboxClose.addEventListener("click", closeLightbox);
    dom.lightboxBackdrop.addEventListener("click", closeLightbox);
    dom.lightboxPrev.addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    dom.lightboxNext.addEventListener("click", () => openLightbox(state.lightboxIndex + 1));

    // Keyboard navigation
    window.addEventListener("keydown", (e) => {
      if (!dom.lightbox.hidden) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
        if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
        return;
      }
      if (e.key === "ArrowRight" && state.currentStep < state.totalSteps) {
        audio.unlock();
        goToStep(state.currentStep + 1);
      } else if (e.key === "ArrowLeft" && state.currentStep > 1) {
        audio.unlock();
        goToStep(state.currentStep - 1);
      }
    });

    // Responsive resize & scroll pointer sync
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        sky.resize();
        fx.resize();
        initLanterns();
        if (!drone.isOrbiting) {
          drone.flyToStep(state.currentStep, 0.55);
        }
        drone.updatePointer();
      }, 120);
    });
    window.addEventListener("scroll", () => drone.updatePointer(), { passive: true });
  }

  /* ===================================================================
     14. Main Render Loop & Loading Sequence
     =================================================================== */
  let sky, fx, audio, drone;
  let lastFrame = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    sky.update(dt, now / 1000);
    fx.update(dt);
    drone.updateOrbit(dt);
    requestAnimationFrame(loop);
  }

  function runLoadingScreen() {
    const steps = [
      { pct: 32, msg: "Tuning the midnight stars…" },
      { pct: 68, msg: "Polishing golden fireworks…" },
      { pct: 100, msg: "Nova is ready for liftoff!" }
    ];
    steps.forEach((s, i) => {
      setTimeout(() => {
        dom.loadingBarFill.style.width = `${s.pct}%`;
        dom.loadingStatus.textContent = s.msg;
      }, i * 380 + 180);
    });

    const waitMs = prefersReducedMotion ? 550 : Math.max(1200, CFG.timing.loadingMinMs);
    setTimeout(() => {
      dom.loadingScreen.classList.add("is-hidden");
      setTimeout(() => {
        dom.loadingScreen.hidden = true;
      }, 800);
      // Launch Nova's grand entrance flight
      const startAnchor = drone.getAnchorForStep(1);
      drone.x = window.innerWidth + 140;
      drone.y = 40;
      drone.render();
      drone.flyTo(startAnchor.x, startAnchor.y, 1.45);
      dom.droneBubble.setAttribute("data-pos", startAnchor.bubblePos);
      setTimeout(() => enterStep(1), 420);
      setTimeout(() => fx.spawnShootingStar(), 900);
    }, waitMs);
  }

  function boot() {
    applyThemeAndContent();
    initLanterns();
    sky = new SkyEngine(dom.threeCanvas);
    fx = new FxEngine(dom.fxCanvas);
    audio = new AudioEngine();
    drone = new DroneController();
    bindEvents();
    initCustomCursor();
    updateProgressHUD(1);
    requestAnimationFrame(loop);
    runLoadingScreen();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
