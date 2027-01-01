/* =====================================================================
   gallery.js — 6-Mode Magical Animated Photo Gallery + Photo Uploader
   Modes: polaroid | carousel | timeline | reveal | transitions | constellation
   ===================================================================== */

window.NYMGallery = class NYMGallery {
  constructor(mountEl, config, callbacks = {}) {
    this.mount = mountEl;
    this.cfg = config;
    this.onOpenLightbox = callbacks.onOpenLightbox || (() => {});
    this.onPhotoFocus = callbacks.onPhotoFocus || (() => {});
    this.storageKey = "nym_2027_custom_photos_v1";

    this.mode = "polaroid";
    this.carouselIndex = 0;
    this.carouselDragStart = null;
    this.revealIndex = 0;
    this.revealTimer = null;
    this.flipSet = new Set();
    this.photos = this.loadInitialPhotos();

    this.modes = [
      { id: "polaroid", label: "Polaroids" },
      { id: "carousel", label: "3D Carousel" },
      { id: "timeline", label: "Timeline" },
      { id: "reveal", label: "Cinematic Reveal" },
      { id: "transitions", label: "Film & Flip" },
      { id: "constellation", label: "Constellation" }
    ];
  }

  loadInitialPhotos() {
    const base = this.cfg.gallery.photos.map((p, idx) => ({ ...p, id: `p-${idx}` }));
    try {
      const saved = JSON.parse(localStorage.getItem(this.storageKey) || "null");
      if (Array.isArray(saved) && saved.length) {
        return saved;
      }
    } catch (_) {}
    return base;
  }

  savePhotos() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.photos));
    } catch (_) {
      // Storage quota can fill on huge images; keep in-memory copy cleanly
    }
  }

  getPhotos() {
    return this.photos;
  }

  resetPhotos() {
    try { localStorage.removeItem(this.storageKey); } catch (_) {}
    this.photos = this.cfg.gallery.photos.map((p, idx) => ({ ...p, id: `p-${idx}` }));
    this.carouselIndex = 0;
    this.revealIndex = 0;
    this.render();
  }

  addPhotoFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    files.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = () => {
        const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Our Memory";
        this.photos.push({
          id: `custom-${Date.now()}-${idx}`,
          src: reader.result,
          title: cleanName,
          date: "Custom Memory",
          caption: "Added by you to this journey of memories ✨"
        });
        this.savePhotos();
        this.render();
      };
      reader.readAsDataURL(file);
    });
  }

  removePhoto(index) {
    if (this.photos.length <= 1) return;
    this.photos.splice(index, 1);
    this.carouselIndex = this.carouselIndex % this.photos.length;
    this.revealIndex = this.revealIndex % this.photos.length;
    this.savePhotos();
    this.render();
  }

  escape(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  fallbackSvg(title, date) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#3b0764"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="400" y="290" text-anchor="middle" fill="#ffd166" font-family="Georgia,serif" font-size="36">${this.escape(title)}</text><text x="400" y="340" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="18" opacity="0.75">${this.escape(date)}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  setMode(modeId) {
    this.mode = modeId;
    clearInterval(this.revealTimer);
    this.revealTimer = null;
    this.render();
  }

  stopTimers() {
    clearInterval(this.revealTimer);
    this.revealTimer = null;
  }

  render() {
    clearInterval(this.revealTimer);
    this.revealTimer = null;

    this.mount.innerHTML = `
      <div class="gallery-toolbar">
        <div class="gallery-tabs" role="tablist" aria-label="Gallery animation styles">
          ${this.modes.map((m) => `
            <button type="button" role="tab" class="gallery-tab ${m.id === this.mode ? "is-active" : ""}" aria-selected="${m.id === this.mode}" data-mode="${m.id}">
              ${this.escape(m.label)}
            </button>
          `).join("")}
        </div>
        <div class="gallery-tools">
          <label class="btn-subtle upload-pill" title="Add or upload your own photos">
            <span>+ Upload Photos</span>
            <input type="file" id="gallery-file-input" accept="image/*" multiple hidden />
          </label>
          <button type="button" class="btn-subtle" id="gallery-reset-btn" title="Restore sample scenic photos">Reset</button>
        </div>
      </div>
      <div class="gallery-canvas" id="gallery-canvas"></div>
    `;

    this.mount.querySelectorAll(".gallery-tab").forEach((btn) => {
      btn.addEventListener("click", () => this.setMode(btn.dataset.mode));
    });
    const fileInput = this.mount.querySelector("#gallery-file-input");
    fileInput.addEventListener("change", (e) => {
      this.addPhotoFiles(e.target.files);
      e.target.value = "";
    });
    this.mount.querySelector("#gallery-reset-btn").addEventListener("click", () => this.resetPhotos());

    const stage = this.mount.querySelector("#gallery-canvas");
    switch (this.mode) {
      case "polaroid": this.renderPolaroids(stage); break;
      case "carousel": this.renderCarousel3D(stage); break;
      case "timeline": this.renderTimeline(stage); break;
      case "reveal": this.renderCinematicReveal(stage); break;
      case "transitions": this.renderTransitions(stage); break;
      case "constellation": this.renderConstellation(stage); break;
    }

    stage.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        img.src = this.fallbackSvg(img.dataset.title || "Memory", img.dataset.date || "2026");
      });
    });
  }

  /* A. Floating Polaroid Photos with Fairy Lights */
  renderPolaroids(stage) {
    const lights = Array.from({ length: 14 }, (_, i) => `<span class="fairy-bulb" style="--fb:${i}"></span>`).join("");
    stage.innerHTML = `
      <div class="fairy-string" aria-hidden="true">${lights}</div>
      <div class="polaroid-grid">
        ${this.photos.map((p, i) => `
          <figure class="polaroid-card" style="--p-tilt:${(i % 2 === 0 ? -1 : 1) * (1.2 + (i % 3) * 1.1)}deg;--p-dur:${(4.6 + (i % 4) * 0.8).toFixed(1)}s;--p-delay:${(-i * 0.55).toFixed(2)}s" tabindex="0" data-idx="${i}">
            <div class="polaroid-img-wrap">
              <img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" loading="lazy" />
              <span class="polaroid-date">${this.escape(p.date)}</span>
            </div>
            <figcaption class="polaroid-caption">
              <span class="handwriting">${this.escape(p.title)}</span>
              ${this.photos.length > 1 ? `<button type="button" class="photo-remove-btn" data-remove="${i}" aria-label="Remove ${this.escape(p.title)}">×</button>` : ""}
            </figcaption>
          </figure>
        `).join("")}
      </div>
    `;
    this.bindCardClicks(stage, ".polaroid-card");
  }

  /* B. 3D Circular Photo Carousel */
  renderCarousel3D(stage) {
    const count = this.photos.length;
    const step = 360 / count;
    const radius = window.innerWidth < 680 ? 250 : 410;
    stage.innerHTML = `
      <div class="carousel-3d-shell">
        <div class="carousel-3d-viewport" id="c3d-viewport">
          <div class="carousel-3d-ring" id="c3d-ring">
            ${this.photos.map((p, i) => `
              <button type="button" class="c3d-item" data-idx="${i}" style="transform: rotateY(${(i * step).toFixed(2)}deg) translateZ(${radius}px);">
                <img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" />
                <span class="c3d-label">${this.escape(p.title)}</span>
              </button>
            `).join("")}
          </div>
        </div>
        <div class="carousel-controls">
          <button type="button" class="btn-nav" id="c3d-prev">‹ Prev</button>
          <div class="c3d-caption" id="c3d-caption"></div>
          <button type="button" class="btn-nav" id="c3d-next">Next ›</button>
        </div>
      </div>
    `;
    const ring = stage.querySelector("#c3d-ring");
    const cap = stage.querySelector("#c3d-caption");
    const updateRing = () => {
      const idx = ((this.carouselIndex % count) + count) % count;
      ring.style.transform = `translateZ(-${radius}px) rotateY(${-idx * step}deg)`;
      const p = this.photos[idx];
      cap.innerHTML = `<strong>${this.escape(p.title)}</strong> <span>· ${this.escape(p.date)}</span>`;
      stage.querySelectorAll(".c3d-item").forEach((el, k) => el.classList.toggle("is-front", k === idx));
      this.onPhotoFocus(p, null);
    };
    updateRing();

    stage.querySelector("#c3d-prev").addEventListener("click", () => { this.carouselIndex--; updateRing(); });
    stage.querySelector("#c3d-next").addEventListener("click", () => { this.carouselIndex++; updateRing(); });
    stage.querySelectorAll(".c3d-item").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.idx);
        if (((this.carouselIndex % count) + count) % count === idx) {
          this.onOpenLightbox(idx);
        } else {
          this.carouselIndex = idx;
          updateRing();
        }
      });
    });
  }

  /* C. Glowing Memory Timeline */
  renderTimeline(stage) {
    stage.innerHTML = `
      <div class="memory-timeline">
        <span class="timeline-spine" aria-hidden="true"></span>
        ${this.photos.map((p, i) => `
          <div class="tl-item ${i % 2 === 0 ? "tl-left" : "tl-right"}" data-idx="${i}">
            <span class="tl-dot" aria-hidden="true"></span>
            <button type="button" class="tl-card glass-card" data-idx="${i}">
              <div class="tl-img"><img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" loading="lazy" /></div>
              <div class="tl-info">
                <span class="memory-date-pill">${this.escape(p.date)}</span>
                <h4>${this.escape(p.title)}</h4>
                <p>${this.escape(p.caption)}</p>
              </div>
            </button>
          </div>
        `).join("")}
      </div>
    `;
    if (typeof window.gsap !== "undefined") {
      window.gsap.fromTo(
        stage.querySelectorAll(".tl-item"),
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }
      );
    }
    this.bindCardClicks(stage, ".tl-card");
  }

  /* D. Cinematic Photo Reveal (Blur -> Sharp + Ken Burns Zoom) */
  renderCinematicReveal(stage) {
    const showSlide = (idx) => {
      const n = this.photos.length;
      this.revealIndex = ((idx % n) + n) % n;
      const p = this.photos[this.revealIndex];
      stage.innerHTML = `
        <div class="reveal-showcase glass-card">
          <div class="reveal-frame" id="reveal-frame">
            <img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" class="ken-burns-img" />
            <span class="reveal-sparkle-edge" aria-hidden="true"></span>
          </div>
          <div class="reveal-meta">
            <span class="memory-date-pill">${this.escape(p.date)} · ${this.revealIndex + 1} / ${n}</span>
            <h3 class="gold-gradient-text">${this.escape(p.title)}</h3>
            <p>${this.escape(p.caption)}</p>
            <div class="reveal-controls">
              <button type="button" class="btn-nav" id="rev-prev">‹ Previous</button>
              <button type="button" class="btn-subtle" id="rev-replay">Replay Reveal</button>
              <button type="button" class="btn-nav" id="rev-next">Next ›</button>
            </div>
          </div>
        </div>
      `;
      const img = stage.querySelector("img");
      img.addEventListener("error", () => { img.src = this.fallbackSvg(p.title, p.date); });
      stage.querySelector("#rev-prev").addEventListener("click", () => showSlide(this.revealIndex - 1));
      stage.querySelector("#rev-next").addEventListener("click", () => showSlide(this.revealIndex + 1));
      stage.querySelector("#rev-replay").addEventListener("click", () => showSlide(this.revealIndex));
      img.addEventListener("click", () => this.onOpenLightbox(this.revealIndex));
      this.onPhotoFocus(p, stage.querySelector(".reveal-frame"));
    };
    showSlide(this.revealIndex);
    this.revealTimer = setInterval(() => showSlide(this.revealIndex + 1), this.cfg.timing.kenBurnsIntervalMs || 6500);
  }

  /* E. Magical Transitions (Filmstrip + 3D Flip Cards) */
  renderTransitions(stage) {
    const strip = [...this.photos, ...this.photos];
    stage.innerHTML = `
      <div class="filmstrip-viewport" aria-label="Animated filmstrip of memories">
        <div class="filmstrip-track">
          ${strip.map((p, i) => `
            <button type="button" class="film-frame" data-idx="${i % this.photos.length}">
              <img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" />
              <span>${this.escape(p.title)}</span>
            </button>
          `).join("")}
        </div>
      </div>
      <p class="trans-hint">Tap any glowing memory card below to flip &amp; reveal its story ✨</p>
      <div class="flip-grid">
        ${this.photos.map((p, i) => `
          <button type="button" class="flip-card ${this.flipSet.has(i) ? "is-flipped" : ""}" data-flip="${i}">
            <div class="flip-inner">
              <div class="flip-front">
                <img src="${this.escape(p.src)}" data-title="${this.escape(p.title)}" data-date="${this.escape(p.date)}" alt="${this.escape(p.title)}" loading="lazy" />
                <span class="flip-badge">${this.escape(p.date)}</span>
              </div>
              <div class="flip-back glass-card">
                <span class="flip-star">✦</span>
                <h4>${this.escape(p.title)}</h4>
                <p>${this.escape(p.caption)}</p>
                <span class="flip-zoom" data-zoom="${i}">Open Fullscreen ↗</span>
              </div>
            </div>
          </button>
        `).join("")}
      </div>
    `;
    this.bindCardClicks(stage, ".film-frame");
    stage.querySelectorAll(".flip-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        const zoom = e.target.closest("[data-zoom]");
        if (zoom) {
          this.onOpenLightbox(Number(zoom.dataset.zoom));
          return;
        }
        const idx = Number(card.dataset.flip);
        card.classList.toggle("is-flipped");
        if (this.flipSet.has(idx)) this.flipSet.delete(idx); else this.flipSet.add(idx);
        this.onPhotoFocus(this.photos[idx], card);
      });
    });
  }

  /* F. Constellation Star Map Photo Gallery */
  renderConstellation(stage) {
    // Graceful celestial arc coordinates inside 1000x520 SVG
    const coords = this.photos.map((_, i) => {
      const n = Math.max(1, this.photos.length - 1);
      const x = 80 + (i / n) * 840;
      const y = 260 + Math.sin(i * 1.15) * 145 + (i % 2 === 0 ? -24 : 24);
      return { x: Math.round(x), y: Math.round(Math.max(66, Math.min(454, y))) };
    });
    const lines = coords.slice(0, -1).map((c, i) => `<line x1="${c.x}" y1="${c.y}" x2="${coords[i + 1].x}" y2="${coords[i + 1].y}" class="const-line" />`).join("");

    stage.innerHTML = `
      <div class="constellation-wrap glass-card">
        <p class="const-hint">Click any glowing golden star to open its memory ✨</p>
        <svg viewBox="0 0 1000 520" class="const-svg" role="img" aria-label="Interactive memory constellation map">
          <defs>
            <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff8dc"/>
              <stop offset="40%" stop-color="#ffd166" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
            </radialGradient>
          </defs>
          ${lines}
          ${coords.map((c, i) => `
            <g class="const-node" data-idx="${i}" tabindex="0" role="button" aria-label="Open memory star ${this.escape(this.photos[i].title)}">
              <circle cx="${c.x}" cy="${c.y}" r="28" fill="url(#starHalo)" class="const-halo"/>
              <circle cx="${c.x}" cy="${c.y}" r="8" fill="#fff8dc"/>
              <text x="${c.x}" y="${c.y + (i % 2 === 0 ? -26 : 36)}" text-anchor="middle" class="const-label">${this.escape(this.photos[i].date)}</text>
            </g>
          `).join("")}
        </svg>
        <div class="const-preview" id="const-preview">
          <span>Hover or click a star to preview its memory title</span>
        </div>
      </div>
    `;
    const prev = stage.querySelector("#const-preview");
    stage.querySelectorAll(".const-node").forEach((node) => {
      const idx = Number(node.dataset.idx);
      const p = this.photos[idx];
      node.addEventListener("mouseenter", () => {
        prev.innerHTML = `<strong>${this.escape(p.title)}</strong> <span>— ${this.escape(p.date)}</span>`;
      });
      node.addEventListener("click", () => {
        this.onPhotoFocus(p, node);
        this.onOpenLightbox(idx);
      });
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.onOpenLightbox(idx);
        }
      });
    });
  }

  bindCardClicks(stage, selector) {
    stage.querySelectorAll(selector).forEach((el) => {
      el.addEventListener("click", (e) => {
        const rem = e.target.closest("[data-remove]");
        if (rem) {
          e.stopPropagation();
          this.removePhoto(Number(rem.dataset.remove));
          return;
        }
        const idx = Number(el.dataset.idx);
        this.onPhotoFocus(this.photos[idx], el);
        this.onOpenLightbox(idx);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.onOpenLightbox(Number(el.dataset.idx));
        }
      });
    });
  }
};
