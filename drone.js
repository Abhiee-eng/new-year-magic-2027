/* =====================================================================
   drone.js — Cute Futuristic Mini Drone Personal Guide ("Nova")
   ===================================================================== */

window.NYMDrone = class NYMDrone {
  constructor(elements, fx, config, onSecretUnlock) {
    this.rig = elements.rig;
    this.unit = elements.unit;
    this.pointer = elements.pointer;
    this.bubble = elements.bubble;
    this.bubbleName = elements.bubbleName;
    this.bubbleText = elements.bubbleText;
    this.ledText = elements.ledText;
    this.pupilL = elements.pupilL;
    this.pupilR = elements.pupilR;
    this.beaconDot = elements.beaconDot;

    this.fx = fx;
    this.cfg = config;
    this.onSecretUnlock = onSecretUnlock || (() => {});
    this.reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.x = window.innerWidth / 2 - 62;
    this.y = -180;
    this.rot = 0;
    this.scale = 1;
    this.orbitMode = "none"; // "none" | "countdown" | "finale" | "gallery"
    this.orbitAngle = -Math.PI / 2;
    this.pointerTarget = null;
    this.currentMessage = "";
    this.bubbleTimer = null;
    this.dialogueTimers = [];
    this.moodTimer = null;
    this.trailTick = 0;
    this.tapCount = 0;
    this.tapResetTimer = null;
    this.voiceFn = () => {};

    if (this.bubbleName) this.bubbleName.textContent = config.droneName;
    this.render();
  }

  setVoiceHandler(fn) {
    this.voiceFn = fn;
  }

  hasGSAP() {
    return typeof window.gsap !== "undefined" && !this.reducedMotion;
  }

  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  setLed(text) {
    if (this.ledText) this.ledText.textContent = String(text).slice(0, 6);
  }

  setMood(mood, revertMs = 0) {
    this.rig.setAttribute("data-mood", mood);
    clearTimeout(this.moodTimer);
    if (revertMs > 0) {
      this.moodTimer = setTimeout(() => {
        this.rig.setAttribute("data-mood", this.orbitMode === "finale" ? "love" : "happy");
      }, revertMs);
    }
  }

  setBeaconColor(color) {
    if (this.beaconDot) this.beaconDot.setAttribute("fill", color);
    this.rig.style.setProperty("--drone-glow", color + "55");
  }

  clearDialogueQueue() {
    this.dialogueTimers.forEach((id) => clearTimeout(id));
    this.dialogueTimers = [];
  }

  say(message, ledText = null, speakNow = true) {
    this.currentMessage = message;
    if (ledText) this.setLed(ledText);
    clearTimeout(this.bubbleTimer);
    this.bubble.classList.add("is-visible");

    if (this.reducedMotion) {
      this.bubbleText.textContent = message;
    } else {
      this.bubbleText.textContent = "";
      let i = 0;
      const step = () => {
        i += 2;
        this.bubbleText.textContent = message.slice(0, i);
        if (i < message.length) {
          this.bubbleTimer = setTimeout(step, 17);
        }
      };
      step();
    }
    if (speakNow) this.voiceFn(message);
  }

  saySequence(lines, ledText = null, intervalMs = 2700) {
    this.clearDialogueQueue();
    if (!lines || !lines.length) return;
    this.say(lines[0], ledText, true);
    for (let i = 1; i < lines.length; i++) {
      this.dialogueTimers.push(setTimeout(() => {
        this.say(lines[i], ledText, true);
      }, i * intervalMs));
    }
  }

  spin() {
    this.unit.classList.remove("is-spinning");
    void this.unit.offsetWidth;
    this.unit.classList.add("is-spinning");
    const r = this.unit.getBoundingClientRect();
    this.fx.spawnSparkBurst(r.left + r.width / 2, r.top + r.height / 2, 26, this.cfg.theme.gold);
    this.setMood("excited", 1600);
    setTimeout(() => this.unit.classList.remove("is-spinning"), 950);
  }

  handleTap() {
    this.tapCount++;
    clearTimeout(this.tapResetTimer);
    this.tapResetTimer = setTimeout(() => { this.tapCount = 0; }, 1600);

    this.spin();
    const prevLed = this.ledText.textContent;
    this.setLed("♥");
    this.setMood("love", 1800);
    setTimeout(() => {
      if (this.ledText.textContent === "♥") this.setLed(prevLed);
    }, 1700);

    if (this.tapCount >= 3) {
      this.tapCount = 0;
      this.fx.spawnHeartShower(22);
      this.say(this.cfg.droneSecretMessage, "LOVE", true);
      this.onSecretUnlock();
    }
  }

  setPointerTarget(elOrSelector) {
    if (!elOrSelector) {
      this.pointerTarget = null;
    } else if (typeof elOrSelector === "string") {
      this.pointerTarget = document.querySelector(elOrSelector);
    } else {
      this.pointerTarget = elOrSelector;
    }
    this.updatePointer();
  }

  getAnchorForScene(scene) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 700;
    const rw = this.rig.offsetWidth || (mobile ? 82 : 124);
    const rh = this.rig.offsetHeight || (mobile ? 62 : 94);

    if (mobile) {
      if (scene === 1) return { x: vw / 2 - rw / 2, y: 74, bubblePos: "bottom" };
      return { x: 14, y: 68, bubblePos: "right" };
    }

    switch (scene) {
      case 1: return { x: vw / 2 - rw / 2, y: Math.max(82, vh * 0.13), bubblePos: "right" };
      case 2: return { x: this.clamp(vw * 0.08, 22, 130), y: this.clamp(vh * 0.19, 86, 170), bubblePos: "right" };
      case 3: return { x: this.clamp(vw * 0.035, 16, 52), y: this.clamp(vh * 0.18, 86, 145), bubblePos: "right" };
      case 4: return { x: this.clamp(vw - rw - 32, vw * 0.76, vw - 148), y: this.clamp(vh * 0.18, 86, 150), bubblePos: "left" };
      case 5: return { x: this.clamp(vw * 0.11, 24, 165), y: this.clamp(vh * 0.34, 108, vh - rh - 120), bubblePos: "right" };
      case 6: return { x: this.clamp(vw * 0.06, 20, 100), y: this.clamp(vh * 0.28, 92, vh - rh - 120), bubblePos: "right" };
      default: return { x: this.clamp(vw * 0.08, 22, 110), y: this.clamp(vh * 0.22, 92, 160), bubblePos: "right" };
    }
  }

  flyToScene(scene, duration = 1.1) {
    this.stopOrbit();
    const anchor = this.getAnchorForScene(scene);
    this.bubble.setAttribute("data-pos", anchor.bubblePos);
    this.flyTo(anchor.x, anchor.y, duration);
  }

  flyNearElement(el, side = "right") {
    if (!el || this.orbitMode !== "none" || window.innerWidth < 700) return;
    const r = el.getBoundingClientRect();
    const rw = this.rig.offsetWidth || 124;
    const rh = this.rig.offsetHeight || 94;
    const tx = side === "left"
      ? this.clamp(r.left - rw - 16, 16, window.innerWidth - rw - 16)
      : this.clamp(r.right + 16, 16, window.innerWidth - rw - 16);
    const ty = this.clamp(r.top + r.height * 0.15, 76, window.innerHeight - rh - 90);
    this.bubble.setAttribute("data-pos", tx > window.innerWidth * 0.56 ? "left" : "right");
    this.flyTo(tx, ty, 0.85);
  }

  flyTo(tx, ty, duration = 1.0, scale = 1) {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const sx = this.x;
    const sy = this.y;
    const tilt = this.clamp((tx - sx) * 0.045, -18, 18);

    if (this.reducedMotion) {
      this.x = tx; this.y = ty; this.rot = 0; this.scale = scale;
      this.render();
      this.updatePointer();
      return;
    }

    if (this.hasGSAP()) {
      window.gsap.killTweensOf(this);
      window.gsap.to(this, {
        x: tx, y: ty, scale, duration, ease: "power3.inOut",
        onUpdate: () => {
          this.render();
          this.trailTick++;
          if (this.trailTick % 2 === 0) {
            const rw = this.rig.offsetWidth || 100;
            const rh = this.rig.offsetHeight || 80;
            this.fx.spawnTrailSpark(this.x + rw / 2, this.y + rh * 0.72, Math.random() < 0.5 ? this.cfg.theme.gold : this.cfg.theme.blueSoft);
          }
        },
        onComplete: () => this.updatePointer()
      });
      window.gsap.to(this, {
        rot: tilt, duration: duration * 0.34, ease: "power2.out",
        onComplete: () => window.gsap.to(this, { rot: 0, duration: duration * 0.66, ease: "elastic.out(1, 0.55)" })
      });
    } else {
      const start = performance.now();
      const durMs = duration * 1000;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / durMs);
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        this.x = sx + (tx - sx) * e;
        this.y = sy + (ty - sy) * e - Math.sin(p * Math.PI) * 26;
        this.rot = tilt * Math.sin(p * Math.PI);
        this.render();
        if (p < 1) this.rafId = requestAnimationFrame(tick);
        else { this.rot = 0; this.render(); this.updatePointer(); }
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  startOrbit(mode = "finale") {
    this.orbitMode = mode;
    this.orbitAngle = -Math.PI / 2;
    this.pointerTarget = null;
    this.updatePointer();
    if (mode === "finale") {
      this.setMood("love");
      this.setBeaconColor(this.cfg.theme.gold);
      this.bubble.setAttribute("data-pos", "top");
    } else {
      this.setMood("excited");
      this.setBeaconColor(this.cfg.theme.purple);
      this.bubble.setAttribute("data-pos", "bottom");
    }
  }

  stopOrbit() {
    this.orbitMode = "none";
    this.scale = 1;
  }

  updateOrbit(dt) {
    if (this.orbitMode === "none") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rw = this.rig.offsetWidth || 100;
    const rh = this.rig.offsetHeight || 80;
    const isCount = this.orbitMode === "countdown";
    const speed = this.reducedMotion ? 0.35 : (isCount ? 2.15 : 1.05);
    const rx = isCount ? Math.min(vw * 0.25, 220) : Math.min(vw * 0.37, 380);
    const ry = isCount ? Math.min(vh * 0.2, 150) : Math.min(vh * 0.24, 190);
    const cx = vw / 2 - rw / 2;
    const cy = vh * (isCount ? 0.5 : 0.44) - rh / 2;

    this.orbitAngle += dt * speed;
    if (this.orbitMode === "finale") {
      // Celebratory gentle figure-8 wave inside orbit
      this.x = cx + Math.cos(this.orbitAngle) * rx;
      this.y = cy + Math.sin(this.orbitAngle * 2) * (ry * 0.45) - 24;
      this.rot = Math.cos(this.orbitAngle * 2) * 14;
      this.scale = 0.88 + (Math.sin(this.orbitAngle) + 1) * 0.14;
    } else {
      this.x = cx + Math.cos(this.orbitAngle) * rx;
      this.y = cy + Math.sin(this.orbitAngle) * ry;
      this.rot = Math.sin(this.orbitAngle) * 12;
      this.scale = 0.92 + (Math.sin(this.orbitAngle) + 1) * 0.1;
    }
    this.render();

    this.trailTick++;
    if (this.trailTick % 2 === 0) {
      const cols = [this.cfg.theme.gold, this.cfg.theme.purple, this.cfg.theme.blueSoft, this.cfg.theme.rose];
      this.fx.spawnTrailSpark(this.x + rw / 2, this.y + rh / 2, cols[Math.floor(Math.random() * cols.length)]);
    }
  }

  updateEyes(mx, my) {
    if (!this.pupilL || !this.pupilR) return;
    const r = this.unit.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const a = Math.atan2(my - cy, mx - cx);
    const d = Math.min(3.5, Math.hypot(mx - cx, my - cy) / 95);
    const dx = (Math.cos(a) * d).toFixed(2);
    const dy = (Math.sin(a) * d).toFixed(2);
    this.pupilL.setAttribute("transform", `translate(${dx} ${dy})`);
    this.pupilR.setAttribute("transform", `translate(${dx} ${dy})`);
  }

  updatePointer() {
    if (!this.pointerTarget || this.orbitMode !== "none" || window.innerWidth < 700 || this.pointerTarget.offsetParent === null) {
      this.pointer.classList.remove("is-visible");
      return;
    }
    const dr = this.unit.getBoundingClientRect();
    const tr = this.pointerTarget.getBoundingClientRect();
    const deg = (Math.atan2((tr.top + tr.height / 2) - (dr.top + dr.height / 2), (tr.left + tr.width / 2) - (dr.left + dr.width / 2)) * 180) / Math.PI;
    this.pointer.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    this.pointer.classList.add("is-visible");
  }

  render() {
    this.rig.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0) rotate(${this.rot.toFixed(1)}deg) scale(${this.scale.toFixed(2)})`;
  }
};
