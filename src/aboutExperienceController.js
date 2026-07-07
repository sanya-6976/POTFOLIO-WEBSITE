import { gsap } from 'gsap';
import * as THREE from 'three';

// ── JOURNEY MILESTONES ────────────────────────────────────────────────────────
const MILESTONES = [
  {
    id: 0,
    icon: '🌱',
    title: 'Foundation',
    sub: 'First Steps',
    color: '#32CD32',
    year: '2025',
    cardNum: '01 · MILESTONE',
    desc: 'Every journey starts with curiosity. My foundation was built on mastering core computer science subjects, diving into data structures, and developing a relentless problem-solving mindset.',
    whatILearned: 'Strong fundamentals create long-term engineering confidence.',
    learned: ['Data Structures', 'Algorithms', 'Python', 'Object-Oriented Programming', 'Problem Solving'],
    projects: ['Interactive Portfolio', 'Algorithmic Solutions'],
    futureImpact: 'This foundational milestone prepared me for larger software engineering challenges and complex algorithmic thinking.'
  },
  {
    id: 1,
    icon: '💻',
    title: 'Building Skills',
    sub: 'Expanding Horizons',
    color: '#00E5FF',
    year: '2026',
    cardNum: '02 · MILESTONE',
    desc: 'I transitioned from writing basic programs to developing full-stack architectures and working with data. This phase was about bridging the gap between theoretical knowledge and real-world execution.',
    whatILearned: 'Consistency and curiosity turn complex problems into simple solutions.',
    learned: ['SQL', 'Web Development', 'Git & GitHub', 'System Design', 'Databases'],
    projects: ['Full-Stack Dashboards', 'API Integrations'],
    futureImpact: 'These skills enabled me to build robust, scalable applications that are ready for production environments.'
  },
  {
    id: 2,
    icon: '🧠',
    title: 'AI & Projects',
    sub: 'Specializing',
    color: '#C84BFF',
    year: '2026',
    cardNum: '03 · MILESTONE',
    desc: 'During this phase, I strengthened my understanding of Data Science while developing real-world AI applications, applying machine learning models, and building intelligent software solutions.',
    whatILearned: 'Great AI is built around solving meaningful human problems, not just training models.',
    learned: ['Machine Learning', 'Data Science', 'Generative AI', 'Computer Vision', 'Pandas & NumPy'],
    projects: ['NeuroAssist AI', 'TradeMind AI', 'SanyaOS Architecture'],
    futureImpact: 'This milestone directly prepared me for advanced AI projects, research roles, and impactful open-source contributions.'
  },
  {
    id: 3,
    icon: '🚀',
    title: 'Internship Ready',
    sub: 'Future Ready',
    color: '#FF6B6B',
    year: '2027',
    cardNum: '04 · MILESTONE',
    desc: 'I am now actively seeking opportunities to apply my AI and Software Engineering skills in professional environments. My goal is to build products that positively impact millions of people.',
    whatILearned: 'Every milestone reached becomes the starting point for the next journey.',
    learned: ['Scalable Software Engineering', 'Cloud Technologies', 'Advanced AI Integration', 'Product Thinking', 'Agile Collaboration'],
    projects: ['Enterprise-grade Prototypes', 'Production-ready Deployments'],
    futureImpact: 'I am fully prepared to bring my technical skills, creativity, and problem-solving abilities to a forward-thinking engineering team.'
  }
];

export class AboutExperienceController {
  constructor(cubeSwarm, camera) {
    this.cube = cubeSwarm;
    this.camera = camera;
    this.root = null;
    this.visible = false;
    this._mounted = false;
    this._activeIdx = 2; // Default to Data Science Journey
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hubPositions = [
      new THREE.Vector3(-14, 12, -4),
      new THREE.Vector3(14, 7.2, -0.8),
      new THREE.Vector3(-14, 2.4, 2.4),
      new THREE.Vector3(14, -2.4, 5.6),
      new THREE.Vector3(-14, -7.2, 8.8),
      new THREE.Vector3(14, -12, 12)
    ];

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('about-root');
    if (!this.root) return;
    this.root.innerHTML = this._buildHTML();

    this._showCard(this._activeIdx, true);
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', visibility: 'hidden' });

    window.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);

    document.getElementById('jm-prev-btn')?.addEventListener('click', () => {
       const newIdx = (this._activeIdx - 1 + MILESTONES.length) % MILESTONES.length;
       this._activateNode(newIdx);
    });
    document.getElementById('jm-next-btn')?.addEventListener('click', () => {
       const newIdx = (this._activeIdx + 1) % MILESTONES.length;
       this._activateNode(newIdx);
    });
  }

  _onPointerDown(e) {
    if (!this.visible) return;
    if (e.target.closest('.jm-card') || e.target.closest('.jm-btn')) return;

    const rect = document.documentElement.getBoundingClientRect();
    this.mouse.x = (e.clientX / rect.width) * 2 - 1;
    this.mouse.y = -(e.clientY / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    let closestIdx = -1;
    let minDistance = 1.8;

    const hubPositions = (this.cube && this.cube.journeyFormation && this.cube.journeyFormation.hubCenters) 
                          ? this.cube.journeyFormation.hubCenters 
                          : [];

    hubPositions.forEach((pos, idx) => {
      const d = this.raycaster.ray.distanceToPoint(pos);
      if (d < minDistance) {
        minDistance = d;
        closestIdx = idx;
      }
    });

    if (closestIdx !== -1) {
      this._activateNode(closestIdx);
    }
  }

  _onPointerMove(e) {
    if (!this.visible) return;
    if (e.target.closest('.jm-card') || e.target.closest('.jm-btn')) return;

    const rect = document.documentElement.getBoundingClientRect();
    this.mouse.x = (e.clientX / rect.width) * 2 - 1;
    this.mouse.y = -(e.clientY / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    let closestIdx = -1;
    let minDistance = 1.8;

    const hubPositions = (this.cube && this.cube.journeyFormation && this.cube.journeyFormation.hubCenters) 
                          ? this.cube.journeyFormation.hubCenters 
                          : [];

    hubPositions.forEach((pos, idx) => {
      const d = this.raycaster.ray.distanceToPoint(pos);
      if (d < minDistance) {
        minDistance = d;
        closestIdx = idx;
      }
    });

    if (closestIdx !== -1) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'default';
    }
  }

  _buildHTML() {
    return `
      <!-- LEFT PANEL: Hero Typography -->
      <div class="jm-left" style="pointer-events: none;">
        <div class="jm-hero-text">
          <div class="jm-section-tag">ABOUT ME</div>
          <h1 class="jm-main-title">The Path I'm Building</h1>
          <p class="jm-desc">Every milestone represents a lesson, a challenge, and a step toward building intelligent software.</p>
          
          <div class="jm-divider"></div>
          
          <div class="jm-section-tag">JOURNEY GUIDE</div>
          
          <div class="jm-guide-list" style="display: flex; flex-direction: column; gap: 16px; margin-top: 20px;">
            <div class="jm-guide-item" style="display: flex; align-items: center; gap: 12px;">
              <span class="jm-sparkle" style="color: var(--neon-cyan); font-size: 1.2rem;">◎</span>
              <p style="margin: 0; font-size: 0.85rem; color: rgba(255,255,255,0.7); line-height: 1.4;">Hover over milestones<br>to explore my journey</p>
            </div>
            <div class="jm-guide-item" style="display: flex; align-items: center; gap: 12px;">
              <span class="jm-sparkle" style="color: var(--neon-cyan); font-size: 1.2rem;">◈</span>
              <p style="margin: 0; font-size: 0.85rem; color: rgba(255,255,255,0.7); line-height: 1.4;">Read each chapter<br>of my growth</p>
            </div>
            <div class="jm-guide-item" style="display: flex; align-items: center; gap: 12px;">
              <span class="jm-sparkle" style="color: var(--neon-cyan); font-size: 1.2rem;">✦</span>
              <p style="margin: 0; font-size: 0.85rem; color: rgba(255,255,255,0.7); line-height: 1.4;">Discover how every<br>step shaped me</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="jm-center" id="jm-center" style="pointer-events: none;"></div>

      <!-- RIGHT PANEL: Info Card -->
      <div class="jm-right">
        <div class="jm-card" id="jm-card" style="--card-color: ${MILESTONES[this._activeIdx].color}">
          <div class="jm-card-stripe" id="jm-card-stripe"></div>
          <div id="jm-card-content"></div>
        </div>
      </div>
      
      <!-- BOTTOM PANEL: Navigation & Global Status -->
      <div class="jm-bottom-panel" style="padding: 15px 40px;">
        <div class="jm-bottom-left" style="opacity: 0; pointer-events: none; width: 0; overflow: hidden;">
          <!-- Hidden to make it cleaner, per user request to simplify and reduce height -->
        </div>
        <div class="jm-bottom-center" style="justify-content: flex-start;">
          <span class="jm-star-icon">✦</span>
          <span style="font-size: 0.9rem; letter-spacing: 0.05em; color: rgba(255,255,255,0.7); text-transform: none;">Hover over each milestone to explore my journey.</span>
        </div>
        <div class="jm-bottom-right">
          <button id="jm-prev-btn" class="jm-nav-btn"><span class="jm-arrow">←</span> PREVIOUS</button>
          <button id="jm-next-btn" class="jm-nav-btn">NEXT <span class="jm-arrow">→</span></button>
        </div>
      </div>
    `;
  }

  _buildCardContent(m) {
    const learnedHTML = m.learned.map(l => `
      <div class="jm-learned-item">
        <span class="jm-check">✓</span>
        <span>${l}</span>
      </div>
    `).join('');

    const projectsHTML = m.projects && m.projects.length
      ? `
        <div class="jm-section-label" style="margin-top: 24px;">PROJECTS BUILT</div>
        <div class="jm-projects-list">
          ${m.projects.map(p => `
            <div class="jm-project-item">
              <div class="jm-project-dot"></div>
              <span>${p}</span>
            </div>
          `).join('')}
        </div>
      `
      : '';

    const futureImpactHTML = m.futureImpact
      ? `
        <div class="jm-section-label" style="margin-top: 24px;">FUTURE IMPACT</div>
        <p class="jm-desc">${m.futureImpact}</p>
      `
      : '';

    return `
      <div class="jm-card-header">
        <div class="jm-card-badge">${m.icon === '</>' ? '<span style="font-family:monospace;font-weight:800;font-size:16px">&lt;/&gt;</span>' : m.icon}</div>
        <div class="jm-card-meta">
          <div class="jm-card-num">${m.cardNum}</div>
          <h3 class="jm-card-title">${m.title}</h3>
          <div class="jm-card-year">📅 ${m.year}</div>
        </div>
      </div>
      <div class="jm-card-body">
        <div class="jm-section-label">STORY</div>
        <p class="jm-desc">${m.desc}</p>

        <div class="jm-section-label" style="margin-top: 24px;">WHAT I LEARNED</div>
        <p class="jm-desc" style="font-size: 0.95rem; line-height: 1.5; color: rgba(255,255,255,0.85);">${m.whatILearned}</p>

        <div class="jm-section-label" style="margin-top: 24px;">SKILLS DEVELOPED</div>
        <div class="jm-learned-grid">${learnedHTML}</div>

        ${projectsHTML}
        ${futureImpactHTML}
      </div>
    `;
  }

  _showCard(idx, instant = false) {
    const card    = document.getElementById('jm-card');
    const content = document.getElementById('jm-card-content');
    const stripe  = document.getElementById('jm-card-stripe');
    if (!card || !content) return;

    const m = MILESTONES[idx];

    const apply = () => {
      card.style.setProperty('--card-color', m.color);
      card.style.borderColor = `${m.color}25`;
      if (stripe) stripe.style.background = `linear-gradient(90deg, transparent, ${m.color} 40%, transparent)`;
      content.innerHTML = this._buildCardContent(m);
      if (!instant) {
        gsap.fromTo(content,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }
        );
      }
    };

    if (instant) {
      apply();
    } else {
      gsap.to(content, {
        opacity: 0, y: -8, duration: 0.18, ease: 'power2.in',
        onComplete: apply
      });
    }
  }

  _activateNode(idx) {
    if (this._activeIdx === idx) return;
    this._activeIdx = idx;

    if (this.cube && this.cube.setAboutActiveNode) {
      this.cube.setAboutActiveNode(idx);
    }

    this._showCard(idx);
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.mount();
    if (!this.root) return;

    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 1, duration: 0.8, ease: 'power2.out',
      onStart: () => {
        this.root.style.pointerEvents = 'auto';
        this.root.style.visibility = 'visible';
      }
    });
  }

  hide() {
    if (!this.visible || !this.root) return;
    this.visible = false;

    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 0, duration: 0.55, ease: 'power2.in',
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
  }
}

