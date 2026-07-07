import { gsap } from 'gsap';
import * as THREE from 'three';
import { ContactVoxelRenderer } from './contactVoxelRenderer.js';

const NODES = [
  { key: 'EMAIL', label: 'DIRECT EMAIL', shapeKey: 'crystal', url: 'mailto:sanyakumarjaiswal@gmail.com', tooltip: 'sanyakumarjaiswal@gmail.com', color: '#00E5FF' },
  { key: 'LINKEDIN', label: 'LINKEDIN', shapeKey: 'tower', url: 'https://linkedin.com/in/sanya-jaiswal-ba1a55354', tooltip: 'linkedin.com/in/sanya-jaiswal-ba1a55354', color: '#3B82F6' },
  { key: 'GITHUB', label: 'GITHUB', shapeKey: 'code', url: 'https://github.com/sanya-6976', tooltip: 'github.com/sanya-6976', color: '#8B5CF6' },
  { key: 'PORTFOLIO', label: 'PORTFOLIO', shapeKey: 'creative', url: 'https://portfolio-website-psi-orpin-23.vercel.app', tooltip: 'portfolio-website-psi-orpin-23.vercel.app', color: '#00E5FF' },
  { key: 'RESUME', label: 'RESUME', shapeKey: 'archive', url: '/Sanya_Jaiswal_Resume.pdf', tooltip: 'View / Download PDF Resume', color: '#8B5CF6' },
  { key: 'LOCATION', label: 'LOCATION', shapeKey: 'beacon', url: '#', tooltip: 'Delhi NCR • Gurgaon • Noida', color: '#00E5FF' },
  { key: 'AVAILABILITY', label: 'AVAILABILITY', shapeKey: 'build', url: '#', tooltip: 'Open to Opportunities', color: '#3B82F6' }
];

const MODULES = [
  { key: 'INTERNSHIPS', label: 'Internships', shapeKey: 'build', color: '#00E5FF' },
  { key: 'COLLABS', label: 'Collaborations', shapeKey: 'ai', color: '#8B5CF6' },
  { key: 'RESEARCH', label: 'AI Research', shapeKey: 'creative', color: '#00E5FF' },
  { key: 'PROJECTS', label: 'Projects', shapeKey: 'tower', color: '#8B5CF6' },
  { key: 'SOFTWARE', label: 'Software Engineering', shapeKey: 'software', color: '#00E5FF' },
  { key: 'OPPORTUNITIES', label: 'Open to Opportunities', shapeKey: 'beacon', color: '#8B5CF6' }
];

export class ContactExperienceController {
  constructor(cubeSwarm, camera) {
    this.cube = cubeSwarm;
    this.camera = camera;
    this.root = null;
    this.visible = false;
    this._mounted = false;
    this.renderers = [];
    this.animationId = null;
    this.lastTime = performance.now();
  }

  mount() {
    if (this._mounted) return;
    this._mounted = true;
    this.root = document.getElementById('contact-root');
    if (!this.root) return;
    this.root.innerHTML = this._buildHTML();
    this._bindEvents();
    this._initRenderers();
    this._loop();
    gsap.set(this.root, { opacity: 0, pointerEvents: 'none', visibility: 'hidden', display: 'flex' });
  }

  _buildHTML() {
    const nodesHTML = NODES.map((node, idx) => `
      <div class="contact-node" data-index="${idx}">
        <div class="contact-node-left">
          <div class="contact-node-voxel">
            <canvas class="contact-voxel-cvs" data-type="node" data-idx="${idx}" style="width: 40px; height: 40px; border-radius: 50%;"></canvas>
          </div>
          <div class="contact-node-text-block">
            <h3 class="contact-node-label" style="font-size: 0.75rem; letter-spacing: 0.05em; color: ${node.color};">${node.label}</h3>
            <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: rgba(255,255,255,0.7);">${node.tooltip}</p>
          </div>
        </div>
        <div class="contact-node-arrow" style="font-size: 1.2rem; color: rgba(255,255,255,0.3);">›</div>
      </div>
    `).join('');

    const modulesHTML = MODULES.map((mod, idx) => `
      <div class="mission-module" data-index="${idx}" style="display: flex; align-items: center; gap: 10px;">
        <canvas class="contact-voxel-cvs" data-type="module" data-idx="${idx}" style="width: 24px; height: 24px;"></canvas>
        <span style="color: rgba(255,255,255,0.8); font-size: 0.85rem;">${mod.label}</span>
      </div>
    `).join('');

    return `
      <svg id="contact-connector-svg" class="contact-connector-svg">
        ${NODES.map((_, idx) => `<path id="contact-path-${idx}" class="contact-connector-path" d="" />`).join('')}
      </svg>
      
      <div class="contact-overlay">
        
        <!-- Center HUD for Wheel Core -->
        <div class="contact-center-hud" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; pointer-events: none; z-index: 5;">
          <h1 style="font-size: 2rem; font-weight: 700; color: #fff; text-shadow: 0 0 20px rgba(0,229,255,0.5); margin: 0; letter-spacing: 0.05em; font-family: var(--font-header);">COMMUNICATION</h1>
          <h1 style="font-size: 2.2rem; font-weight: 700; color: #00E5FF; text-shadow: 0 0 20px rgba(0,229,255,0.5); margin: -5px 0 10px 0; letter-spacing: 0.05em; font-family: var(--font-header);">CORE</h1>
          <p style="color: rgba(255,255,255,0.8); font-size: 0.9rem; margin: 0 0 15px 0; font-family: var(--font-mono);">Let's Build Something Meaningful</p>
          <div style="display: flex; gap: 4px; justify-content: center;">
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #00E5FF; box-shadow: 0 0 10px #00E5FF;"></div>
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #3B82F6; box-shadow: 0 0 10px #3B82F6;"></div>
            <div style="width: 6px; height: 6px; border-radius: 50%; background: #8B5CF6; box-shadow: 0 0 10px #8B5CF6;"></div>
          </div>
        </div>

        <div class="contact-left-col">
          <div class="contact-header">
            <h2 class="contact-title" style="margin-bottom: 5px; font-size: 1.2rem; text-transform: uppercase; letter-spacing: 0.1em; color: rgba(255,255,255,0.9);">Communication Hub</h2>
            <p style="color: rgba(255,255,255,0.6); font-size: 0.9rem; line-height: 1.5; margin-top: 0; max-width: 80%;">Let's Build Something Meaningful</p>
          </div>
          <div class="contact-nodes-list" style="margin-top: 20px;">${nodesHTML}</div>
        </div>
        
        <div class="contact-right-col">
          <div class="transmission-terminal" id="transmission-terminal">
            <div class="terminal-header">TRANSMISSION TERMINAL</div>
            <div class="terminal-body" id="terminal-body">
              <input type="text" id="term-name" placeholder="Your Name" class="terminal-input" required />
              <input type="email" id="term-email" placeholder="Your Email" value="sanyakumarjaiswal@gmail.com" class="terminal-input" required />
              <input type="text" id="term-subject" placeholder="Subject" class="terminal-input" required />
              <textarea id="term-message" placeholder="Your Message" class="terminal-input terminal-textarea" required></textarea>
              <button class="terminal-btn" id="initiate-btn" style="display: flex; justify-content: space-between; align-items: center;">
                <span>START CONVERSATION</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
              <div style="text-align: center; margin-top: 12px; font-size: 0.7rem; color: rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; gap: 6px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                Your message is secure and confidential.
              </div>
            </div>
            <div class="terminal-sequence" id="terminal-sequence" style="display:none;">
              <div class="sequence-text" id="seq-text-1">INITIATING TRANSMISSION...</div>
              <div class="sequence-text" id="seq-text-2">Establishing Gateway Link...</div>
              <div class="sequence-text" id="seq-text-3">Routing Through Quantum Network...</div>
              <div class="sequence-text final-text" id="seq-text-4">TRANSMISSION RECEIVED</div>
            </div>
          </div>
          
          <div class="mission-modules-section" style="margin-top: 30px;">
            <div class="mission-modules-header" style="font-size: 0.8rem; letter-spacing: 0.1em; color: #00E5FF; margin-bottom: 15px;">AVAILABLE FOR</div>
            <div class="mission-modules-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              ${modulesHTML}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _initRenderers() {
    this.root.querySelectorAll('.contact-voxel-cvs').forEach(cvs => {
      const type = cvs.dataset.type;
      const idx = parseInt(cvs.dataset.idx, 10);
      const data = type === 'node' ? NODES[idx] : MODULES[idx];
      const renderer = new ContactVoxelRenderer(cvs, data.shapeKey, data.color);
      this.renderers.push({ cvs, renderer, type, idx });
    });
  }

  _loop() {
    const now = performance.now();
    const dt = (now - this.lastTime) * 0.001;
    this.lastTime = now;
    for (const r of this.renderers) r.renderer.render(dt);
    if (this.visible) this._updateConnectorLines();
    this.animationId = requestAnimationFrame(() => this._loop());
  }

  _bindEvents() {
    if (!this.root) return;

    // LEFT PANEL HOVER
    this.root.querySelectorAll('.contact-node').forEach(node => {
      const idx = parseInt(node.dataset.index, 10);
      const rItem = this.renderers.find(r => r.type === 'node' && r.idx === idx);
      const tooltip = node.querySelector('.contact-hologram-tooltip');
      const path = document.getElementById(`contact-path-${idx}`);

      node.addEventListener('mouseenter', () => {
        if (rItem) rItem.renderer.setHover(true);
        if (this.cube && this.cube.communicationCoreSystem) this.cube.communicationCoreSystem.triggerPulse();
        if (path) path.classList.add('contact-connector-path--active');
        gsap.to(node, { x: 8, scale: 1.02, duration: 0.35, ease: 'power2.out' });
      });

      node.addEventListener('mouseleave', () => {
        if (rItem) rItem.renderer.setHover(false);
        if (path) path.classList.remove('contact-connector-path--active');
        gsap.to(node, { x: 0, scale: 1.0, duration: 0.35, ease: 'power2.out' });
      });

      node.addEventListener('click', (e) => {
        const url = NODES[idx].url;
        if (url !== '#') window.open(url, '_blank', 'noopener,noreferrer');
      });
    });

    this.root.querySelectorAll('.mission-module').forEach(mod => {
      const idx = parseInt(mod.dataset.index, 10);
      const rItem = this.renderers.find(r => r.type === 'module' && r.idx === idx);

      mod.addEventListener('mouseenter', () => {
        if (rItem) rItem.renderer.setHover(true);
        if (this.cube && this.cube.communicationCoreSystem) this.cube.communicationCoreSystem.triggerPulse();
        gsap.to(mod, { scale: 1.05, duration: 0.3, ease: 'back.out' });
      });

      mod.addEventListener('mouseleave', () => {
        if (rItem) rItem.renderer.setHover(false);
        gsap.to(mod, { scale: 1.0, duration: 0.3, ease: 'power2.out' });
      });
    });

    // TERMINAL SUBMIT
    const btn = document.getElementById('initiate-btn');
    if (btn) btn.addEventListener('click', () => this._runTransmissionSequence());
  }

  async _runTransmissionSequence() {
    const nameInput = document.getElementById('term-name');
    const emailInput = document.getElementById('term-email');
    const subjInput = document.getElementById('term-subject');
    const msgInput = document.getElementById('term-message');
    
    const name = nameInput ? nameInput.value : '';
    const email = emailInput ? emailInput.value : '';
    const subject = subjInput ? subjInput.value : '';
    const message = msgInput ? msgInput.value : '';

    if (!name || !email || !message) {
      alert('Please fill out Name, Email, and Message to initiate transmission.');
      return;
    }

    const body = document.getElementById('terminal-body');
    const seq = document.getElementById('terminal-sequence');
    const texts = [
      document.getElementById('seq-text-1'),
      document.getElementById('seq-text-2'),
      document.getElementById('seq-text-3'),
      document.getElementById('seq-text-4')
    ];

    texts[3].textContent = 'TRANSMISSION RECEIVED';
    texts[3].style.color = '';

    // Hide form, show sequence
    gsap.to(body, { opacity: 0, duration: 0.3, onComplete: async () => {
      body.style.display = 'none';
      seq.style.display = 'flex';
      
      const tl = gsap.timeline();
      
      tl.fromTo(texts[0], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 })
        .to(texts[0], { opacity: 0.5, duration: 0.2 }, "+=0.6");

      tl.fromTo(texts[1], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 })
        .call(() => {
          if (this.cube && this.cube.communicationCoreSystem) this.cube.communicationCoreSystem.triggerPulse();
        })
        .to(texts[1], { opacity: 0.5, duration: 0.2 }, "+=0.7");

      tl.fromTo(texts[2], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 })
        .to(texts[2], { opacity: 0.5, duration: 0.2 }, "+=0.8");

      // Send via Formspree — delivers to sanyakumarjaiswal@gmail.com
      // NOTE: On first use, Formspree sends a verification email to the owner.
      let isSuccess = false;
      try {
        const response = await fetch('https://formspree.io/sanyakumarjaiswal@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: name,
            email: email,
            subject: subject || 'New message from Portfolio',
            message: message,
            _replyto: email
          })
        });
        isSuccess = response.ok;
        console.log('Transmission result:', response.status);
      } catch (error) {
        console.error('Transmission error:', error);
        isSuccess = false;
      }

      await tl; // Wait for initial sequence to finish

      if (!isSuccess) {
        // Fallback: open mailto link so the message is never lost
        const mailtoLink = `mailto:sanyakumarjaiswal@gmail.com?subject=${encodeURIComponent(subject || 'Message from Portfolio')}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
        window.open(mailtoLink, '_blank');
        texts[3].textContent = 'OPENING EMAIL CLIENT...';
        texts[3].style.color = '#FFD700';
      } else {
        texts[3].textContent = 'TRANSMISSION RECEIVED';
        texts[3].style.color = '#00E5FF';
        if (this.cube && this.cube.communicationCoreSystem) {
          this.cube.communicationCoreSystem.triggerPulse();
          this.cube.communicationCoreSystem.triggerPulse(); 
        }
      }

      const tl2 = gsap.timeline();
      tl2.fromTo(texts[3], { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out' });
        
      setTimeout(() => {
        gsap.to(seq, { opacity: 0, duration: 0.5, onComplete: () => {
          seq.style.display = 'none';
          seq.style.opacity = 1;
          body.style.display = 'flex';
          texts.forEach(t => gsap.set(t, { opacity: 0, y: 0, scale: 1 }));
          gsap.to(body, { opacity: 1, duration: 0.5 });
          
          if (isSuccess) {
            if (nameInput) nameInput.value = '';
            if (emailInput) emailInput.value = '';
            if (subjInput) subjInput.value = '';
            if (msgInput) msgInput.value = '';
          }
        }});
      }, 4000);
    }});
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

    gsap.fromTo(this.root.querySelectorAll('.contact-node'),
      { opacity: 0, x: -32 },
      { opacity: 1, x: 0, duration: 0.65, stagger: 0.08, ease: 'power2.out', delay: 0.25 }
    );
    gsap.fromTo(document.getElementById('transmission-terminal'),
      { opacity: 0, x: 32 },
      { opacity: 1, x: 0, duration: 0.75, ease: 'power2.out', delay: 0.15 }
    );
    gsap.fromTo(this.root.querySelectorAll('.mission-modules-section'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'back.out', delay: 0.4 }
    );
    gsap.fromTo(this.root.querySelector('.contact-center-hud'),
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out', delay: 0.3 }
    );
  }

  hide() {
    if (!this.visible || !this.root) return;
    this.visible = false;
    this.root.style.pointerEvents = 'none';
    gsap.killTweensOf(this.root);
    gsap.to(this.root, {
      opacity: 0, duration: 0.6, ease: 'power2.in',
      onComplete: () => {
        if (this.root) this.root.style.visibility = 'hidden';
      }
    });
  }

  update(shouldShow) {
    if (shouldShow && !this.visible) this.show();
    if (!shouldShow && this.visible) this.hide();
  }

  _updateConnectorLines() {
    const svg = document.getElementById('contact-connector-svg');
    if (!svg || !this.cube || !this.camera) return;

    const coreWorldPos = new THREE.Vector3(0, 0, 0);
    this.cube.cubeGroup.updateMatrixWorld(true);
    coreWorldPos.applyMatrix4(this.cube.cubeGroup.matrixWorld);
    coreWorldPos.project(this.camera);

    const coreX = (coreWorldPos.x * 0.5 + 0.5) * window.innerWidth;
    const coreY = (-(coreWorldPos.y * 0.5) + 0.5) * window.innerHeight;

    // Left nodes
    this.root.querySelectorAll('.contact-node').forEach(node => {
      const idx = parseInt(node.dataset.index, 10);
      const path = document.getElementById(`contact-path-${idx}`);
      if (!path) return;
      const rect = node.getBoundingClientRect();
      const startX = rect.right;
      const startY = rect.top + rect.height * 0.5;
      path.setAttribute('d', `M ${startX} ${startY} C ${startX + (coreX - startX) * 0.4} ${startY}, ${startX + (coreX - startX) * 0.6} ${coreY}, ${coreX} ${coreY}`);
    });

    // Right modules removed from connections
  }
}
