import { gsap } from 'gsap';
import * as THREE from 'three';

const ACHIEVEMENTS = [
  {
    id: 'academic',
    title: 'Academic Excellence',
    year: '2025 – Present',
    icon: '🎓',
    category: 'Academics',
    description: 'Maintaining a 9.40 CGPA throughout my B.Tech while balancing AI projects, hackathons, DSA practice, technical communities, and continuous learning. This reflects consistency, discipline, and academic excellence.',
    image: '/screenshots/academic.png'
  },
  {
    id: 'leadership',
    title: 'IEEE & CSI Leadership',
    year: 'Sep 2025 - Present',
    category: 'Leadership',
    description: 'Serving as Junior Tech Core Member at Computer Society of India and Junior Core Team Member at IEEE. Responsible for organizing tech events, mentoring peers, and driving community engagement in technical fields.',
    icon: '👥',
    image: '/screenshots/leadership.jpg'
  },
  {
    id: 'wie',
    title: 'WIE IEEE Internship Series',
    year: '16 March 2026',
    icon: '♀️',
    category: 'Competition',
    description: 'Participated in the WIE IEEE Internship Series, gaining exposure to technical evaluation rounds, professional development, and industry-oriented learning.',
    image: '/screenshots/wie_cert_final.jpg'
  },
  {
    id: 'infuturum',
    title: 'INFUTURUM 4.0',
    year: '13-15 April 2024',
    icon: '🚀',
    category: 'Innovation',
    description: 'Secured Rank 8 at the National Level Ideathon for presenting a cutting-edge AI-based campus resource tracking system. Commended by judges for technical feasibility and social impact.',
    image: '/screenshots/infuturum_cert_final.jpg'
  },
  {
    id: 'smartbu',
    title: 'SmartBU Hackathon',
    year: 'September 2025',
    icon: '</>',
    category: 'Hackathon',
    description: 'Secured Rank 189 among 200+ participating teams while gaining hands-on experience in collaborative software development, rapid prototyping, and solving real-world engineering problems under strict deadlines.',
    image: '/screenshots/smartbu_cert_final.jpg'
  }
];

export class AchievementExperienceController {
  constructor(cubeSwarm, camera) {
    this.cube = cubeSwarm;
    this.camera = camera;
    this.root = null;
    this.visible = false;
    this._mounted = false;
    this._activeId = 'academic';
    this.currentIndex = 0;
    this._pulseAnimId = null;
    this._mounted = false;
    
    // STEP 2 - Verify Navigation Controller Exists
    window.acCtrl = this;
    console.log("AchievementExperienceController initialized:", window.acCtrl);
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('achievements-root');
    if (!this.root) return;
    this.root.innerHTML = this._buildHTML();
    this._bindEvents();
    
    // Defer initialization to ensure DOM is ready for accurate bounding client rects
    setTimeout(() => {
      this._activeId = 'academic';
      this.updateActiveCapsule();
      this.renderDetailPanel();
    }, 100);
    
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', visibility: 'hidden', display: 'flex' });
  }

  _buildHTML() {
    const capsules = ACHIEVEMENTS.map((ac, idx) => `
      <div class="ac-capsule ${idx === 0 ? 'ac-capsule--active' : ''}" data-id="${ac.id}">
        <div class="ac-capsule-icon">${ac.icon}</div>
        <div class="ac-capsule-info">
          <h3 class="ac-capsule-title">${ac.title}</h3>
          <span class="ac-capsule-sub">${ac.year}</span>
        </div>
      </div>
    `).join('');

    return `
      <!-- SVG connector layer with glow filter -->
      <svg id="ac-connector-svg" class="ac-connector-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="ac-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        ${ACHIEVEMENTS.map((_, idx) => `
          <path id="ac-path-${idx}" class="ac-connector-path" d="" />
          <circle id="ac-pulse-${idx}" class="ac-pulse-dot" cx="0" cy="0" r="4" filter="url(#ac-glow)" opacity="0"/>
        `).join('')}
      </svg>

      <div class="ac-layout">
        <!-- LEFT: Achievement Navigator -->
        <div class="ac-left-col">
          <div class="ac-header">
            <h2 class="ac-main-title">Achievements</h2>
            <p class="ac-main-sub">Milestones that shaped my journey as an engineer, builder, and problem solver.</p>
          </div>
          <div class="ac-capsules">${capsules}</div>
          <div class="ac-hint">
            <span class="ac-hint-icon">💡</span>
            <span>Hover an achievement to see details</span>
            <span class="ac-hint-arrow">→</span>
          </div>
        </div>

        <!-- CENTER: Trophy formation space (intentionally empty) -->
        <div class="ac-center-col"></div>

        <!-- RIGHT: Showcase Panel -->
        <div class="ac-right-col">
          <div class="ac-showcase">
            <!-- populated by renderDetailPanel() -->
          </div>
          <div class="ac-navigation-container">
            <div class="ac-navigation">
              <button id="achievement-prev" onclick="window.acCtrl && window.acCtrl.previousAchievement()">← Previous</button>
              <span class="achievement-counter" id="achievement-counter-text">1 / ${ACHIEVEMENTS.length}</span>
              <button id="achievement-next" onclick="window.acCtrl && window.acCtrl.nextAchievement()">Next →</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _bindEvents() {
    if (!this.root) return;

    const capsules = this.root.querySelectorAll('.ac-capsule');
    capsules.forEach((capsule, idx) => {
      const id = capsule.dataset.id;

      capsule.addEventListener('mouseenter', () => {
        console.log('hover', id);
        this.setActiveAchievement(id);
      });

      capsule.addEventListener('click', () => {
        console.log('click', id);
        this.setActiveAchievement(id);
        this._triggerEffects(idx);

        if (window.cinematicCamera) {
          gsap.to(window.cinematicCamera, { targetZOffset: -0.5, offsetX: 0.15, duration: 1.2, ease: 'power2.out' });
        }
      });

      capsule.addEventListener('mouseleave', () => {
        if (window.cinematicCamera) {
          gsap.to(window.cinematicCamera, { targetZOffset: 0.0, offsetX: 0.0, duration: 1.5, ease: 'power2.out' });
        }
      });
    });

  }

  setActiveAchievement(id) {
    console.log('active achievement', id);
    if (!id) return;
    this._activeId = id;
    this.currentIndex = ACHIEVEMENTS.findIndex(a => a.id === id);

    this.updateActiveCapsule();
    this.renderDetailPanel();
  }

  _triggerEffects(idx) {
    const afm = this.cube?.getAchievementFormation();
    if (afm) {
      gsap.killTweensOf(afm, 'hoverPulseIntensity,sweepPhase');
      afm.hoverPulseIntensity = 1.0;
      afm.sweepPhase = 0.0;
      gsap.to(afm, { hoverPulseIntensity: 0.0, sweepPhase: 3.0, duration: 1.5, ease: 'power2.out' });
    }

    if (this.cube?.achievementEnergySystem) {
      this.cube.achievementEnergySystem.triggerPulse();
    }

    this._fireConnectorPulse(idx);
  }

  previousAchievement() {
    console.log('PREVIOUS CLICKED');
    console.log('Current Index:', this.currentIndex);

    this.currentIndex--;
    if (this.currentIndex < 0) {
      this.currentIndex = ACHIEVEMENTS.length - 1;
    }

    console.log('Updated Index:', this.currentIndex);

    const ac = ACHIEVEMENTS[this.currentIndex];
    this._activeId = ac.id;

    this.updateActiveCapsule();
    this.renderDetailPanel();
    this._fireConnectorPulse(this.currentIndex);
    this._triggerEffects(this.currentIndex);
  }

  nextAchievement() {
    console.log('NEXT CLICKED');
    console.log('Current Index:', this.currentIndex);

    this.currentIndex++;
    if (this.currentIndex >= ACHIEVEMENTS.length) {
      this.currentIndex = 0;
    }
    
    console.log('Updated Index:', this.currentIndex);

    const ac = ACHIEVEMENTS[this.currentIndex];
    this._activeId = ac.id;

    this.updateActiveCapsule();
    this.renderDetailPanel();
    this._fireConnectorPulse(this.currentIndex);
    this._triggerEffects(this.currentIndex);
  }

  updateActiveCapsule() {
    if (!this.root) return;
    const cards = this.root.querySelectorAll('.ac-capsule');
    cards.forEach(card => {
      card.classList.remove('ac-capsule--active');
    });
    
    const active = this.root.querySelector(`.ac-capsule[data-id="${this._activeId}"]`);
    if (active) {
      active.classList.add('ac-capsule--active');
      gsap.fromTo(active, { x: -8, opacity: 0.75 }, { x: 0, opacity: 1, duration: 0.4 });
    }

    // Update connector paths active state
    const idx = ACHIEVEMENTS.findIndex(a => a.id === this._activeId);
    ACHIEVEMENTS.forEach((_, i) => {
      const path = document.getElementById(`ac-path-${i}`);
      if (path) path.classList.toggle('ac-connector-path--active', i === idx);
    });
  }

  renderDetailPanel() {
    if (!this.root) return;
    const panel = this.root.querySelector('.ac-showcase');
    const counterText = this.root.querySelector('#achievement-counter-text');
    if (!panel) return;
    
    const ac = ACHIEVEMENTS[this.currentIndex];
    if (!ac) return;

    // STEP 3 - Verify State Update
    console.log('RENDERING ACHIEVEMENT');
    console.log(this.currentIndex);
    console.log(ac);
    
    // STEP 5 - Verify Images
    console.log(ac.image);

    gsap.killTweensOf(panel);
    
    // STEP 4 & 7 - Simplify HTML to verify text switching, and add cache busting to image
    panel.innerHTML = `
      <div class="ac-detail-panel">
        <div class="ac-showcase-inner">
          <div class="ac-showcase-media">
            <img src="${ac.image}?v=${Date.now()}" class="ac-showcase-cert-img" alt="${ac.title}" />
          </div>
          <div class="ac-showcase-details">
            <div class="ac-showcase-header-row">
              <div class="ac-showcase-featured-tag">
                ${ac.category}
              </div>
              <div class="ac-showcase-year">
                ${ac.year}
              </div>
            </div>
            <h2 class="ac-showcase-title">
              ${ac.title}
            </h2>
            <p class="ac-showcase-desc">
              ${ac.description}
            </p>
          </div>
        </div>
      </div>
    `;

    // STEP 8 - Counter Validation
    if (counterText) {
      counterText.textContent = `${this.currentIndex + 1} / ${ACHIEVEMENTS.length}`;
    }

    gsap.fromTo('.ac-showcase-inner', 
      { opacity: 0, y: 10 }, 
      { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
    );
  }

  _fireConnectorPulse(idx) {
    const path = document.getElementById(`ac-path-${idx}`);
    const dot  = document.getElementById(`ac-pulse-${idx}`);

    if (!path || !dot) return;

    const length = path.getTotalLength();
    if (length === 0) return;

    const pulseObj = { progress: 0 };
    
    if (this._pulseAnimId) {
      gsap.killTweensOf(this._pulseAnimId);
    }
    this._pulseAnimId = pulseObj;

    dot.setAttribute('opacity', '1');

    gsap.to(pulseObj, {
      progress: 1,
      duration: 0.55,
      ease: 'power1.inOut',
      onUpdate: () => {
        const point = path.getPointAtLength(pulseObj.progress * length);
        dot.setAttribute('cx', point.x);
        dot.setAttribute('cy', point.y);
      },
      onComplete: () => {
        gsap.to(dot, { opacity: 0, duration: 0.2 });
      }
    });
  }

  update(shouldShow) {
    if (shouldShow && !this.visible) this.show();
    if (!shouldShow && this.visible) this.hide();

    if (!this.visible || !this.root) return;

    // Constantly update path connections
    ACHIEVEMENTS.forEach((_, idx) => {
      const capsule = this.root.querySelector(`.ac-capsule[data-id="${ACHIEVEMENTS[idx].id}"]`);
      if (!capsule) return;

      const rect = capsule.getBoundingClientRect();
      const startX = rect.right;
      const startY = rect.top + rect.height / 2;
      
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;

      // Calculate path points
      const cp1x = startX + 100;
      const cp1y = startY;
      
      const endX = cx;
      const endY = cy;

      const cp2x = endX - 100;
      const cp2y = endY;

      const path = document.getElementById(`ac-path-${idx}`);
      if (path) {
        path.setAttribute('d', `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`);
      }
    });
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    if (this.root) {
      gsap.killTweensOf(this.root);
      gsap.to(this.root, {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out',
        onStart: () => { 
          this.root.style.zIndex = '2147483647'; 
          this.root.style.pointerEvents = 'auto'; 
          this.root.style.visibility = 'visible';
          window.acCtrl = this;
        }
      });
      this.updateActiveCapsule();
    }
  }

  hide() {
    this.visible = false;
    if (this.root) {
      this.root.style.pointerEvents = 'none';
      gsap.killTweensOf(this.root);
      gsap.to(this.root, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          if (this.root) this.root.style.visibility = 'hidden';
        }
      });
    }
  }
}