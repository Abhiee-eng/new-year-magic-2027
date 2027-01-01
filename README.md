# New Year Magic 2027 🎆

A cinematic, interactive New Year 2027 celebration website guided by **Nova**, an animated futuristic mini drone with glowing eyes, rotating propellers, live chest LED display, stardust flight trails, and optional voice narration.

## Features

- **Cinematic Loading Screen**: Animated hovering drone intro before revealing the starry sky.
- **3D Starry Night & Fireworks Engine**:
  - Three.js WebGL starfield, floating nebula dust & subtle camera parallax (with a smooth built-in Canvas2D fallback if opened offline).
  - Multi-type physics fireworks (`peony`, `chrysanthemum`, `willow`, `ring`, `double-ring`, `heart`) + metallic confetti + shooting stars.
  - Tap/click anywhere on the open midnight sky to launch an interactive firework.
- **Cute Mini Drone Guide ("Nova")**:
  - Smooth curved flights between sections with realistic tilt banking and stardust trails.
  - Expressive animated eyes, 4 spinning propellers, live LED display (`HI!`, `2027`, `SNAP`, `WISH`, `GIFT`, `5..1`, `♥`), speech bubbles, and directional pointer halo toward the next action.
  - Playful reaction when clicked/tapped, celebration spin bursts, and a circular 3D-depth orbit during the grand finale.
  - Optional voice narration via the Web Speech API (toggle anytime).
- **6-Step Interactive Story**:
  1. **Cinematic Intro**: Starry night, drone arrival, and glowing `Start Journey` CTA.
  2. **New Year Welcome**: Animated golden `"HAPPY NEW YEAR 2027"`, confetti, and small fireworks.
  3. **Memory Lane**: Glowing floating photo gallery with interactive lightbox modal and easy photo replacement.
  4. **New Year Wishes**: Interactive wish cards for Happiness, Success, Health, Friendship, and New Adventures.
  5. **Surprise Reveal**: Interactive 3D-styled glowing gift box that opens with lid launch, sparkles, confetti, and fireworks.
  6. **Special Thank You & Grand Finale**: Emotional typewriter message, dramatic `5 → 4 → 3 → 2 → 1` countdown, sustained grand fireworks show, orbiting drone, and replay controls.
- **Built-in Festive Music**: Synthesized warm celesta/harp + ambient pad track using the Web Audio API (no external audio required!), plus support for your own custom MP3.
- **Accessibility & Polish**: Full responsive layout (mobile, tablet, laptop, desktop), keyboard navigation (`ArrowLeft` / `ArrowRight` / `Escape`), `prefers-reduced-motion` support, touch-friendly controls, and custom glowing desktop cursor.

## Project Structure

```text
new-year-magic-2027/
├── index.html          # Structure, HUD, mini drone SVG, all 6 step sections, lightbox
├── style.css           # Midnight sky glassmorphism design, 3D gift box, animations, responsive styles
├── script.js           # Three.js/Canvas sky, fireworks, confetti, drone controller, audio & story flow
├── config.js           # All editable messages, names, photos, colors, and music settings
├── assets/             # Memory images & favicon
│   ├── favicon.svg
│   ├── memory-1.jpg
│   ├── memory-2.jpg
│   ├── memory-3.jpg
│   ├── memory-4.jpg
│   ├── memory-5.jpg
│   └── memory-6.jpg
└── README.md
```

## How to Customize

Open [`config.js`](config.js) in any text editor. Everything is centralized there:

- **Messages & Names**: Edit `recipientName`, `senderName`, `droneName`, `intro`, `welcome`, `wishes`, `surprise`, and `thankYou.paragraphs`.
- **Replace Memory Photos**:
  1. Put your photos inside `assets/` (for example `assets/my-trip.jpg`).
  2. Update `memories.items` in `config.js` with your new file path, `title`, `date`, and `caption`.
- **Colors & Firework Palette**: Edit `theme.gold`, `theme.purple`, `theme.blue`, `theme.silver`, and `theme.fireworkPalette`.
- **Use Your Own Music**:
  1. Place an MP3 file in `assets/` (e.g., `assets/new-year.mp3`).
  2. Set `music.customAudioUrl: "assets/new-year.mp3"` in `config.js`.
  3. Leave it as `""` to keep the built-in instrumental music.
- **Timing**: Adjust `timing.typewriterCharMs`, `timing.typewriterParagraphPauseMs`, or `timing.countdownStart`.

## Running Locally

You can open `index.html` directly in a modern browser, or run a lightweight local server (recommended for best font & WebGL behavior):

```bash
cd new-year-magic-2027
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
