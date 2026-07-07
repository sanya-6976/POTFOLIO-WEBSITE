<div align="center">

# 🧊 SanyaOS — Anti-Gravity Portfolio

### *An Interactive 3D Rubik's Cube Portfolio Experience*

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Vercel-0d1117?style=for-the-badge&labelColor=161b22)](https://portfolio-website-psi-orpin-23.vercel.app)
[![GitHub Stars](https://img.shields.io/github/stars/sanya-6976/POTFOLIO-WEBSITE?style=for-the-badge&logo=github&color=0d1117&labelColor=161b22)](https://github.com/sanya-6976/POTFOLIO-WEBSITE/stargazers)
[![License](https://img.shields.io/badge/License-MIT-0d1117?style=for-the-badge&labelColor=161b22)](LICENSE)

<br>

<img src="public/screenshots/antigravitycube.png" alt="SanyaOS Portfolio Preview" width="700" style="border-radius: 12px;" />

<br>

**A cinematic, WebGL-powered developer portfolio built with Three.js — featuring an interactive anti-gravity Rubik's cube, voxel particle simulations, and immersive scroll-driven storytelling.**

<br>

[Explore Projects](#-featured-projects) · [Tech Stack](#%EF%B8%8F-tech-stack) · [Getting Started](#-getting-started) · [Architecture](#-architecture) · [Live Demo](https://portfolio-website-psi-orpin-23.vercel.app)

</div>

---

## ✨ What Makes This Different

This isn't your typical portfolio. **SanyaOS** is an immersive operating system-themed experience where every section of the portfolio lives on a face of a 3D Rubik's cube. Users explore by rotating the cube, triggering cinematic transitions, and diving into full-screen content overlays.

<table>
<tr>
<td width="50%">

### 🎮 Interactive 3D Cube
A fully rotatable Rubik's cube rendered in WebGL. Each face represents a section — **Skills**, **Achievements**, **Projects**, **Journey**, and **Connect**. Click the glowing center portal to begin.

</td>
<td width="50%">

### 🌌 Anti-Gravity Particles
Thousands of voxel particles form the cube and dynamically react to mouse movement, creating a living, breathing particle field that responds to user interaction.

</td>
</tr>
<tr>
<td>

### 🎬 Cinematic Loader
A boot-sequence-style loading screen with progress bar and system status messages that sets the tone for the entire experience — *"INITIALISING CORE..."*

</td>
<td>

### 🎵 Ambient Audio System
Built-in audio engine with volume control and ambient soundscapes that enhance the immersive experience.

</td>
</tr>
<tr>
<td>

### 📱 Fully Responsive
Adaptive layouts with mobile hamburger navigation, touch-friendly interactions, and optimized rendering for all screen sizes.

</td>
<td>

### 🖱️ Custom Cursor
A dual-layer custom cursor (dot + ring) that adds a premium, polished feel to every interaction.

</td>
</tr>
</table>

---

## 🚀 Featured Projects

| Project | Domain | Description |
|---------|--------|-------------|
| **NeuroAssist AI** ⭐ | AI Healthcare | AI-powered rehabilitation platform for children with Cerebral Palsy — posture detection, therapy guidance, computer vision |
| **Fraud Detection Model** | Machine Learning | Predictive model for detecting fraudulent financial transactions using feature engineering |
| **Notion AI Study Planner** | Generative AI | AI study planner generating schedules, quizzes, and personalized learning plans via LLM workflows |
| **BudgetMate** | Personal Finance | Expense management platform with spending visualization and financial discipline tools |
| **VoiceFlow Pro** | AI Voice | Multilingual text-to-speech platform with tone presets, synthesis, and real-time visualization |
| **Cipher Cloud** | Cyber Security | Encryption platform — Caesar Cipher, Hashing, Morse Code, encrypted QR generation & scanning |

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology |
|-------|-----------|
| **3D Engine** | [Three.js](https://threejs.org/) — WebGL rendering, particle systems, camera controls |
| **Animation** | [GSAP](https://greensock.com/gsap/) — Cinematic transitions, scroll-driven animations |
| **Build Tool** | [Vite](https://vitejs.dev/) — Lightning-fast HMR and optimized production builds |
| **Frontend** | Vanilla HTML5 + CSS3 + JavaScript (ES Modules) |
| **Typography** | [Google Fonts](https://fonts.google.com/) — Inter, Outfit, Space Grotesk |
| **Design** | Glassmorphism, custom cursors, dark-mode-first, micro-animations |

</div>

---

## 📦 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### Installation

```bash
# Clone the repository
git clone https://github.com/sanya-6976/POTFOLIO-WEBSITE.git
cd POTFOLIO-WEBSITE

# Install dependencies
npm install

# Start development server
npm run dev
```

The dev server will start at `http://localhost:5173` — open it in your browser and enjoy the experience! 🎉

### Production Build

```bash
# Build for production
npm run build

# Preview the production build
npm run preview
```

---

## 🏗 Architecture

```
POTFOLIO-WEBSITE/
├── index.html                          # Entry point with SEO meta, JSON-LD, Open Graph
├── vite.config.js                      # Vite build configuration
├── package.json                        # Dependencies & scripts
│
├── public/                             # Static assets (unprocessed by Vite)
│   ├── favicon.svg                     # Custom SVG favicon
│   ├── icons.svg                       # Icon sprite sheet
│   ├── screenshots/                    # Project screenshots & certificates
│   └── projects/                       # Project card thumbnails
│
└── src/
    ├── main.js                         # 🧠 Core orchestrator — state machine, scene setup, all data
    ├── style.css                       # 🎨 Complete design system (127KB of premium CSS)
    │
    ├── swarm.js                        # 🧊 Rubik's cube voxel swarm renderer
    ├── field.js                        # 🌌 Interactive particle field system
    ├── textures.js                     # 🖼️ Dynamic canvas texture generation
    ├── stateMachine.js                 # ⚙️ Application state management
    │
    ├── skillsExperienceController.js   # Skills section overlay
    ├── skillsFormationController.js    # Skills cube face formation
    ├── achievementExperienceController.js
    ├── achievementFormationController.js
    ├── projectExperienceController.js  # Projects gallery & cards
    ├── projectFormationController.js
    ├── aboutExperienceController.js    # About/biography section
    ├── contactExperienceController.js  # Contact form & links
    ├── finaleController.js             # Thank-you finale sequence
    │
    ├── audio.js                        # 🎵 Ambient audio engine
    ├── explosion.js                    # 💥 Particle explosion effects
    ├── volumetric.js                   # 🌫️ Volumetric lighting
    ├── energyStreams.js                # ⚡ Energy stream animations
    ├── livingUniverseLayer.js          # 🌠 Background universe layer
    └── physics.js                      # 🔧 Physics simulation
```

---

## 🎯 Key Sections

| Cube Face | Section | What You'll Find |
|-----------|---------|-----------------|
| 🔷 Front | **Hero / HUD** | Introduction, CTA buttons, navigation core |
| 🟢 Top | **Skills** | Python, Java, ML, GenAI, Computer Vision, React, Node.js |
| 🟡 Right | **Achievements** | Academic excellence (9.40 CGPA), IEEE, CSI, hackathons |
| 🔴 Left | **Projects** | 6 featured projects with screenshots & video demos |
| 🟣 Bottom | **Journey** | Timeline, current focus, and future roadmap |
| ⚪ Back | **Connect** | GitHub, LinkedIn, Email, location, and resume |

---

## 👩‍💻 About the Developer

**Sanya Jaiswal** — *Data Science Undergraduate | Building AI-Powered Software*

> *"I build intelligent software combining AI, machine learning, and modern engineering to solve meaningful real-world problems."*

- 📍 Delhi NCR, India
- 🎓 CGPA: 9.40
- 🏅 IEEE & CSI Core Team Member
- 🔬 Currently exploring: Advanced DSA, LangChain & LLMs

### Connect

[![GitHub](https://img.shields.io/badge/GitHub-sanya--6976-0d1117?style=flat-square&logo=github)](https://github.com/sanya-6976)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Sanya_Jaiswal-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/sanya-jaiswal-ba1a55354/)
[![Email](https://img.shields.io/badge/Email-sanyakumarjaiswal@gmail.com-EA4335?style=flat-square&logo=gmail)](mailto:sanyakumarjaiswal@gmail.com)

---

## 🌟 Show Your Support

If this portfolio inspired you or you found it cool, consider giving it a ⭐ — it means the world!

---

<div align="center">
<sub>Designed & Engineered with 💜 by <strong>Sanya Jaiswal</strong></sub>
<br>
<sub>© 2025 SanyaOS. All rights reserved.</sub>
</div>
