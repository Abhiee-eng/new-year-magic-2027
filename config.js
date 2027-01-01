/**
 * New Year Magic 2027 – A Journey of Memories
 * ------------------------------------------------------------------
 * CENTRAL CONFIGURATION FILE
 * Edit names, messages, dates, photos, drone dialogue, wishes,
 * music, and colors here — no need to touch any other code!
 */

window.NYM_CONFIG = {
  // Branding & Personalization
  siteTitle: "New Year Magic 2027 – A Journey of Memories",
  shortTitle: "New Year Magic 2027",
  year: "2027",
  recipientName: "My Closest Person",
  senderName: "Always by your side",
  droneName: "Nova",

  // Color Theme
  theme: {
    bgDeep: "#030512",
    bgMid: "#0a0e29",
    bgNebula: "#1b1040",
    gold: "#ffd166",
    goldBright: "#fff0b3",
    goldDeep: "#d99416",
    purple: "#a855f7",
    purpleDeep: "#6d28d9",
    blue: "#38bdf8",
    blueSoft: "#7dd3fc",
    silver: "#e2e8f0",
    rose: "#f472b6",
    fireworkPalette: [
      "#ffd166",
      "#fff0b3",
      "#a855f7",
      "#c084fc",
      "#38bdf8",
      "#7dd3fc",
      "#f8fafc",
      "#fb7185",
      "#fbbf24"
    ]
  },

  // Music, SFX & Voice Narration (Never autoplays before user interaction)
  music: {
    enabledByDefault: true,
    volume: 0.42,
    // Drop your own MP3 in assets/music/ (e.g., "assets/music/theme.mp3")
    // Leave "" to play the built-in cinematic Web Audio instrumental soundtrack!
    customAudioUrl: "",
    // Optional custom SFX file for countdown/finale
    sfxEnabled: true,
    voiceNarrationDefault: false,
    voiceRate: 1.0,
    voicePitch: 1.12
  },

  // Subtle Ambient Effects
  effects: {
    snowfall: true,
    butterflies: true,
    floatingHearts: true,
    cursorSparkles: true
  },

  // Timing Settings
  timing: {
    openingFadeMs: 1900,
    openingLineIntervalMs: 2500,
    typewriterCharMs: 28,
    typewriterParagraphPauseMs: 540,
    countdownStart: 5,
    kenBurnsIntervalMs: 6500
  },

  // 1. Cinematic Opening
  opening: {
    eyebrow: "A Short Cinematic Story For Someone Special",
    titleTop: "New Year Magic",
    titleYear: "2027",
    subtitle: "A Journey of Memories — crafted like a quiet night sky just for you.",
    buttonText: "✨ Start the Magic",
    droneLines: [
      "Hey! I've been waiting for you.",
      "Tonight, I have a very special journey planned for you.",
      "Are you ready to explore it?"
    ],
    droneLed: "HI!"
  },

  // 2. Happy New Year Reveal
  welcome: {
    eyebrow: "Scene II · The Midnight Reveal",
    headline: "HAPPY NEW YEAR 2027",
    lead: "Here's to every laugh we carried into midnight, every dream waiting ahead, and the magic of starting a brand-new year together.",
    droneLines: [
      "Welcome to a brand-new chapter!",
      "Let's celebrate the beautiful moments that brought us here."
    ],
    droneLed: "2027"
  },

  // 3. Magical Animated Photo Gallery (12 photos! Easily replace files in assets/photos/)
  gallery: {
    eyebrow: "Scene III · Interactive Memory Archive",
    title: "A Journey of Memories",
    subtitle: "Switch between 6 cinematic viewing styles, click any memory to zoom in, or upload your own photos right here.",
    droneLines: [
      "Every picture has a beautiful story.",
      "These are the moments worth remembering."
    ],
    droneLed: "SNAP",
    photos: [
      {
        src: "assets/photos/photo-01.jpg",
        title: "Golden Hour Laughter",
        date: "Jan 2026",
        caption: "Two silhouettes against sunset gold, laughing like time had completely paused."
      },
      {
        src: "assets/photos/photo-02.jpg",
        title: "Midnight Coffee & Talks",
        date: "Feb 2026",
        caption: "Warm mugs, fairy lights, and late-night conversations that made everything lighter."
      },
      {
        src: "assets/photos/photo-03.jpg",
        title: "Chasing Horizon Lights",
        date: "Mar 2026",
        caption: "Coastal curves, glowing light trails, and the freedom of a road trip under the stars."
      },
      {
        src: "assets/photos/photo-04.jpg",
        title: "Stargazing & Wishes",
        date: "Apr 2026",
        caption: "Lantern light and a shooting star crossing the Milky Way while we wished for tomorrow."
      },
      {
        src: "assets/photos/photo-05.jpg",
        title: "Lanterns of Hope",
        date: "May 2026",
        caption: "Dozens of glowing wishes drifting peacefully over mirror-dark water."
      },
      {
        src: "assets/photos/photo-06.jpg",
        title: "Sparklers Into Tomorrow",
        date: "Jun 2026",
        caption: "Golden sparks spinning bright between us against the deep indigo sky."
      },
      {
        src: "assets/photos/photo-07.jpg",
        title: "Rainy Window Lights",
        date: "Jul 2026",
        caption: "Raindrops on warm cafe glass while city lights bloomed into soft bokeh colors."
      },
      {
        src: "assets/photos/photo-08.jpg",
        title: "Bonfire Under the Stars",
        date: "Aug 2026",
        caption: "Crackling embers rising toward the constellations beside the quiet midnight tide."
      },
      {
        src: "assets/photos/photo-09.jpg",
        title: "Snowy Evening Stroll",
        date: "Sep 2026",
        caption: "Golden streetlamps glowing softly over quiet winter paths and falling snow."
      },
      {
        src: "assets/photos/photo-10.jpg",
        title: "Mountain Sunrise Promise",
        date: "Oct 2026",
        caption: "Standing above the clouds watching rose and gold light wake up the horizon."
      },
      {
        src: "assets/photos/photo-11.svg",
        title: "Ferris Wheel Lights",
        date: "Nov 2026",
        caption: "Spinning slowly above the harbor as violet and gold lights painted the water."
      },
      {
        src: "assets/photos/photo-12.jpg",
        title: "Midnight Fireworks",
        date: "Dec 2026",
        caption: "A sky bursting with purple, silver, and gold reflected across a still midnight lake."
      }
    ]
  },

  // 4. Night Garden Wishes (6 flipping cards)
  wishes: {
    eyebrow: "Scene IV · Magical Night Garden",
    title: "Six Wishes For You",
    subtitle: "Tap each glowing card to flip it open and reveal a wish planted for your 2027.",
    droneMessage: "Every lantern holds a wish! Tap the cards to flip them open.",
    droneLed: "WISH",
    items: [
      {
        title: "Happiness",
        icon: "✨",
        accent: "#ffd166",
        frontHint: "Tap to open wish",
        message: "May 2027 wrap your everyday moments in effortless laughter, warm mornings, and quiet contentment that stays."
      },
      {
        title: "Success",
        icon: "🚀",
        accent: "#38bdf8",
        frontHint: "Tap to open wish",
        message: "May every dream you've worked quietly toward blossom brightly and carry you farther than you imagined."
      },
      {
        title: "Peace",
        icon: "🌙",
        accent: "#c084fc",
        frontHint: "Tap to open wish",
        message: "May your mind stay gentle and calm even on busy days, surrounded by stillness, rest, and soft light."
      },
      {
        title: "Friendship",
        icon: "💜",
        accent: "#f472b6",
        frontHint: "Tap to open wish",
        message: "May we stay close through every high and low—sharing honesty, silly jokes, and unwavering support."
      },
      {
        title: "Beautiful Memories",
        icon: "📸",
        accent: "#fbbf24",
        frontHint: "Tap to open wish",
        message: "May this new year give us dozens more unforgettable snapshots, spontaneous nights, and stories to retell."
      },
      {
        title: "New Adventures",
        icon: "🧭",
        accent: "#34d399",
        frontHint: "Tap to open wish",
        message: "May unfamiliar roads, sparkling horizons, and joyful surprises make 2027 your most magical chapter yet."
      }
    ]
  },

  // 5. Special Memory Box
  memoryBox: {
    eyebrow: "Scene V · The Hidden Keepsake",
    title: "Special Memory Box",
    hint: "Click the glowing mystery gift box to unlock what's inside…",
    droneBefore: "Ooh! Look at that glowing gift box… give it a tap to see what floats out!",
    droneAfter: "Some people truly make life feel brighter. Ready for your letter?",
    droneLedBefore: "GIFT",
    droneLedAfter: "♥",
    revealLine1: "Some people make life more beautiful.",
    revealLine2: "And you are one of them.",
    nextButtonText: "Open Your Letter"
  },

  // 6. Personal Thank You Letter inside Animated Envelope
  letter: {
    eyebrow: "Scene VI · Sealed With Gratitude",
    title: "A Personal Thank You Letter",
    envelopeHint: "Tap the golden heart seal to open your envelope",
    droneEnvelope: "I tucked a handwritten letter inside this envelope just for you.",
    droneTyping: "Take your time reading every word…",
    droneDone: "Whenever you're ready, tap 'One Last Surprise'!",
    droneLed: "♥",
    paragraphs: [
      "Before we start another beautiful year, I just want to thank you.",
      "Thank you for being my closest person.",
      "Thank you for understanding me, supporting me and standing beside me through every good and difficult moment.",
      "Thank you for all the conversations, the laughter, the silly moments and the unforgettable memories.",
      "Some moments become special because of the person we share them with.",
      "And you made this past year so much more meaningful.",
      "No matter where life takes us, I will always be grateful for the memories we have created together.",
      "Here's to another year of happiness, new adventures and beautiful memories.",
      "Thank you for being such an important part of my life.",
      "Happy New Year 2027! ❤️"
    ],
    signature: "With all my heart ✦",
    buttonText: "One Last Surprise"
  },

  // 7. Final Countdown & Grand Finale
  finale: {
    countdownLabel: "A New Chapter Begins In…",
    droneCountdown: "Hold on! Magic is counting down!",
    droneFinale: "Happy New Year 2027! Here's to our next chapter!",
    line1: "THANK YOU FOR BEING MY CLOSEST PERSON ❤️",
    line2: "HAPPY NEW YEAR 2027",
    line3: "Here's to our next chapter."
  },

  // Hidden Interactive Star Easter Eggs (click the glowing gold stars in the sky!)
  easterEggs: [
    "Secret Star #1: You are someone's favorite reason to smile today ✨",
    "Secret Star #2: Here's a little wish pocket — good luck is heading your way in 2027 🍀",
    "Secret Star #3: Remember how proud you should be of everything you survived this year 🌙",
    "Secret Star #4: Nova whispers: \"Psst… tap me 3 times for a hidden heart shower!\" 💫"
  ],
  droneSecretMessage: "You found Nova's secret! Wishing you a million sparkling smiles in 2027 ❤️",

  // Navigation Labels
  labels: {
    steps: ["Opening", "2027", "Memories", "Wishes", "Gift Box", "Letter", "Finale"],
    back: "Back",
    next: "Next",
    replay: "Replay Entire Journey",
    celebrateAgain: "Celebrate Again",
    muteMusic: "Mute Music",
    unmuteMusic: "Unmute Music",
    voiceOn: "Voice On",
    voiceOff: "Voice Off",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit Fullscreen"
  }
};
