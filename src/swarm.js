import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { audio } from './audio.js';
import { gsap } from 'gsap';
import { textureGenerator } from './textures.js';
import { COLOR_THEME } from './theme.js';
import { CubeStateMachine, CUBE_STATES } from './stateMachine.js';
import { CubePhysics } from './physics.js';
import { ExplosionEngine } from './explosion.js';
import { VoxelCloudManager } from './voxelCloudManager.js';
import { SkillsFormationController } from './skillsFormationController.js';
import { AchievementFormationController } from './achievementFormationController.js';
import { AchievementEnergySystem } from './achievementEnergySystem.js';
import { ProjectFormationController } from './projectFormationController.js';
import { ProjectCoreSystem } from './projectCoreSystem.js';
import { JourneyFormationController } from './journeyFormationController.js';
import { CreatorCoreSystem } from './creatorCoreSystem.js';
import { GatewayFormationController } from './gatewayFormationController.js';
import { CommunicationCoreSystem } from './communicationCoreSystem.js';
import { FinaleController } from './finaleController.js';

// ── VOXEL 5x7 MONOSPACE FONT DATASET ──────────────────────────────────────────
const FONT = {
  'A': ['  #  ', ' # # ', '#   #', '#####', '#   #', '#   #', '#   #'],
  'B': ['#### ', '#   #', '#   #', '#### ', '#   #', '#   #', '#### '],
  'C': [' ####', '#    ', '#    ', '#    ', '#    ', '#    ', ' ####'],
  'D': ['###  ', '#  # ', '#   #', '#   #', '#   #', '#  # ', '###  '],
  'E': ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#####'],
  'F': ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#    '],
  'G': [' ####', '#    ', '#    ', '#  ##', '#   #', '#   #', ' ####'],
  'H': ['#   #', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'],
  'I': ['#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '#####'],
  'J': ['#####', '   # ', '   # ', '   # ', '   # ', '#  # ', ' ##  '],
  'K': ['#   #', '#  # ', '# #  ', '##   ', '# #  ', '#  # ', '#   #'],
  'L': ['#    ', '#    ', '#    ', '#    ', '#    ', '#    ', '#####'],
  'M': ['#   #', '## ##', '# # #', '#   #', '#   #', '#   #', '#   #'],
  'N': ['#   #', '##  #', '# # #', '#  ##', '#   #', '#   #', '#   #'],
  'O': [' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '],
  'P': ['#### ', '#   #', '#   #', '#### ', '#    ', '#    ', '#    '],
  'Q': [' ### ', '#   #', '#   #', '#   #', '# # #', '#  # ', ' ## #'],
  'R': ['#### ', '#   #', '#   #', '#### ', '#  # ', '#   #', '#   #'],
  'S': [' ####', '#    ', ' ### ', '    #', '    #', '#   #', ' ### '],
  'T': ['#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  '],
  'U': ['#   #', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '],
  'V': ['#   #', '#   #', '#   #', '#   #', ' # # ', ' # # ', '  #  '],
  'W': ['#   #', '#   #', '#   #', '# # #', '## ##', '## ##', '#   #'],
  'X': ['#   #', '#   #', ' # # ', '  #  ', ' # # ', '#   #', '#   #'],
  'Y': ['#   #', '#   #', ' # # ', '  #  ', '  #  ', '  #  ', '  #  '],
  'Z': ['#####', '    #', '   # ', '  #  ', ' #   ', '#    ', '#####'],
  '1': ['  #  ', ' ##  ', '  #  ', '  #  ', '  #  ', '  #  ', '#####'],
  '2': [' ### ', '#   #', '    #', '  ## ', ' #   ', '#    ', '#####'],
  '3': ['#### ', '    #', '   # ', ' ##  ', '   # ', '#   #', '#### '],
  '4': ['   # ', '  ## ', ' # # ', '#  # ', '#####', '   # ', '   # '],
  '5': ['#####', '#    ', '#### ', '    #', '    #', '#   #', ' ### '],
  '6': [' ### ', '#    ', '#### ', '#   #', '#   #', '#   #', ' ### '],
  '7': ['#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '],
  '8': [' ### ', '#   #', '#   #', ' ### ', '#   #', '#   #', ' ### '],
  '9': [' ### ', '#   #', '#   #', ' ####', '    #', '#   #', ' ### '],
  '0': [' ### ', '#   #', '#  ##', '# # #', '##  #', '#   #', ' ### '],
  '.': ['     ', '     ', '     ', '     ', '     ', '  #  ', '  #  '],
  ' ': ['     ', '     ', '     ', '     ', '     ', '     ', '     ']
};

// ── PYTHON LOGO GRID DATASET ──────────────────────────────────────────────────
const pythonGrid = [
  "   ######   ",
  "  ########  ",
  "  ##   ###  ",
  "  ## # ###  ",
  "  ########  ",
  "  #####     ",
  "  #####     ",
  "     #####  ",
  "     #####  ",
  "  ########  ",
  "  ### # ##  ",
  "  ###   ##  ",
  "  ########  ",
  "   ######   "
];

const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  || window.innerWidth < 768;

// ── PROJECT METADATA DATASET ──────────────────────────────────────────────────
const PROJECT_DATA = {
  PROJECT_SHELLSAGE: {
    title: 'ShellSage',
    stack: 'GOLANG / OPENAI / BASH',
    summary: 'Intelligent terminal assistant that CLI-translates natural language commands in real-time, matching system architecture scripts with high safety margins.'
  },
  PROJECT_RISKENGINE: {
    title: 'ML Risk Engine',
    stack: 'PYTHON / PYTORCH / KAFKA',
    summary: 'Real-time payment fraud classifier processing 10,000+ events/sec. Employs deep autoencoders and graph embeddings for dynamic threat classification.'
  },
  PROJECT_VISUALIZER: {
    title: 'Network Visualizer',
    stack: 'REACT / WEBGL / THREE.JS',
    summary: 'Interactive topological graphs visualizing live network structures. Procedural layout solvers render complex 3D connections with zero latency.'
  }
};

// ── ACHIEVEMENT METADATA DATASET ──────────────────────────────────────────────
const ACHIEVEMENT_DATA = {
  ACHIEVEMENT_TROPHY: {
    title: 'Global Champion',
    category: 'HACKATHON FIRST PLACE',
    summary: 'Awarded first place in the International AI Swarm Hackathon for building a scalable WebGL voxel optimization compiler.'
  },
  ACHIEVEMENT_MEDAL: {
    title: 'Academic Honors',
    category: 'RESEARCH EXCELLENCE',
    summary: 'Recognized for outstanding contributions to deep graph neural network research, designing custom routing topologies.'
  },
  ACHIEVEMENT_CERTIFICATE: {
    title: 'Cloud Architect',
    category: 'PROFESSIONAL LICENSE',
    summary: 'AWS Certified Solutions Architect (Professional) validating advanced technical skills in designing distributed resilient systems.'
  }
};

// ── ABOUT ME METADATA DATASET ──────────────────────────────────────────────────
const ABOUT_DATA = {
  ABOUT_PERSON: {
    title: 'Sanya Jaiswal',
    category: 'THE CREATOR',
    summary: 'A developer who finds joy in coding interactive 3D ecosystems, bridging digital logic with high-end premium aesthetics.'
  },
  ABOUT_DNA: {
    title: 'Biological Code',
    category: 'LIFE SCIENCES',
    summary: 'Fascinated by biological sequencing and evolutionary algorithms. Translating DNA structural helixes into recursive digital code.'
  },
  ABOUT_BRAIN: {
    title: 'Neural Maps',
    category: 'COGNITIVE EMBEDDINGS',
    summary: 'Modeling artificial intelligence networks inspired by biological pathways. Visualizing deep embeddings through volumetric voxel clusters.'
  }
};

// ── FACES CONTENT CONFIGURATION ──────────────────────────────────────────────
const FACES_CONTENT = {
  FRONT: {
    color: '#ff7300', // orange
    type: 'project',
    title: 'PROJECTS',
    items: [
      { title: 'ShellSage', type: 'project' },
      { title: 'CampusHub', type: 'project' },
      { title: 'AntiGravityCube', type: 'project' }
    ]
  },
  LEFT: {
    color: '#00ffd8', // cyan
    type: 'skill',
    title: 'SKILLS',
    items: [
      { title: 'Python', type: 'skill' },
      { title: 'React', type: 'skill' },
      { title: 'Node', type: 'skill' },
      { title: 'TensorFlow', type: 'skill' }
    ]
  },
  RIGHT: {
    color: '#ffdf73', // gold
    type: 'achievement',
    title: 'ACHIEVEMENTS',
    items: [
      { title: 'Trophy', type: 'achievement' },
      { title: 'Medal', type: 'achievement' },
      { title: '9.14 Badge', type: 'achievement' }
    ]
  },
  TOP: {
    color: '#00E5FF', // cyan — About chapter identity
    type: 'about',
    title: 'ABOUT',
    items: [
      { title: 'Voxel human silhouette', type: 'about' }
    ]
  },
  BACK: {
    color: '#00ffd8', // cyan-blue
    type: 'contact',
    title: 'CONTACT',
    items: [
      { title: 'GitHub', type: 'contact' },
      { title: 'LinkedIn', type: 'contact' },
      { title: 'Resume', type: 'contact' },
      { title: 'Email', type: 'contact' }
    ]
  },
  BOTTOM: {
    color: '#ff007f', // pink
    type: 'finale',
    title: 'FINALE',
    items: [
      { title: 'Torus', type: 'finale' }
    ]
  }
};

const faceRotations = {
  FRONT: new THREE.Euler(0, 0, 0),
  BACK: new THREE.Euler(0, Math.PI, 0),
  LEFT: new THREE.Euler(0, Math.PI / 2, 0),
  RIGHT: new THREE.Euler(0, -Math.PI / 2, 0),
  TOP: new THREE.Euler(Math.PI / 2, 0, 0),
  BOTTOM: new THREE.Euler(-Math.PI / 2, 0, 0)
};

const faceNormals = {
  FRONT: new THREE.Vector3(0, 0, 1),
  BACK: new THREE.Vector3(0, 0, -1),
  LEFT: new THREE.Vector3(-1, 0, 0),
  RIGHT: new THREE.Vector3(1, 0, 0),
  TOP: new THREE.Vector3(0, 1, 0),
  BOTTOM: new THREE.Vector3(0, -1, 0)
};

function getActiveFaceForScroll(closestIdx) {
  if (closestIdx >= 4 && closestIdx <= 6) return 'RIGHT';
  if (closestIdx >= 7 && closestIdx <= 11) return 'FRONT';
  if (closestIdx >= 12 && closestIdx <= 14) return 'TOP';
  if (closestIdx >= 15 && closestIdx <= 17) return 'LEFT';
  if (closestIdx >= 18 && closestIdx <= 20) return 'BACK';
  if (closestIdx >= 21) return 'BOTTOM';
  return null;
}

function getFaceItemIndex(u, v) {
  if (u === 0 && v === 0) return 0; // Center is index 0
  if (u === -1 && v === 1) return 1;
  if (u === 0 && v === 1) return 2;
  if (u === 1 && v === 1) return 3;
  if (u === -1 && v === 0) return 4;
  if (u === 1 && v === 0) return 5;
  if (u === -1 && v === -1) return 6;
  if (u === 0 && v === -1) return 7;
  if (u === 1 && v === -1) return 8;
  return -1;
}

function isCenterSubcubeOfFace(sub, face) {
  if (face === 'FRONT' || face === 'BACK') return sub.x === 0 && sub.y === 0;
  if (face === 'LEFT' || face === 'RIGHT') return sub.y === 0 && sub.z === 0;
  if (face === 'TOP' || face === 'BOTTOM') return sub.x === 0 && sub.z === 0;
  return false;
}

// ── VOXEL CLASSIFICATION HELPER ──────────────────────────────────────────────
function isAmberVoxel(cx, cy, cz, lx, ly, lz, R = 6) {
  const isBorder = (a, b) => a === 0 || a === R-1 || b === 0 || b === R-1;

  if (cx === -1 && lx === 0 && isBorder(ly, lz)) return true;
  if (cx === 1  && lx === R-1 && isBorder(ly, lz)) return true;
  if (cy === -1 && ly === 0 && isBorder(lx, lz)) return true;
  if (cy === 1  && ly === R-1 && isBorder(lx, lz)) return true;
  if (cz === -1 && lz === 0 && isBorder(lx, ly)) return true;
  if (cz === 1  && lz === R-1 && isBorder(lx, ly)) return true;

  return false;
}

// ── SWARM DEBRIS PARTICLE TRAIL POOL ──────────────────────────────────────────
class SwarmDebris {
  constructor(parentGroup) {
    this.maxParticles = 3000;
    this.particles = [];
    this.activeIndex = 0;

    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);
    this.lifes = new Float32Array(this.maxParticles);
    this.sizes = new Float32Array(this.maxParticles);

    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        color: new THREE.Color(),
        life: 0.0,
        size: 0.0
      });
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute('aLife', new THREE.BufferAttribute(this.lifes, 1));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));

    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSize: { value: 36.0 }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aLife;
        attribute vec3 aColor;
        varying vec3 vColor;
        varying float vLife;
        void main() {
          vColor = aColor;
          vLife = aLife;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          
          gl_PointSize = (aSize * aLife) * (140.0 / -mvPosition.z);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vLife;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          
          float glow = pow(1.0 - d * 2.0, 2.0);
          gl_FragColor = vec4(vColor, glow * vLife * 0.90);
        }
      `
    });

    this.mesh = new THREE.Points(this.geometry, this.material);
    parentGroup.add(this.mesh);
  }

  spawn(pos, vel, color, size = 1.0) {
    const p = this.particles[this.activeIndex];
    p.pos.copy(pos);
    p.vel.copy(vel);
    p.color.copy(color);
    p.life = 1.0;
    p.size = size;

    this.activeIndex = (this.activeIndex + 1) % this.maxParticles;
  }

  update(dt) {
    const posAttr = this.geometry.attributes.position;
    const colorAttr = this.geometry.attributes.aColor;
    const lifeAttr = this.geometry.attributes.aLife;
    const sizeAttr = this.geometry.attributes.aSize;

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (p.life > 0.0) {
        p.pos.addScaledVector(p.vel, dt);
        p.life -= dt * 1.6; 
        if (p.life < 0) p.life = 0;

        posAttr.setXYZ(i, p.pos.x, p.pos.y, p.pos.z);
        colorAttr.setXYZ(i, p.color.r, p.color.g, p.color.b);
        lifeAttr.setX(i, p.life);
        sizeAttr.setX(i, p.size);
      } else {
        lifeAttr.setX(i, 0.0);
        sizeAttr.setX(i, 0.0);
      }
    }

    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    lifeAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  }
}

// ── CUBE SWARM ENGINE ────────────────────────────────────────────────────────
export class CubeSwarm {
  constructor() {
    this.group = new THREE.Group();
    this.cubeGroup = new THREE.Group();
    this.group.add(this.cubeGroup);

    this.currentState = 'INTEGRATED'; 
    this.stateMachine = new CubeStateMachine(this);
    this.physics = new CubePhysics();
    this.explosionEngine = new ExplosionEngine(this);
    this.voxelCloudManager = new VoxelCloudManager();
    this.skillsFormation = new SkillsFormationController();
    this.achievementFormation = new AchievementFormationController();
    this.achievementEnergySystem = new AchievementEnergySystem(this);
    this.projectFormation = new ProjectFormationController();
    this.projectCoreSystem = new ProjectCoreSystem(this);
    this.journeyFormation = new JourneyFormationController();
    this.creatorCoreSystem = new CreatorCoreSystem(this);
    this.gatewayFormation = new GatewayFormationController();
    this.communicationCoreSystem = new CommunicationCoreSystem(this);
    this.finaleFormation = new FinaleController();
    this._formationScrollProgress = 0.0;
    this._achievementScrollProgress = 0.0;
    this._projectScrollProgress = 0.0;
    this._aboutScrollProgress = 0.0;
    this._contactScrollProgress = 0.0;
    this._finaleScrollProgress = 0.0;

    this.levitationProgress = 0.0;
    this.restoreProgress = 0.0; 
    this.voxels = [];
    this.voxelSpacing = 0.138;

    // Phase 2: White-Hot Energy Core
    this.energyCoreGroup = new THREE.Group();
    this.group.add(this.energyCoreGroup);
    
    this.energyCoreLight = new THREE.PointLight('#e0ffff', 0.0, 15);
    this.energyCoreGroup.add(this.energyCoreLight);
    
    // Procedural radial gradient sprite for the core bloom
    const coreCanvas = document.createElement('canvas');
    coreCanvas.width = 128;
    coreCanvas.height = 128;
    const coreCtx = coreCanvas.getContext('2d');
    const coreGrad = coreCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    coreGrad.addColorStop(0.2, 'rgba(220, 255, 255, 0.8)');
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    coreCtx.fillStyle = coreGrad;
    coreCtx.fillRect(0, 0, 128, 128);
    const coreTex = new THREE.CanvasTexture(coreCanvas);
    const coreMat = new THREE.SpriteMaterial({ map: coreTex, color: '#e0ffff', transparent: true, blending: THREE.AdditiveBlending, opacity: 0.0, depthWrite: false });
    this.energyCoreSprite = new THREE.Sprite(coreMat);
    this.energyCoreSprite.scale.set(3, 3, 3);
    this.energyCoreGroup.add(this.energyCoreSprite);

    this.spacing = 1.06;
    this.targetSpacing = 1.06;

    // Operating System hovered/selected states
    this.hoveredFace = null;
    this.hoveredGridCoords = { u: 0, v: 0 };
    this.selectedFace = null;
    this.isFaceActive = false;
    this.targetGroupQuaternion = new THREE.Quaternion();

    // Clicked section unfolding state
    this.clickedFaceKey = null;
    this.clickedFaceProgress = 0.0;

    // Hovered skill logo state
    this.currentHoveredSkillLogo = null;
    this.hoveredSkillProgress = 0.0;

    // Physics & rotation parameters
    this.isDragging = false;
    this.isAnimating = false;
    this.rotationVelocity = new THREE.Vector2(0.012, 0.024);

    // Mouse tilt & awakening states
    this.targetMouseRotation = new THREE.Vector2(0, 0);
    this.currentMouseRotation = new THREE.Vector2(0, 0);
    this.dormant = true;
    this.dormantProgress = 0.0;
    this.centerPortalGlow = 0.5;
    this.orangeGlowProgress = 0.0;
    this.purpleGlowProgress = 0.0;
    this.blueGlowProgress = 0.0;

    // Voxel preview states
    this.previewProgress = 0.0;
    this.previewVoxels = [];

    this.stateColors = {
      INTEGRATED: '#ff6b00',
      SEPARATED: '#ffa500',
      TEXT_TITLE: '#ffffff',
      TEXT_SUBTITLE: '#ffffff',
      ICON_REACT: '#00ffd8',
      ICON_PYTHON: '#ffd43b',
      ICON_NODE: '#39c120',
      ICON_GIT: '#f05032',
      ICON_SQL: '#00bcff',
      ICON_ML: '#a855f7',
      SKILL_CONSTELLATION: '#00ffd8',
      PROJECT_SHELLSAGE: '#00ff66',
      PROJECT_RISKENGINE: '#ff3c00',
      PROJECT_VISUALIZER: '#00ffd8',
      ACHIEVEMENT_TEXT: '#ffaa00',
      ACHIEVEMENT_TROPHY: '#ffdf73',
      ACHIEVEMENT_MEDAL: '#ffdf73',
      ACHIEVEMENT_CERTIFICATE: '#ffdf73',
      ABOUT_TEXT: '#00E5FF',
      ABOUT_PERSON: '#00E5FF',
      ABOUT_DNA: '#8B5CF6',
      ABOUT_BRAIN: '#FFFFFF',
      SOURCE_TEXT: '#ffffff',
      SOURCE_SINGULARITY: '#ffdf73',
      FRACTURED: '#ff3c00',
      TEXT_THANKYOU: '#ffffff',
      TEXT_VISITING: '#ffffff',
      CONNECTION_ICONS: '#00ffd8',
      FADE_TO_BLACK: '#000000',
      REASSEMBLING: '#00ffd8'
    };

    this.init();
  }

  init() {
    // Swarm Materials - set base diffuse color to white so instanceColor controls it
    this.graphiteMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      metalness: 0.96,
      roughness: 0.12,
      envMapIntensity: 2.4
    });

    this.amberMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color('#ffffff'), // White base so instance color controls it
      emissiveIntensity: 2.0,
      metalness: 0.95,
      roughness: 0.10,
      envMapIntensity: 2.2
    });

    this.amberMaterial.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vInstanceColor;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         #ifdef USE_INSTANCING
           vInstanceColor = instanceColor;
         #else
           vInstanceColor = vec3(1.0);
         #endif`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vInstanceColor;`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         totalEmissiveRadiance *= vInstanceColor;`
      );
    };

    // Create face detector group and planes
    this.faceDetectorGroup = new THREE.Group();
    this.cubeGroup.add(this.faceDetectorGroup);

    const faceGeo = new THREE.PlaneGeometry(3.18, 3.18);
    const faceMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide });

    this.facePlanes = {};

    const facesConfig = [
      { name: 'FRONT', pos: new THREE.Vector3(0, 0, 1.59), rot: new THREE.Euler(0, 0, 0) },
      { name: 'BACK', pos: new THREE.Vector3(0, 0, -1.59), rot: new THREE.Euler(0, Math.PI, 0) },
      { name: 'LEFT', pos: new THREE.Vector3(-1.59, 0, 0), rot: new THREE.Euler(0, -Math.PI / 2, 0) },
      { name: 'RIGHT', pos: new THREE.Vector3(1.59, 0, 0), rot: new THREE.Euler(0, Math.PI / 2, 0) },
      { name: 'TOP', pos: new THREE.Vector3(0, 1.59, 0), rot: new THREE.Euler(-Math.PI / 2, 0, 0) },
      { name: 'BOTTOM', pos: new THREE.Vector3(0, -1.59, 0), rot: new THREE.Euler(Math.PI / 2, 0, 0) }
    ];

    facesConfig.forEach(f => {
      const mesh = new THREE.Mesh(faceGeo, faceMat);
      mesh.position.copy(f.pos);
      mesh.rotation.copy(f.rot);
      mesh.userData = { faceName: f.name };
      this.faceDetectorGroup.add(mesh);
      this.facePlanes[f.name] = mesh;
    });

    // Cache face textures
    this.faceTextures = {};
    const faces = ['FRONT', 'BACK', 'LEFT', 'RIGHT', 'TOP', 'BOTTOM'];
    faces.forEach(face => {
      const config = FACES_CONTENT[face];
      this.faceTextures[face] = [];
      
      // Center card (Index 0 in array)
      const centerTex = textureGenerator.createContentTexture(config.color, config.title, config.type);
      this.faceTextures[face].push(centerTex);
      
      // 8 surrounding cards
      config.items.forEach(item => {
        const itemTex = textureGenerator.createContentTexture(config.color, item.title, item.type);
        this.faceTextures[face].push(itemTex);
      });
    });

    // Create 8 rounded-box preview cards for surrounding slots
    this.previewCardGeometry = new RoundedBoxGeometry(0.9, 0.9, 0.03, 2, 0.01);
    this.previewCardMeshes = [];
    this.previewCardMaterials = [];

    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffffff'),
        transparent: true,
        opacity: 0.0,
        roughness: 0.12,
        metalness: 0.10,
        envMapIntensity: 2.5,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.previewCardGeometry, mat);
      mesh.visible = false;
      this.cubeGroup.add(mesh);
      this.previewCardMeshes.push(mesh);
      this.previewCardMaterials.push(mat);
    }

    // Create 3D center label mesh for dynamic navigation labels
    this.centerLabelGeometry = new THREE.PlaneGeometry(0.92, 0.32);
    this.centerLabelMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    this.centerLabelMesh = new THREE.Mesh(this.centerLabelGeometry, this.centerLabelMaterial);
    this.centerLabelMesh.visible = false;
    this.cubeGroup.add(this.centerLabelMesh);

    // Count instances for pre-allocation
    let graphiteCount = 0;
    let amberCount = 0;
    const R = 6;

    for (let cx = -1; cx <= 1; cx++) {
      for (let cy = -1; cy <= 1; cy++) {
        for (let cz = -1; cz <= 1; cz++) {
          for (let lx = 0; lx < R; lx++) {
            for (let ly = 0; ly < R; ly++) {
              for (let lz = 0; lz < R; lz++) {
                if (isAmberVoxel(cx, cy, cz, lx, ly, lz, R)) {
                  amberCount++;
                } else {
                  graphiteCount++;
                }
              }
            }
          }
        }
      }
    }

    // Allocate InstancedMeshes (scaled voxel geometry for 6x6x6 grid density)
    const geom = new RoundedBoxGeometry(0.11, 0.11, 0.11, 2, 0.012);

    this.graphiteMesh = new THREE.InstancedMesh(geom, this.graphiteMaterial, graphiteCount);
    this.graphiteMesh.castShadow = true;
    this.graphiteMesh.receiveShadow = true;
    this.cubeGroup.add(this.graphiteMesh);

    this.amberMesh = new THREE.InstancedMesh(geom, this.amberMaterial, amberCount);
    this.amberMesh.castShadow = true;
    this.amberMesh.receiveShadow = true;
    this.cubeGroup.add(this.amberMesh);

    // Instantiate project glass screen mesh
    this.projectScreenMaterial = new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.0,
      roughness: 0.12,
      metalness: 0.90,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const screenGeom = new THREE.PlaneGeometry(3.6, 3.6);
    this.projectScreen = new THREE.Mesh(screenGeom, this.projectScreenMaterial);
    this.projectScreen.position.set(0, 0, 0);
    this.cubeGroup.add(this.projectScreen);

    this.projectTextures = {
      PROJECT_SHELLSAGE: textureGenerator.createShellSageScreen(),
      PROJECT_RISKENGINE: textureGenerator.createRiskEngineScreen(),
      PROJECT_VISUALIZER: textureGenerator.createVisualizerScreen()
    };

    // Instantiate debris particle trail pool
    this.debris = new SwarmDebris(this.cubeGroup);

    // Constellation connecting lines (Hexagon + Cross star)
    const iconCenters = [
      new THREE.Vector3(4.5, 0.0, 0.0),      
      new THREE.Vector3(2.25, 3.9, 0.6),     
      new THREE.Vector3(-2.25, 3.9, -0.6),   
      new THREE.Vector3(-4.5, 0.0, 0.0),     
      new THREE.Vector3(-2.25, -3.9, 0.6),    
      new THREE.Vector3(2.25, -3.9, -0.6)     
    ];
    
    const lineGeom = new THREE.BufferGeometry();
    const linePositions = [];

    // Outer ring
    for (let i = 0; i < 6; i++) {
      const from = iconCenters[i];
      const to = iconCenters[(i + 1) % 6];
      linePositions.push(from.x, from.y, from.z);
      linePositions.push(to.x, to.y, to.z);
    }
    // Star connections
    for (let i = 0; i < 3; i++) {
      const from = iconCenters[i];
      const to = iconCenters[i + 3];
      linePositions.push(from.x, from.y, from.z);
      linePositions.push(to.x, to.y, to.z);
    }

    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    this.lineMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color('#00ffd8'), 
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });
    this.constellationLines = new THREE.LineSegments(lineGeom, this.lineMaterial);
    this.cubeGroup.add(this.constellationLines);

    // Initialize voxels
    let graphiteIdx = 0;
    let amberIdx = 0;

    for (let cx = -1; cx <= 1; cx++) {
      for (let cy = -1; cy <= 1; cy++) {
        for (let cz = -1; cz <= 1; cz++) {
          const subcubeCenter = new THREE.Vector3(cx, cy, cz);

          for (let lx = 0; lx < R; lx++) {
            for (let ly = 0; ly < R; ly++) {
              for (let lz = 0; lz < R; lz++) {
                const localOffset = new THREE.Vector3(
                  (lx - (R - 1) / 2) * this.voxelSpacing,
                  (ly - (R - 1) / 2) * this.voxelSpacing,
                  (lz - (R - 1) / 2) * this.voxelSpacing
                );

                const isAmber = isAmberVoxel(cx, cy, cz, lx, ly, lz, R);
                const pos = subcubeCenter.clone().multiplyScalar(this.spacing).add(localOffset);

                const voxel = {
                  isAmber,
                  meshIdx: isAmber ? amberIdx++ : graphiteIdx++,
                  pos: pos.clone(),
                  vel: new THREE.Vector3(),
                  acc: new THREE.Vector3(),
                  rot: new THREE.Vector3(),
                  rotVel: new THREE.Vector3(),
                  localOffset: localOffset.clone(),
                  subcubePos: subcubeCenter.clone(),
                  randomFactor: 0.6 + Math.random() * 0.8,
                  trailTimer: Math.floor(Math.random() * 4),
                  
                  // Target tracking
                  textTarget: new THREE.Vector3(),
                  isActiveText: false
                };

                this.voxels.push(voxel);

                const matrix = new THREE.Matrix4().setPosition(pos);
                if (isAmber) {
                  this.amberMesh.setMatrixAt(voxel.meshIdx, matrix);
                } else {
                  this.graphiteMesh.setMatrixAt(voxel.meshIdx, matrix);
                }
              }
            }
          }
        }
      }
    }

    // Precalculate target coordinates for all keyframes
    this.precalculateTargets();

    // Disable old 3D preview card meshes — replaced by 2D HTML glassmorphic hub
    this.previewCardMeshes.forEach(mesh => {
      mesh.visible = false;
    });
    this.centerLabelMesh.visible = false;

    // Set initial instance colors and classify voxels for the Connect stage (Keyframe 21)
    const defaultGraphiteColor = new THREE.Color('#111113');
    const defaultAmberColor = new THREE.Color('#00E5FF'); // Electric Blue seams
    for (let i = 0; i < graphiteCount; i++) {
      this.graphiteMesh.setColorAt(i, defaultGraphiteColor);
    }
    for (let i = 0; i < amberCount; i++) {
      this.amberMesh.setColorAt(i, defaultAmberColor);
    }
    this.graphiteMesh.instanceColor.needsUpdate = true;
    this.amberMesh.instanceColor.needsUpdate = true;

    this.voxels.forEach(v => {
      const connectX = v.targets[21].x;
      if (connectX < -1.8) v.connectGroup = 'GITHUB';
      else if (connectX < 0) v.connectGroup = 'LINKEDIN';
      else if (connectX < 1.8) v.connectGroup = 'RESUME';
      else v.connectGroup = 'EMAIL';
    });
  }

  // ── TYPOGRAPHY RENDERING ENGINE ─────────────────────────────────────────────
  getVoxelPositionsForText(text) {
    const points = [];
    const lines = text.split('\n');

    let maxLineLength = 0;
    lines.forEach(line => {
      maxLineLength = Math.max(maxLineLength, line.length);
    });

    const charWidth = 5;
    const charSpacing = 1;
    const lineSpacing = 3;
    const charStride = charWidth + charSpacing; 
    const lineStride = 7 + lineSpacing; 

    const totalWidthVoxels = maxLineLength * charStride - charSpacing;
    const maxTargetSpan = isMobile ? 8.0 : 12.0;
    const spacing = Math.min(0.24, maxTargetSpan / totalWidthVoxels);

    const totalHeightVoxels = lines.length * lineStride - lineSpacing;

    lines.forEach((line, lineIdx) => {
      const lineWidthVoxels = line.length * charStride - charSpacing;
      const xStart = -lineWidthVoxels / 2;

      // Center vertically
      const yPos = (totalHeightVoxels / 2 - (lineIdx * lineStride + 3.5)) * spacing;

      for (let c = 0; c < line.length; c++) {
        const char = line[c];
        const bitmap = FONT[char] || FONT[' '];
        const charXStart = xStart + c * charStride;

        for (let row = 0; row < 7; row++) {
          const rowStr = bitmap[row];
          for (let col = 0; col < 5; col++) {
            if (rowStr[col] === '#') {
              const xPos = (charXStart + col) * spacing;
              const zPos = 0; 
              points.push(new THREE.Vector3(xPos, yPos, zPos));
            }
          }
        }
      }
    });

    return points;
  }

  // ── MATH LINE DRAWING UTILITY ───────────────────────────────────────────────
  drawVoxelLine(p1, p2, count) {
    const linePoints = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      linePoints.push(new THREE.Vector3().lerpVectors(p1, p2, t));
    }
    return linePoints;
  }

  // ── PARAMETRIC ICON COORDINATES GENERATOR ───────────────────────────────────
  getIconPoints(iconName) {
    let points = [];
    const scale = isMobile ? 0.70 : 1.0;

    if (iconName === 'REACT') {
      // Denser nucleus: 18-point ring
      for (let i = 0; i < 18; i++) {
        const theta = (i / 18) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 0.5, Math.sin(theta) * 0.5, 0));
      }
      // Fill nucleus center
      for (let i = 0; i < 8; i++) {
        const theta = (i / 8) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 0.22, Math.sin(theta) * 0.22, 0));
      }
      // Three orbital ellipses, each with 48 points for crisp definition
      const major = 2.8, minor = 0.95;
      const angles = [0, Math.PI / 3, -Math.PI / 3];
      angles.forEach(angle => {
        for (let i = 0; i < 48; i++) {
          const theta = (i / 48) * Math.PI * 2;
          const p = new THREE.Vector3(Math.cos(theta) * major, Math.sin(theta) * minor, 0);
          p.applyAxisAngle(new THREE.Vector3(0, 0, 1), angle);
          points.push(p);
        }
      });
    }
    else if (iconName === 'PYTHON') {
      const spacing = 0.28;
      const size = pythonGrid.length;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (pythonGrid[r][c] === '#') {
            points.push(new THREE.Vector3(
              (c - size / 2) * spacing,
              (size / 2 - r) * spacing,
              (Math.random() - 0.5) * 0.08
            ));
          }
        }
      }
    }
    else if (iconName === 'NODE') {
      const radius = 2.4;
      const vertices = [];
      for (let i = 0; i < 6; i++) {
        const theta = (i / 6) * Math.PI * 2 + Math.PI / 6;
        vertices.push(new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, 0));
      }
      for (let i = 0; i < 6; i++) {
        points.push(...this.drawVoxelLine(vertices[i], vertices[(i + 1) % 6], 18));
      }
    }
    else if (iconName === 'GIT') {
      const radius = 2.1;
      const v0 = new THREE.Vector3(0, radius, 0);
      const v1 = new THREE.Vector3(radius, 0, 0);
      const v2 = new THREE.Vector3(0, -radius, 0);
      const v3 = new THREE.Vector3(-radius, 0, 0);

      points.push(...this.drawVoxelLine(v0, v1, 14));
      points.push(...this.drawVoxelLine(v1, v2, 14));
      points.push(...this.drawVoxelLine(v2, v3, 14));
      points.push(...this.drawVoxelLine(v3, v0, 14));

      const tStart = new THREE.Vector3(-0.15, -0.9, 0);
      const tEnd = new THREE.Vector3(-0.15, 0.9, 0);
      points.push(...this.drawVoxelLine(tStart, tEnd, 10));

      const bStart = new THREE.Vector3(-0.15, -0.2, 0);
      const bEnd = new THREE.Vector3(0.65, 0.65, 0);
      points.push(...this.drawVoxelLine(bStart, bEnd, 10));

      const nodes = [tStart, tEnd, bEnd];
      nodes.forEach(n => {
        for (let i = 0; i < 6; i++) {
          const theta = (i / 6) * Math.PI * 2;
          points.push(new THREE.Vector3(
            n.x + Math.cos(theta) * 0.20,
            n.y + Math.sin(theta) * 0.20,
            0
          ));
        }
      });
    }
    else if (iconName === 'SQL') {
      // Denser database cylinder — 3 rings + sides + grid lines
      const radius = 2.0;
      const heights = [1.4, 0.5, -0.5, -1.4];
      heights.forEach(y => {
        for (let i = 0; i < 36; i++) {
          const theta = (i / 36) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius * 0.45));
        }
      });
      // Side verticals
      for (let i = 0; i < 12; i++) {
        const theta = (i / 12) * Math.PI * 2;
        const cx = Math.cos(theta) * radius;
        const cz = Math.sin(theta) * radius * 0.45;
        points.push(...this.drawVoxelLine(new THREE.Vector3(cx, 1.4, cz), new THREE.Vector3(cx, -1.4, cz), 6));
      }
    }
    else if (iconName === 'ML') {
      const inputs = [
        new THREE.Vector3(-2.4, 1.3, 0),
        new THREE.Vector3(-2.4, 0.0, 0),
        new THREE.Vector3(-2.4, -1.3, 0)
      ];
      const hiddens = [
        new THREE.Vector3(0.0, 1.9, 0),
        new THREE.Vector3(0.0, 0.6, 0),
        new THREE.Vector3(0.0, -0.6, 0),
        new THREE.Vector3(0.0, -1.9, 0)
      ];
      const outputs = [
        new THREE.Vector3(2.4, 0.8, 0),
        new THREE.Vector3(2.4, -0.8, 0)
      ];

      inputs.forEach(inNode => {
        hiddens.forEach(hidNode => {
          points.push(...this.drawVoxelLine(inNode, hidNode, 4));
        });
      });
      hiddens.forEach(hidNode => {
        outputs.forEach(outNode => {
          points.push(...this.drawVoxelLine(hidNode, outNode, 4));
        });
      });

      const allNodes = [...inputs, ...hiddens, ...outputs];
      allNodes.forEach(n => {
        for (let i = 0; i < 5; i++) {
          const theta = (i / 5) * Math.PI * 2;
          points.push(new THREE.Vector3(
            n.x + Math.cos(theta) * 0.18,
            n.y + Math.sin(theta) * 0.18,
            0
          ));
        }
      });
    }
    else if (iconName === 'JAVA') {
      // 1. Cup base rings
      const heights = [-1.1, -0.6, 0.0, 0.5];
      const radii = [0.8, 1.0, 1.2, 1.3];
      heights.forEach((y, rIdx) => {
        const rad = radii[rIdx];
        for (let i = 0; i < 20; i++) {
          const theta = (i / 20) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad * 0.4));
        }
      });
      // 2. Handle
      for (let i = 0; i < 12; i++) {
        const theta = -Math.PI / 2 + (i / 12) * Math.PI;
        points.push(new THREE.Vector3(
          1.2 + Math.cos(theta) * 0.5,
          -0.3 + Math.sin(theta) * 0.5,
          0
        ));
      }
      // 3. Steam rising (3 wave lines)
      const steamX = [-0.5, 0.0, 0.5];
      steamX.forEach((sx, idx) => {
        for (let y = 0.8; y <= 2.2; y += 0.22) {
          const t = (y - 0.8) / 1.4;
          const xOffset = Math.sin(t * Math.PI * 2 + idx) * 0.18;
          points.push(new THREE.Vector3(sx + xOffset, y, (Math.random() - 0.5) * 0.1));
        }
      });
    }
    else if (iconName === 'TENSORFLOW') {
      // Tall left pillar
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.8, -1.6, 0), new THREE.Vector3(-0.8, 1.6, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.8, -1.6, 0.35), new THREE.Vector3(-0.8, 1.6, 0.35), 8));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.8, -1.6, -0.35), new THREE.Vector3(-0.8, 1.6, -0.35), 8));

      // Right pillar (shorter for F)
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.8, -1.6, 0), new THREE.Vector3(0.8, 0.6, 0), 9));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.8, -1.6, 0.35), new THREE.Vector3(0.8, 0.6, 0.35), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.8, -1.6, -0.35), new THREE.Vector3(0.8, 0.6, -0.35), 6));

      // Top connecting bar
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.6, 1.6, 0), new THREE.Vector3(1.6, 1.6, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.6, 1.6, 0.3), new THREE.Vector3(1.6, 1.6, 0.3), 8));

      // Middle bar (for F)
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, 0.4, 0), new THREE.Vector3(1.4, 0.4, 0), 7));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, 0.4, 0.2), new THREE.Vector3(1.4, 0.4, 0.2), 5));
    }
    else if (iconName === 'GITHUB') {
      // 1. Circle head
      const hr = 1.5;
      for (let i = 0; i < 48; i++) {
        const theta = (i / 48) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * hr, Math.sin(theta) * hr * 0.85, 0));
      }
      // 2. Left cat ear
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9, hr * 0.65, 0), new THREE.Vector3(-1.3, hr * 1.25, 0), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.3, hr * 1.25, 0), new THREE.Vector3(-0.4, hr * 0.85, 0), 6));

      // 3. Right cat ear
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.9, hr * 0.65, 0), new THREE.Vector3(1.3, hr * 1.25, 0), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(1.3, hr * 1.25, 0), new THREE.Vector3(0.4, hr * 0.85, 0), 6));

      // 4. Base neck and body/pedestal
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.6, -hr * 0.85, 0), new THREE.Vector3(-0.9, -2.0, 0), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.6, -hr * 0.85, 0), new THREE.Vector3(0.9, -2.0, 0), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9, -2.0, 0), new THREE.Vector3(0.9, -2.0, 0), 10));
    }
    else if (iconName === 'DOCKER') {
      // 1. Whale body curve
      for (let x = -2.1; x <= 1.9; x += 0.2) {
        const yBase = -0.7 + Math.cos(x * 0.7) * 0.35;
        const yTop = 0.0 + Math.sin((x + 0.5) * 0.75) * 0.3;
        points.push(new THREE.Vector3(x, yBase, 0));
        if (x > -1.7 && x < 1.3) {
          points.push(new THREE.Vector3(x, yTop, 0));
        }
      }
      // Tail curving up
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.1, -0.65, 0), new THREE.Vector3(-2.5, 0.6, 0), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, 0.6, 0), new THREE.Vector3(-2.2, 0.9, 0), 3));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, 0.6, 0), new THREE.Vector3(-2.8, 0.8, 0), 3));

      // 2. Stacked container boxes
      // Box 1: X = -0.8 to -0.2
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.8, 0.15, 0), new THREE.Vector3(-0.8, 0.65, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.2, 0.15, 0), new THREE.Vector3(-0.2, 0.65, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.8, 0.65, 0), new THREE.Vector3(-0.2, 0.65, 0), 4));
      // Box 2: X = 0.0 to 0.6
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, 0.15, 0), new THREE.Vector3(0.0, 0.65, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.6, 0.15, 0), new THREE.Vector3(0.6, 0.65, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, 0.65, 0), new THREE.Vector3(0.6, 0.65, 0), 4));
      // Box 3: X = -0.4 to 0.2
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.4, 0.65, 0), new THREE.Vector3(-0.4, 1.15, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.2, 0.65, 0), new THREE.Vector3(0.2, 1.15, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.4, 1.15, 0), new THREE.Vector3(0.2, 1.15, 0), 4));
    }
    else if (iconName === 'PYTORCH') {
      // PyTorch flame
      for (let i = 0; i < 36; i++) {
        const theta = (i / 36) * Math.PI * 2;
        const x = Math.sin(theta) * 1.3 - (1.0 - Math.sin(theta * 0.5)) * 0.45;
        const y = Math.cos(theta) * 1.7 + (theta < Math.PI ? 0.3 : -0.2);
        points.push(new THREE.Vector3(x, y, 0));
      }
      for (let i = 0; i < 20; i++) {
        const theta = (i / 20) * Math.PI * 2;
        const x = 0.2 + Math.sin(theta) * 0.6;
        const y = -0.2 + Math.cos(theta) * 0.8;
        points.push(new THREE.Vector3(x, y, 0.15));
      }
    } else {
      // Fallback shape: a beautiful 3D double-pyramid / octahedron core
      const v0 = new THREE.Vector3(0, 1.8, 0);
      const v1 = new THREE.Vector3(0, -1.8, 0);
      const v2 = new THREE.Vector3(1.4, 0, 1.4);
      const v3 = new THREE.Vector3(-1.4, 0, 1.4);
      const v4 = new THREE.Vector3(-1.4, 0, -1.4);
      const v5 = new THREE.Vector3(1.4, 0, -1.4);

      points.push(...this.drawVoxelLine(v0, v2, 12));
      points.push(...this.drawVoxelLine(v0, v3, 12));
      points.push(...this.drawVoxelLine(v0, v4, 12));
      points.push(...this.drawVoxelLine(v0, v5, 12));

      points.push(...this.drawVoxelLine(v1, v2, 12));
      points.push(...this.drawVoxelLine(v1, v3, 12));
      points.push(...this.drawVoxelLine(v1, v4, 12));
      points.push(...this.drawVoxelLine(v1, v5, 12));

      points.push(...this.drawVoxelLine(v2, v3, 10));
      points.push(...this.drawVoxelLine(v3, v4, 10));
      points.push(...this.drawVoxelLine(v4, v5, 10));
      points.push(...this.drawVoxelLine(v5, v2, 10));
    }

    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    return points;
  }

  setupIconTargets(iconName) {
    const points = this.getIconPoints(iconName);
    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive backdrop: wider shell so they blend with ambient cube field
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 7.0 + Math.random() * 9.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);

        v.rotVel.set(
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4
        );
      }
    });
  }

  // ── LIGHTBULB VOXEL FORMATION ENGINE ──────────────────────────────────────────
  setupLightbulbTargets() {
    let points = [];
    const scale = 2.3; // 2.3x larger than normal shapes

    // 1. Bulb glass part (pear shape)
    const bulbY = 0.5; // shift up slightly
    const bulbR = 1.35;
    for (let lat = 0; lat < 22; lat++) {
      const phi = (lat / 22) * Math.PI; // 0 to PI
      const yL = Math.cos(phi) * bulbR;
      const rP = Math.sin(phi) * bulbR;
      
      // Pear shape taper for bottom half (yL < 0)
      let taper = 1.0;
      if (yL < 0) {
        const t = -yL / bulbR;
        taper = 1.0 - t * 0.45;
      }
      
      const rA = rP * taper;
      const count = Math.max(8, Math.round(rA * 20));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        points.push(new THREE.Vector3(
          Math.cos(theta) * rA,
          bulbY + yL,
          Math.sin(theta) * rA
        ));
      }
    }

    // 2. Base (y from -0.9 to -1.9)
    for (let y = -0.9; y >= -1.9; y -= 0.15) {
      const ridge = 0.68 + 0.04 * Math.sin(y * 16.0);
      const count = 18;
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        points.push(new THREE.Vector3(
          Math.cos(theta) * ridge,
          y,
          Math.sin(theta) * ridge
        ));
      }
    }

    // 3. Contact tip at bottom
    for (let y = -1.95; y >= -2.25; y -= 0.08) {
      const r = 0.65 * (1.0 - ((-1.95 - y) / 0.3));
      const count = Math.max(4, Math.round(r * 12));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        points.push(new THREE.Vector3(
          Math.cos(theta) * r,
          y,
          Math.sin(theta) * r
        ));
      }
    }

    // 4. Filament inside the bulb (grows and arches)
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.25, -0.9, 0), new THREE.Vector3(-0.25, 0.2, 0), 10));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.25, -0.9, 0), new THREE.Vector3(0.25, 0.2, 0), 10));
    
    // Filament arch loop at the top
    for (let t = 0; t <= 1.0; t += 0.05) {
      const angle = Math.PI + t * Math.PI; // arch
      points.push(new THREE.Vector3(
        Math.cos(angle) * 0.25,
        0.2 + Math.sin(angle) * 0.25,
        0
      ));
    }

    // Apply scale multiplier 2.3
    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive backdrop scatter
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 8.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        v.textTarget.z -= 3.0; // push background back

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── TYPOGRAPHY TARGET MAPPER ────────────────────────────────────────────────
  setupTextTargets(text) {
    const points = this.getVoxelPositionsForText(text);
    const M = points.length;

    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive backdrop shell positions
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 5.5 + Math.random() * 6.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── PROJECT VOXEL FRAME SETUP ENGINE ──────────────────────────────────────────
  setupProjectTargets(project) {
    let points = [];
    const scale = isMobile ? 0.70 : 1.0;

    if (project === 'PROJECT_SHELLSAGE') {
      // 1. Screen bezel (outer frame of 4.4 x 4.4, thickness 0.1)
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, 2.2, 0), new THREE.Vector3(2.2, 2.2, 0), 20));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, -2.2, 0), new THREE.Vector3(2.2, -2.2, 0), 20));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, -2.2, 0), new THREE.Vector3(-2.2, 2.2, 0), 20));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.2, -2.2, 0), new THREE.Vector3(2.2, 2.2, 0), 20));

      // Extra corner brackets for terminal bracket aesthetic
      // Top-left
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, 2.2, 0.2), new THREE.Vector3(-2.5, 2.5, 0.2), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, 2.5, 0.2), new THREE.Vector3(-2.2, 2.5, 0.2), 6));
      // Top-right
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.5, 2.2, 0.2), new THREE.Vector3(2.5, 2.5, 0.2), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.5, 2.5, 0.2), new THREE.Vector3(2.2, 2.5, 0.2), 6));
      // Bottom-left
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, -2.2, 0.2), new THREE.Vector3(-2.5, -2.5, 0.2), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.5, -2.5, 0.2), new THREE.Vector3(-2.2, -2.5, 0.2), 6));
      // Bottom-right
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.5, -2.2, 0.2), new THREE.Vector3(2.5, -2.5, 0.2), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.5, -2.5, 0.2), new THREE.Vector3(2.2, -2.5, 0.2), 6));

      // 2. Terminal prompt `>_` floating on front left
      const offset = new THREE.Vector3(-3.2, 2.8, 0.5);
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.4, 0.3, 0).add(offset), new THREE.Vector3(0.1, 0, 0).add(offset), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.1, 0, 0).add(offset), new THREE.Vector3(-0.4, -0.3, 0).add(offset), 6));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.3, -0.3, 0).add(offset), new THREE.Vector3(0.8, -0.3, 0).add(offset), 6));
    }
    else if (project === 'PROJECT_RISKENGINE') {
      // 1. Shield chassis shape
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, 2.2, 0), new THREE.Vector3(2.2, 2.2, 0), 20));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, 2.2, 0), new THREE.Vector3(-2.2, 0.0, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.2, 2.2, 0), new THREE.Vector3(2.2, 0.0, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.2, 0.0, 0), new THREE.Vector3(0.0, -2.7, 0), 16));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.2, 0.0, 0), new THREE.Vector3(0.0, -2.7, 0), 16));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, 1.8, -0.1), new THREE.Vector3(1.8, 1.8, -0.1), 16));

      // 2. Flanking vertical bar charts
      // Left bar 1
      points.push(...this.drawVoxelLine(new THREE.Vector3(-3.2, -1.8, 0.3), new THREE.Vector3(-3.2, 1.2, 0.3), 16));
      // Left bar 2
      points.push(...this.drawVoxelLine(new THREE.Vector3(-2.8, -1.8, 0.3), new THREE.Vector3(-2.8, 0.2, 0.3), 12));
      // Right bar 1
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.8, -1.8, 0.3), new THREE.Vector3(2.8, 0.8, 0.3), 14));
      // Right bar 2
      points.push(...this.drawVoxelLine(new THREE.Vector3(3.2, -1.8, 0.3), new THREE.Vector3(3.2, -0.5, 0.3), 8));
    }
    else if (project === 'PROJECT_VISUALIZER') {
      // 1. Complex 3D network node bezel
      const nodes = [
        new THREE.Vector3(-2.4, 2.4, 0.6),
        new THREE.Vector3(2.4, 2.4, 0.6),
        new THREE.Vector3(2.4, -2.4, 0.6),
        new THREE.Vector3(-2.4, -2.4, 0.6),
        new THREE.Vector3(0.0, 3.2, -0.6),
        new THREE.Vector3(3.2, 0.0, -0.6),
        new THREE.Vector3(0.0, -3.2, -0.6),
        new THREE.Vector3(-3.2, 0.0, -0.6)
      ];

      // Outer square
      points.push(...this.drawVoxelLine(nodes[0], nodes[1], 15));
      points.push(...this.drawVoxelLine(nodes[1], nodes[2], 15));
      points.push(...this.drawVoxelLine(nodes[2], nodes[3], 15));
      points.push(...this.drawVoxelLine(nodes[3], nodes[0], 15));

      // Side connections
      points.push(...this.drawVoxelLine(nodes[0], nodes[4], 12));
      points.push(...this.drawVoxelLine(nodes[1], nodes[4], 12));
      points.push(...this.drawVoxelLine(nodes[1], nodes[5], 12));
      points.push(...this.drawVoxelLine(nodes[2], nodes[5], 12));
      points.push(...this.drawVoxelLine(nodes[2], nodes[6], 12));
      points.push(...this.drawVoxelLine(nodes[3], nodes[6], 12));
      points.push(...this.drawVoxelLine(nodes[3], nodes[7], 12));
      points.push(...this.drawVoxelLine(nodes[0], nodes[7], 12));

      // Back ring
      points.push(...this.drawVoxelLine(nodes[4], nodes[5], 12));
      points.push(...this.drawVoxelLine(nodes[5], nodes[6], 12));
      points.push(...this.drawVoxelLine(nodes[6], nodes[7], 12));
      points.push(...this.drawVoxelLine(nodes[7], nodes[4], 12));

      // mini nodes orbits
      nodes.forEach(n => {
        for (let i = 0; i < 4; i++) {
          const theta = (i / 4) * Math.PI * 2;
          points.push(new THREE.Vector3(
            n.x + Math.cos(theta) * 0.22,
            n.y + Math.sin(theta) * 0.22,
            n.z
          ));
        }
      });
    }

    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive background cloud
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 6.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        
        // Push background voxels backward to not clutter screen
        v.textTarget.z -= 2.0;

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── ACHIEVEMENT VOXEL FORMATION ENGINE ─────────────────────────────────────────
  setupAchievementTargets(type) {
    let points = [];
    const scale = isMobile ? 0.70 : 1.0;

    if (type === 'ACHIEVEMENT_TROPHY') {
      // 1. Base ring: flat circle (Radius = 1.6, Y = -1.6)
      for (let i = 0; i < 20; i++) {
        const theta = (i / 20) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 1.6, -1.6, Math.sin(theta) * 1.6));
      }
      // 2. Obelisk tall pillar: Y from -1.6 to 1.6, at X,Z offsets: (+-0.4, +-0.4)
      const offsets = [
        [-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]
      ];
      offsets.forEach(([ox, oz]) => {
        points.push(...this.drawVoxelLine(new THREE.Vector3(ox, -1.6, oz), new THREE.Vector3(ox, 1.6, oz), 12));
      });
      // 3. Horizontal accent rings
      for (let i = 0; i < 16; i++) {
        const theta = (i / 16) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 0.65, 0.0, Math.sin(theta) * 0.65));
        points.push(new THREE.Vector3(Math.cos(theta) * 0.65, 0.8, Math.sin(theta) * 0.65));
      }
      // 4. Glowing crystal pyramid tip
      offsets.forEach(([ox, oz]) => {
        points.push(...this.drawVoxelLine(new THREE.Vector3(ox, 1.6, oz), new THREE.Vector3(0, 2.3, 0), 4));
      });
      // 5. Orbiting halo ring tilted at 45 degrees
      for (let i = 0; i < 24; i++) {
        const theta = (i / 24) * Math.PI * 2;
        const p = new THREE.Vector3(Math.cos(theta) * 1.8, 0.2, Math.sin(theta) * 1.8);
        p.applyAxisAngle(new THREE.Vector3(1, 0, 1).normalize(), Math.PI / 4);
        points.push(p);
      }
    }
    else if (type === 'ACHIEVEMENT_CERTIFICATE') {
      // Data Grid Tablet/Scroll: Flat tilted holographic screen
      // 1. Border frame: X from -1.8 to 1.8, Y from -1.3 to 1.3, Z = 0
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, 1.3, 0), new THREE.Vector3(1.8, 1.3, 0), 16));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, -1.3, 0), new THREE.Vector3(1.8, -1.3, 0), 16));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, -1.3, 0), new THREE.Vector3(-1.8, 1.3, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(1.8, -1.3, 0), new THREE.Vector3(1.8, 1.3, 0), 12));

      // 2. Inner grid lines
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.2, -1.3, 0), new THREE.Vector3(-1.2, 1.3, 0), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, -1.3, 0), new THREE.Vector3(0.0, 1.3, 0), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(1.2, -1.3, 0), new THREE.Vector3(1.2, 1.3, 0), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, -0.6, 0), new THREE.Vector3(1.8, -0.6, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.8, 0.6, 0), new THREE.Vector3(1.8, 0.6, 0), 12));

      // 3. Floating emblem/crest in center (hovering slightly off screen Z=0.25)
      for (let i = 0; i < 16; i++) {
        const theta = (i / 16) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 0.45, Math.sin(theta) * 0.45, 0.25));
      }
    }
    else if (type === 'ACHIEVEMENT_MEDAL') {
      // Octahedral Core with Orbital Tracks
      // 1. 6 vertices of octahedron
      const vertices = [
        new THREE.Vector3(0, 0, 0.9), new THREE.Vector3(0, 0, -0.9),
        new THREE.Vector3(0.9, 0, 0), new THREE.Vector3(-0.9, 0, 0),
        new THREE.Vector3(0, 0.9, 0), new THREE.Vector3(0, -0.9, 0)
      ];
      // 2. Connecting lines for octahedron (12 edges)
      const edges = [
        [4, 2], [4, 3], [4, 0], [4, 1], // top to sides
        [5, 2], [5, 3], [5, 0], [5, 1], // bottom to sides
        [0, 2], [2, 1], [1, 3], [3, 0]  // middle ring
      ];
      edges.forEach(([a, b]) => {
        points.push(...this.drawVoxelLine(vertices[a], vertices[b], 4));
      });

      // 3. Inner nested core: tiny sphere
      for (let i = 0; i < 12; i++) {
        const theta = (i / 12) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * 0.28, 0, Math.sin(theta) * 0.28));
      }

      // 4. Orbital circular tracks (Radius = 1.8, tilted)
      for (let i = 0; i < 20; i++) {
        const theta = (i / 20) * Math.PI * 2;
        const p1 = new THREE.Vector3(Math.cos(theta) * 1.8, Math.sin(theta) * 1.8, 0);
        p1.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 6);
        points.push(p1);

        const p2 = new THREE.Vector3(Math.cos(theta) * 1.8, Math.sin(theta) * 1.8, 0);
        p2.applyAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 6);
        points.push(p2);
      }
    }

    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive background cloud
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 6.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        v.textTarget.z -= 2.0;

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── ABOUT ME VOXEL FORMATION ENGINE ────────────────────────────────────────────
  setupAboutTargets(type) {
    let points = [];
    const scale = isMobile ? 0.70 : 1.0;

    if (type === 'ABOUT_PERSON') {
      // Stylized premium voxel portrait / neural face silhouette
      // 1. Shoulder base (Y = -1.6 to -0.9, curved)
      for (let x = -1.8; x <= 1.8; x += 0.22) {
        const yOffset = -0.9 - (Math.abs(x) * 0.4);
        points.push(...this.drawVoxelLine(new THREE.Vector3(x, -1.8, 0), new THREE.Vector3(x, yOffset, 0), 4));
        points.push(...this.drawVoxelLine(new THREE.Vector3(x, -1.8, 0.2), new THREE.Vector3(x, yOffset, 0.2), 3));
        points.push(...this.drawVoxelLine(new THREE.Vector3(x, -1.8, -0.2), new THREE.Vector3(x, yOffset, -0.2), 3));
      }
      
      // 2. Neck (Y from -0.9 to -0.3, X = -0.3 to 0.3)
      for (let y = -0.9; y <= -0.3; y += 0.15) {
        points.push(new THREE.Vector3(-0.25, y, 0));
        points.push(new THREE.Vector3(0.0, y, 0));
        points.push(new THREE.Vector3(0.25, y, 0));
        points.push(new THREE.Vector3(0.0, y, 0.2));
        points.push(new THREE.Vector3(0.0, y, -0.2));
      }
      
      // 3. Head Silhouette (Y from -0.3 to 1.6)
      const headCenter = new THREE.Vector3(0, 0.6, 0);
      const headRadius = 1.0;
      // Draw outer head circle
      for (let i = 0; i < 40; i++) {
        const theta = (i / 40) * Math.PI * 2;
        const x = Math.cos(theta) * headRadius;
        const y = 0.6 + Math.sin(theta) * headRadius * 1.15;
        points.push(new THREE.Vector3(x, y, 0));
        points.push(new THREE.Vector3(x * 0.9, y, 0.25));
        points.push(new THREE.Vector3(x * 0.9, y, -0.25));
      }
      
      // Hair overlay (Y from 1.0 to 1.8)
      for (let x = -1.1; x <= 1.1; x += 0.2) {
        const yHair = 1.3 - (x * x) * 0.35 + Math.random() * 0.15;
        points.push(...this.drawVoxelLine(new THREE.Vector3(x, 0.9, -0.3), new THREE.Vector3(x, yHair, -0.3), 3));
        points.push(...this.drawVoxelLine(new THREE.Vector3(x, 0.9, 0.3), new THREE.Vector3(x, yHair, 0.3), 3));
      }
      
      // 4. Glowing internal neural network grid (representing cognitive embeddings)
      const neuralNodes = [
        new THREE.Vector3(-0.4, 0.8, 0.15),
        new THREE.Vector3(0.4, 0.8, -0.15),
        new THREE.Vector3(-0.3, 0.3, -0.1),
        new THREE.Vector3(0.3, 0.3, 0.1),
        new THREE.Vector3(0.0, 1.1, 0.0),
        new THREE.Vector3(0.0, 0.5, 0.0)
      ];
      
      // Connect these nodes
      const connections = [
        [0, 1], [0, 2], [1, 3], [2, 3], [4, 0], [4, 1], [5, 2], [5, 3], [4, 5]
      ];
      connections.forEach(([a, b]) => {
        points.push(...this.drawVoxelLine(neuralNodes[a], neuralNodes[b], 5));
      });
      
      // Node endpoints
      neuralNodes.forEach(node => {
        for (let i = 0; i < 4; i++) {
          const theta = (i / 4) * Math.PI * 2;
          points.push(new THREE.Vector3(
            node.x + Math.cos(theta) * 0.14,
            node.y + Math.sin(theta) * 0.14,
            node.z
          ));
        }
      });
    }
    else if (type === 'ABOUT_DNA') {
      // DNA Double Helix wrapping vertically (y from -2.6 to 2.6)
      const r = 1.3;
      const numSteps = 45;
      for (let i = 0; i < numSteps; i++) {
        const t = (i / numSteps) * Math.PI * 4.5;
        const y = -2.6 + (i / numSteps) * 5.2;

        const p1 = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
        const p2 = new THREE.Vector3(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);

        points.push(p1);
        points.push(p2);

        if (i % 3 === 0) {
          points.push(...this.drawVoxelLine(p1, p2, 6));
        }
      }
    }
    else if (type === 'ABOUT_BRAIN') {
      // 3D Brain shape with longitudinal fissure (x=0)
      const a = 1.6;
      const b = 1.3;
      const c = 1.3;

      for (let lat = 0; lat < 18; lat++) {
        const phi = (lat / 18) * Math.PI;
        for (let lon = 0; lon < 24; lon++) {
          const theta = (lon / 24) * Math.PI * 2;

          const perturbation = 1.0 + 0.12 * Math.sin(8 * theta) * Math.cos(8 * phi);
          const x = a * Math.sin(phi) * Math.cos(theta) * perturbation;
          const y = b * Math.sin(phi) * Math.sin(theta) * perturbation;
          const z = c * Math.cos(phi) * perturbation;

          if (Math.abs(x) > 0.14) {
            points.push(new THREE.Vector3(x, y + 0.3, z));
          }
        }
      }

      // Cerebellum
      for (let lat = 0; lat < 8; lat++) {
        const phi = (lat / 8) * Math.PI;
        for (let lon = 0; lon < 10; lon++) {
          const theta = (lon / 10) * Math.PI * 2;
          const x = 0.8 * Math.sin(phi) * Math.cos(theta);
          const y = -1.1 + 0.45 * Math.sin(phi) * Math.sin(theta);
          const z = -0.7 + 0.55 * Math.cos(phi);
          points.push(new THREE.Vector3(x, y, z));
        }
      }

      // Brainstem
      points.push(...this.drawVoxelLine(new THREE.Vector3(0, -1.0, -0.6), new THREE.Vector3(0, -2.4, -0.6), 8));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.15, -1.0, -0.6), new THREE.Vector3(-0.15, -2.4, -0.6), 8));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.15, -1.0, -0.6), new THREE.Vector3(0.15, -2.4, -0.6), 8));
    }

    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive background cloud
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 6.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        v.textTarget.z -= 2.0;

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── CONNECTION ICONS SETUP ───────────────────────────────────────────────────
  setupConnectionTargets() {
    let points = [];
    const scale = (isMobile ? 0.70 : 1.0) * 1.3;

    // 1. GitHub Logo (around x = -2.7) - refined Octocat
    const ghCenter = new THREE.Vector3(-2.7, 0, 0);
    // Head: ellipsoid
    for (let y = -0.35; y <= 0.35; y += 0.1) {
      const rY = 0.55 * Math.sqrt(1 - (y * y) / 0.1225);
      const count = Math.max(6, Math.round(rY * 18));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * rY * 1.25, y, Math.sin(theta) * rY * 0.5).add(ghCenter));
      }
    }
    // Ears
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.35, 0.3, 0).add(ghCenter), new THREE.Vector3(-0.55, 0.65, 0).add(ghCenter), 5));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.15, 0.3, 0).add(ghCenter), new THREE.Vector3(-0.55, 0.65, 0).add(ghCenter), 5));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.35, 0.3, 0).add(ghCenter), new THREE.Vector3(0.55, 0.65, 0).add(ghCenter), 5));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.15, 0.3, 0).add(ghCenter), new THREE.Vector3(0.55, 0.65, 0).add(ghCenter), 5));
    // Whiskers
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.45, 0.08, 0.05).add(ghCenter), new THREE.Vector3(-0.85, 0.16, 0.05).add(ghCenter), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.45, 0.0, 0.05).add(ghCenter), new THREE.Vector3(-0.9, 0.0, 0.05).add(ghCenter), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.45, -0.08, 0.05).add(ghCenter), new THREE.Vector3(-0.85, -0.16, 0.05).add(ghCenter), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.45, 0.08, 0.05).add(ghCenter), new THREE.Vector3(0.85, 0.16, 0.05).add(ghCenter), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.45, 0.0, 0.05).add(ghCenter), new THREE.Vector3(0.9, 0.0, 0.05).add(ghCenter), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.45, -0.08, 0.05).add(ghCenter), new THREE.Vector3(0.85, -0.16, 0.05).add(ghCenter), 4));
    // Torso base
    for (let y = -0.35; y >= -0.85; y -= 0.12) {
      const r = 0.4 * (1.0 - ((-0.35 - y) / 1.1));
      const count = Math.max(4, Math.round(r * 15));
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).add(ghCenter));
      }
    }

    // 2. LinkedIn Logo (around x = -0.9)
    const liCenter = new THREE.Vector3(-0.9, 0, 0);
    // Frame box
    const zPlanes = [-0.1, 0.1];
    zPlanes.forEach(z => {
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.65, 0.65, z), new THREE.Vector3(-0.9 + 0.65, 0.65, z), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.65, -0.65, z), new THREE.Vector3(-0.9 + 0.65, -0.65, z), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.65, -0.65, z), new THREE.Vector3(-0.9 - 0.65, 0.65, z), 10));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 + 0.65, -0.65, z), new THREE.Vector3(-0.9 + 0.65, 0.65, z), 10));
    });
    // 'i'
    points.push(new THREE.Vector3(-0.9 - 0.28, 0.3, 0));
    points.push(new THREE.Vector3(-0.9 - 0.28, 0.2, 0));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.28, 0.05, 0), new THREE.Vector3(-0.9 - 0.28, -0.38, 0), 5));
    // 'n'
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.02, 0.05, 0), new THREE.Vector3(-0.9 - 0.02, -0.38, 0), 5));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 - 0.02, 0.05, 0), new THREE.Vector3(-0.9 + 0.12, 0.18, 0), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 + 0.12, 0.18, 0), new THREE.Vector3(-0.9 + 0.25, 0.05, 0), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(-0.9 + 0.25, 0.05, 0), new THREE.Vector3(-0.9 + 0.25, -0.38, 0), 5));

    // 3. Resume Icon (around x = 0.9)
    const resCenter = new THREE.Vector3(0.9, 0, 0);
    // Outer border sheet
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.6, 0.75, 0), new THREE.Vector3(0.9 + 0.3, 0.75, 0), 8));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.6, -0.75, 0), new THREE.Vector3(0.9 + 0.6, -0.75, 0), 10));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.6, -0.75, 0), new THREE.Vector3(0.9 - 0.6, 0.75, 0), 12));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 + 0.6, -0.75, 0), new THREE.Vector3(0.9 + 0.6, 0.45, 0), 10));
    // Dog ear fold
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 + 0.3, 0.75, 0), new THREE.Vector3(0.9 + 0.6, 0.45, 0), 5));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 + 0.3, 0.75, 0), new THREE.Vector3(0.9 + 0.3, 0.45, 0), 4));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 + 0.3, 0.45, 0), new THREE.Vector3(0.9 + 0.6, 0.45, 0), 4));
    // Text lines
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.35, 0.15, 0.05), new THREE.Vector3(0.9 + 0.35, 0.15, 0.05), 8));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.35, -0.1, 0.05), new THREE.Vector3(0.9 + 0.35, -0.1, 0.05), 8));
    points.push(...this.drawVoxelLine(new THREE.Vector3(0.9 - 0.35, -0.35, 0.05), new THREE.Vector3(0.9 + 0.1, -0.35, 0.05), 6));

    // 4. Email Icon (around x = 2.7)
    const emCenter = new THREE.Vector3(2.7, 0, 0);
    // Envelope frame
    zPlanes.forEach(z => {
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 - 0.75, 0.5, z), new THREE.Vector3(2.7 + 0.75, 0.5, z), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 - 0.75, -0.5, z), new THREE.Vector3(2.7 + 0.75, -0.5, z), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 - 0.75, -0.5, z), new THREE.Vector3(2.7 - 0.75, 0.5, z), 8));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 + 0.75, -0.5, z), new THREE.Vector3(2.7 + 0.75, 0.5, z), 8));
    });
    // Flap V
    points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 - 0.75, 0.5, 0.05), new THREE.Vector3(2.7, -0.1, 0.05), 8));
    points.push(...this.drawVoxelLine(new THREE.Vector3(2.7 + 0.75, 0.5, 0.05), new THREE.Vector3(2.7, -0.1, 0.05), 8));

    // Scale
    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive backdrop shell positions
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 6.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        v.textTarget.z -= 2.0;

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  // ── RETURN TO SOURCE SINGULARITY SETUP ─────────────────────────────────────────
  setupSingularityTargets() {
    this.voxels.forEach(v => {
      v.isActiveText = true; // pull all voxels to central core

      const r = Math.pow(Math.random(), 0.33) * 0.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      v.textTarget.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      v.rotVel.set(
        (Math.random() - 0.5) * 0.12,
        (Math.random() - 0.5) * 0.12,
        (Math.random() - 0.5) * 0.12
      );
    });
  }

  // ── EXPERIENCE VOXEL FORMATION ENGINE ──────────────────────────────────────────
  setupExperienceTargets(type) {
    let points = [];
    const scale = isMobile ? 0.70 : 1.0;

    if (type === 'EXPERIENCE_WORK') {
      // Draw a Briefcase
      // 1. Base rectangle outline (width 4.0, height 2.6, depth 0.6)
      const w = 2.0, h = 1.3, d = 0.3;
      const zPlanes = [-d, d];
      zPlanes.forEach(z => {
        points.push(...this.drawVoxelLine(new THREE.Vector3(-w, h, z), new THREE.Vector3(w, h, z), 12));
        points.push(...this.drawVoxelLine(new THREE.Vector3(-w, -h, z), new THREE.Vector3(w, -h, z), 12));
        points.push(...this.drawVoxelLine(new THREE.Vector3(-w, -h, z), new THREE.Vector3(-w, h, z), 10));
        points.push(...this.drawVoxelLine(new THREE.Vector3(w, -h, z), new THREE.Vector3(w, h, z), 10));
      });
      // 2. Handle at the top (arch from X=-0.6 to X=0.6, Y=1.3 to Y=1.75)
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.6, h, 0), new THREE.Vector3(-0.6, h + 0.45, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.6, h, 0), new THREE.Vector3(0.6, h + 0.45, 0), 4));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.6, h + 0.45, 0), new THREE.Vector3(0.6, h + 0.45, 0), 6));
      // 3. Two clasps/locks (squares at X=-0.9, Y=0.7 and X=0.9, Y=0.7)
      const locksX = [-0.9, 0.9];
      locksX.forEach(lx => {
        points.push(new THREE.Vector3(lx, 0.7, 0.33));
        points.push(new THREE.Vector3(lx - 0.15, 0.7, 0.33));
        points.push(new THREE.Vector3(lx + 0.15, 0.7, 0.33));
        points.push(new THREE.Vector3(lx, 0.55, 0.33));
      });
      // 4. Horizontal seam line
      points.push(...this.drawVoxelLine(new THREE.Vector3(-w, 0.4, 0.31), new THREE.Vector3(w, 0.4, 0.31), 12));
    }
    else if (type === 'EXPERIENCE_TIMELINE') {
      // Draw a Growth Chart / Timeline
      // 1. Axis lines (horizontal at Y = -1.3, vertical at X = -1.9)
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.9, -1.3, 0), new THREE.Vector3(2.1, -1.3, 0), 16));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.9, -1.3, 0), new THREE.Vector3(-1.9, 1.8, 0), 14));
      
      // 2. Ascending bars (spaced horizontally, increasing in height)
      // Bar 1: X = -1.2, height 0.8
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.2, -1.3, 0), new THREE.Vector3(-1.2, -0.5, 0), 5));
      points.push(...this.drawVoxelLine(new THREE.Vector3(-1.0, -1.3, 0), new THREE.Vector3(-1.0, -0.5, 0), 5));
      // Bar 2: X = -0.2, height 1.4
      points.push(...this.drawVoxelLine(new THREE.Vector3(-0.2, -1.3, 0), new THREE.Vector3(-0.2, 0.1, 0), 7));
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.0, -1.3, 0), new THREE.Vector3(0.0, 0.1, 0), 7));
      // Bar 3: X = 0.8, height 2.0
      points.push(...this.drawVoxelLine(new THREE.Vector3(0.8, -1.3, 0), new THREE.Vector3(0.8, 0.7, 0), 9));
      points.push(...this.drawVoxelLine(new THREE.Vector3(1.0, -1.3, 0), new THREE.Vector3(1.0, 0.7, 0), 9));
      // Bar 4: X = 1.8, height 2.6
      points.push(...this.drawVoxelLine(new THREE.Vector3(1.8, -1.3, 0), new THREE.Vector3(1.8, 1.3, 0), 12));
      points.push(...this.drawVoxelLine(new THREE.Vector3(2.0, -1.3, 0), new THREE.Vector3(2.0, 1.3, 0), 12));

      // 3. Arrow curving up and right
      const arrowPoints = [
        new THREE.Vector3(-1.7, -1.0, 0.2),
        new THREE.Vector3(-0.8, -0.3, 0.2),
        new THREE.Vector3(0.2, 0.4, 0.2),
        new THREE.Vector3(1.2, 1.1, 0.2),
        new THREE.Vector3(2.2, 1.7, 0.2)
      ];
      for (let k = 0; k < arrowPoints.length - 1; k++) {
        points.push(...this.drawVoxelLine(arrowPoints[k], arrowPoints[k+1], 6));
      }
      // Arrowhead at the end
      const end = arrowPoints[arrowPoints.length - 1];
      points.push(...this.drawVoxelLine(end, new THREE.Vector3(1.8, 1.7, 0.2), 3));
      points.push(...this.drawVoxelLine(end, new THREE.Vector3(2.2, 1.3, 0.2), 3));
    }

    points.forEach(p => {
      p.multiplyScalar(scale);
    });

    const M = points.length;
    const ambers = this.voxels.filter(v => v.isAmber);
    const graphites = this.voxels.filter(v => !v.isAmber);

    this.voxels.forEach(v => {
      v.isActiveText = false;
    });

    for (let i = 0; i < M; i++) {
      let v;
      if (i < ambers.length) {
        v = ambers[i];
      } else {
        v = graphites[i - ambers.length];
      }

      if (v) {
        v.textTarget.copy(points[i]);
        v.isActiveText = true;
      }
    }

    // Inactive backdrop shell positions
    this.voxels.forEach(v => {
      if (!v.isActiveText) {
        const r = 6.0 + Math.random() * 8.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        v.textTarget.setFromSphericalCoords(r, phi, theta);
        v.textTarget.z -= 2.0;

        v.rotVel.set(
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05,
          (Math.random() - 0.5) * 1.05
        );
      }
    });
  }

  triggerGoldenBurst() {
    audio.playSparkle();
    const burstCount = 180;
    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const pitch = Math.acos(Math.random() * 2 - 1);
      const speed = 3.0 + Math.random() * 5.0;

      const vel = new THREE.Vector3().setFromSphericalCoords(speed, pitch, angle);
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 1.05,
        (Math.random() - 0.5) * 1.05,
        (Math.random() - 0.5) * 1.05
      );
      const color = new THREE.Color().setHSL(0.11 + Math.random() * 0.04, 0.95, 0.62); // Golden HSL
      const size = 1.0 + Math.random() * 1.6;
      this.debris.spawn(pos, vel, color, size);
    }
  }

  precalculateTargets() {
    const keyframesCount = 28;
    this.voxels.forEach(v => {
      v.targets = new Array(keyframesCount);
      v.isActiveKeyframe = new Array(keyframesCount);
    });

    // --- Keyframe 0: RUBIK_CUBE (Integrated) ---
    this.voxels.forEach(v => {
      const pos = v.subcubePos.clone().multiplyScalar(1.06).add(v.localOffset);
      v.targets[0] = pos;
      v.isActiveKeyframe[0] = true;
    });

    // --- Keyframes 1 to 27: Base initialization with separated cube ---
    this.voxels.forEach(v => {
      const pos = v.subcubePos.clone().multiplyScalar(2.2).add(v.localOffset);
      for (let kf = 1; kf < keyframesCount; kf++) {
        v.targets[kf] = pos.clone();
        v.isActiveKeyframe[kf] = true;
      }
    });

    // --- Overwrite with custom shapes ---
    const isMobile = window.innerWidth < 768;

    // Skills
    const skillsPts = this.skillsFormation ? this.skillsFormation.getWrenchPoints(isMobile) : [];
    // Achievements
    const achPts = this.achievementFormation ? this.achievementFormation.getTrophyPoints(isMobile) : [];
    // Projects
    const projPts = this.projectFormation ? this.projectFormation.getLightbulbPoints(isMobile) : [];
    // About / Creator
    const aboutPts = this.journeyFormation ? this.journeyFormation.getJourneyPoints(isMobile) : [];
    // Contact / Gateway
    const gatewayPts = this.gatewayFormation ? this.gatewayFormation.getGatewayPoints(isMobile) : [];
    // Finale
    const finaleThankPts = this.finaleFormation ? this.finaleFormation.getThankYouPoints(this, isMobile) : [];
    const finaleHeartPts = this.finaleFormation ? this.finaleFormation.getHeartPoints(isMobile) : [];

    this.voxels.forEach((v, idx) => {
      // Keyframes 4-6: Projects (Lightbulb)
      for (let kf = 4; kf <= 6; kf++) {
        if (projPts && projPts.length > 0) {
          v.targets[kf] = projPts[idx % projPts.length].clone();
        }
      }

      // Keyframes 7-11: Skills (Wrench & Hammer)
      for (let kf = 7; kf <= 11; kf++) {
        if (skillsPts && skillsPts.length > 0) {
          v.targets[kf] = skillsPts[idx % skillsPts.length].clone();
        }
      }

      // Keyframes 12-14: Achievements (Trophy)
      for (let kf = 12; kf <= 14; kf++) {
        if (achPts && achPts.length > 0) {
          v.targets[kf] = achPts[idx % achPts.length].clone();
        }
      }

      // Keyframes 15-17: About (Silhouette)
      for (let kf = 15; kf <= 17; kf++) {
        if (aboutPts && aboutPts.length > 0) {
          v.targets[kf] = aboutPts[idx % aboutPts.length].clone();
        }
      }

      // Keyframe 21: Contact (Gateway)
      if (gatewayPts && gatewayPts.length > 0) {
        v.targets[21] = gatewayPts[idx % gatewayPts.length].clone();
      }

      // Keyframes 22-24: Finale Thank You text
      for (let kf = 22; kf <= 24; kf++) {
        if (finaleThankPts && finaleThankPts.length > 0) {
          v.targets[kf] = finaleThankPts[idx % finaleThankPts.length].clone();
        }
      }
      // Keyframes 25-27: Finale Heart shape
      for (let kf = 25; kf <= 27; kf++) {
        if (finaleHeartPts && finaleHeartPts.length > 0) {
          v.targets[kf] = finaleHeartPts[idx % finaleHeartPts.length].clone();
        }
      }
    });

    // --- Apply vertical Y-offsets to each keyframe target ---
    const kfYOffsets = [
      0, 0, 0, 0,              // 0-3: Hero (Y = 0)
      -16, -16, -16,           // 4-6: Projects (Y = -16)
      -32, -32, -32, -32, -32, // 7-11: Skills (Y = -32)
      -48, -48, -48,           // 12-14: Achievements (Y = -48)
      -64, -64, -64,           // 15-17: About (Y = -64)
      -80, -80, -80,           // 18-20: Experience (Y = -80)
      -96,                     // 21: Contact (Y = -96)
      -112, -112, -112, -112, -112, -112 // 22-27: Finale (Y = -112)
    ];

    this.voxels.forEach(v => {
      for (let kf = 0; kf < keyframesCount; kf++) {
        if (v.targets[kf]) {
          v.targets[kf].y += kfYOffsets[kf];
        }
      }
    });
  }

  getVoxelTarget(v, idx, kfIdx, time) {
    let target = null;
    if (kfIdx >= 7 && kfIdx <= 11 && this.skillsFormation) {
      target = this.skillsFormation.getVoxelTarget(v, idx, time);
    } else if (kfIdx >= 12 && kfIdx <= 14 && this.achievementFormation) {
      target = this.achievementFormation.getVoxelTarget(v, idx, time);
    } else if (kfIdx >= 4 && kfIdx <= 6 && this.projectFormation) {
      target = this.projectFormation.getVoxelTarget(v, idx, time);
    } else if (kfIdx >= 15 && kfIdx <= 17 && this.journeyFormation) {
      target = this.journeyFormation.getVoxelTarget(v, idx, time);
    } else if (kfIdx === 21 && this.gatewayFormation) {
      target = this.gatewayFormation.getVoxelTarget(v, idx, time);
    } else if (kfIdx >= 22 && kfIdx <= 27 && this.finaleFormation) {
      target = this.finaleFormation.getVoxelTarget(v, idx, time, this);
    }

    if (target) {
      const kfYOffsets = [
        0, 0, 0, 0,              // 0-3: Hero (Y = 0)
        -16, -16, -16,           // 4-6: Projects (Y = -16)
        -32, -32, -32, -32, -32, // 7-11: Skills (Y = -32)
        -48, -48, -48,           // 12-14: Achievements (Y = -48)
        -64, -64, -64,           // 15-17: About (Y = -64)
        -80, -80, -80,           // 18-20: Experience (Y = -80)
        -96,                     // 21: Contact (Y = -96)
        -112, -112, -112, -112, -112, -112 // 22-27: Finale (Y = -112)
      ];
      const result = target.clone();
      result.y += kfYOffsets[kfIdx];
      return result;
    }
    return v.targets[kfIdx];
  }

  update(time, deltaTime, scrollProgress = 0, scrollSpeed = 0) {
    // 1. Update State Machine
    if (this.stateMachine) {
      this.stateMachine.update(deltaTime);
    }

    // 2. Animate levitation progress if active (strictly scroll-driven when scroll progress is mapped)
    if (scrollProgress < 0.15) {
      if (scrollProgress >= 0.09 && scrollProgress < 0.12) {
        this.levitationProgress = (scrollProgress - 0.09) / 0.03;
      } else if (scrollProgress >= 0.12) {
        this.levitationProgress = 1.0;
      } else {
        this.levitationProgress = 0.0;
      }
    } else {
      this.levitationProgress = 0.0;
    }

    // 3. Process voxel update
    this.updateScroll(scrollProgress, deltaTime, scrollSpeed, time);
  }

  updateScroll(scrollProgress, deltaTime, scrollSpeed, time) {
    const fracturePreStates = [
      CUBE_STATES.INTEGRATED,
      CUBE_STATES.DESTABILIZING,
      CUBE_STATES.CRACKING,
      CUBE_STATES.LEVITATING,
      CUBE_STATES.TIME_SUSPENSION
    ];
    const isFractureSequence = fracturePreStates.includes(this.stateMachine?.state)
      || this.stateMachine?.state === CUBE_STATES.EXPLODING
      || this.stateMachine?.state === CUBE_STATES.VOXEL_CLOUD;

    if (isFractureSequence) {
      this.currentState = this.stateMachine.state;
    }

    if (this.currentState === CUBE_STATES.VOXEL_CLOUD) {
      if (this.voxelCloudManager) {
        this.voxelCloudManager.update(this.voxels, deltaTime, time);
      }

      // Update energy system if active
      if (this.achievementEnergySystem) {
        this.achievementEnergySystem.update(deltaTime);
      }
      if (this.projectCoreSystem) {
        this.projectCoreSystem.update(deltaTime);
      }
      if (this.creatorCoreSystem) {
        this.creatorCoreSystem.update(deltaTime);
      }

      // Smoothly slerp parent cubeGroup to identity so symbols face the camera perfectly
      const identityQuat = new THREE.Quaternion();
      this.cubeGroup.quaternion.slerp(identityQuat, 1.0 - Math.exp(-3.5 * deltaTime));

      const isMobile = window.innerWidth < 768;
      const scale = isMobile ? 0.7 : 1.0;

      // ── Phase 4: Wrench Formation ──
      if (this.skillsFormation && this._formationScrollProgress !== undefined) {
        this.skillsFormation.update(this.voxels, this._formationScrollProgress, time, deltaTime);
        this.skillsFormation.getWrenchPoints(isMobile);
      }

      // ── Phase 5: Trophy Formation ──
      if (this.achievementFormation && this._achievementScrollProgress !== undefined) {
        this.achievementFormation.update(this.voxels, this._achievementScrollProgress, time, deltaTime);
        this.achievementFormation.getTrophyPoints(isMobile);
      }

      // ── Phase 6: Lightbulb Formation ──
      if (this.projectFormation && this._projectScrollProgress !== undefined) {
        this.projectFormation.update(this.voxels, this._projectScrollProgress, time, deltaTime);
        this.projectFormation.getLightbulbPoints(isMobile);
      }

      // ── Phase 7: Human Silhouette Formation ──
      if (this.journeyFormation && this._aboutScrollProgress !== undefined) {
        this.journeyFormation.update(this.voxels, this._aboutScrollProgress, time, deltaTime);
        this.journeyFormation.getJourneyPoints(isMobile);
      }

      // ── Phase 8: Quantum Gateway Formation ──
      if (this.gatewayFormation && this._contactScrollProgress !== undefined) {
        this.gatewayFormation.update(this.voxels, this._contactScrollProgress, time, deltaTime);
        this.gatewayFormation.getGatewayPoints(isMobile);
      }
      if (this.communicationCoreSystem) {
        this.communicationCoreSystem.update(deltaTime);
      }

      // ── Phase 9: Finale Formation ──
      if (this.finaleFormation && this._finaleScrollProgress !== undefined) {
        this.finaleFormation.update(this.voxels, this._finaleScrollProgress, time, deltaTime, this);
        this.finaleFormation.getThankYouPoints(this, isMobile);
        this.finaleFormation.getHeartPoints(isMobile);
      }

      const sfm = this.skillsFormation;
      const fp  = sfm ? sfm.formationProgress * (1.0 - (sfm.dissolvingProgress || 0)) : 0;
      const isDissolving = sfm && sfm.dissolvingProgress > 0.001;

      const afm = this.achievementFormation;
      const afp = afm ? afm.formationProgress * (1.0 - (afm.dissolvingProgress || 0)) : 0;
      const isAchDissolving = afm && afm.dissolvingProgress > 0.001;

      const pfm = this.projectFormation;
      const pfp = pfm ? pfm.formationProgress * (1.0 - (pfm.dissolvingProgress || 0)) : 0;
      const isProjDissolving = pfm && pfm.dissolvingProgress > 0.001;

      const cfm = this.journeyFormation;
      const cfp = cfm ? cfm.formationProgress * (1.0 - (cfm.dissolvingProgress || 0)) : 0;
      const isCrDissolving = cfm && cfm.dissolvingProgress > 0.001;

      const gfm = this.gatewayFormation;
      const gfp = gfm ? gfm.formationProgress * (1.0 - (gfm.dissolvingProgress || 0)) : 0;
      const isGtDissolving = gfm && gfm.dissolvingProgress > 0.001;

      const fnm = this.finaleFormation;
      const fnp = fnm ? fnm.progress : 0;

      this.voxels.forEach((v, idx) => {
        // ── Positions & Rotations ──
        if (sfm && fp > 0.001 && sfm.wrenchPoints && sfm.wrenchPoints.length > 0) {
          const targetPos = sfm.getVoxelTarget(v, idx, time);
          const snap = fp ;
          //> 0.98 ? 1.0 : fp
          v.pos.lerp(targetPos, snap * deltaTime * 3.5);

          if (fp > 0.60 && !isDissolving) {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);
          }
        } else if (afm && afp > 0.001 && afm.trophyPoints && afm.trophyPoints.length > 0) {
          const targetPos = afm.getVoxelTarget(v, idx, time);
          
          // Apply energy system pulse displacement
          let finalTarget = targetPos.clone();
          if (this.achievementEnergySystem) {
            const pulseIntensity = this.achievementEnergySystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const corePos = new THREE.Vector3(0, 0.8 * scale, 0);
              const dir = finalTarget.clone().sub(corePos).normalize();
              finalTarget.addScaledVector(dir, pulseIntensity * 0.45 * scale);
            }
          }

          const snap = afp > 0.98 ? 1.0 : afp;
          v.pos.lerp(finalTarget, snap * deltaTime * 6.5);

          if (afp > 0.60 && !isAchDissolving) {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);
          }
        } else if (pfm && pfp > 0.001 && pfm.lightbulbPoints && pfm.lightbulbPoints.length > 0) {
          const targetPos = pfm.getVoxelTarget(v, idx, time);
          
          // Apply project core system pulse displacement
          let finalTarget = targetPos.clone();
          if (this.projectCoreSystem) {
            const pulseIntensity = this.projectCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const corePos = new THREE.Vector3(0, 0.4 * scale, 0);
              const dir = finalTarget.clone().sub(corePos).normalize();
              finalTarget.addScaledVector(dir, pulseIntensity * 0.45 * scale);
            }
          }

          const snap = pfp > 0.98 ? 1.0 : pfp;
          v.pos.lerp(finalTarget, snap * deltaTime * 6.5);

          if (pfp > 0.60 && !isProjDissolving) {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);
          }
        } else if (cfm && cfp > 0.001 && cfm.journeyPoints && cfm.journeyPoints.length > 0) {
          const targetPos = cfm.getVoxelTarget(v, idx, time);
          
          // Apply chest core system pulse displacement
          let finalTarget = targetPos.clone();
          if (this.creatorCoreSystem) {
            const pulseIntensity = this.creatorCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const corePos = new THREE.Vector3(0, 0.5 * scale, 0);
              const dir = finalTarget.clone().sub(corePos).normalize();
              finalTarget.addScaledVector(dir, pulseIntensity * 0.38 * scale);
            }
          }

          const snap = cfp > 0.98 ? 1.0 : cfp;
          v.pos.lerp(finalTarget, snap * deltaTime * 6.5);

          if (cfp > 0.60 && !isCrDissolving) {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);
          }
        } else if (gfm && gfp > 0.001 && gfm.gatewayPoints && gfm.gatewayPoints.length > 0) {
          const targetPos = gfm.getVoxelTarget(v, idx, time);
          
          // Apply communication core system pulse displacement
          let finalTarget = targetPos.clone();
          if (this.communicationCoreSystem) {
            const pulseIntensity = this.communicationCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const corePos = new THREE.Vector3(0, 0, 0);
              const dir = finalTarget.clone().sub(corePos).normalize();
              finalTarget.addScaledVector(dir, pulseIntensity * 0.45 * scale);
            }
          }

          const snap = gfp > 0.98 ? 1.0 : gfp;
          v.pos.lerp(finalTarget, snap * deltaTime * 6.5);

          if (gfp > 0.60 && !isGtDissolving) {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);
          }
        } else if (fnm && fnp > 0.001) {
          const targetPos = fnm.getVoxelTarget(v, idx, time, this, isMobile);
          const snap = fnp > 0.98 ? 1.0 : 0.85;
          v.pos.lerp(targetPos, snap * deltaTime * 6.5);

          if (fnm.state !== 'TEXT') {
            v.rot.x = THREE.MathUtils.lerp(v.rot.x, 0, deltaTime * 5.0);
            v.rot.y = THREE.MathUtils.lerp(v.rot.y, 0, deltaTime * 5.0);
            v.rot.z = THREE.MathUtils.lerp(v.rot.z, 0, deltaTime * 5.0);

            if (fnm.state === 'REASSEMBLING' && fnm.progress > 0.98) {
              v.rot.set(0, 0, 0);
              v.pos.x = Math.round(v.pos.x * 1000) / 1000;
              v.pos.y = Math.round(v.pos.y * 1000) / 1000;
              v.pos.z = Math.round(v.pos.z * 1000) / 1000;
            }
          }
        }

        // Cloud motion already handled once at the top of updateScroll()

        // ── Colour & Emissives ──
        let col;
        if (sfm && fp > 0.001) {
          col = sfm.getSeamColor(idx, time);
          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(0.7, fp * 1.0));
        } else if (afm && afp > 0.001) {
          col = afm.getVoxelColor(idx, time, v);

          // Apply pulse gold color highlight
          if (this.achievementEnergySystem) {
            const pulseIntensity = this.achievementEnergySystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const goldColor = new THREE.Color('#FFD166');
              col.lerp(goldColor, pulseIntensity);
              col.multiplyScalar(1.0 + pulseIntensity * 1.2);
            }
          }

          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(1, afp * 1.4));
        } else if (pfm && pfp > 0.001) {
          col = pfm.getVoxelColor(idx, time, v);

          // Apply project pulse white-blue highlight
          if (this.projectCoreSystem) {
            const pulseIntensity = this.projectCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const pulseCol = new THREE.Color('#B794FF').lerp(new THREE.Color('#E9DDFF'), 0.4);
              col.lerp(pulseCol, pulseIntensity * 0.95);
              col.multiplyScalar(1.0 + pulseIntensity * 1.5);
            }
          }

          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(1, pfp * 1.4));
        } else if (cfm && cfp > 0.001) {
          col = cfm.getVoxelColor(idx, time, v);

          // Apply chest core pulse white-blue highlight
          if (this.creatorCoreSystem) {
            const pulseIntensity = this.creatorCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const pulseCol = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#00E5FF'), 0.50);
              col.lerp(pulseCol, pulseIntensity * 0.90);
              col.multiplyScalar(1.0 + pulseIntensity * 3.2);
            }
          }

          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(1, cfp * 1.4));
        } else if (gfm && gfp > 0.001) {
          col = gfm.getVoxelColor(idx, time, v);

          // Apply communication core pulse cyan-white highlight
          if (this.communicationCoreSystem) {
            const pulseIntensity = this.communicationCoreSystem.getPulseIntensity(v, idx);
            if (pulseIntensity > 0.01) {
              const pulseCol = new THREE.Color('#00E5FF').lerp(new THREE.Color('#8B5CF6'), 0.70);
              col.lerp(pulseCol, pulseIntensity * 0.95);
              col.multiplyScalar(1.0 + pulseIntensity * 3.4);
            }
          }

          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(1, gfp * 1.4));
        } else if (fnm && fnp > 0.001) {
          col = fnm.getVoxelColor(idx, time, v, this);
          const cloudCol = this.voxelCloudManager.getVoxelColor(v, idx, time);
          col = cloudCol.clone().lerp(col, Math.min(1, fnp * 1.4));
        } else {
          col = this.voxelCloudManager.getVoxelColor(v, idx, time);

          // Apply recognition pulse if in achievements pre-formation phase
          if (afm && afm.state === 'PULSING') {
            const pulseIntensity = afm.getRecognitionPulseIntensity(v, idx, time);
            if (pulseIntensity > 0.01) {
              const goldColor = new THREE.Color('#FFD166');
              col.lerp(goldColor, pulseIntensity * 0.85);
              col.multiplyScalar(1.0 + pulseIntensity * 2.8);
            }
          }

          // Apply projects innovation signal pre-formation sweep
          if (pfm && pfm.state === 'PULSING') {
            const pulseIntensity = pfm.getInnovationSignalIntensity(v, idx, time);
            if (pulseIntensity > 0.01) {
              const waveCol = new THREE.Color('#00E5FF').lerp(new THREE.Color('#8B5CF6'), 0.45);
              col.lerp(waveCol, pulseIntensity * 0.85);
              col.multiplyScalar(1.0 + pulseIntensity * 2.5);
            }
          }

          // Apply creator identity signal pre-formation sweep
          if (cfm && cfm.state === 'PULSING') {
            const pulseIntensity = cfm.getIdentitySignalIntensity(v, idx, time);
            if (pulseIntensity > 0.01) {
              const waveCol = new THREE.Color('#8B5CF6').lerp(new THREE.Color('#00E5FF'), 0.35);
              col.lerp(waveCol, pulseIntensity * 0.82);
              col.multiplyScalar(1.0 + pulseIntensity * 2.4);
            }
          }

          // Apply gateway connection signal pre-formation sweep
          if (gfm && gfm.state === 'PULSING') {
            const pulseIntensity = gfm.getConnectionSignalIntensity(v, idx, time);
            if (pulseIntensity > 0.01) {
              const waveCol = new THREE.Color('#00E5FF').lerp(new THREE.Color('#8B5CF6'), 0.40);
              col.lerp(waveCol, pulseIntensity * 0.85);
              col.multiplyScalar(1.0 + pulseIntensity * 2.4);
            }
          }
        }

        if (sfm && sfm.activationProgress > 0.01 && fp > 0.85) {
          col.multiplyScalar(1.0 + sfm.getEdgeGlow(time) * 0.35);
        }

        if (v.isAmber) {
          this.amberMesh.setColorAt(v.meshIdx, col);
        } else {
          this.graphiteMesh.setColorAt(v.meshIdx, col);
        }

        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(v.rot.x, v.rot.y, v.rot.z));
        const s = new THREE.Vector3(1.0, 1.0, 1.0);
        const matrix = new THREE.Matrix4().compose(v.pos, q, s);

        if (v.isAmber) {
          this.amberMesh.setMatrixAt(v.meshIdx, matrix);
        } else {
          this.graphiteMesh.setMatrixAt(v.meshIdx, matrix);
        }
      });

      this.debris.update(deltaTime);

      this.amberMesh.instanceMatrix.needsUpdate = true;
      this.graphiteMesh.instanceMatrix.needsUpdate = true;
      this.amberMesh.instanceColor.needsUpdate = true;
      this.graphiteMesh.instanceColor.needsUpdate = true;
      return;
    }

    const isPhysicsState = (this.currentState === CUBE_STATES.EXPLODING || this.currentState === CUBE_STATES.VOXEL_CLOUD);
    const isReassembling = (this.currentState === CUBE_STATES.REASSEMBLING);

    if (isPhysicsState) {
      // 1. Physics integration
      this.physics.update(this.voxels, deltaTime, this.currentState, time);

      // 2. Update instanced mesh matrices and colors
      const explosionCenter = new THREE.Vector3(0, 0, 0);
      this.voxels.forEach((v, idx) => {
        let col;
        if (this.currentState === CUBE_STATES.EXPLODING) {
          const dist = v.pos.distanceTo(explosionCenter);
          const t = THREE.MathUtils.clamp(dist / 4.5, 0, 1);
          col = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#00E5FF'), t * 0.65);
          col.lerp(new THREE.Color('#8B5CF6'), t * t);
          if (!v.isAmber) col.multiplyScalar(0.35);
          col.multiplyScalar(3.5 + Math.sin(time * 18 + idx) * 0.8);
        } else {
          col = v.isAmber ? new THREE.Color(COLOR_THEME.primary) : new THREE.Color(COLOR_THEME.graphite);
          col.multiplyScalar(0.75 + Math.sin(time + idx * 0.1) * 0.15);
        }

        if (v.isAmber) {
          this.amberMesh.setColorAt(v.meshIdx, col);
        } else {
          this.graphiteMesh.setColorAt(v.meshIdx, col);
        }

        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(v.rot.x, v.rot.y, v.rot.z));
        const s = new THREE.Vector3(1.0, 1.0, 1.0);
        const matrix = new THREE.Matrix4().compose(v.pos, q, s);

        if (v.isAmber) {
          this.amberMesh.setMatrixAt(v.meshIdx, matrix);
        } else {
          this.graphiteMesh.setMatrixAt(v.meshIdx, matrix);
        }
      });

      this.debris.update(deltaTime);

      this.amberMesh.instanceMatrix.needsUpdate = true;
      this.graphiteMesh.instanceMatrix.needsUpdate = true;
      this.amberMesh.instanceColor.needsUpdate = true;
      this.graphiteMesh.instanceColor.needsUpdate = true;
      return;
    }


    if (isReassembling) {
      // Lerp back to base targets
      this.voxels.forEach((v, idx) => {
        if (v.posAtReassemblyStart) {
          v.pos.lerpVectors(v.posAtReassemblyStart, v.targets[0], this.restoreProgress);
          v.rot.lerp(new THREE.Vector3(0, 0, 0), this.restoreProgress);
        }

        const col = v.isAmber ? new THREE.Color(COLOR_THEME.primary) : new THREE.Color(COLOR_THEME.graphite);
        const reassembleGlow = 1.0 + (1.0 - this.restoreProgress) * 2.5;
        col.multiplyScalar(reassembleGlow);

        if (v.isAmber) {
          this.amberMesh.setColorAt(v.meshIdx, col);
        } else {
          this.graphiteMesh.setColorAt(v.meshIdx, col);
        }

        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(v.rot.x, v.rot.y, v.rot.z));
        const s = new THREE.Vector3(1.0, 1.0, 1.0);
        const matrix = new THREE.Matrix4().compose(v.pos, q, s);

        if (v.isAmber) {
          this.amberMesh.setMatrixAt(v.meshIdx, matrix);
        } else {
          this.graphiteMesh.setMatrixAt(v.meshIdx, matrix);
        }
      });

      this.debris.update(deltaTime);

      this.amberMesh.instanceMatrix.needsUpdate = true;
      this.graphiteMesh.instanceMatrix.needsUpdate = true;
      this.amberMesh.instanceColor.needsUpdate = true;
      this.graphiteMesh.instanceColor.needsUpdate = true;
      return;
    }

    // Cracking random sparks trigger
    if (this.currentState === 'CRACKING' && Math.random() < 0.28) {
      const ambers = this.voxels.filter(v => v.isAmber);
      if (ambers.length > 0) {
        const vRand = ambers[Math.floor(Math.random() * ambers.length)];
        const normal = faceNormals[Object.keys(faceNormals)[Math.floor(Math.random() * 6)]];
        this.explosionEngine.triggerReactorSparks(vRand.pos, normal, COLOR_THEME.primary);
      }
    }

    const keyframesCount = 28;
    const segmentCount = keyframesCount - 1; // 27
    const useIntegratedShape = (scrollProgress < 0.15);
    const clampedProgress = useIntegratedShape ? 0 : Math.max(0, Math.min(1, scrollProgress));
    const closestIdx = useIntegratedShape ? 0 : Math.max(0, Math.min(27, Math.round(clampedProgress * 27)));

    // 1. Hover/Scroll Alignment Rotation & Auto Spin Update
    const sectionFace = getActiveFaceForScroll(closestIdx);
    const activeFace = this.clickedFaceKey || (clampedProgress < 0.01 ? this.hoveredFace : sectionFace);

    if (activeFace) {
      const targetEuler = faceRotations[activeFace];
      this.targetGroupQuaternion.setFromEuler(targetEuler);
      this.cubeGroup.quaternion.slerp(this.targetGroupQuaternion, 1.0 - Math.exp(-7.0 * deltaTime));
      this.rotationVelocity.set(0, 0);
    } else if (!this.isDragging) {
      this.rotationVelocity.x *= 0.985;
      this.rotationVelocity.y *= 0.985;

      // Continuous slow rotation around X, Y, Z axes of cubeGroup
      let rx = (this.rotationVelocity.y + 0.0006) * (this.dormant ? 0.0 : this.dormantProgress);
      let ry = (this.rotationVelocity.x + 0.0018) * (this.dormant ? 0.0 : this.dormantProgress);
      let rz = 0.0003 * (this.dormant ? 0.0 : this.dormantProgress);

      this.cubeGroup.rotation.x += rx;
      this.cubeGroup.rotation.y += ry;
      this.cubeGroup.rotation.z += rz;

      // Hovering a face should slightly rotate the cube toward that face
      if (this.hoveredFace && !this.dormant) {
        const targetEuler = faceRotations[this.hoveredFace];
        const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);
        this.cubeGroup.quaternion.slerp(targetQuat, 0.05 * (1.0 - Math.exp(-6.0 * deltaTime)));
      }
    } else {
      this.cubeGroup.rotation.x += this.rotationVelocity.y;
      this.cubeGroup.rotation.y += this.rotationVelocity.x;
      this.rotationVelocity.multiplyScalar(0.88);
    }

    // Apply mouse parallax rotation to parent group
    this.currentMouseRotation.lerp(this.targetMouseRotation, 0.05);
    this.group.rotation.x = this.currentMouseRotation.x;
    this.group.rotation.y = this.currentMouseRotation.y;

    // Apply subtle floating bobbing motion to parent group
    if (!this.dormant) {
      const floatSpeed = 1.0;
      const floatAmp = 0.12 * this.dormantProgress;
      this.group.position.y = Math.sin(time * floatSpeed) * floatAmp;
      this.group.position.x = Math.cos(time * floatSpeed * 0.7) * floatAmp * 0.5;
      this.group.position.z = Math.sin(time * floatSpeed * 0.5) * floatAmp * 0.3;
    } else {
      this.group.position.set(0, 0, 0);
    }

    if (this.isDragging && this.rotationVelocity.length() > 0.002) {
      audio.setEnergyHumIntensity(Math.min(this.rotationVelocity.length() * 3.5, 1.0));
    }

    // 2. Interpolate targets based on scrollProgress
    const rawProgress = clampedProgress * segmentCount;
    const indexA = Math.floor(rawProgress);
    const indexB = Math.min(indexA + 1, segmentCount);
    const progress = rawProgress - indexA;

    // Premium Easing: 25% hold at the start, 25% hold at the end, 50% smooth morph in the middle
    let easedProgress = progress;
    if (progress < 0.25) {
      easedProgress = 0;
    } else if (progress > 0.75) {
      easedProgress = 1;
    } else {
      const t = (progress - 0.25) / 0.5;
      easedProgress = t * t * (3 - 2 * t); // smoothstep
    }

    // Sync currentState label with closest keyframe index
    const KEYFRAME_STATES = [
      'INTEGRATED',               // 0
      'SEPARATED',                // 1
      'CUBE_RIVER_1',             // 2
      'CUBE_RIVER_2',             // 3
      'PROJECT_SHELLSAGE',        // 4
      'PROJECT_RISKENGINE',       // 5
      'PROJECT_VISUALIZER',       // 6
      'ICON_REACT',               // 7
      'ICON_PYTHON',              // 8
      'ICON_GIT',                 // 9
      'ICON_NODE',                // 10
      'SKILL_CONSTELLATION',      // 11
      'ACHIEVEMENT_TROPHY',       // 12
      'ACHIEVEMENT_CERTIFICATE',  // 13
      'ACHIEVEMENT_MEDAL',        // 14
      'ABOUT_PERSON',             // 15
      'ABOUT_DNA',                // 16
      'ABOUT_BRAIN',              // 17
      'EXPERIENCE_WORK',          // 18
      'EXPERIENCE_TIMELINE',      // 19
      'SOURCE_SINGULARITY',       // 20
      'CONNECTION_ICONS',         // 21
      'FINALE_REACT',             // 22
      'FINALE_PYTHON',            // 23
      'FINALE_GITHUB',            // 24
      'FINALE_SHELLSAGE',         // 25
      'FINALE_PORTRAIT',          // 26
      'FINALE_THANKYOU'           // 27
    ];
    if (!isFractureSequence) {
      this.currentState = KEYFRAME_STATES[closestIdx];
    }

    // Sync materials to white so instance color controls diffuse
    this.graphiteMaterial.color.set('#ffffff');
    this.amberMaterial.color.set('#ffffff');

    // Dynamic global emissive color transitions for amber voxels based on active section
    let targetEmissive = new THREE.Color('#00E5FF'); // default Electric Blue seams
    if (closestIdx >= 12 && closestIdx <= 14) {
      targetEmissive.set('#FFD166'); // Soft Gold
    } else if (closestIdx >= 15 && closestIdx <= 17) {
      targetEmissive.set('#00b8cc'); // Electric Teal
    } else if (closestIdx >= 18 && closestIdx <= 20) {
      targetEmissive.set('#8B5CF6'); // Deeper Purple Experience glow
    } else if (closestIdx === 21) {
      targetEmissive.set('#00E5FF'); // Electric Blue Connect
    } else if (closestIdx >= 22 && closestIdx <= 27) {
      if (closestIdx === 22) targetEmissive.set('#00E5FF');
      else if (closestIdx === 23) targetEmissive.set('#8B5CF6');
      else if (closestIdx === 24) targetEmissive.set('#ffffff');
      else if (closestIdx === 25) targetEmissive.set('#00E5FF');
      else if (closestIdx === 26) targetEmissive.set('#8B5CF6');
      else targetEmissive.set('#00E5FF');
    }

    if (this.currentHoveredSkillLogo && this.hoveredSkillProgress > 0) {
      const hoverCol = this.getHoveredLogoColor(this.currentHoveredSkillLogo);
      targetEmissive.lerp(hoverCol, this.hoveredSkillProgress);
    }

    this.amberMaterial.emissive.lerp(targetEmissive, 0.08);
    this.graphiteMaterial.emissive.set('#000000'); // Keep graphite non-emissive

    // Material gold transitions
    const kfGold = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];
    const goldA = kfGold[indexA];
    const goldB = kfGold[indexB];
    const goldFactor = THREE.MathUtils.lerp(goldA, goldB, easedProgress);

    // Constellation line opacity
    const kfConstellation = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const constA = kfConstellation[indexA];
    const constB = kfConstellation[indexB];
    const constOpacity = THREE.MathUtils.lerp(constA, constB, easedProgress);
    this.lineMaterial.opacity = constOpacity * 0.35;

    // Project screen opacity
    const kfProject = [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const projA = kfProject[indexA];
    const projB = kfProject[indexB];
    const screenOpacity = THREE.MathUtils.lerp(projA, projB, easedProgress);
    this.projectScreenMaterial.opacity = screenOpacity * 0.95;

    // Project screen textures
    let activeProjectTexture = null;
    if (closestIdx === 4) {
      activeProjectTexture = this.projectTextures['PROJECT_SHELLSAGE'];
    } else if (closestIdx === 5) {
      activeProjectTexture = this.projectTextures['PROJECT_RISKENGINE'];
    } else if (closestIdx === 6) {
      activeProjectTexture = this.projectTextures['PROJECT_VISUALIZER'];
    }
    if (activeProjectTexture && this.projectScreenMaterial.map !== activeProjectTexture) {
      this.projectScreenMaterial.map = activeProjectTexture;
      this.projectScreenMaterial.needsUpdate = true;
    }

    // Premium breathing scale calculations (base size 1.35 on homepage, 1.0 elsewhere)
    const baseScale = THREE.MathUtils.lerp(1.0, 1.35, Math.max(0, 1.0 - clampedProgress * 10.0));
    const breatheFreq = 1.5;
    const breatheAmp = 0.04 * Math.max(0, 1.0 - clampedProgress * 10.0);
    const breathe = Math.sin(time * breatheFreq) * breatheAmp;
    const finalGroupScale = baseScale + breathe;

    const period = 1.65;
    const tPulse = (time % period) / period;
    let pulse = 0;
    if (tPulse < 0.15) {
      pulse = Math.sin((tPulse / 0.15) * Math.PI) * 1.0;
    } else if (tPulse >= 0.20 && tPulse < 0.40) {
      pulse = Math.sin(((tPulse - 0.20) / 0.20) * Math.PI) * 0.6;
    }
    
    // Scale group (or keep static if face is hovered to avoid shaking card text)
    if (clampedProgress < 0.1 && !this.hoveredFace) {
      this.group.scale.setScalar(finalGroupScale);
    } else {
      this.group.scale.setScalar(1.0);
    }

    // If a skill logo is hovered, override group rotation facing forward
    if (this.currentHoveredSkillLogo && this.hoveredSkillProgress > 0) {
      const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, time * 0.4, 0));
      this.cubeGroup.quaternion.slerp(targetQuat, this.hoveredSkillProgress * (1.0 - Math.exp(-6.0 * deltaTime)));
    }

    this.amberMaterial.emissiveIntensity = (2.0 + pulse * 2.5) * (1.0 + goldFactor * 1.5) + this.hoveredSkillProgress * 6.0;

    let avgSpeed = 0;

    // Determine voxel theme based on current scroll progress
    let themeA = 'DEFAULT', themeB = 'DEFAULT';
    if (indexA >= 12 && indexA <= 14) themeA = 'GOLD';
    else if (indexA >= 15 && indexA <= 17) themeA = 'BLUE_GREY';
    else if (indexA === 21) themeA = 'CONNECT';

    if (indexB >= 12 && indexB <= 14) themeB = 'GOLD';
    else if (indexB >= 15 && indexB <= 17) themeB = 'BLUE_GREY';
    else if (indexB === 21) themeB = 'CONNECT';

    // 3. Physics & Target Interpolation Solver
    this.voxels.forEach((v, idx) => {
      const sub = v.subcubePos;
      const targetA = this.getVoxelTarget(v, idx, indexA, time);
      const targetB = this.getVoxelTarget(v, idx, indexB, time);
      const interpolatedTarget = new THREE.Vector3().lerpVectors(targetA, targetB, easedProgress);

      let finalTarget = interpolatedTarget;
      let targetVoxelScale = 1.0;

      // ── CUBE SEPARATION (LEVITATING / TIME_SUSPENSION) ───────────────────────
      if (this.currentState === 'LEVITATING' || this.currentState === 'TIME_SUSPENSION') {
        const nonZeroCount = (sub.x !== 0 ? 1 : 0) + (sub.y !== 0 ? 1 : 0) + (sub.z !== 0 ? 1 : 0);
        let dist = 0.15; // Centers
        if (nonZeroCount === 3) dist = 0.40; // Corners
        else if (nonZeroCount === 2) dist = 0.25; // Edges
        
        const normal = sub.clone().normalize();
        let separationProgress = 1.0;
        if (this.currentState === 'LEVITATING') {
          separationProgress = this.levitationProgress;
        }
        
        finalTarget = finalTarget.clone().addScaledVector(normal, separationProgress * dist);
      }

      // ── MICRO-VIBRATIONS (DESTABILIZING / CRACKING / LEVITATING) ────────────
      if (this.currentState === 'DESTABILIZING' || this.currentState === 'CRACKING' || this.currentState === 'LEVITATING') {
        const shakeAmp = this.currentState === 'DESTABILIZING' ? 0.022 : (this.currentState === 'CRACKING' ? 0.075 : 0.035);
        const shakeFreq = this.currentState === 'DESTABILIZING' ? 45.0 : (this.currentState === 'CRACKING' ? 75.0 : 20.0);
        const shake = Math.sin(time * shakeFreq + idx * 0.5) * shakeAmp;
        
        finalTarget = finalTarget.clone().add(new THREE.Vector3(shake, shake * 0.8, shake * 1.2));
      }

      // Pop out face sticker offset on Hero hover (with radial slide-out for surrounding cubes)
      if (clampedProgress < 0.01 && this.hoveredFace) {
        let onFace = false;
        if (this.hoveredFace === 'FRONT' && sub.z === 1) onFace = true;
        if (this.hoveredFace === 'BACK' && sub.z === -1) onFace = true;
        if (this.hoveredFace === 'LEFT' && sub.x === -1) onFace = true;
        if (this.hoveredFace === 'RIGHT' && sub.x === 1) onFace = true;
        if (this.hoveredFace === 'TOP' && sub.y === 1) onFace = true;
        if (this.hoveredFace === 'BOTTOM' && sub.y === -1) onFace = true;

        if (onFace) {
          const normal = faceNormals[this.hoveredFace];
          const isCenter = isCenterSubcubeOfFace(v.subcubePos, this.hoveredFace);
          if (isCenter) {
            finalTarget = finalTarget.clone().addScaledVector(normal, 0.15);
          } else {
            const radialDir = v.subcubePos.clone().sub(normal).normalize();
            finalTarget = finalTarget.clone().addScaledVector(radialDir, 0.65).addScaledVector(normal, 0.35);
          }
        }
      }

      if (clampedProgress < 0.01 && this.clickedFaceKey) {
        const normal = faceNormals[this.clickedFaceKey];
        let onFace = false;
        if (this.clickedFaceKey === 'FRONT' && sub.z === 1) onFace = true;
        if (this.clickedFaceKey === 'BACK' && sub.z === -1) onFace = true;
        if (this.clickedFaceKey === 'LEFT' && sub.x === -1) onFace = true;
        if (this.clickedFaceKey === 'RIGHT' && sub.x === 1) onFace = true;
        if (this.clickedFaceKey === 'TOP' && sub.y === 1) onFace = true;
        if (this.clickedFaceKey === 'BOTTOM' && sub.y === -1) onFace = true;

        if (onFace) {
          const radialDir = v.subcubePos.clone().sub(normal);
          const isCenter = isCenterSubcubeOfFace(v.subcubePos, this.clickedFaceKey);
          const unfoldedSubcubeCenter = normal.clone().multiplyScalar(this.spacing + 0.6).addScaledVector(radialDir, 1.5);
          const unfoldedOffset = v.localOffset.clone().multiplyScalar(isCenter ? 2.2 : 1.0);
          const unfoldedTarget = unfoldedSubcubeCenter.add(unfoldedOffset);

          finalTarget = new THREE.Vector3().lerpVectors(interpolatedTarget, unfoldedTarget, this.clickedFaceProgress);
          const unfoldedScale = isCenter ? 2.2 : 1.0;
          targetVoxelScale = THREE.MathUtils.lerp(1.0, unfoldedScale, this.clickedFaceProgress);
        } else {
          const compactedSubcubeCenter = v.subcubePos.clone().multiplyScalar(this.spacing * 0.35);
          const compactedOffset = v.localOffset.clone().multiplyScalar(0.35);
          const compactedTarget = compactedSubcubeCenter.add(compactedOffset);

          finalTarget = new THREE.Vector3().lerpVectors(interpolatedTarget, compactedTarget, this.clickedFaceProgress);
          targetVoxelScale = THREE.MathUtils.lerp(1.0, 0.35, this.clickedFaceProgress);
        }
      }

      // Pop out face offset on scroll section
      if (clampedProgress >= 0.01 && sectionFace) {
        let onFace = false;
        if (sectionFace === 'FRONT' && sub.z === 1) onFace = true;
        if (sectionFace === 'BACK' && sub.z === -1) onFace = true;
        if (sectionFace === 'LEFT' && sub.x === -1) onFace = true;
        if (sectionFace === 'RIGHT' && sub.x === 1) onFace = true;
        if (sectionFace === 'TOP' && sub.y === 1) onFace = true;
        if (sectionFace === 'BOTTOM' && sub.y === -1) onFace = true;

        if (onFace) {
          const normal = faceNormals[sectionFace];
          finalTarget = finalTarget.clone().addScaledVector(normal, 0.32);
        }
      }

      // Smoothly ease voxel position towards final target
      const easeFactor = 1.0 - Math.exp(-20.7 * deltaTime);
      v.pos.lerp(finalTarget, easeFactor);

      // Swirl physics simulation during transition
      const isTransitioning = easedProgress > 0.001 && easedProgress < 0.999;
      if (isTransitioning && clampedProgress > 0.05 && clampedProgress < 0.85) {
        const swirlStrength = Math.sin(easedProgress * Math.PI) * 0.28 * (1.0 + Math.abs(scrollSpeed) * 2.5);
        const t = time * 3.0 + idx * 0.01;
        v.pos.x += Math.sin(t) * swirlStrength * 0.16;
        v.pos.y += Math.cos(t * 0.8) * swirlStrength * 0.16;
        v.pos.z += Math.sin(t * 1.2) * swirlStrength * 0.16;
        
        v.rot.x += v.rotVel.x * deltaTime * 0.8;
        v.rot.y += v.rotVel.y * deltaTime * 0.8;
        v.rot.z += v.rotVel.z * deltaTime * 0.8;
      } else if (this.currentState === 'LEVITATING') {
        v.rot.x += 1.2 * deltaTime * (idx % 3 - 1);
        v.rot.y += 1.2 * deltaTime * ((idx + 1) % 3 - 1);
        v.rot.z += 1.2 * deltaTime * ((idx + 2) % 3 - 1);
      } else {
        // Snaps neatly to formation — fast alignment
        v.rot.lerp(new THREE.Vector3(0, 0, 0), easeFactor);
      }

      // Track velocity proxy
      const diff = new THREE.Vector3().subVectors(v.pos, finalTarget);
      v.vel.copy(diff).multiplyScalar(-10.0);
      avgSpeed += v.vel.length();

      // Spawn trail particles
      const activityA = v.isActiveKeyframe[indexA] ? 1.0 : 0.0;
      const activityB = v.isActiveKeyframe[indexB] ? 1.0 : 0.0;
      const isActive = THREE.MathUtils.lerp(activityA, activityB, easedProgress) > 0.5;

      if (isActive && clampedProgress > 0.05) {
        v.trailTimer++;
        if (v.trailTimer >= 8) {
          const speed = v.vel.length();
          if ((speed > 1.5 || Math.abs(scrollSpeed) > 0.15) && Math.random() < 0.12) {
            const particleVel = v.vel.clone().multiplyScalar(-0.15);
            particleVel.y += Math.abs(scrollSpeed) * 0.5;
            const particleCol = v.isAmber ? new THREE.Color(goldFactor > 0.5 ? '#ffdf73' : '#ff6b00') : new THREE.Color('#333336');
            const particleSize = v.isAmber ? 1.4 : 0.7;
            this.debris.spawn(v.pos, particleVel, particleCol, particleSize);
            v.trailTimer = Math.floor(Math.random() * 3);
          }
        }
      }

        // Voxel scale isolation when hovered/clicked
        let targetScale = 1.0;
        
        // Dynamically scale up voxels during specific formations to make icons look completely solid
        if (this.skillsFormation && this.skillsFormation.formationProgress > 0) {
          targetScale = THREE.MathUtils.lerp(1.0, 1.9, this.skillsFormation.formationProgress);
        } else if (this.achievementFormation && this.achievementFormation.formationProgress > 0) {
          targetScale = THREE.MathUtils.lerp(1.0, 1.8, this.achievementFormation.formationProgress);
        } else if (this.projectFormation && this.projectFormation.formationProgress > 0) {
          targetScale = THREE.MathUtils.lerp(1.0, 1.4, this.projectFormation.formationProgress);
        }

        if (clampedProgress < 0.01) {
        if (this.clickedFaceKey) {
          targetScale = targetVoxelScale;
        } else if (this.hoveredFace) {
          let onFace = false;
          if (this.hoveredFace === 'FRONT' && sub.z === 1) onFace = true;
          if (this.hoveredFace === 'BACK' && sub.z === -1) onFace = true;
          if (this.hoveredFace === 'LEFT' && sub.x === -1) onFace = true;
          if (this.hoveredFace === 'RIGHT' && sub.x === 1) onFace = true;
          if (this.hoveredFace === 'TOP' && sub.y === 1) onFace = true;
          if (this.hoveredFace === 'BOTTOM' && sub.y === -1) onFace = true;

          if (!onFace) {
            targetScale = 0.8;
          }
        }
      }
      if (v.scale === undefined) v.scale = 1.0;
      v.scale = THREE.MathUtils.lerp(v.scale, targetScale, 1.0 - Math.exp(-10.0 * deltaTime));

      // Dynamic coloring based on interpolated theme
      const colA = this.getVoxelThemeColor(v, themeA);
      const colB = this.getVoxelThemeColor(v, themeB);
      const col = colA.clone().lerp(colB, easedProgress);

      // Apply awakening sequence or overload progress multipliers for DEFAULT theme
      if (themeA === 'DEFAULT') {
        const sumAbs = Math.abs(sub.x) + Math.abs(sub.y) + Math.abs(sub.z);
        const isFrontCenter = (sub.x === 0 && sub.y === 0 && sub.z === 1);
        
        let glowMultiplier = 1.0;
        if (isFrontCenter) {
          glowMultiplier = this.blueGlowProgress;
        } else if (sumAbs >= 2) {
          glowMultiplier = this.purpleGlowProgress;
          if (this.currentState === 'DESTABILIZING') {
            glowMultiplier *= 1.8;
          } else if (this.currentState === 'CRACKING') {
            glowMultiplier *= 6.5 + Math.sin(time * 30.0) * 2.0;
          }
        } else {
          glowMultiplier = this.orangeGlowProgress;
          if (this.currentState === 'DESTABILIZING') {
            glowMultiplier *= 1.5 + Math.sin(time * 12.0) * 0.5;
          } else if (this.currentState === 'CRACKING') {
            glowMultiplier *= 6.5 + Math.sin(time * 30.0) * 2.0;
          }
        }
        
        if (v.isAmber) {
          col.multiplyScalar(glowMultiplier);
        }
      }

      // If hover morph is active on skills section, highlight FRONT face and dim others
      if (this.currentHoveredSkillLogo && this.hoveredSkillProgress > 0) {
        const isFront = (sub.z === 1);
        if (isFront) {
          const hoverCol = this.getHoveredLogoColor(this.currentHoveredSkillLogo, v);
          col.lerp(hoverCol, this.hoveredSkillProgress);
          col.multiplyScalar(1.2); // reduced glow
        } else {
          col.multiplyScalar(0.4); // dim other faces
        }
      }

      // Add DNA timeline neon cyan flowing pulses animation
      if (indexA === 16 || indexB === 16) {
        const pulse = Math.max(0, Math.sin(v.pos.y * 1.5 - time * 6.0));
        const factor = indexA === 16 ? (1.0 - easedProgress) : easedProgress;
        col.lerp(new THREE.Color('#00ffd8'), pulse * factor);
      }
      
      // Face active illumination check (both Hero hover, click opening, and vertical scroll aligned face)
      const faceToLight = this.clickedFaceKey || (clampedProgress < 0.01 ? this.hoveredFace : sectionFace);
      if (faceToLight) {
        let onFace = false;
        if (faceToLight === 'FRONT' && sub.z === 1) onFace = true;
        if (faceToLight === 'BACK' && sub.z === -1) onFace = true;
        if (faceToLight === 'LEFT' && sub.x === -1) onFace = true;
        if (faceToLight === 'RIGHT' && sub.x === 1) onFace = true;
        if (faceToLight === 'TOP' && sub.y === 1) onFace = true;
        if (faceToLight === 'BOTTOM' && sub.y === -1) onFace = true;

        if (onFace) {
          let flowFactor = 2.2;
          if (clampedProgress < 0.01 && this._phase2FaceFlowProgress) {
            const flowProgress = this._phase2FaceFlowProgress(faceToLight);
            // Calculate distance of this seam voxel's subcube from the active face center
            const activeCenter = { x: 0, y: 0, z: 0 };
            if (faceToLight === 'FRONT')  activeCenter.z =  1;
            if (faceToLight === 'BACK')   activeCenter.z = -1;
            if (faceToLight === 'LEFT')   activeCenter.x = -1;
            if (faceToLight === 'RIGHT')  activeCenter.x =  1;
            if (faceToLight === 'TOP')    activeCenter.y =  1;
            if (faceToLight === 'BOTTOM') activeCenter.y = -1;
            const dx = sub.x - activeCenter.x;
            const dy = sub.y - activeCenter.y;
            const dz = sub.z - activeCenter.z;
            const distToCenter = Math.sqrt(dx*dx + dy*dy + dz*dz) || 0.001;
            
            // Energy flows outward: at flowProgress=0, only center is lit; at flowProgress=1, the whole face is lit.
            const flowThreshold = flowProgress * 1.8; // max distance is ~1.414
            if (distToCenter > flowThreshold) {
              flowFactor = 0.4; // Not yet reached, dim
            } else {
              flowFactor = THREE.MathUtils.lerp(0.4, 2.5, (flowThreshold - distToCenter + 0.3) / 0.6);
              flowFactor = Math.min(2.5, Math.max(0.4, flowFactor));
            }
          }
          col.multiplyScalar(flowFactor);
        } else {
          const dimVal = this.clickedFaceKey ? THREE.MathUtils.lerp(0.4, 0.15, this.clickedFaceProgress) : 0.4;
          col.multiplyScalar(dimVal);
        }
      }
      
      // ── CENTER PORTAL GLOW & ENERGY SEAM RIPPLE ────────────────────────────
      // Determine the active face's center subcube dynamically
      const activeFaceForPortal = this.clickedFaceKey || this.hoveredFace;
      let isActiveCenter = false;
      if (activeFaceForPortal) {
        if (activeFaceForPortal === 'FRONT'  && sub.x === 0 && sub.y === 0 && sub.z === 1)  isActiveCenter = true;
        if (activeFaceForPortal === 'BACK'   && sub.x === 0 && sub.y === 0 && sub.z === -1) isActiveCenter = true;
        if (activeFaceForPortal === 'LEFT'   && sub.x === -1 && sub.y === 0 && sub.z === 0) isActiveCenter = true;
        if (activeFaceForPortal === 'RIGHT'  && sub.x === 1  && sub.y === 0 && sub.z === 0) isActiveCenter = true;
        if (activeFaceForPortal === 'TOP'    && sub.x === 0 && sub.y === 1  && sub.z === 0) isActiveCenter = true;
        if (activeFaceForPortal === 'BOTTOM' && sub.x === 0 && sub.y === -1 && sub.z === 0) isActiveCenter = true;
      }

      // Default front center also gets glow for homepage
      const isFrontCenter = (sub.x === 0 && sub.y === 0 && sub.z === 1);
      if (isActiveCenter || isFrontCenter) {
        let portalFactor = this.centerPortalGlow || 1.5;
        // Portal hover: energy pulse and glow
        const isPortalHovered = this.hoveredFace && this.hoveredGridCoords.u === 0 && this.hoveredGridCoords.v === 0;
        if (isPortalHovered) {
          const pulseGlow = 1.0 + Math.sin(time * 15.0) * 0.4;
          portalFactor *= 3.2 * pulseGlow;
        }
        if (this.currentState === 'DESTABILIZING') {
          const pulseGlow = 1.0 + Math.sin(time * 20.0) * 0.5;
          portalFactor *= 2.5 * pulseGlow;
        } else if (this.currentState === 'CRACKING' || this.currentState === 'LEVITATING') {
          portalFactor *= 10.0;
        } else if (this.currentState === 'TIME_SUSPENSION') {
          portalFactor *= 18.0;
        }
        const whiteHot = this._getWhiteHotIntensity();
        if (whiteHot > 0.01) {
          col.lerp(new THREE.Color('#ffffff'), whiteHot * 0.92);
          portalFactor *= 1.0 + whiteHot * 14.0;
        }
        col.multiplyScalar(portalFactor);

        // Add Electric Blue energy to graphite voxels of active center subcube
        if (!v.isAmber) {
          col.add(new THREE.Color(COLOR_THEME.accent).multiplyScalar(0.5 * (portalFactor / 1.5) * this.blueGlowProgress));
        }
      }

      // ── ENERGY RIPPLE WAVE along seams when portal is hovered ──────────────
      if (v.isAmber && this.hoveredFace && this.hoveredGridCoords.u === 0 && this.hoveredGridCoords.v === 0) {
        // Compute distance from this seam voxel's subcube to the hovered face center
        const activeCenter = { x: 0, y: 0, z: 0 };
        if (this.hoveredFace === 'FRONT')  activeCenter.z =  1;
        if (this.hoveredFace === 'BACK')   activeCenter.z = -1;
        if (this.hoveredFace === 'LEFT')   activeCenter.x = -1;
        if (this.hoveredFace === 'RIGHT')  activeCenter.x =  1;
        if (this.hoveredFace === 'TOP')    activeCenter.y =  1;
        if (this.hoveredFace === 'BOTTOM') activeCenter.y = -1;
        const dx = sub.x - activeCenter.x;
        const dy = sub.y - activeCenter.y;
        const dz = sub.z - activeCenter.z;
        const distToPortal = Math.sqrt(dx*dx + dy*dy + dz*dz) || 0.001;
        // Outward travelling ripple wave along seam voxels
        const rippleSpeed = this._phase2RippleSpeed !== undefined ? this._phase2RippleSpeed : 14.0;
        const ripple = Math.sin(distToPortal * 5.0 - time * rippleSpeed) * 0.6 + 0.6;
        col.multiplyScalar(1.0 + ripple * this.blueGlowProgress);
        // Shift colour slightly towards Electric Blue on crest of wave
        col.lerp(new THREE.Color(COLOR_THEME.accent), ripple * 0.35 * this.blueGlowProgress);
      }

      // ── LEAKAGE SHIELD GLOW & FLICKER (Phase 2) ────────────────────────────
      if (v.isAmber && this._phase2EnergyLevel > 0.7 && this._phase2DestabilizationCtrl) {
        const leakIntensity = this._phase2DestabilizationCtrl.getLeakIntensity();
        const leakGlow = 1.0 + leakIntensity * 5.0;
        col.multiplyScalar(leakGlow);
        col.lerp(new THREE.Color('#ffffff'), leakIntensity * 0.85);
      }

      if (v.isAmber) {
        this.amberMesh.setColorAt(v.meshIdx, col);
      } else {
        this.graphiteMesh.setColorAt(v.meshIdx, col);
      }

      // Write instance matrix
      let finalPos = v.pos.clone();
      let finalRot = v.rot.clone();
      if (this._phase2EnergyLevel > 0.3 && this._phase2DestabilizationCtrl) {
        const offset = this._phase2DestabilizationCtrl.getVoxelOffset(idx, time);
        finalPos.x += offset.dx;
        finalPos.y += offset.dy;
        finalPos.z += offset.dz;
        finalRot.x += offset.drx;
        finalRot.y += offset.dry;
        finalRot.z += offset.drz;
      }

      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(finalRot.x, finalRot.y, finalRot.z));
      const s = new THREE.Vector3(v.scale, v.scale, v.scale);
      const matrix = new THREE.Matrix4().compose(finalPos, q, s);

      if (v.isAmber) {
        this.amberMesh.setMatrixAt(v.meshIdx, matrix);
      } else {
        this.graphiteMesh.setMatrixAt(v.meshIdx, matrix);
      }
    });

    avgSpeed /= this.voxels.length;
    audio.setEnergyHumIntensity(Math.min(pulse * 0.15 + avgSpeed * 0.5 + Math.abs(scrollSpeed) * 0.6, 1.0));

    // Phase 2: White-Hot Energy Core
    if (this.energyCoreLight && this.energyCoreSprite) {
      let maxFormationProgress = 0.0;
      if (this.skillsFormation && this._formationScrollProgress !== undefined) maxFormationProgress = Math.max(maxFormationProgress, this.skillsFormation.formationProgress);
      if (this.achievementFormation && this._achievementScrollProgress !== undefined) maxFormationProgress = Math.max(maxFormationProgress, this.achievementFormation.formationProgress);
      if (this.projectFormation && this._projectScrollProgress !== undefined) maxFormationProgress = Math.max(maxFormationProgress, this.projectFormation.formationProgress);
      if (this.journeyFormation && this._aboutScrollProgress !== undefined) maxFormationProgress = Math.max(maxFormationProgress, this.journeyFormation.formationProgress);
      if (this.gatewayFormation && this._contactScrollProgress !== undefined) maxFormationProgress = Math.max(maxFormationProgress, this.gatewayFormation.formationProgress);

      let coreIntensity = 0.0;
      if (maxFormationProgress > 0.0 && maxFormationProgress < 0.15) {
        const midPoint = 0.075;
        if (maxFormationProgress < midPoint) {
            coreIntensity = maxFormationProgress / midPoint;
        } else {
            coreIntensity = 1.0 - ((maxFormationProgress - midPoint) / midPoint);
        }
      }
      this.currentCompressionIntensity = coreIntensity;

      const smoothIntensity = Math.sin(coreIntensity * (Math.PI / 2));
      
      // Phase 5: Icon Polish - Dynamic Materials
      let targetMetalness = 0.96;
      let targetRoughness = 0.12;
      let targetEnvMapInt = 2.4;

      if (this.skillsFormation && this.skillsFormation.formationProgress > 0) {
        // Skills: Clean outlines, better depth (lower metalness, slightly higher roughness)
        const p = this.skillsFormation.formationProgress;
        targetMetalness = THREE.MathUtils.lerp(targetMetalness, 0.8, p);
        targetRoughness = THREE.MathUtils.lerp(targetRoughness, 0.2, p);
        targetEnvMapInt = THREE.MathUtils.lerp(targetEnvMapInt, 1.5, p);
      }
      if (this.achievementFormation && this.achievementFormation.formationProgress > 0) {
        // Achievement: Metallic sheen
        const p = this.achievementFormation.formationProgress;
        targetMetalness = THREE.MathUtils.lerp(targetMetalness, 1.0, p);
        targetRoughness = THREE.MathUtils.lerp(targetRoughness, 0.05, p);
        targetEnvMapInt = THREE.MathUtils.lerp(targetEnvMapInt, 3.5, p);
      }
      if (this.projectFormation && this.projectFormation.formationProgress > 0) {
        // Projects: Glassy reflection
        const p = this.projectFormation.formationProgress;
        targetMetalness = THREE.MathUtils.lerp(targetMetalness, 0.9, p);
        targetRoughness = THREE.MathUtils.lerp(targetRoughness, 0.0, p);
        targetEnvMapInt = THREE.MathUtils.lerp(targetEnvMapInt, 4.0, p);
      }
      
      // Lerp actual materials
      this.graphiteMaterial.metalness = THREE.MathUtils.lerp(this.graphiteMaterial.metalness, targetMetalness, deltaTime * 2.0);
      this.graphiteMaterial.roughness = THREE.MathUtils.lerp(this.graphiteMaterial.roughness, targetRoughness, deltaTime * 2.0);
      this.graphiteMaterial.envMapIntensity = THREE.MathUtils.lerp(this.graphiteMaterial.envMapIntensity, targetEnvMapInt, deltaTime * 2.0);
      
      this.amberMaterial.metalness = this.graphiteMaterial.metalness;
      this.amberMaterial.roughness = this.graphiteMaterial.roughness;
      this.amberMaterial.envMapIntensity = this.graphiteMaterial.envMapIntensity;
      
      this.energyCoreLight.intensity = smoothIntensity * 25.0; 
      this.energyCoreSprite.material.opacity = smoothIntensity * 0.8;
      
      if (smoothIntensity > 0.0) {
        this.energyCoreSprite.material.rotation += deltaTime * 0.5;
        const pulseScale = 3.0 + Math.sin(time * 15.0) * 0.5 * smoothIntensity;
        this.energyCoreSprite.scale.set(pulseScale, pulseScale, pulseScale);
      }
    }

    this.debris.update(deltaTime);

    // Update instance buffers
    this.amberMesh.instanceMatrix.needsUpdate = true;
    this.graphiteMesh.instanceMatrix.needsUpdate = true;
    this.amberMesh.instanceColor.needsUpdate = true;
    this.graphiteMesh.instanceColor.needsUpdate = true;

    // Render and position active preview cards
    this.updatePreviewCards(deltaTime, clampedProgress);
  }

  getHoveredLogoColor(logoName) {
    if (logoName === 'REACT') return new THREE.Color('#00ffd8');
    if (logoName === 'PYTHON') return new THREE.Color('#ffd43b');
    if (logoName === 'NODE') return new THREE.Color('#39c120');
    if (logoName === 'GIT') return new THREE.Color('#f05032');
    if (logoName === 'SQL') return new THREE.Color('#00bcff');
    if (logoName === 'ML') return new THREE.Color('#a855f7');
    if (logoName === 'JAVA') return new THREE.Color('#a855f7');
    if (logoName === 'TENSORFLOW') return new THREE.Color('#ff6b00');
    if (logoName === 'GITHUB') return new THREE.Color('#ffffff');
    if (logoName === 'DOCKER') return new THREE.Color('#0db9d7');
    if (logoName === 'PYTORCH') return new THREE.Color('#ee4c2c');
    return new THREE.Color('#00ffd8'); // fallback cyan
  }

  setHoveredSkillLogo(logoName) {
    if (this.hoverTween) this.hoverTween.kill();
    
    if (!logoName) {
      this.hoverTween = gsap.to(this, {
        hoveredSkillProgress: 0.0,
        duration: 0.6,
        ease: 'power2.out',
        onComplete: () => {
          this.currentHoveredSkillLogo = null;
        }
      });
      if (window.field) {
        window.field.clearHoverTarget();
      }
    } else {
      const upperLogo = logoName.toUpperCase();
      this.currentHoveredSkillLogo = upperLogo;
      
      const points = this.getIconPoints(upperLogo);
      const M = points.length;
      
      const ambers = this.voxels.filter(v => v.isAmber);
      const graphites = this.voxels.filter(v => !v.isAmber);
      
      this.voxels.forEach(v => {
        v.isHoverActive = false;
        if (!v.hoverTarget) v.hoverTarget = new THREE.Vector3();
      });
      
      for (let i = 0; i < M; i++) {
        let v;
        if (i < ambers.length) {
          v = ambers[i];
        } else {
          v = graphites[i - ambers.length];
        }
        if (v) {
          v.hoverTarget.copy(points[i]);
          v.isHoverActive = true;
        }
      }
      
      this.voxels.forEach(v => {
        if (!v.isHoverActive) {
          const r = 6.0 + Math.random() * 8.0;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);
          v.hoverTarget.setFromSphericalCoords(r, phi, theta);
        }
        // Center of skills section is at Y = -32
        v.hoverTarget.y += -32;
      });
      
      this.hoverTween = gsap.to(this, {
        hoveredSkillProgress: 1.0,
        duration: 0.75,
        ease: 'power2.out'
      });
      
      if (window.field) {
        window.field.setHoverTarget(0, -32, 0);
      }
    }
  }

  setHoveredFace(faceName, uv = null) {
    this.hoveredFace = faceName;
    if (faceName && uv) {
      this.hoveredGridCoords = this.getGridCoords(uv);
    } else {
      this.hoveredGridCoords = { u: 0, v: 0 };
    }
  }

  getHoveredFaceWorldPosition() {
    const face = this.clickedFaceKey || this.hoveredFace;
    if (!face) return null;
    const normal = faceNormals[face].clone();
    normal.applyQuaternion(this.group.quaternion);
    // Distance from center to face sticker plane
    normal.multiplyScalar(this.spacing * 1.5 * this.group.scale.x);
    normal.add(this.group.position);
    return normal;
  }

  getGridCoords(uv) {
    let u = 0;
    if (uv.x < 0.33) u = -1;
    else if (uv.x > 0.66) u = 1;

    let v = 0;
    if (uv.y < 0.33) v = -1;
    else if (uv.y > 0.66) v = 1;

    return { u, v };
  }

  getVoxelThemeColor(v, theme) {
    if (theme === 'GOLD') {
      return v.isAmber ? new THREE.Color('#ffd06b') : new THREE.Color('#cc9e30');
    } else if (theme === 'BLUE_GREY') {
      return v.isAmber ? new THREE.Color('#00b8cc') : new THREE.Color('#0a1c2e');
    } else if (theme === 'CONNECT') {
      if (v.connectGroup === 'GITHUB') {
        return v.isAmber ? new THREE.Color('#8a8a93') : new THREE.Color('#303035');
      } else if (v.connectGroup === 'LINKEDIN') {
        return v.isAmber ? new THREE.Color('#00E5FF') : new THREE.Color('#052e42');
      } else if (v.connectGroup === 'RESUME') {
        return v.isAmber ? new THREE.Color('#8B5CF6') : new THREE.Color('#1c0a3c');
      } else { // EMAIL
        return v.isAmber ? new THREE.Color('#00E5FF') : new THREE.Color('#001a1f');
      }
    } else { // DEFAULT
      if (v.isAmber) {
        const sub = v.subcubePos;
        const sumAbs = Math.abs(sub.x) + Math.abs(sub.y) + Math.abs(sub.z);
        // Corners (sumAbs >= 2) get Deeper Purple rim glow
        if (sumAbs >= 2) {
          return new THREE.Color(COLOR_THEME.secondary);  // #8B5CF6 Deeper Purple rim
        } else {
          return new THREE.Color(COLOR_THEME.primary);    // #00E5FF Electric Blue seams
        }
      } else {
        return new THREE.Color(COLOR_THEME.graphite);     // #111113 Graphite structure
      }
    }
  }

  getSubcubeCenter(cx, cy, cz) {
    let sum = new THREE.Vector3();
    let count = 0;
    this.voxels.forEach(v => {
      if (v.subcubePos.x === cx && v.subcubePos.y === cy && v.subcubePos.z === cz) {
        sum.add(v.pos);
        count++;
      }
    });
    if (count > 0) sum.divideScalar(count);
    return sum;
  }

  updatePreviewCards(dt, clampedProgress) {
    const p = this.previewProgress;
    const activeFace = this.hoveredFace || this.lastHoveredFace;
    if (!activeFace) {
      if (this.previewCardMeshes) {
        this.previewCardMeshes.forEach(mesh => {
          mesh.visible = false;
        });
      }
      if (this.centerLabelMesh) {
        this.centerLabelMesh.visible = false;
      }
      return;
    }

    const basis = getFaceBasis(activeFace);
    if (!basis) return;

    // Define 8 offsets around the center (0, 0)
    const offsets = [
      { u: -1, v: 1 },  // 0: Top-Left
      { u: 0,  v: 1 },  // 1: Top-Center
      { u: 1,  v: 1 },  // 2: Top-Right
      { u: -1, v: 0 },  // 3: Middle-Left
      { u: 1,  v: 0 },  // 4: Middle-Right
      { u: -1, v: -1 }, // 5: Bottom-Left
      { u: 0,  v: -1 }, // 6: Bottom-Center
      { u: 1,  v: -1 }  // 7: Bottom-Right
    ];

    const faceCenter = basis.normal.clone().multiplyScalar(this.spacing * 1.5);
    const emergeDist = 0.45; // float 0.45 units out from subcubes

    // 1. Update surrounding preview cards
    if (this.previewCardMeshes) {
      this.previewCardMeshes.forEach((mesh, idx) => {
        const offset = offsets[idx];
        const mat = this.previewCardMaterials[idx];

        if (p > 0.01) {
          mesh.visible = true;

          // Position: slide outward from face along normal and tangents
          const targetPos = faceCenter.clone()
            .addScaledVector(basis.u, offset.u * this.spacing)
            .addScaledVector(basis.v, offset.v * this.spacing);

          // Slide out along normal as progress increases
          mesh.position.copy(targetPos).addScaledVector(basis.normal, emergeDist * p);

          // Face rotation alignment
          mesh.rotation.copy(this.facePlanes[activeFace].rotation);

          // Scale and opacity
          mesh.scale.setScalar(p);
          mat.opacity = p * 0.95;
        } else {
          mesh.visible = false;
          mat.opacity = 0;
        }
      });
    }

    // 2. Update center portal label
    if (this.centerLabelMesh) {
      if (p > 0.01) {
        this.centerLabelMesh.visible = true;
        this.centerLabelMesh.position.copy(faceCenter).addScaledVector(basis.normal, 0.08); // slightly in front of center portal
        this.centerLabelMesh.rotation.copy(this.facePlanes[activeFace].rotation);
        this.centerLabelMaterial.opacity = p;
      } else {
        this.centerLabelMesh.visible = false;
        this.centerLabelMaterial.opacity = 0;
      }
    }
  }

  setHoveredFace(faceName, uv = null) {
    if (this.hoveredFace !== faceName) {
      if (faceName) {
        this.lastHoveredFace = faceName;
      }
      this.hoveredFace = faceName;
      this.hoveredGridCoords = uv ? this.getGridCoords(uv) : { u: 0, v: 0 };

      // Trigger preview transition (previewProgress still used for 3D ripple intensity)
      if (faceName) {
        if (this.previewTween) this.previewTween.kill();
        this.previewTween = gsap.to(this, {
          previewProgress: 1.0,
          duration: 0.8,
          ease: 'power2.out'
        });
        audio.playHoverBeep();
      } else {
        if (this.previewTween) this.previewTween.kill();
        this.previewTween = gsap.to(this, {
          previewProgress: 0.0,
          duration: 0.6,
          ease: 'power2.in'
        });
      }
    } else if (uv) {
      this.hoveredGridCoords = this.getGridCoords(uv);
    }
  }

  preparePreviewCards(face) {
    // 3D preview cards are disabled — 2D HTML hub handles previews now.
    // Keep function stub to avoid breakage from callers.
  }

  clearPreviewCards() {
    if (this.previewCardMeshes) {
      this.previewCardMeshes.forEach(mesh => {
        mesh.visible = false;
      });
    }
    if (this.centerLabelMesh) {
      this.centerLabelMesh.visible = false;
    }
  }

  handleDrag(deltaX, deltaY) {
    this.isDragging = true;
    this.rotationVelocity.set(deltaX * 0.0035, deltaY * 0.0035);
  }

  releaseDrag() {
    this.isDragging = false;
  }

  triggerOverload() {
    console.log(`[Swarm] triggerOverload() called. currentState = ${this.currentState}, stateMachine.state = ${this.stateMachine?.state}`);
    if (this.stateMachine && this.stateMachine.state === CUBE_STATES.INTEGRATED) {
      console.log(`[Swarm] Triggering overload. Transitioning state machine to DESTABILIZING`);
      this.stateMachine.transitionTo(CUBE_STATES.DESTABILIZING);
    } else {
      console.warn(`[Swarm] triggerOverload ignored. State machine state is not INTEGRATED`);
    }
  }

  _getWhiteHotIntensity() {
    const sm = this.stateMachine;
    if (!sm) return 0;
    const s = sm.state;
    const t = sm.timer;
    const dur = sm.stateDurations[s] || 1;
    if (s === CUBE_STATES.DESTABILIZING) return THREE.MathUtils.clamp(t / dur, 0, 1) * 0.4;
    if (s === CUBE_STATES.CRACKING) return THREE.MathUtils.lerp(0.4, 0.78, THREE.MathUtils.clamp(t / dur, 0, 1));
    if (s === CUBE_STATES.LEVITATING) return THREE.MathUtils.lerp(0.78, 0.96, THREE.MathUtils.clamp(t / dur, 0, 1));
    if (s === CUBE_STATES.TIME_SUSPENSION) return 1.0;
    if (s === CUBE_STATES.EXPLODING) return Math.max(0, 1.0 - t / dur);
    return 0;
  }

  triggerRestore() {
    if (this.currentState === 'VOXEL_CLOUD') {
      this.stateMachine.transitionTo(CUBE_STATES.REASSEMBLING);
    }
  }

  triggerExplosion() {
    const center = new THREE.Vector3(0, 0, 0);
    if (this.explosionEngine) {
      this.explosionEngine.triggerFracture(this.voxels, center);
    } else {
      this.physics.explode(this.voxels, center, 1.0);
    }
  }

  // Phase 4 — expose formation scroll progress
  setFormationScrollProgress(p) {
    this._formationScrollProgress = p;
  }

  // Phase 5 — expose achievement scroll progress
  setAchievementScrollProgress(p) {
    this._achievementScrollProgress = p;
  }

  // Phase 6 — expose project scroll progress
  setProjectScrollProgress(p) {
    this._projectScrollProgress = p;
  }

  // Phase 7 — expose about scroll progress
  setAboutScrollProgress(p) {
    this._aboutScrollProgress = p;
  }

  // Phase 8 — expose contact scroll progress
  setContactScrollProgress(p) {
    this._contactScrollProgress = p;
  }

  // Phase 9 — expose finale scroll progress
  setFinaleScrollProgress(p) {
    this._finaleScrollProgress = p;
  }

  getSkillsFormation() {
    return this.skillsFormation;
  }

  getAchievementFormation() {
    return this.achievementFormation;
  }

  getProjectFormation() {
    return this.projectFormation;
  }

  getJourneyFormation() {
    return this.journeyFormation;
  }

  setAboutActiveNode(idx) {
    if (this.journeyFormation) {
      this.journeyFormation.setActiveNode(idx);
    }
  }

  getGatewayFormation() {
    return this.gatewayFormation;
  }

  getFinaleFormation() {
    return this.finaleFormation;
  }

  triggerReassembly() {
    if (this.stateMachine) {
      this.stateMachine.transitionTo(CUBE_STATES.REASSEMBLING);
    }
    this.voxels.forEach(v => {
      v.posAtReassemblyStart = v.pos.clone();
    });
    
    this.restoreProgress = 0.0;
    gsap.killTweensOf(this);
    gsap.to(this, {
      restoreProgress: 1.0,
      duration: 3.5,
      ease: 'power3.inOut',
      onComplete: () => {
        if (this.stateMachine) {
          this.stateMachine.transitionTo(CUBE_STATES.INTEGRATED);
        }
        this.restoreProgress = 0.0;
        if (typeof window.onReassemblyComplete === 'function') {
          window.onReassemblyComplete();
        }
      }
    });
  }
}

// ── FACE BASIS TANGENT HELPER FUNCTION ───────────────────────────────────────
function getFaceBasis(face) {
  if (!face) return null;
  const normal = faceNormals[face].clone();
  let u = new THREE.Vector3(1, 0, 0);
  let v = new THREE.Vector3(0, 1, 0);

  if (face === 'FRONT') {
    u.set(1, 0, 0);
    v.set(0, 1, 0);
  } else if (face === 'BACK') {
    u.set(-1, 0, 0);
    v.set(0, 1, 0);
  } else if (face === 'LEFT') {
    u.set(0, 0, 1);
    v.set(0, 1, 0);
  } else if (face === 'RIGHT') {
    u.set(0, 0, -1);
    v.set(0, 1, 0);
  } else if (face === 'TOP') {
    u.set(1, 0, 0);
    v.set(0, 0, -1);
  } else if (face === 'BOTTOM') {
    u.set(1, 0, 0);
    v.set(0, 0, 1);
  }
  return { normal, u, v };
}
