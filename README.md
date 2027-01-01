# New Year Magic 2027 – A Journey of Memories 🎆

A cinematic, emotional, interactive New Year 2027 celebration website guided by **Nova**, an animated futuristic mini drone.

## Live Link
- **https://abhiee-eng.github.io/new-year-magic-2027/**

## Project Structure

```text
new-year-magic-2027/
├── index.html          # All 7 cinematic scenes, HUD, envelope, gift box & Nova SVG
├── style.css           # Midnight theme, 3D typography, 6 gallery styles, responsive layout
├── script.js           # Three.js starry sky + 3D crystals, audio, story flow & Easter eggs
├── config.js           # Single file to customize names, messages, 12+ photos, wishes & music
├── drone.js            # Mini drone guide controller (dialogues, flights, orbits, secret taps)
├── fireworks.js        # Canvas API fireworks, confetti, shooting stars, snow, hearts & butterflies
├── gallery.js          # 6-mode animated photo gallery + in-browser photo uploader
├── assets/
│   ├── photos/         # photo-01.jpg .. photo-10.jpg, photo-11.svg, photo-12.jpg
│   ├── images/         # favicon.svg
│   ├── music/          # Optional custom background MP3
│   └── sounds/         # Optional custom SFX folder
└── README.md
```

## Highlights & Scenes

1. **Cinematic Opening**: Black screen fading gently into a starry night sky with shooting stars, Nova flying toward you, 3-line intro dialogue, and `✨ Start the Magic`.
2. **Happy New Year Reveal**: Giant golden 3D-perspective `HAPPY NEW YEAR 2027` with glowing reflection, fireworks, sparkles, and confetti.
3. **Magical Animated Photo Gallery (12 Photos · 6 Styles)**:
   - **Polaroids** — floating polaroid frames with handwritten captions & fairy lights
   - **3D Carousel** — circular rotating 3D gallery (click to bring forward / zoom in)
   - **Timeline** — glowing vertical timeline with dates & captions
   - **Cinematic Reveal** — blur-to-sharp reveal with slow Ken Burns zoom
   - **Film & Flip** — scrolling filmstrip + 3D flip story cards
   - **Constellation** — interactive star map connected by golden constellation lines
   - Includes a live **`+ Upload Photos`** button so you can add/replace/remove photos right in the browser!
4. **Magical Night Garden Wishes**: 6 glowing 3D-flipping cards (Happiness, Success, Peace, Friendship, Beautiful Memories, New Adventures) with drifting glowing butterflies.
5. **Special Memory Box**: Spotlight gift box that bursts open with floating gallery photos, confetti, fireworks, and the reveal message.
6. **Personal Thank You Letter**: Animated sealed envelope with golden wax heart seal unfolding into a slow typewriter letter with floating background photos and a glowing heart emblem → `One Last Surprise`.
7. **5-Second Countdown & Grand Finale**: Dramatic pulsing `5… 4… 3… 2… 1…` with Nova orbiting → multi-wave fireworks, confetti rain, shooting stars, floating hearts & gallery photos, Nova's celebration dance, `Replay Entire Journey`, `Celebrate Again`, `Fullscreen`, and `Mute/Unmute Music`.

### Extra Touches
- Interactive **hidden golden stars** scattered across the sky revealing secret messages
- **Secret Nova Easter Egg**: Tap Nova 3 times for a golden heart shower
- Click anywhere on empty sky to launch a firework
- Built-in Web Audio soundtrack (never autoplays before interaction) + optional voice narration toggle + fullscreen celebration mode

## How to Replace Photos & Personalize
1. Drop your own images into `assets/photos/` (e.g. `photo-01.jpg` … `photo-12.jpg`), **or** click **`+ Upload Photos`** directly inside the gallery to preview/add photos in your browser.
2. Open [`config.js`](config.js) to customize `recipientName`, `senderName`, `gallery.photos` (paths, dates, captions), `wishes`, `letter.paragraphs`, `opening.droneLines`, and `music.customAudioUrl`.
3. To use your own background song, place an MP3 in `assets/music/` and set `music.customAudioUrl: "assets/music/your-song.mp3"` in `config.js`.
