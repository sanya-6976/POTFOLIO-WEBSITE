import { gsap } from 'gsap';
import * as THREE from 'three';

const PROJECTS = [
  {
    category: 'Healthcare AI',
    title: 'NeuroAssist AI',
    icon: '🧠',
    image: '/screenshots/neuroassist.png',
    summary: 'An AI-powered therapy assistant that uses computer vision and intelligent guidance to support children with Cerebral Palsy through interactive rehabilitation experiences.',
    tech: ['Python', 'React', 'FastAPI', 'TensorFlow', 'MediaPipe', 'Firebase'],
    github: 'https://github.com/sanya-6976/NEURO-NEXUS',
    live: 'https://neuroassist-ai.vercel.app',
    liveEnabled: true,
    liveLabel: 'Live Demo',
    featured: true,
    metrics: {
      category: 'Healthcare AI',
      impact: 'Making rehabilitation more engaging, accessible, and personalized for children with Cerebral Palsy through AI-assisted therapy.',
      status: '🟢 Live'
    }
  },
  {
    category: 'Machine Learning',
    title: 'Fraud Detection Model',
    icon: '🛡️',
    image: '/screenshots/fraud.png',
    summary: 'A machine learning model that analyzes transaction patterns to identify fraudulent financial activities with improved accuracy and reliability.',
    tech: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Machine Learning'],
    github: 'https://github.com/sanya-6976/FRAUD_DETECTION_MODEL',
    live: '#',
    liveEnabled: false,
    liveLabel: 'Coming Soon',
    featured: false,
    metrics: {
      category: 'Machine Learning',
      impact: 'Helping detect suspicious financial transactions using predictive analytics and data-driven intelligence.',
      status: '✅ Completed'
    }
  },
  {
    category: 'Generative AI',
    title: 'Notion AI Study Planner',
    icon: '📚',
    image: '/screenshots/notionai.png',
    video: '/screenshots/NOTION-AI.mp4.mp4',
    summary: 'An AI-powered study planner that generates personalized schedules, summarizes notes, creates quizzes, and helps students learn more efficiently.',
    tech: ['React', 'Node.js', 'MongoDB', 'LangChain', 'OpenAI API', 'FastAPI'],
    github: 'https://github.com/sanya-6976/notion-ai-study-planner',
    live: '#',
    liveEnabled: false,
    liveLabel: 'Coming Soon',
    featured: false,
    metrics: {
      category: 'Generative AI',
      impact: 'Helping students stay organized, productive, and focused through intelligent study planning.',
      status: '🚧 In Development'
    }
  },
  {
    category: 'Personal Finance',
    title: 'BudgetMate',
    icon: '💰',
    image: '/screenshots/budgetmate.png',
    video: '/screenshots/BUDGET-MATE.mp4.mp4',
    summary: 'A smart personal finance application that helps users manage expenses, monitor budgets, and gain better control over their spending habits.',
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Chart.js'],
    github: 'https://github.com/sanya-6976/BUDGET-MATE',
    live: '#',
    liveEnabled: false,
    liveLabel: 'Coming Soon',
    featured: false,
    metrics: {
      category: 'Personal Finance',
      impact: 'Helping users make informed financial decisions through intuitive budgeting and expense tracking.',
      status: '🚧 In Development'
    }
  },
  {
    category: 'AI Voice',
    title: 'VoiceFlow Pro',
    icon: '🎙️',
    image: '/screenshots/voiceflow.png',
    summary: 'A modern multilingual text-to-speech platform featuring tone presets, speech synthesis, playback controls, and real-time visualization.',
    tech: ['React', 'Node.js', 'Web Audio API', 'SpeechSynthesis'],
    github: 'https://github.com/sanya-6976/VOICEFLOW_PRO',
    live: '#',
    liveEnabled: false,
    liveLabel: 'Coming Soon',
    featured: false,
    metrics: {
      category: 'AI Voice',
      impact: 'Enabling interactive speech synthesis and audio control presets with real-time feedback.',
      status: '🚧 In Development'
    }
  },
  {
    category: 'Cyber Security',
    title: 'Cipher Cloud',
    icon: '🔐',
    image: '/screenshots/ciphercloud.png',
    summary: 'A cyber-terminal encryption platform supporting Caesar Cipher, Hashing, Morse Code, encrypted QR generation, QR scanning, and secure messaging.',
    tech: ['React', 'Node.js', 'Cryptography', 'QR Code API'],
    github: 'https://github.com/sanya-6976/CIPHER_CLOUD',
    live: '#',
    liveEnabled: false,
    liveLabel: 'Coming Soon',
    featured: false,
    metrics: {
      category: 'Cyber Security',
      impact: 'Providing a clean, developer-focused terminal interface for cryptography and secure tools.',
      status: '✅ Completed'
    }
  }
];

function getTechIconSVG(techName) {
  const name = techName.toLowerCase();
  if (name.includes('three') || name.includes('webgl')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><polyline points="2 8.5 12 15 22 8.5"/><line x1="12" y1="15" x2="12" y2="22"/></svg>`;
  }
  if (name.includes('react')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(90 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(150 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`;
  }
  if (name.includes('vite')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><polygon points="12 2 22 6 12 22 2 6 12 2"/><polygon points="12 2 15 9 9 9 12 2" fill="currentColor"/></svg>`;
  }
  if (name.includes('gsap')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8l4 4-4 4"/></svg>`;
  }
  if (name.includes('python')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><path d="M12 2v10H2M12 22V12h10M2 12h10m0 0H22"/></svg>`;
  }
  if (name.includes('openai') || name.includes('llm') || name.includes('ai') || name.includes('langchain') || name.includes('scikit-learn') || name.includes('machine learning')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/></svg>`;
  }
  if (name.includes('go') || name.includes('golang')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><path d="M16 8h-6a4 4 0 0 0 0 8h6M12 12h4"/></svg>`;
  }
  if (name.includes('mongodb')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><path d="M12 2c0 0 6 4.5 6 10c0 4-3 8-6 10c-3-2-6-6-6-10c0-5.5 6-10 6-10z"/></svg>`;
  }
  if (name.includes('node') || name.includes('express') || name.includes('fastapi')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><polygon points="12 2 22 7.5 22 16.5 12 22 2 16.5 2 7.5 12 2"/></svg>`;
  }
  if (name.includes('cryptography') || name.includes('security') || name.includes('encryption')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  }
  if (name.includes('cli') || name.includes('bash') || name.includes('command')) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="tech-svg"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`;
}

export class ProjectExperienceController {
  constructor(cubeSwarm, camera) {
    this.cube = cubeSwarm;
    this.camera = camera;
    this.root = null;
    this.visible = false;
    this._mounted = false;
    this.activeIndex = null;
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('projects-root');
    if (!this.root) return;
    this.root.innerHTML = this._buildHTML();
    this._bindEvents();
    this._selectProject(0, true);
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', visibility: 'hidden', display: 'grid' });
  }

  _buildHTML() {
    const capsules = PROJECTS.map((p, idx) => `
      <div class="proj-capsule" data-index="${idx}">
        <div class="proj-capsule-header">
          <div class="proj-capsule-icon">${p.icon}</div>
          <div class="proj-capsule-title-block">
            <span class="proj-capsule-tag">${p.category}</span>
            <h3 class="proj-capsule-title">${p.title}</h3>
          </div>
        </div>
        <p class="proj-capsule-desc">${p.summary}</p>
        <div class="proj-capsule-tech">
          ${p.tech.map(t => `<span class="proj-tech-pill">${t}</span>`).join('')}
        </div>
      </div>
    `).join('');

    return `
      <svg id="proj-connector-svg" class="proj-connector-svg">
        ${PROJECTS.map((_, idx) => `
          <path id="proj-path-${idx}" class="proj-connector-path" d="" />
        `).join('')}
      </svg>
      <div class="proj-left-overlay">
        <div class="proj-header">
          <div class="proj-eyebrow">INVENTIONS FORGED FROM CODE</div>
          <h2 class="proj-title">Featured Projects</h2>
          <p class="proj-desc" style="color: rgba(255,255,255,0.7); font-size: 0.9rem; margin-top: 10px; line-height: 1.5; max-width: 90%;">Building intelligent products that solve meaningful real-world problems through AI, Machine Learning, and Full-Stack Engineering.</p>
        </div>
        <div class="proj-capsules">${capsules}</div>
      </div>
      <div class="proj-center-col"></div>
      <div class="proj-right-overlay">
        <div class="proj-preview-panel" id="proj-preview-panel"></div>
      </div>
    `;
  }

  _bindEvents() {
    if (!this.root) return;

    this.root.querySelectorAll('.proj-capsule').forEach(capsule => {
      const idx = parseInt(capsule.dataset.index, 10);
      capsule.addEventListener('mouseenter', () => { this._selectProject(idx); });
      capsule.addEventListener('click', () => {
        this._selectProject(idx);

        // Slight dynamic scale of the hovered card
        gsap.to(capsule, { scale: 1.03, duration: 0.3, ease: 'power2.out' });

        if (window.cinematicCamera) {
          gsap.to(window.cinematicCamera, { targetZOffset: -0.5, offsetX: 0.15, duration: 1.2, ease: 'power2.out' });
        }
      });

      capsule.addEventListener('mouseleave', () => {
        // Just restore the hover scale, do NOT unselect the project or path highlights
        gsap.to(capsule, { scale: 1.0, duration: 0.35, ease: 'power2.out' });
      });
    });
  }

  _selectProject(idx, force = false) {
    if (this.activeIndex === idx && !force) return;
    this.activeIndex = idx;

    // Update active capsule class
    if (this.root) {
      this.root.querySelectorAll('.proj-capsule').forEach(capsule => {
        const cIdx = parseInt(capsule.dataset.index, 10);
        if (cIdx === idx) {
          capsule.classList.add('proj-capsule--active');
        } else {
          capsule.classList.remove('proj-capsule--active');
        }
      });

      // Update active path connections
      PROJECTS.forEach((_, cIdx) => {
        const path = document.getElementById(`proj-path-${cIdx}`);
        if (path) {
          if (cIdx === idx) {
            path.classList.add('proj-connector-path--active');
          } else {
            path.classList.remove('proj-connector-path--active');
          }
        }
      });
    }

    // Set the hovered project index in the 3D Lightbulb controller
    if (this.cube) {
      const pfm = this.cube.getProjectFormation();
      if (pfm) {
        pfm.hoveredProjectIndex = idx;
      }

      // Trigger a purple/neon energy pulse in the swarm
      if (this.cube.projectCoreSystem) {
        this.cube.projectCoreSystem.triggerPulse();
      }
    }

    // Render preview content
    this._showPreview(idx);
  }

  _showPreview(idx) {
    const panel = document.getElementById('proj-preview-panel');
    if (!panel) return;

    const p = PROJECTS[idx];
    const m = p.metrics;

    panel.innerHTML = `
      <div class="proj-preview-active">
        <div class="proj-preview-image-wrapper">
          ${p.video 
            ? `<video src="${p.video}" class="proj-preview-image" autoplay loop muted playsinline controls style="object-fit: cover; width: 100%; height: 100%; border-radius: 12px;"></video>` 
            : `<img src="${p.image}" class="proj-preview-image" alt="${p.title}" />`
          }
        </div>
        
        <div class="proj-preview-header">
          ${p.featured ? `<span class="proj-preview-badge">FEATURED PROJECT</span>` : ''}
          <h3 class="proj-preview-title">${p.title}</h3>
          <span class="proj-preview-tag">${p.category}</span>
        </div>
        
        <p class="proj-preview-desc">${p.summary}</p>

        <div class="proj-metrics-grid" style="grid-template-columns: 1fr 1fr; align-items: start;">
          <div class="proj-metric-card" style="grid-column: span 2;">
            <span class="proj-metric-label">Built With</span>
            <div class="proj-preview-tech-stack" style="margin-top: 10px; flex-wrap: wrap;">
              ${p.tech.map(t => `
                <span class="proj-tech-tag" style="margin-bottom: 5px;">
                  ${getTechIconSVG(t)}
                  <span>${t}</span>
                </span>
              `).join('')}
            </div>
          </div>
          <div class="proj-metric-card">
            <span class="proj-metric-label">Category</span>
            <span class="proj-metric-value" style="font-size: 1rem;">${m.category}</span>
          </div>
          <div class="proj-metric-card">
            <span class="proj-metric-label">Status</span>
            <span class="proj-metric-value" style="font-size: 1rem;">${m.status}</span>
          </div>
          <div class="proj-metric-card" style="grid-column: span 2;">
            <span class="proj-metric-label">Impact</span>
            <span class="proj-metric-value" style="font-size: 0.95rem; line-height: 1.5; white-space: normal;">${m.impact}</span>
          </div>
        </div>

        <div class="proj-preview-links">
          ${p.liveEnabled ? `
            <a href="${p.live}" target="_blank" class="proj-btn proj-btn--live">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
              ${p.liveLabel}
            </a>
          ` : `
            <a href="javascript:void(0)" class="proj-btn proj-btn--live" style="opacity: 0.5; cursor: not-allowed; filter: grayscale(1);">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              ${p.liveLabel}
            </a>
          `}
          
          <a href="${p.github}" target="_blank" class="proj-btn proj-btn--github" title="GitHub Repository">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
          </a>
          
          <a href="javascript:void(0)" class="proj-btn proj-btn--github" title="Case Study" style="opacity: 0.5; cursor: not-allowed;">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </a>
        </div>
      </div>
    `;

    // Premium transition: scale: 0.98 -> 1.0, opacity: 0 -> 1.0, y: 12 -> 0 on the active container
    const container = panel.querySelector('.proj-preview-active');
    if (container) {
      gsap.fromTo(container,
        { opacity: 0, y: 12, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1.0, duration: 0.45, ease: 'power3.out' }
      );
    }

    // Programmatically trigger video playback (browsers block autoplay from attributes alone)
    const vid = panel.querySelector('video');
    if (vid) {
      vid.play().catch(() => {});
    }
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.mount();
    
    // Select default Featured Project (Anti-Gravity Portfolio) on section entry
    this._selectProject(0, true);

    if (window.cinematicCamera) {
      gsap.to(window.cinematicCamera, { targetZOffset: -0.5, offsetX: 0.15, duration: 1.2, ease: 'power2.out' });
    }

    if (!this.root) return;

    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 1, duration: 0.9, ease: 'power2.out',
      onStart: () => {
        this.root.style.pointerEvents = 'auto';
        this.root.style.visibility = 'visible';
      }
    });

    gsap.fromTo(this.root.querySelectorAll('.proj-capsule'),
      { opacity: 0, x: -32 },
      { opacity: 1, x: 0, duration: 0.65, stagger: 0.06, ease: 'power2.out', delay: 0.25 }
    );

    gsap.fromTo(this.root.querySelector('.proj-right-overlay'),
      { opacity: 0, x: 32 },
      { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out', delay: 0.35 }
    );
  }

  hide() {
    if (!this.visible || !this.root) return;
    this.visible = false;

    if (window.cinematicCamera) {
      gsap.to(window.cinematicCamera, { targetZOffset: 0.0, offsetX: 0.0, duration: 1.2, ease: 'power2.out' });
    }

    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 0, duration: 0.6, ease: 'power2.in',
      onComplete: () => {
        if (this.root) {
          this.root.style.pointerEvents = 'none';
          this.root.style.visibility = 'hidden';
        }
      }
    });
  }

  update(shouldShow) {
    if (shouldShow && !this.visible) this.show();
    if (!shouldShow && this.visible) this.hide();

    if (this.visible) {
      this._updateConnectorLines();
    }
  }

  _updateConnectorLines() {
    const svg = document.getElementById('proj-connector-svg');
    if (!svg || !this.cube || !this.camera) return;

    const isMobile = window.innerWidth < 768;
    const scale = isMobile ? 0.7 : 1.0;
    const coreWorldPos = new THREE.Vector3(0, 0.4 * scale, 0);

    this.cube.cubeGroup.updateMatrixWorld(true);
    coreWorldPos.applyMatrix4(this.cube.cubeGroup.matrixWorld);
    coreWorldPos.project(this.camera);

    const coreX = (coreWorldPos.x * 0.5 + 0.5) * window.innerWidth;
    const coreY = (-(coreWorldPos.y * 0.5) + 0.5) * window.innerHeight;

    this.root.querySelectorAll('.proj-capsule').forEach(capsule => {
      const idx = parseInt(capsule.dataset.index, 10);
      const path = document.getElementById(`proj-path-${idx}`);
      if (!path) return;

      const rect = capsule.getBoundingClientRect();
      const startX = rect.right;
      const startY = rect.top + rect.height * 0.5;

      const ctrlX1 = startX + (coreX - startX) * 0.35;
      const ctrlY1 = startY;
      const ctrlX2 = startX + (coreX - startX) * 0.65;
      const ctrlY2 = coreY;

      path.setAttribute('d', `M ${startX} ${startY} C ${ctrlX1} ${ctrlY1}, ${ctrlX2} ${ctrlY2}, ${coreX} ${coreY}`);
    });
  }
}
