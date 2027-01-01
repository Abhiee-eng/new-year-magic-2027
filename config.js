/**
 * New Year Magic 2027 — Central Customization Config
 * ------------------------------------------------------------------
 * Edit ANY text, name, photo, wish, color, or music option here
 * without touching HTML, CSS, or JavaScript logic!
 */

window.NYM_CONFIG = {
  // General site branding
  siteTitle: "New Year Magic 2027",
  year: "2027",
  recipientName: "My Closest Person",
  senderName: "With all my gratitude",
  droneName: "Nova",

  // Color Theme (applied directly to CSS custom properties at startup)
  theme: {
    bgDeep: "#040614",
    bgMid: "#0a0e29",
    bgNebula: "#170f38",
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
      "#f9a8d4",
      "#fbbf24"
    ]
  },

  // Music & Voice Narration Settings
  music: {
    enabledByDefault: true, // Starts automatically after first user interaction
    volume: 0.42, // 0.0 to 1.0
    // Optional: drop an MP3 into assets/ (e.g. "assets/theme.mp3") and set its path here.
    // Leave empty ("") to use the built-in cinematic Web Audio instrumental track!
    customAudioUrl: "",
    // Enable subtle firework/chime sound effects synced with the mute toggle
    sfxEnabled: true,
    // Optional spoken drone narration via browser Web Speech API
    voiceNarrationDefault: false,
    voiceRate: 1.02,
    voicePitch: 1.12
  },

  // Timing Settings (milliseconds / seconds)
  timing: {
    loadingMinMs: 1400,
    typewriterCharMs: 28, // Speed per character on Step 6
    typewriterParagraphPauseMs: 520, // Pause between paragraphs
    countdownStart: 5, // Seconds for the final countdown
    autoAdvanceAfterRevealMs: 0 // Set e.g. 6000 to auto-fly to Step 6 after gift reveal; 0 = manual button click
  },

  // Step 1: Cinematic Intro
  intro: {
    eyebrow: "A Magical Journey Awaits",
    titleTop: "New Year Magic",
    titleYear: "2027",
    subtitle: "Step beneath the midnight sky and let your personal drone guide you through gratitude, memories, and a sparkling new beginning.",
    buttonText: "Start Journey",
    droneMessage: "Hey! Welcome to New Year Magic 2027! I have a special journey planned for you.",
    droneLed: "HI!"
  },

  // Step 2: New Year Welcome
  welcome: {
    eyebrow: "A Brand New Chapter Begins",
    headline: "HAPPY NEW YEAR 2027",
    lead: "May this midnight sky light up every dream waiting for you, fill your days with warmth, and turn small moments into unforgettable magic.",
    highlights: [
      { label: "New Dreams", value: "365" },
      { label: "Fresh Starts", value: "∞" },
      { label: "Magic Level", value: "2027%" }
    ],
    droneMessage: "Let's welcome a beautiful new beginning!",
    droneLed: "2027"
  },

  // Step 3: Memory Lane (Replace image paths in assets/ with your own photos!)
  memories: {
    eyebrow: "Looking Back With Gratitude",
    title: "Memory Lane",
    subtitle: "Tap any glowing frame to relive the story behind it. Replace these images anytime in config.js and the assets/ folder.",
    droneMessage: "Every moment from the past year has a special story.",
    droneLed: "SNAP",
    items: [
      {
        image: "assets/memory-1.jpg",
        title: "Golden Hour Laughter",
        date: "Spring 2026",
        caption: "The kind of effortless laughter that turns an ordinary sunset into a memory we never want to fade."
      },
      {
        image: "assets/memory-2.jpg",
        title: "Midnight Coffee & Talks",
        date: "Summer 2026",
        caption: "Late-night conversations under warm string lights where hours felt like minutes and everything made sense."
      },
      {
        image: "assets/memory-3.jpg",
        title: "Chasing Horizon Lights",
        date: "Late Summer 2026",
        caption: "Winding roads, favorite playlists, and the quiet joy of watching city lights glow below a starry sky."
      },
      {
        image: "assets/memory-4.jpg",
        title: "Stargazing & Wishes",
        date: "Autumn 2026",
        caption: "Under a vast velvet sky, whispering quiet hopes for tomorrow and celebrating how far we had already come."
      },
      {
        image: "assets/memory-5.jpg",
        title: "Lanterns of Hope",
        date: "Festive Season 2026",
        caption: "Sending glowing wishes drifting upward into the night, grateful for every light that guided our path."
      },
      {
        image: "assets/memory-6.jpg",
        title: "Sparklers Into Tomorrow",
        date: "New Year's Eve",
        caption: "Holding bright golden sparks against the midnight blue—ready to step side by side into 2027."
      }
    ]
  },

  // Step 4: New Year Wishes
  wishes: {
    eyebrow: "Constellations of Good Wishes",
    title: "New Year Wishes",
    subtitle: "Tap any wish card to send an extra burst of starlight into the 2027 sky.",
    droneMessage: "May this year bring you countless reasons to smile!",
    droneLed: "WISH",
    items: [
      {
        id: "happiness",
        title: "Happiness",
        icon: "✨",
        accent: "#ffd166",
        accentSoft: "rgba(255, 209, 102, 0.22)",
        tag: "Joy & Warmth",
        text: "May gentle mornings, bright laughter, and peaceful nights fill your heart with genuine joy all year long."
      },
      {
        id: "success",
        title: "Success",
        icon: "🚀",
        accent: "#38bdf8",
        accentSoft: "rgba(56, 189, 248, 0.22)",
        tag: "Growth & Purpose",
        text: "May your hard work bloom into milestones you're proud of, opening doors you once only dared to imagine."
      },
      {
        id: "health",
        title: "Health",
        icon: "🌿",
        accent: "#34d399",
        accentSoft: "rgba(52, 211, 153, 0.2)",
        tag: "Energy & Calm",
        text: "May you feel strong in body, calm in mind, and wonderfully rested through every season of 2027."
      },
      {
        id: "friendship",
        title: "Friendship",
        icon: "💜",
        accent: "#a855f7",
        accentSoft: "rgba(168, 85, 247, 0.24)",
        tag: "Connection & Care",
        text: "May we stay close through every twist and turn, always surrounded by kindness, loyalty, and shared smiles."
      },
      {
        id: "adventures",
        title: "New Adventures",
        icon: "🧭",
        accent: "#f472b6",
        accentSoft: "rgba(244, 114, 182, 0.22)",
        tag: "Wonder & Discovery",
        text: "May unexpected journeys, new horizons, and spontaneous memories make 2027 your most unforgettable chapter yet."
      }
    ]
  },

  // Step 5: Surprise Reveal
  surprise: {
    eyebrow: "Something Kept Just For You",
    title: "A Mystery Gift",
    hint: "Tap the glowing gift box to open your surprise!",
    droneMessageBefore: "Ooh! There's a glowing surprise box waiting for you. Give it a tap!",
    droneMessageAfter: "A little surprise for someone special. Ready for the final message?",
    droneLedBefore: "GIFT",
    droneLedAfter: "YAY!",
    revealHeading: "A little surprise for someone special.",
    revealSubtext: "No box could ever hold how grateful I am for you—so I wrapped up a sky full of fireworks, memories, and a heartfelt message just ahead.",
    nextButtonText: "Read Final Message"
  },

  // Step 6: Special Thank You Message, Countdown & Finale
  thankYou: {
    eyebrow: "From My Heart to Yours",
    title: "A Special Thank You",
    droneMessageTyping: "I saved the most meaningful part for right here.",
    droneMessageCountdown: "Get ready… midnight magic in 5!",
    droneMessageFinale: "Happy New Year 2027! Thank you for being so wonderful!",
    droneLedTyping: "♥",
    droneLedFinale: "2027",
    // Exact paragraphs typed sequentially
    paragraphs: [
      "Before we begin this new year, I just want to say thank you for being my closest person.",
      "Thank you for understanding me, supporting me and being there through every good and difficult moment.",
      "You made this past year more memorable and special.",
      "I'm grateful for every conversation, every laugh and every memory we shared.",
      "Here's to another year of happiness, beautiful memories and new adventures together.",
      "Thank you for being such an important part of my life.",
      "Happy New Year 2027!"
    ],
    signature: "Forever grateful for you ✦",
    countdownLabel: "Celebrating 2027 in…",
    finaleLine1: "THANK YOU FOR BEING MY CLOSEST PERSON ❤️",
    finaleLine2: "HAPPY NEW YEAR 2027 🎆",
    finaleSubline: "May every star above shine a little brighter for you this year."
  },

  // Navigation & UI Labels
  labels: {
    steps: ["Intro", "Welcome", "Memories", "Wishes", "Surprise", "Thank You"],
    back: "Back",
    next: "Next",
    replayJourney: "Replay Journey",
    celebrateAgain: "Celebrate Again",
    muteMusic: "Mute Music",
    unmuteMusic: "Unmute Music",
    voiceOn: "Voice On",
    voiceOff: "Voice Off",
    skipToCountdown: "Skip to Countdown"
  }
};
