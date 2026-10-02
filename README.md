<div align="center">

# 🎧 8D Premium Audio Master Studio

<p align="center">
  <strong>Hyper-Realistic 8D Spatial Audio Converter & Psychoacoustic Spatializer</strong><br>
  <em>Transform any track or YouTube stream into 360° binaural 8D spatial sound with zero distortion.</em>
</p>

<!-- Project Badges in Crimson & Dark Velvet Theme -->
<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.3.8-030103?style=for-the-badge&logo=next.js&logoColor=ef4444&labelColor=120508" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5.0+-030103?style=for-the-badge&logo=typescript&logoColor=ef4444&labelColor=120508" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Web_Audio-HRTF_Binaural-030103?style=for-the-badge&logo=soundcharts&logoColor=ef4444&labelColor=120508" alt="Web Audio API" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4_Crimson-030103?style=for-the-badge&logo=tailwindcss&logoColor=ef4444&labelColor=120508" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Audio_Export-MP3_320k_%2F_WAV-030103?style=for-the-badge&logo=audacity&logoColor=ef4444&labelColor=120508" alt="Audio Export" />
  <img src="https://img.shields.io/badge/YouTube_Engine-yt--dlp_Stream-030103?style=for-the-badge&logo=youtube&logoColor=ef4444&labelColor=120508" alt="YouTube Stream" />
</p>

---

</div>

## 🎨 UI Color Palette & Design Tokens

Crafted with a sleek, dark crimson glassmorphic palette designed for nighttime audio engineering.

| Color Token | Hex / Value | Preview | Role & Application |
| :--- | :--- | :---: | :--- |
| **Obsidian Void** | `#030103` | ![#030103](https://via.placeholder.com/16/030103/030103.png) | Master canvas background & viewport base |
| **Dark Crimson Glass** | `#120508` `rgba(18, 5, 8, 0.72)` | ![#120508](https://via.placeholder.com/16/120508/120508.png) | Frosted glass cards, modal backdrops & player deck |
| **Crimson Glow Border**| `rgba(239, 68, 68, 0.22)` | ![#ef4444](https://via.placeholder.com/16/ef4444/ef4444.png) | Active borders, subtle grid outlines & card edges |
| **Vibrant Neon Red** | `#ef4444` | ![#ef4444](https://via.placeholder.com/16/ef4444/ef4444.png) | Primary active accents, knobs, frequency waves & nodes |
| **Deep Velvet Red** | `#dc2626` | ![#dc2626](https://via.placeholder.com/16/dc2626/dc2626.png) | Hover states, gradient stops & active buttons |
| **Crimson Dark Shadow**| `#450a0a` | ![#450a0a](https://via.placeholder.com/16/450a0a/450a0a.png) | Deep drop shadows, ambient glow & pill highlights |
| **Pure Headroom Text** | `#fef2f2` | ![#fef2f2](https://via.placeholder.com/16/fef2f2/fef2f2.png) | High-contrast readable typography & title text |
| **Muted Slate** | `#a1a1aa` | ![#a1a1aa](https://via.placeholder.com/16/a1a1aa/a1a1aa.png) | Secondary descriptions, timestamps & badges |

---

## ⚡ Key Highlights & Capabilities

### 🌌 1. Real-Time HRTF 3D Audio DSP Graph
- **HRTF Spatial Panner:** Employs Head-Related Transfer Function filters for true 360° binaural positioning (Azimuth, Elevation, Distance).
- **Skull Shadow Occlusion:** Dynamic low-pass acoustic filtering simulation when sound orbits behind the head.
- **Crown Elevation Filter:** Peaking EQ adjustment reflecting upward sound trajectory.
- **Convolution Reverb Chamber:** Synthesized spatial impulse response for realistic room reflections.
- **-6dB Anti-Clipping Headroom:** Dual-stage pre-gain attenuation paired with soft-knee dynamics compression to eliminate distortion.

### 🧠 2. Interactive 3D Cranial Space Canvas
- Dynamic visual canvas plotting orbital sound coordinates around the listener's head.
- Real-time sub-bass analyzer capturing kick drums and beat transients to pulse the trajectory reactively.
- Interactive drag-to-place sound node for immediate custom positioning.

### 🎛️ 3. 40 Psychoacoustic & Beat-Reactive Spatial Presets
- Mathematically tuned trajectories across 6 distinct categories:
  - **Orbit Modes (1–8):** Classic 8D, Reverse Orbit, Wide Ellipse, Double Helix, Lissajous Infinity, Quantum Leaps, Hyper Spiral, Pulsar Drift.
  - **Height & Elevation (9–14):** Vertigo Drop, Crown Ascend, Pendulum Swing, Corkscrew, Orbital Flip, Sine Wave 3D.
  - **Dimensional Spaces (15–21):** Cathedral Vast, Binaural Box, Sub-Bass Orbit, Ambient Wash, Intimate Proximity, Void Echo, Strobe Pan.
  - **Mind Warp & Psychoacoustic (22–28):** Neural Oscillation, Binaural Paradox, Doppler Warp, Illusion Swirl, Gravity Vortex, Phantasm, Brainwave Delta.
  - **Velocity & Chaos (29–35):** Hyperspeed Surge, Drunken Stumble, Brownian Chaos, Meteor Impact, Time Dilation, Heartbeat Sync, Cosmic Ray.
  - **Signature & Custom (36–40):** 8D Master Signature, Sub-Zero Chill, Cyberpunk Neon, Ethereal Dreams, Custom Freehand.

### 📥 4. Multi-Source Ingestion
- **Local Audio Upload:** MP3, WAV, FLAC, AAC, M4A, OGG, WebM with instant browser decoding.
- **Direct YouTube Streaming:** Built-in `yt-dlp` stream extraction engine supporting direct URL paste and quick one-click sample tracks.

### 💾 5. Zero-Distortion Offline Master Rendering
- Offline audio context renderer processing exact spatial math at maximum CPU speed.
- In-browser encoders with live progress bars:
  - **MP3 Standard (128 kbps)**
  - **MP3 Audiophile Master (320 kbps)**
  - **Lossless Studio WAV (16-bit PCM)**
  - **Original Source Audio Extractor**

---

## 🏗️ Audio Processing Architecture

```mermaid
graph TD
    A[Audio Source: Local File / YouTube yt-dlp] --> B[Web Audio Context Decoded Buffer]
    
    subgraph AudioEngine DSP Graph
      B --> C[Master Headroom Gain: -6dB]
      C --> D[Sub-Bass Analyser Node]
      D --> E[Skull Shadow Lowpass Filter: 20kHz - 2.5kHz]
      E --> F[Crown Elevation Peaking Filter: 7.5kHz]
      F --> G[HRTF 3D Binaural Spatial Panner]
      
      G --> H[Dry Signal Path]
      G --> I[Clean Convolution Reverb Impulse]
      
      H --> J[Soft-Knee Master Limiter Compressor]
      I --> J
      J --> K[Audio Destination / Speakers / Headphones]
    end

    subgraph Realtime Control Loop
      D -.->|Beat Energy Transient| L[Physics & Trajectory Math Engine]
      L -.->|X, Y, Z Coordinates| G
      L -.->|Elevation Gain| F
      L -.->|Rear Head Muffle| E
      L -.->|Orbital Radius & Pulsing| M[3D Cranial Space Canvas]
    end

    subgraph Offline Master Exporter
      B --> N[OfflineAudioContext Renderer]
      N --> O[High-Speed MP3 / WAV Encoder Worker]
      O --> P[Downloaded 8D Master File]
    end

    style A fill:#120508,stroke:#ef4444,stroke-width:1.5px,color:#fef2f2
    style K fill:#450a0a,stroke:#ef4444,stroke-width:2px,color:#fef2f2
    style P fill:#450a0a,stroke:#ef4444,stroke-width:2px,color:#fef2f2
```

---

## 📂 Project Directory Structure

```
8d-premiumaudio/
├── bin/
│   └── yt-dlp.exe              # High-performance YouTube stream binary
├── public/                     # Static media & assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── stream/
│   │   │   │   └── route.ts    # High-throughput YouTube audio stream endpoint
│   │   │   └── youtube/
│   │   │       └── info/
│   │   │           └── route.ts# YouTube metadata & oEmbed extractor
│   │   ├── favicon.ico
│   │   ├── globals.css         # Dark crimson theme tokens & Tailwind animations
│   │   ├── layout.tsx          # Root HTML layout with Google Fonts
│   │   └── page.tsx            # Master 8D workstation shell & state machine
│   ├── components/
│   │   ├── Background/
│   │   │   └── WaterRippleCanvas.tsx # Interactive fluid ripple canvas
│   │   ├── Controls/
│   │   │   ├── AmbientGlow.tsx       # Radial velvet back-glows
│   │   │   ├── EssentialKnobs.tsx    # Speed, Radius, Reverb, Muffle rotary controls
│   │   │   ├── ProgressBar.tsx       # Real-time export & loading indicator
│   │   │   └── SourceToggle.tsx      # File vs YouTube stream switch
│   │   ├── Cranial/
│   │   │   └── CranialCanvas3D.tsx   # 3D interactive head & orbital node canvas
│   │   ├── Guide/
│   │   │   └── OperationalGuide.tsx  # User tips & headphone guidelines
│   │   ├── Ingestion/
│   │   │   ├── FileUploader.tsx      # Drag-and-drop file ingestion
│   │   │   └── YouTubeInput.tsx      # YouTube URL paste & sample selector
│   │   ├── Layout/
│   │   │   ├── Footer.tsx            # Signature footer
│   │   │   └── GlassNavbar.tsx       # Glassmorphic top navigation & drawer
│   │   ├── Modals/
│   │   │   ├── DownloadModal.tsx     # MP3/WAV export selection dialog
│   │   │   ├── FeedbackModal.tsx     # User feedback modal
│   │   │   └── UpdatesModal.tsx      # Version roadmap & changelog
│   │   ├── Player/
│   │   │   └── PlayerDeck.tsx        # Transport controls, scrubber & timecodes
│   │   └── Presets/
│   │       ├── CategoryFilter.tsx    # Category pill filter
│   │       └── PresetGrid.tsx        # 40 presets responsive matrix
│   ├── constants/
│   │   └── presets.ts          # Complete catalog of 40 mathematical formulas
│   ├── lib/
│   │   ├── audio/
│   │   │   ├── AudioEngine.ts        # Real-time Web Audio graph & HRTF panner
│   │   │   ├── mp3Encoder.ts         # In-browser MP3 128k & 320k encoder
│   │   │   ├── offlineRenderer.ts    # Headroom-protected offline spatial renderer
│   │   │   └── wavEncoder.ts         # Studio lossless 16-bit PCM WAV encoder
│   │   └── youtube/
│   │       └── ytdlp.ts              # Server-side yt-dlp child process runner
│   └── types/
│       └── audio.ts            # TypeScript interfaces for presets, audio & params
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Quickstart & Setup Guide

### 1. Prerequisites
- **Node.js**: v18.17.0 or higher
- **npm** or **pnpm** / **yarn** / **bun**
- **Headphones**: Recommended for testing true HRTF binaural 8D spatialization.

### 2. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/8d-premiumaudio.git
cd 8d-premiumaudio
npm install
```

### 3. Development Server
Start the local Turbopack development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build
To create an optimized production bundle:

```bash
npm run build
npm run start
```

---

## 🎧 Operational Tips for Best 8D Sound

1. **Use Over-Ear or In-Ear Headphones:** 8D audio uses psychoacoustic phase delays and Head-Related Transfer Functions (HRTF). Normal phone/laptop speakers will sum the channels into stereo/mono and cancel out spatial depth.
2. **Experiment with Presets:** 
   - For EDM / Pop: Try **Sub-Bass Orbit (#17)** or **Lissajous Infinity (#5)**.
   - For Chill / Lo-Fi: Try **Cathedral Vast (#15)** or **Sub-Zero Chill (#37)**.
   - For High-Energy / Trap: Try **Hyperspeed Surge (#29)** or **Quantum Leaps (#6)**.
3. **Custom Dragging:** Switch to **Custom Freehand (#40)** and drag the glowing red node directly on the 3D Cranial Space canvas to manually direct the sound trajectory.

---

## 📜 License

Distributed under the **MIT License**. Created with ❤️ for audiophiles, sound designers, and music producers.
