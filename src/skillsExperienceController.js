// ── SKILLS EXPERIENCE CONTROLLER ──────────────────────────────────────────────
// Manages the glassmorphic Skills Showcase: category tabs, skill rows, hover FX.
// Mounts into #skills-experience-root.

import { gsap } from 'gsap';

// ── SKILLS DATA ───────────────────────────────────────────────────────────────
const SKILLS = {
  LANGUAGES: [
    { name: 'Python',     logo: 'python',     level: 95, related: ['Language', 'Scripting', 'AI/ML'] },
    { name: 'JavaScript', logo: 'javascript',  level: 90, related: ['Language', 'ES6+', 'Async'] },
    { name: 'TypeScript', logo: 'typescript',  level: 85, related: ['Language', 'OOP', 'Frontend'] },
    { name: 'SQL',        logo: 'sql',         level: 88, related: ['Query', 'Relational', 'Data'] },
    { name: 'Java',       logo: 'java',        level: 82, related: ['Language', 'Spring', 'JUnit'] },
    { name: 'C++',        logo: 'cpp',         level: 75, related: ['Language', 'STL', 'OpenGL'] },
  ],
  FRONTEND: [
    { name: 'React',      logo: 'react',       level: 92, related: ['Frontend', 'Library', 'UI/UX'] },
    { name: 'Tailwind CSS',logo: 'tailwind',    level: 85, related: ['Frontend', 'Styling', 'Utility'] },
    { name: 'Next.js',    logo: 'nextjs',      level: 85, related: ['Framework', 'SSR', 'Next'] },
    { name: 'HTML',       logo: 'html',        level: 95, related: ['Semantics', 'A11y', 'SVG'] },
    { name: 'CSS',        logo: 'css',         level: 90, related: ['Flex', 'Grid', 'Animations'] },
  ],
  BACKEND: [
    { name: 'Node.js',    logo: 'nodejs',      level: 88, related: ['Runtime', 'Backend', 'API'] },
    { name: 'Express',    logo: 'express',     level: 85, related: ['Backend', 'Framework', 'REST'] },
    { name: 'FastAPI',    logo: 'fastapi',     level: 82, related: ['Backend', 'Python', 'Async'] },
  ],
  DATABASE: [
    { name: 'MongoDB',    logo: 'mongodb',     level: 80, related: ['Database', 'NoSQL', 'ODM'] },
    { name: 'PostgreSQL', logo: 'postgresql',  level: 85, related: ['Database', 'SQL', 'Relational'] },
    { name: 'Redis',      logo: 'redis',       level: 82, related: ['Database', 'Cache', 'Key-Value'] },
  ],
  TOOLS: [
    { name: 'Git & GitHub', logo: 'git',       level: 90, related: ['Tools', 'Version Control', 'CI/CD'] },
    { name: 'Docker',    logo: 'docker',    level: 80, related: ['DevOps', 'Containers', 'K8s'] },
    { name: 'Postman',   logo: 'postman',   level: 86, related: ['API Testing', 'Environments'] },
    { name: 'VS Code',   logo: 'vscode',    level: 96, related: ['Editor', 'Extensions', 'IDE'] },
  ],
};

// Key 8 skills to show in the "ALL" tab
const ALL_SKILLS = [
  { name: 'Python',       logo: 'python',     level: 95, related: ['Language', 'Scripting', 'AI/ML'] },
  { name: 'JavaScript',   logo: 'javascript', level: 90, related: ['Language', 'ES6+', 'Async'] },
  { name: 'TypeScript',   logo: 'typescript', level: 85, related: ['Language', 'OOP', 'Frontend'] },
  { name: 'React',        logo: 'react',      level: 92, related: ['Frontend', 'Library', 'UI/UX'] },
  { name: 'Node.js',      logo: 'nodejs',     level: 88, related: ['Runtime', 'Backend', 'API'] },
  { name: 'MongoDB',      logo: 'mongodb',    level: 80, related: ['Database', 'NoSQL', 'ODM'] },
  { name: 'Git & GitHub', logo: 'git',        level: 90, related: ['Tools', 'Version Control', 'CI/CD'] },
  { name: 'Tailwind CSS', logo: 'tailwind',   level: 85, related: ['Frontend', 'Styling', 'Utility'] }
];

const CATEGORY_ORDER = ['ALL', 'LANGUAGES', 'FRONTEND', 'BACKEND', 'DATABASE', 'TOOLS'];

// SVG logo definitions (inline paths for zero external dependency)
const SVG_LOGOS = {
  python:     `<circle cx="12" cy="12" r="10" fill="none" stroke="#35D9FF" stroke-width="1.5"/><path d="M12 2C8 2 7 5 7 8v1h5v1H5.5C3.5 10 2 12 2 14s1.5 4 3.5 4H7v-2.5c0-2 1-3 3-3h4c2 0 3-1.5 3-3V8c0-2-1.5-6-5-6zm-1 4a1 1 0 110 2 1 1 0 010-2z" fill="#35D9FF"/><path d="M12 22c4 0 5-3 5-6v-1h-5v-1h6.5c2 0 3.5-2 3.5-4s-1.5-4-3.5-4H17v2.5c0 2-1 3-3 3H10c-2 0-3 1.5-3 3V16c0 2 1.5 6 5 6zm1-4a1 1 0 110-2 1 1 0 010 2z" fill="#7DF9FF"/>`,
  javascript: `<rect x="2" y="2" width="20" height="20" rx="2" fill="#35D9FF"/><path d="M17 17.5c.4.8 1 1.3 2 1.3 1 0 1.6-.5 1.6-1.2 0-.8-.6-1.1-1.7-1.6l-.6-.2c-1.7-.7-2.8-1.7-2.8-3.6 0-1.8 1.4-3.1 3.5-3.1 1.5 0 2.6.5 3.4 1.9l-1.8 1.2c-.4-.7-.8-1-1.6-1-.7 0-1.1.5-1.1 1 0 .7.5 1 1.5 1.5l.6.2c2 .9 3.1 1.8 3.1 3.7 0 2.1-1.7 3.3-3.9 3.3-2.2 0-3.6-1-4.3-2.4l2.1-1.2z" fill="#05050e"/>`,
  typescript: `<rect x="2" y="2" width="20" height="20" rx="2" fill="#35D9FF"/><text x="12" y="16" font-size="8" text-anchor="middle" fill="#05050e" font-weight="bold">TS</text>`,
  react:      `<circle cx="12" cy="12" r="2.5" fill="#35D9FF"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="#35D9FF" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="#35D9FF" stroke-width="1.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="#35D9FF" stroke-width="1.5" transform="rotate(120 12 12)"/>`,
  nodejs:     `<path d="M12 2L2 7.5v9L12 22l10-5.5v-9L12 2z" fill="#35D9FF"/><text x="12" y="16" font-size="7" text-anchor="middle" fill="#05050e" font-weight="bold">JS</text>`,
  git:        `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><path d="M15.6 11l-4.6-4.6a1 1 0 00-1.4 1.4L12.2 10H9a3 3 0 000 6h.5v-2H9a1 1 0 010-2h3.2l-2.6 2.6a1 1 0 001.4 1.4L15.6 11.6a.5.5 0 000-.7v.1z" fill="#05050e"/>`,
  github:     `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1 .8-.2 1.6-.3 2.4-.3.8 0 1.6.1 2.4.3 1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21.5c0 .3.2.6.7.5C19.1 20.2 22 16.4 22 12c0-5.5-4.5-10-10-10z" fill="#05050e"/>`,
  docker:     `<rect x="2" y="8" width="20" height="11" rx="2" fill="#35D9FF"/><rect x="4" y="10" width="3" height="2.5" rx=".5" fill="#05050e"/><rect x="8.5" y="10" width="3" height="2.5" rx=".5" fill="#05050e"/><rect x="13" y="10" width="3" height="2.5" rx=".5" fill="#05050e"/><rect x="4" y="6" width="3" height="2.5" rx=".5" fill="#35D9FF" stroke="#05050e" stroke-width=".5"/><rect x="8.5" y="6" width="3" height="2.5" rx=".5" fill="#35D9FF" stroke="#05050e" stroke-width=".5"/>`,
  java:       `<path d="M12 2l8 4v12l-8 4-8-4V6l8-4z" fill="#35D9FF"/><text x="12" y="16" font-size="7" text-anchor="middle" fill="#05050e" font-weight="bold">J</text>`,
  cpp:        `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><text x="12" y="16" font-size="7" text-anchor="middle" fill="#05050e" font-weight="bold">C++</text>`,
  sql:        `<ellipse cx="12" cy="8" rx="8" ry="3" fill="#35D9FF"/><rect x="4" y="8" width="16" height="8" fill="#35D9FF"/><ellipse cx="12" cy="16" rx="8" ry="3" fill="#7DF9FF"/>`,
  nextjs:     `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><path d="M8 8h2l4 6.5V8h2v8h-2L10 9.5V16H8V8z" fill="#05050e"/>`,
  html:       `<path d="M4 3l1.5 16L12 21l6.5-2L20 3H4z" fill="#35D9FF"/><path d="M12 19.4l5.3-1.5 1.3-14.9H12v16.4z" fill="#7DF9FF"/><path d="M12 10h3.3l-.3 3H12v2.8l3.3-.9.4-4.9H12V10z" fill="#05050e"/><path d="M9 10v2.9H12V10H9zm.4 3L12 13.8v2.7l-2.9-.8L9 13z" fill="#B5F6FF"/>`,
  css:        `<path d="M4 3l1.5 16L12 21l6.5-2L20 3H4z" fill="#35D9FF"/><path d="M12 19.4l5.3-1.5 1.3-14.9H12v16.4z" fill="#7DF9FF"/><path d="M12 10h-3v2h2.8l-.2 3-2.6.7v2.1l3.3-.9 2.4-7.9H12V10z" fill="#05050e"/><path d="M12 10v2h2.8l-.2 3L12 15.8v2.1l3.3-.9.4-7H12z" fill="#B5F6FF"/>`,
  tailwind:   `<path d="M12 6C9 6 7.2 7.5 6.5 10.5c1-1.5 2.2-2 3.5-1.5.8.3 1.3.9 2 1.7.9 1 2 2.3 4.5 2.3C19 13 20.8 11.5 21.5 8.5c-1 1.5-2.2 2-3.5 1.5-.8-.3-1.3-.9-2-1.7C15.1 7.3 14 6 12 6zM6.5 13c-3 0-4.8 1.5-5.5 4.5 1-1.5 2.2-2 3.5-1.5.8.3 1.3.9 2 1.7.9 1 2 2.3 4.5 2.3 3 0 4.8-1.5 5.5-4.5-1 1.5-2.2 2-3.5 1.5-.8-.3-1.3-.9-2-1.7C9.6 14.3 8.5 13 6.5 13z" fill="#35D9FF"/>`,
  express:    `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><text x="12" y="16" font-size="5" text-anchor="middle" fill="#05050e" font-weight="bold">EX</text>`,
  fastapi:    `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><text x="12" y="16" font-size="5" text-anchor="middle" fill="#05050e" font-weight="bold">API</text>`,
  mongodb:    `<path d="M12 2C9 5 8 8.5 8 11.5c0 3 2 6.5 4 8.5 2-2 4-5.5 4-8.5C16 8.5 15 5 12 2zm0 14c-1.5 0-2.5-1.5-2.5-3s1-3 2.5-3 2.5 1.5 2.5 3-1 3-2.5 3z" fill="#35D9FF"/>`,
  postgresql: `<rect x="2" y="2" width="20" height="20" rx="2" fill="#35D9FF"/><text x="12" y="16" font-size="8" text-anchor="middle" fill="#05050e" font-weight="bold">PG</text>`,
  redis:      `<rect x="2" y="2" width="20" height="20" rx="2" fill="#35D9FF"/><text x="12" y="16" font-size="8" text-anchor="middle" fill="#05050e" font-weight="bold">RD</text>`,
  postman:    `<circle cx="12" cy="12" r="10" fill="#35D9FF"/><path d="M7 12l3-3 2 2 5-5" stroke="#05050e" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
  vscode:     `<rect x="2" y="2" width="20" height="20" rx="3" fill="#35D9FF"/><path d="M16 4l-8 8 8 8 2-2-6-6 6-6-2-2z" fill="#05050e"/>`,
};

function makeSVG(logo) {
  const path = SVG_LOGOS[logo] || `<circle cx="12" cy="12" r="9" fill="#35D9FF" stroke="#7DF9FF" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${path}</svg>`;
}

export class SkillsExperienceController {
  constructor(attractorField, camera) {
    this.attractorField = attractorField;
    this.camera         = camera;
    this.root           = null;
    this.visible        = false;
    this.activeCategory = CATEGORY_ORDER[0];
    this._mounted       = false;
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('skills-experience-root');
    if (!this.root) return;
    this.root.innerHTML = this._buildHTML();
    this._bindEvents();
    this._triggerBarAnimations();
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', visibility: 'hidden', display: 'flex' });
  }

  _buildHTML() {
    const tabs = CATEGORY_ORDER.map(cat => `
      <button class="sk-tab ${cat === this.activeCategory ? 'sk-tab--active' : ''}"
              data-category="${cat}">${cat}</button>
    `).join('');

    const skillsList = this.activeCategory === 'ALL' ? ALL_SKILLS : (SKILLS[this.activeCategory] || []);
    const rows = skillsList.map((sk, i) => `
      <div class="sk-row" data-skill="${sk.name}" style="--idx:${i}">
        <div class="sk-row-logo">${makeSVG(sk.logo)}</div>
        <div class="sk-row-details">
          <h3 class="sk-row-name">${sk.name}</h3>
          <div class="sk-row-tags">${sk.related.map(r => `<span class="sk-tag">${r}</span>`).join('')}</div>
        </div>
        <div class="sk-row-progress-block">
          <div class="sk-row-percent-container">
            <span class="sk-row-percent">${sk.level}%</span>
          </div>
          <div class="sk-row-progress-bar-bg">
            <div class="sk-row-progress-bar-fill" data-level="${sk.level}" style="width: 0%;"></div>
          </div>
        </div>
      </div>
    `).join('');

    return `
      <div class="sk-overlay">
        <div class="sk-header">
          <div class="sk-title-block">
            <h2 class="sk-title">Engineering Toolbox</h2>
            <div class="sk-eyebrow" style="margin-top: 5px;">The technologies behind every build.</div>
          </div>
          <nav class="sk-tabs">${tabs}</nav>
        </div>
        <div class="sk-cards" id="sk-cards">${rows}</div>
      </div>`;
  }

  _bindEvents() {
    if (!this.root) return;

    // Category tab switching
    this.root.querySelectorAll('.sk-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.dataset.category;
        this.root.querySelectorAll('.sk-tab').forEach(b => b.classList.remove('sk-tab--active'));
        btn.classList.add('sk-tab--active');
        this._refreshCards();
      });
    });

    // Skill row hover → attractor field + bloom/glow boost
    this.root.addEventListener('mouseover', e => {
      const row = e.target.closest('.sk-row');
      if (row && this.attractorField) {
        this.attractorField.onSkillHover(row, this.camera);
        
        // Voxel glow and Bloom boost on hover
        const sfm = window.cube?.getSkillsFormation();
        if (sfm) {
          gsap.to(sfm, { hoverGlowFactor: 1.0, duration: 0.5, ease: 'power2.out' });
        }
        if (window.realityDistortionCtrl) {
          gsap.to(window.realityDistortionCtrl, { bloomBoost: 0.35, duration: 0.5, ease: 'power2.out' });
        }

        // Cinematic Camera Push
        if (window.cinematicCamera) {
          gsap.to(window.cinematicCamera, { targetZOffset: -0.4, offsetX: 0.1, duration: 1.2, ease: 'power2.out' });
        }
      }
    });

    this.root.addEventListener('mouseout', e => {
      const currentRelated = e.relatedTarget ? e.relatedTarget.closest('.sk-row') : null;
      const currentLeaving = e.target.closest('.sk-row');
      
      // Only trigger if actually leaving the row element container
      if (currentLeaving && !currentRelated) {
        if (this.attractorField) this.attractorField.onSkillLeave();
        
        // Reset voxel glow and Bloom boost
        const sfm = window.cube?.getSkillsFormation();
        if (sfm) {
          gsap.to(sfm, { hoverGlowFactor: 0.0, duration: 0.7, ease: 'power2.out' });
        }
        if (window.realityDistortionCtrl) {
          gsap.to(window.realityDistortionCtrl, { bloomBoost: 0.0, duration: 0.7, ease: 'power2.out' });
        }

        if (window.cinematicCamera) {
          gsap.to(window.cinematicCamera, { targetZOffset: 0.0, offsetX: 0.0, duration: 1.5, ease: 'power2.out' });
        }
      }
    });
  }

  _triggerBarAnimations() {
    if (!this.root) return;
    this.root.querySelectorAll('.sk-row-progress-bar-fill').forEach(bar => {
      const level = bar.dataset.level || 0;
      gsap.to(bar, { width: `${level}%`, duration: 1.2, delay: 0.15, ease: 'power2.out' });
    });
  }

  _refreshCards() {
    const container = document.getElementById('sk-cards');
    if (!container) return;

    const skillsList = this.activeCategory === 'ALL' ? ALL_SKILLS : (SKILLS[this.activeCategory] || []);
    const rows = skillsList.map((sk, i) => `
      <div class="sk-row" data-skill="${sk.name}" style="--idx:${i}">
        <div class="sk-row-logo">${makeSVG(sk.logo)}</div>
        <div class="sk-row-details">
          <h3 class="sk-row-name">${sk.name}</h3>
          <div class="sk-row-tags">${sk.related.map(r => `<span class="sk-tag">${r}</span>`).join('')}</div>
        </div>
        <div class="sk-row-progress-block">
          <div class="sk-row-percent-container">
            <span class="sk-row-percent">${sk.level}%</span>
          </div>
          <div class="sk-row-progress-bar-bg">
            <div class="sk-row-progress-bar-fill" data-level="${sk.level}" style="width: 0%;"></div>
          </div>
        </div>
      </div>
    `).join('');

    container.innerHTML = rows;
    this._triggerBarAnimations();

    gsap.fromTo(container.querySelectorAll('.sk-row'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }
    );
  }

  show() {
    if (this.visible) return;
    this.visible = true;
    this.mount();
    if (!this.root) return;
    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 1, duration: 0.9, ease: 'power2.out',
      onStart: () => {
        this.root.style.pointerEvents = 'auto';
        this.root.style.visibility = 'visible';
      }
    });
    this._triggerBarAnimations();
    gsap.fromTo(this.root.querySelectorAll('.sk-row'),
      { opacity: 0, y: 25 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power2.out', delay: 0.3 }
    );
  }

  hide() {
    if (!this.visible || !this.root) return;
    this.visible = false;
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
  }
}
