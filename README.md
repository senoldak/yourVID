# yourVID - YouTube Superpowers

A modern, high-performance, Manifest V3 Chrome Extension that enhances the YouTube desktop experience with in-player HUD controls, A-B looping, timestamped notes, AI summaries, SponsorBlock integration, a 10-band audio equalizer, Return YouTube Dislike (RYD) statistics, and distraction-free viewing.

---

## ✨ Features

### 🎯 In-Player Glassmorphism Toolbar
- **Seamless HUD Controls:** Fixed dynamically beneath the active video player with subtle glassmorphism styling.
- **A-B Looper:** Pinpoint start (Point A) and end (Point B) timestamps to seamlessly loop any video section.
- **Frame-by-Frame Navigation:** Step forward/backward frame by frame using toolbar buttons or keyboard shortcuts (`,` and `.`).
- **High-Resolution Frame Capture:** Instant PNG screenshot download or one-click copy to clipboard with optional subtitle overlay.
- **Precision Speed Slider & Presets:** Effortlessly switch between 0.1x and 16.0x playback speeds.
- **Real-Time Video CSS Filters:** Adjust brightness, contrast, saturation, and warm night mode on the fly with GPU acceleration.
- **Audio Booster:** Boost audio up to **600%** using the Web Audio API for quiet recordings.
- **10-Band Graphic Equalizer:** Studio EQ presets including Flat, Bass Boost, Vocal Enhancer, and Podcast Mode.
- **Picture-in-Picture (PiP):** Detach video to a floating mini-player with a single click.
- **Zen / Focus Mode:** Hide comments, live chat, related videos, and distractions for a pure viewing experience.

### 📝 Timestamped Video Notes
- Record notes synced to the current video timestamp.
- Click any timestamp in your notes list to instantly seek to that moment in the video.
- Stored locally via Chrome storage per video ID.

### 🤖 AI Video Summary & Transcript Exporter
- Scrapes and parses video captions directly in the browser (zero API key required).
- Generates instant key takeaways and offers a one-click launcher to open ChatGPT with a structured analysis prompt.

### 🛡️ Smart Ad & Sponsor Skipping
- **SponsorBlock Integration:** Automatically queries the public SponsorBlock API and skips sponsored segments, self-promos, and intros.
- **Ad Accelerator:** Accelerates unskippable native ads to 16x speed and mutes audio, clicking the skip button immediately when available.

### 👍 Return YouTube Dislike (RYD)
- Restores accurate community dislike counts fetched from the Return YouTube Dislike API.

### 🖱️ Mouse Wheel Controls
- Scroll over the video canvas to adjust volume or playback speed smoothly.

---

## 🚀 Installation

### Load Unpacked in Google Chrome / Chromium Browsers (Brave, Edge, Opera)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/yourusername/yourVID.git
   ```
2. Open your browser and navigate to `chrome://extensions/`.
3. Toggle on **Developer mode** in the top right corner.
4. Click **Load unpacked** in the top left corner.
5. Select the `yourVID` directory.
6. Open any YouTube video (e.g., `https://www.youtube.com/watch?v=...`) and enjoy your new superpowers!

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Alt + A` | Set Loop Start Point (A) |
| `Alt + B` | Set Loop End Point (B) |
| `Alt + L` | Toggle A-B Loop On / Off |
| `Alt + S` | Capture High-Resolution Screenshot |
| `Alt + N` | Open / Close Timestamped Video Notes |
| `Alt + Z` | Toggle Zen / Focus Mode |
| `,` (Comma) | Step 1 Frame Backward |
| `.` (Period) | Step 1 Frame Forward |

---

## 📁 Project Structure

```
yourVID/
├── background/
│   └── service-worker.js       # Background service worker (MV3)
├── content/
│   ├── ad-accelerator.js       # Ad acceleration and auto-skipping
│   ├── ai-summary.js           # Transcript scraper and AI summary modal
│   ├── audio-eq.js             # Web Audio API 10-band equalizer & audio graph
│   ├── capture.js              # Canvas screenshot, clipboard copy, and A-B looper
│   ├── content.js              # Content script entry point & SPA lifecycle coordinator
│   ├── dislike-counter.js      # Return YouTube Dislike (RYD) integration
│   ├── filters.js              # Real-time CSS video filter controller
│   ├── notes.js                # Timestamped video notepad controller
│   ├── playback.js             # Playback speed, audio boost, and mouse wheel controller
│   ├── player-enhancements.js  # Frame-by-frame navigation and auto-pause handlers
│   ├── sponsorblock.js         # SponsorBlock API client and automated skipper
│   ├── styles.css              # Glassmorphism UI styling, tooltips, and animations
│   └── toolbar.js              # Dynamic HUD toolbar injection and UI coordinator
├── icons/
│   ├── create_pngs.js          # Pure Node.js script to generate binary PNG icons
│   ├── generate_icons.js       # SVG icon generator script
│   ├── icon16.png / .svg       # 16x16 icon assets
│   ├── icon48.png / .svg       # 48x48 icon assets
│   └── icon128.png / .svg      # 128x128 icon assets
├── options/
│   ├── options.css             # Settings page styles
│   ├── options.html            # Options & settings panel
│   └── options.js              # Options page logic and sync handler
├── popup/
│   ├── popup.css               # Extension popup styles
│   ├── popup.html              # Extension popup layout
│   └── popup.js                # Popup quick actions and message dispatcher
├── utils/
│   └── storage.js              # Chrome storage abstraction and default settings
├── manifest.json               # Chrome Extension Manifest V3 configuration
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

---

## 🔒 Security & Privacy

- **No Remote Code Execution:** All core logic and transformations are executed locally in the browser context.
- **Zero Tracker / Analytics:** yourVID does not collect, store, or transmit personal user data.
- **Public APIs Used:**
  - `https://sponsor.ajay.app` — Public crowd-sourced SponsorBlock database.
  - `https://returnyoutubedislikeapi.com` — Public community dislike statistics.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
