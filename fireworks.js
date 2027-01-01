/* =====================================================================
   fireworks.js — Fireworks, Confetti, Shooting Stars, Snowfall,
   Floating Hearts, Butterflies & Stardust Trail Canvas Engine
   ===================================================================== */

window.NYMFireworks = class NYMFireworks {
  constructor(canvas, config, audioCallback) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.cfg = config;
    this.onPop = audioCallback || (() => {});
    this.reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.shells = [];
    this.particles = [];
    this.rings = [];
    this.confetti = [];
    this.shootingStars = [];
    this.snowflakes = [];
    this.hearts = [];
    this.butterflies = [];

    this.flashAlpha = 0;
    this.flashColor = "#ffd166";
    this.showSnow = Boolean(config.effects.snowfall && !this.reducedMotion);
    this.showButterflies = false;
    this.showHearts = false;

    this.resize();
    this.initSnow();
    this.initButterflies();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initSnow() {
    const count = this.w < 680 ? 28 : 52;
    this.snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      r: 0.9 + Math.random() * 1.9,
      vy: 14 + Math.random() * 24,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.42
    }));
  }

  initButterflies() {
    const count = this.w < 680 ? 4 : 7;
    const colors = [this.cfg.theme.gold, this.cfg.theme.blueSoft, this.cfg.theme.purple, this.cfg.theme.rose];
    this.butterflies = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * this.w,
      y: this.h * (0.25 + Math.random() * 0.55),
      vx: (Math.random() < 0.5 ? 1 : -1) * (20 + Math.random() * 22),
      vy: (Math.random() - 0.5) * 14,
      phase: Math.random() * Math.PI * 2,
      wingSpeed: 9 + Math.random() * 5,
      size: 6 + Math.random() * 4,
      color: colors[i % colors.length]
    }));
  }

  setSceneEffects({ butterflies = false, hearts = false, snow = true }) {
    this.showButterflies = Boolean(butterflies && this.cfg.effects.butterflies && !this.reducedMotion);
    this.showHearts = Boolean(hearts && this.cfg.effects.floatingHearts && !this.reducedMotion);
    this.showSnow = Boolean(snow && this.cfg.effects.snowfall && !this.reducedMotion);
  }

  rand(min, max) {
    return min + Math.random() * (max - min);
  }

  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  launchFirework(tx, ty, pattern = null, colors = null, grand = false) {
    if (this.reducedMotion && !grand) return;
    const x = tx !== undefined ? tx : this.rand(this.w * 0.12, this.w * 0.88);
    const y = ty !== undefined ? ty : this.rand(this.h * 0.1, this.h * 0.42);
    const startX = x + this.rand(-70, 70);
    const palette = colors || [
      this.pick(this.cfg.theme.fireworkPalette),
      this.pick(this.cfg.theme.fireworkPalette),
      "#ffffff"
    ];
    const patterns = ["peony", "chrysanthemum", "willow", "ring", "double-ring", "heart"];
    this.shells.push({
      startX,
      startY: this.h + 12,
      x: startX,
      y: this.h + 12,
      targetX: x,
      targetY: y,
      progress: 0,
      duration: this.rand(0.62, 0.88),
      color: palette[0],
      palette,
      pattern: pattern || this.pick(patterns),
      grand,
      trail: []
    });
  }

  explodeShell(sh) {
    const { targetX: x, targetY: y, palette, pattern, grand } = sh;
    if (this.particles.length > (grand ? 1300 : 880)) return;

    this.flashAlpha = Math.max(this.flashAlpha, grand ? 0.15 : 0.06);
    this.flashColor = palette[0];

    if (grand || pattern === "ring" || pattern === "double-ring") {
      this.rings.push({
        x, y,
        r: 10,
        maxR: grand ? this.rand(110, 190) : this.rand(65, 110),
        color: palette[0],
        alpha: 0.72
      });
    }

    const push = (vx, vy, color, size, life, gravity, drag, twinkle) => {
      this.particles.push({ x, y, vx, vy, color, size, life, age: 0, gravity, drag, twinkle, trail: [] });
    };

    if (pattern === "heart") {
      const n = grand ? 74 : 52;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const sc = grand ? this.rand(4.2, 5.4) : this.rand(3.1, 4.1);
        push(hx * sc, hy * sc, i % 3 === 0 ? "#fff" : (i % 2 === 0 ? "#fb7185" : this.cfg.theme.gold), this.rand(2.1, 3.5), this.rand(1.2, 1.7), 44, 0.965, true);
      }
    } else if (pattern === "double-ring") {
      const outer = grand ? 58 : 38;
      for (let i = 0; i < outer; i++) {
        const a = (i / outer) * Math.PI * 2;
        const s = grand ? 255 : 180;
        push(Math.cos(a) * s, Math.sin(a) * s, palette[0], this.rand(2, 3.3), this.rand(1.1, 1.55), 55, 0.965, true);
      }
      const inner = grand ? 36 : 24;
      for (let i = 0; i < inner; i++) {
        const a = (i / inner) * Math.PI * 2;
        const s = grand ? 145 : 102;
        push(Math.cos(a) * s, Math.sin(a) * s, palette[1] || this.cfg.theme.blueSoft, this.rand(2, 3), this.rand(1.0, 1.4), 48, 0.962, true);
      }
    } else if (pattern === "ring") {
      const n = grand ? 56 : 38;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const s = (grand ? 220 : 155) + this.rand(-12, 12);
        push(Math.cos(a) * s, Math.sin(a) * s, i % 4 === 0 ? "#fff" : palette[0], this.rand(2, 3.4), this.rand(1.05, 1.5), 52, 0.965, true);
      }
    } else {
      const isWillow = pattern === "willow";
      const n = grand ? (isWillow ? 76 : 88) : 54;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = this.rand(grand ? 60 : 40, grand ? 280 : 195);
        const col = isWillow ? (i % 4 === 0 ? "#fff8dc" : this.cfg.theme.gold) : this.pick(palette);
        push(
          Math.cos(a) * s,
          Math.sin(a) * s,
          col,
          isWillow ? this.rand(1.8, 2.8) : this.rand(2, 3.4),
          isWillow ? this.rand(1.6, 2.3) : this.rand(0.95, 1.55),
          isWillow ? 115 : 74,
          isWillow ? 0.955 : 0.968,
          pattern === "chrysanthemum" || Math.random() < 0.45
        );
      }
    }
    this.onPop(grand);
  }

  spawnSparkBurst(x, y, count = 24, color = "#ffd166") {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = this.rand(45, 190);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color: i % 3 === 0 ? "#fff" : color,
        size: this.rand(1.6, 3.2),
        life: this.rand(0.45, 0.95),
        age: 0,
        gravity: 85,
        drag: 0.95,
        twinkle: true,
        trail: []
      });
    }
  }

  spawnTrailSpark(x, y, color = "#7dd3fc") {
    if (this.reducedMotion || this.particles.length > 920) return;
    this.particles.push({
      x: x + this.rand(-4, 4),
      y: y + this.rand(-4, 4),
      vx: this.rand(-20, 20),
      vy: this.rand(4, 28),
      color,
      size: this.rand(1.3, 2.8),
      life: this.rand(0.32, 0.65),
      age: 0,
      gravity: 22,
      drag: 0.94,
      twinkle: false,
      trail: []
    });
  }

  spawnHeart(x = null, y = null) {
    if (this.reducedMotion || this.hearts.length > 42) return;
    const colors = [this.cfg.theme.gold, this.cfg.theme.rose, "#fb7185", "#fff0b3", "#c084fc"];
    this.hearts.push({
      x: x !== null ? x : this.rand(this.w * 0.06, this.w * 0.94),
      y: y !== null ? y : this.h + 24,
      vy: this.rand(-52, -92),
      drift: Math.random() * Math.PI * 2,
      size: this.rand(8, 17),
      alpha: this.rand(0.55, 0.92),
      color: this.pick(colors),
      age: 0,
      life: this.rand(4.5, 7.5)
    });
  }

  spawnHeartShower(count = 18) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => this.spawnHeart(), i * 110);
    }
  }

  spawnConfetti(ox, oy, count = 80, mode = "cannon") {
    if (this.reducedMotion) return;
    const colors = [this.cfg.theme.gold, this.cfg.theme.goldBright, this.cfg.theme.purple, this.cfg.theme.blue, this.cfg.theme.rose, "#f8fafc"];
    for (let i = 0; i < count; i++) {
      const rain = mode === "rain";
      this.confetti.push({
        x: rain ? this.rand(0, this.w) : ox + this.rand(-28, 28),
        y: rain ? this.rand(-40, -10) : oy + this.rand(-18, 18),
        vx: rain ? this.rand(-45, 45) : this.rand(-300, 300),
        vy: rain ? this.rand(90, 185) : this.rand(-440, -120),
        w: this.rand(5, 10),
        h: this.rand(3, 6),
        color: this.pick(colors),
        rot: this.rand(0, Math.PI * 2),
        vRot: this.rand(-8, 8),
        age: 0,
        life: rain ? this.rand(3.6, 5.6) : this.rand(2.2, 3.9),
        sway: Math.random() * Math.PI * 2
      });
    }
    if (this.confetti.length > 290) {
      this.confetti.splice(0, this.confetti.length - 290);
    }
  }

  spawnShootingStar() {
    if (this.reducedMotion) return;
    const angle = this.rand(Math.PI * 0.68, Math.PI * 0.84);
    const spd = this.rand(540, 820);
    this.shootingStars.push({
      x: this.rand(this.w * 0.14, this.w * 0.94),
      y: this.rand(this.h * 0.04, this.h * 0.28),
      vx: Math.cos(angle) * spd,
      vy: Math.abs(Math.sin(angle)) * spd * 0.62,
      len: this.rand(105, 180),
      age: 0,
      life: this.rand(0.65, 1.05),
      color: Math.random() < 0.5 ? this.cfg.theme.goldBright : this.cfg.theme.blueSoft
    });
  }

  update(dt, timeSec) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // Subtle sky flash on firework detonation
    if (this.flashAlpha > 0.004) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.restore();
      this.flashAlpha *= Math.pow(0.06, dt);
    }

    // Subtle snowfall
    if (this.showSnow) {
      ctx.save();
      ctx.fillStyle = "#f8fafc";
      for (const s of this.snowflakes) {
        s.y += s.vy * dt;
        s.x += Math.sin(timeSec * 0.9 + s.drift) * 14 * dt;
        if (s.y > this.h + 10) {
          s.y = -8;
          s.x = Math.random() * this.w;
        }
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Animated glowing butterflies (Night Garden scene)
    if (this.showButterflies) {
      ctx.save();
      for (const b of this.butterflies) {
        b.x += b.vx * dt;
        b.y += Math.sin(timeSec * 2 + b.phase) * 26 * dt + b.vy * dt;
        if (b.x < -30) b.x = this.w + 20;
        if (b.x > this.w + 30) b.x = -20;
        if (b.y < 60 || b.y > this.h - 60) b.vy *= -1;
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(timeSec * b.wingSpeed + b.phase));
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.vx > 0 ? 0.16 : -0.16);
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = b.color;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(-b.size * 0.55 * flap, -b.size * 0.2, b.size * flap, b.size * 0.6, -0.5, 0, Math.PI * 2);
        ctx.ellipse(b.size * 0.55 * flap, -b.size * 0.2, b.size * flap, b.size * 0.6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Floating glowing hearts (Letter & Finale)
    if (this.showHearts && Math.random() < dt * 2.2) {
      this.spawnHeart();
    }
    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i];
      h.age += dt;
      h.y += h.vy * dt;
      h.x += Math.sin(h.age * 2.2 + h.drift) * 22 * dt;
      if (h.age >= h.life || h.y < -40) {
        this.hearts.splice(i, 1);
        continue;
      }
      const p = h.age / h.life;
      const alpha = h.alpha * Math.sin(p * Math.PI);
      this.drawHeart(ctx, h.x, h.y, h.size, h.color, alpha);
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
      const tx = s.x - (s.vx / mag) * s.len;
      const ty = s.y - (s.vy / mag) * s.len;
      const a = Math.sin(p * Math.PI);
      const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
      grad.addColorStop(0, `rgba(255,255,255,${a})`);
      grad.addColorStop(0.28, s.color);
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.3;
      ctx.lineCap = "round";
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }

    // Firework shells
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const sh = this.shells[i];
      sh.progress += dt / sh.duration;
      const ease = 1 - Math.pow(1 - Math.min(sh.progress, 1), 2.3);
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
      const r = this.rings[i];
      r.r += (r.maxR - r.r) * Math.min(1, dt * 6.5);
      r.alpha -= dt * 1.35;
      if (r.alpha <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Additive explosion & stardust particles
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
      const drag = Math.pow(p.drag, dt * 60);
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const lr = 1 - p.age / p.life;
      const flicker = p.twinkle ? 0.65 + 0.35 * Math.sin(p.age * 36 + i) : 1;
      const alpha = Math.max(0, lr * flicker);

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
      ctx.arc(p.x, p.y, p.size * (0.45 + lr * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.age += dt;
      if (c.age >= c.life || c.y > this.h + 40) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 265 * dt;
      c.vx *= Math.pow(0.975, dt * 60);
      c.x += (c.vx + Math.sin(c.age * 4 + c.sway) * 30) * dt;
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

  drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.shadowBlur = 14;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.35, -size * 0.55, -size, 0, -size * 0.35);
    ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.35, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }
};
