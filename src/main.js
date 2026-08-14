import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';

import { audio } from './audio.js';
import { AmbientCubeField } from './field.js';
import { VolumetricLight } from './volumetric.js';
import { CubeSwarm } from './swarm.js';
import { CUBE_STATES } from './stateMachine.js';
import { COLOR_THEME } from './theme.js';
import { CameraEffectsManager } from './cameraEffects.js';
import { PortalEnergyController } from './portalEnergyController.js';
import { CubeDestabilizationController } from './cubeDestabilizationController.js';
import { ParticleStateController } from './particleStateController.js';
import { RealityDistortionController } from './realityDistortionController.js';
import { CameraImpactController } from './cameraImpactController.js';
import { UniverseReactionController } from './universeReactionController.js';
import { LivingUniverseLayer } from './livingUniverseLayer.js';
import { EnergyStreamsManager } from './energyStreams.js';
import { SkillsExperienceController } from './skillsExperienceController.js';
import { SkillAttractorField } from './skillAttractorField.js';
import { AchievementExperienceController } from './achievementExperienceController.js';
import { ProjectExperienceController } from './projectExperienceController.js';
import { AboutExperienceController } from './aboutExperienceController.js';
import { ContactExperienceController } from './contactExperienceController.js';

// ── MOBILE DETECTION & DEVICE PROFILES ───────────────────────────────────────
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const isMobile = isMobileDevice || window.innerWidth < 768;

const getDeviceProfile = () => {
  const w = window.innerWidth;
  // bloomBase is raw strength (reduced to Desktop:0.22, Tablet:0.18, Mobile:0.12 for clean, professional look)
  // noiseBase is raw grainStrength (Desktop:0.06, Tablet:0.04, Mobile:0.02)
  // particleScale scales down the 4980 particle count (Desktop:1, Laptop:0.75, Tablet:0.45, Mobile:0.25)
  if (w >= 1440) return { type: 'desktop', pixelRatio: 2.0, shadowMap: 2048, targetX: 1.7, scale: 0.92, particlescale: 0.92, bloomBase: 0.22, noiseBase: 0.06 };
  if (w >= 1280) return { type: 'laptop', pixelRatio: 1.75, shadowMap: 2048, targetX: 1.2, scale: 0.92, particlescale: 0.69, bloomBase: 0.22, noiseBase: 0.06 };
  if (w >= 768) return { type: 'tablet', pixelRatio: 1.5, shadowMap: 1024, targetX: 0.8, scale: 0.78, particleScale: 0.45, bloomBase: 0.18, noiseBase: 0.04 };
  if (w >= 480) return { type: 'mobile', pixelRatio: 1.25, shadowMap: 512, targetX: 0, scale: 0.69, particleScale: 0.25, bloomBase: 0.12, noiseBase: 0.02 };
  return { type: 'mobileSmall', pixelRatio: 1.0, shadowMap: 512, targetX: 0, scale: 0.64, particleScale: 0.15, bloomBase: 0.10, noiseBase: 0.02 };
};
window.currentDeviceProfile = getDeviceProfile(); let currentDeviceProfile = window.currentDeviceProfile;


// ── GLOBAL STATE ─────────────────────────────────────────────────────────────
let scene, camera, renderer, composer, bloomPass, cameraEffects;
let field, volumetricLight, cube;
let accentLight, rimLight, rimLight2, centerAmberLight, spotLight;
let livingUniverse, energyStreams;
let skillsBloomFactor = 0.0;

window.cinematicCamera = { targetZOffset: 0, offsetX: 0, offsetY: 0 };

// ── PHASE 2 CONTROLLERS ───────────────────────────────────────────────────────
let portalEnergyCtrl, destabilizationCtrl, particleStateCtrl, realityDistortionCtrl;
let phase2EnergyLevel = 0.0;  // 0 = stable, 1 = suspended failure
let activeDestabilizationTimeline = null;
const PORTAL_WORLD_POS = new THREE.Vector3(0, 0, 1.5); // world pos of front portal

// ── PHASE 3 CONTROLLERS ───────────────────────────────────────────────────────
let cameraImpactCtrl, universeReactionCtrl;

// ── PHASE 4, 5, 6, 7 & 8 CONTROLLERS ─────────────────────────────────────────
let skillsExperienceCtrl, skillAttractorField, achievementExperienceCtrl, projectExperienceCtrl, aboutExperienceCtrl, contactExperienceCtrl;
let phase4ScrollReady = false;
let uiHoverFactor = 0.0;
let isUIHovered = false;
let hoverTargetCenter = null;
let mouseRelX = 0;
let mouseRelY = 0;

// Mouse world-space tracking for field interaction
const _mousePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const _mouseRay   = new THREE.Raycaster();
const _mouseWorld = new THREE.Vector3();
const _mouseNDC   = new THREE.Vector2();
let isPointerDown = false;
let lastMouse = new THREE.Vector2();
let startMousePos = new THREE.Vector2();
let connectionTargets = [];
let hoveredTargetIdx = -1;
let isOverlayOpen = false;
  document.body.classList.remove('focus-mode');

// Mini Cube HUD variables
let miniScene, miniCamera, miniRenderer, miniCubeGroup;

// Cinematic Scroll Tracking State
let scrollProgress = 0;
let targetScrollProgress = 0;
let lastScrollProgress = 0;
let scrollSpeed = 0;
let scrollVelocity = 0;
let lastActiveState = '';

const CONNECTION_URLS = [
  'https://github.com/sanya-6976',
  'https://linkedin.com/in/sanya-jaiswal-ba1a55354',
  '#',
  'mailto:sanyakumarjaiswal@gmail.com'
];

const CONNECTION_NAMES = [
  'GITHUB REPOSITORY',
  'LINKEDIN PROFILE',
  'PROFESSIONAL RESUME',
  'DIRECT EMAIL'
];

// Camera physics and orbit parameters
let targetCameraZ = 11.0;
let currentCameraZ = 11.0;
let targetCameraOffset = new THREE.Vector2(0, 0);
let currentCameraOffset = new THREE.Vector2(0, 0);
let orbitAngle = 0;
let lastTime = 0;
const hud = document.getElementById('hud');
// ── INITIALIZATION ────────────────────────────────────────────────────────────
function init() {
  const canvas = document.getElementById('canvas3d');

  // Scene setup with deep dark void
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#050505');
  scene.fog = new THREE.FogExp2('#050505', 0.028);  // Subtle depth fog

  // Camera with massive negative space
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, currentCameraZ);

  // Renderer configuration
  renderer = new THREE.WebGLRenderer({ canvas, antialias: currentDeviceProfile.pixelRatio <= 1.5, alpha: false, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, currentDeviceProfile.pixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92; 

  // Lighting — Electric Blue primary, Deeper Purple rims
  scene.add(new THREE.AmbientLight('#03030a', 0.8));

  spotLight = new THREE.SpotLight('#ffffff', 10);
  spotLight.position.set(5, 10, 5);
  spotLight.angle = Math.PI / 6;
  spotLight.penumbra = 0.9;
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.set(currentDeviceProfile.shadowMap, currentDeviceProfile.shadowMap);
  spotLight.shadow.bias = -0.001;
  scene.add(spotLight);

  // Deep blue void fill
  const deepFill = new THREE.DirectionalLight('#010318', 1.5);
  deepFill.position.set(-8, 4, -8);
  scene.add(deepFill);

  // Deeper Purple rim lights for dual-rim silhouette bloom
  rimLight = new THREE.DirectionalLight(COLOR_THEME.secondary, 1.6);
  rimLight.position.set(-6, -2, -5);
  scene.add(rimLight);

  rimLight2 = new THREE.DirectionalLight(COLOR_THEME.secondary, 1.4);
  rimLight2.position.set(6, 2, -5);
  scene.add(rimLight2);

  // Electric Blue accent key light (primary energy/key light)
  accentLight = new THREE.PointLight(COLOR_THEME.primary, 2.0, 14);
  accentLight.position.set(0, -5, 2);
  scene.add(accentLight);

  // Center Electric Blue point light for glowing core effect
  centerAmberLight = new THREE.PointLight(COLOR_THEME.accent, 4.0, 15);
  centerAmberLight.position.set(0, 0, 0);
  scene.add(centerAmberLight);

  const fillLight = new THREE.DirectionalLight('#ffffff', 0.25);
  fillLight.position.set(8, 2, 4);
  scene.add(fillLight);

  // Volumetric orange light cone (representing primary key light)
  volumetricLight = new VolumetricLight(COLOR_THEME.primary, 0.15);
  volumetricLight.mesh.position.set(0, 10, 0);
  scene.add(volumetricLight.mesh);

  // Anti-gravity ambient cube field
  field = new AmbientCubeField();
  window.field = field;
  field.mesh.visible = false;
  scene.add(field.mesh);

  // Voxel swarm Cube Engine
  cube = new CubeSwarm();
  window.cube = cube;
  cube.group.visible = false; 
  scene.add(cube.group);

  // Create 4 invisible interaction targets for social icons in CONNECTION_ICONS state
  createConnectionTargets();

  // Initialize background cinematic universe
  livingUniverse = new LivingUniverseLayer(scene);
  energyStreams = new EnergyStreamsManager(scene);

  // Phase 2 controllers
  portalEnergyCtrl      = new PortalEnergyController();
  destabilizationCtrl   = new CubeDestabilizationController(27);
  particleStateCtrl     = new ParticleStateController();
  realityDistortionCtrl = new RealityDistortionController();
  window.realityDistortionCtrl = realityDistortionCtrl;

  const navAchievements = document.querySelector('[data-target="achievements"]') || document.getElementById('nav-achievements');
  if (navAchievements) {
    navAchievements.addEventListener('click', (e) => {
      e.preventDefault();
      if (!achievementExperienceCtrl) {
        achievementExperienceCtrl = new AchievementExperienceController(cube, camera);
        window.acCtrl = achievementExperienceCtrl;
      }
      achievementExperienceCtrl.mount();
      achievementExperienceCtrl.show();
      hideHero();
      hideProjects();
    });
  }

  // Post-processing
  setupPostProcessing();

  // Phase 3 controllers
  cameraImpactCtrl = new CameraImpactController(camera, composer?.passes[2], bloomPass);
  window.cameraImpactCtrl = cameraImpactCtrl;
  cameraEffects = cameraImpactCtrl.manager;
  universeReactionCtrl = new UniverseReactionController();

  // Phase 4 controllers
  skillAttractorField = new SkillAttractorField();
  skillsExperienceCtrl = new SkillsExperienceController(skillAttractorField, camera);
  skillsExperienceCtrl.mount();

  // Phase 5 controllers
  achievementExperienceCtrl = new AchievementExperienceController(cube, camera);
  achievementExperienceCtrl.mount();

  // Phase 6 controllers
  projectExperienceCtrl = new ProjectExperienceController(cube, camera);
  projectExperienceCtrl.mount();

  // Phase 7 controllers
  aboutExperienceCtrl = new AboutExperienceController(cube, camera);
  aboutExperienceCtrl.mount();

  // Phase 8 controllers
  contactExperienceCtrl = new ContactExperienceController(cube, camera);
  contactExperienceCtrl.mount();

  window.onVoxelCloudReady = preparePhase4Scroll;
  window.onReassemblyComplete = () => {
    console.log("[Main] Reassembly complete. Resetting scroll...");
    preparePhase4Scroll();
  };

  // Input event listeners
  setupEventListeners();

  // Environment reflections mapping
  setupEnvironmentReflection();

  // Initialize mini Rubik's Cube HUD
  initMiniCubeHUD();

  // Start render loop FIRST so Three.js renders before loader completes
  animate(0);

  // Boot loader
  startLoader();
}

// ── POST-PROCESSING ───────────────────────────────────────────────────────────
function setupPostProcessing() {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    currentDeviceProfile.bloomBase,
    0.55, 0.84
  );
  composer.addPass(bloomPass);
  window.bloomPass = bloomPass;

  const vignetteGrainShader = {
    uniforms: {
      tDiffuse:          { value: null },
      uVignetteOffset:   { value: 0.88 }, 
      uVignetteDarkness: { value: 1.6 },  
      uGrainIntensity:   { value: currentDeviceProfile.noiseBase }, 
      uChromaticAberration: { value: 0.0015 },
      uTime:             { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uVignetteOffset, uVignetteDarkness, uGrainIntensity, uTime, uChromaticAberration;
      varying vec2 vUv;
      float random(vec2 p) { return fract(sin(dot(p, vec2(12.71, 31.17))) * 43758.5453123); }
      void main() {
        // Radial chromatic aberration
        vec2 dir = vUv - 0.5;
        vec2 uvR = vUv + dir * uChromaticAberration;
        vec2 uvG = vUv;
        vec2 uvB = vUv - dir * uChromaticAberration;
        
        float r = texture2D(tDiffuse, uvR).r;
        float g = texture2D(tDiffuse, uvG).g;
        float b = texture2D(tDiffuse, uvB).b;
        float a = texture2D(tDiffuse, uvG).a;
        
        vec4 texel = vec4(r, g, b, a);
        float noise = (random(vUv + uTime * 0.05) - 0.5) * uGrainIntensity;
        vec3 color = texel.rgb + noise;
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        float vignette = smoothstep(uVignetteOffset, uVignetteOffset - 0.55, dist);
        color = mix(color, color * vignette, uVignetteDarkness);
        gl_FragColor = vec4(color, texel.a);
      }
    `
  };
  composer.addPass(new ShaderPass(vignetteGrainShader));
}

// ── LOADER ────────────────────────────────────────────────────────────────────
function startLoader() {
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderStatus = document.getElementById('loader-status');

  const statusMessages = [
    'INITIALISING CORE...',
    'BUILDING INTELLIGENT EXPERIENCES...',
    'FORGING KNOWLEDGE...',
    'SYSTEM READY.'
  ];

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 8) + 4;
    if (progress > 100) progress = 100;
    loaderBar.style.width = `${progress}%`;
    if (progress < 30) loaderStatus.innerText = statusMessages[0];
    else if (progress < 60) loaderStatus.innerText = statusMessages[1];
    else if (progress < 90) loaderStatus.innerText = statusMessages[2];
    else loaderStatus.innerText = statusMessages[3];

    if (progress === 100) {
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('fade-out'); document.body.classList.remove('loading');

        // Initialize dormant states
        cube.dormant = true;
        cube.dormantProgress = 0.0;
        cube.blueGlowProgress = 0.0;
        cube.purpleGlowProgress = 0.0;
        cube.orangeGlowProgress = 0.0;
        cube.centerPortalGlow = 0.5;
        cube.amberMaterial.emissiveIntensity = 2.2;
        field.material.opacity = 0.0;
        
        cube.group.visible = true;
        field.mesh.visible = true;
        
        camera.position.z = 16.0;
        currentCameraZ = 16.0;

        rimLight.intensity = 0;
        rimLight2.intensity = 0;
        accentLight.intensity = 0;
        centerAmberLight.intensity = 0;

        // Awakening Sequence Timeline
        const tl = gsap.timeline();

        // 1. Dormant phase: Cube appears dormant (wait 0.8s)
        tl.to({}, { duration: 0.8 });

        // 2. Electric Blue seam energy flows first
        tl.to(cube, {
          blueGlowProgress: 1.0,
          duration: 1.6,
          ease: 'power2.inOut',
          onStart: () => {
            gsap.to(accentLight, { intensity: 2.0, duration: 1.6, ease: 'power2.inOut' });
          }
        });

        // 3. Deeper Purple rim lighting appears second
        tl.to(cube, {
          purpleGlowProgress: 1.0,
          duration: 1.5,
          ease: 'power2.inOut',
          onStart: () => {
            gsap.to(rimLight, { intensity: 1.6, duration: 1.5, ease: 'power2.inOut' });
            gsap.to(rimLight2, { intensity: 1.4, duration: 1.5, ease: 'power2.inOut' });
          }
        }, '-=0.8');

        // 4. Center portal activates
        tl.to(cube, {
          orangeGlowProgress: 1.0,
          centerPortalGlow: 2.0,
          duration: 1.2,
          ease: 'power2.out',
          onStart: () => {
            gsap.to(centerAmberLight, { intensity: 4.0, duration: 1.2, ease: 'power2.out' });
          }
        }, '-=0.5');

        // 5. Particles begin orbiting
        tl.to(field.material, {
          opacity: 1.0,
          duration: 1.8,
          ease: 'power2.inOut'
        }, '-=0.8');

        // 6. Cube begins floating — universe comes alive
        tl.to(cube, {
          dormantProgress: 1.0,
          duration: 2.2,
          ease: 'power3.out',
          onStart: () => {
            cube.dormant = false;
            gsap.to(camera.position, { z: targetCameraZ, duration: 2.2, ease: 'power3.out' });
            gsap.to(rimLight, { intensity: 1.6, duration: 2.0, ease: 'power2.inOut' });
            gsap.to(accentLight, { intensity: 2.0, duration: 2.2, ease: 'power2.inOut' });
          }
        }, '-=1.2');

        tl.call(preparePhase4Scroll, null, '+=0.5');

      }, 500);
    }
  }, 80);
}

// ── ENVIRONMENT MAP GENERATOR ───────────────────────────────────────────────
function setupEnvironmentReflection() {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  const lightGeo = new THREE.BoxGeometry(4, 12, 4);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const softbox1 = new THREE.Mesh(lightGeo, lightMat);
  softbox1.position.set(-10, 6, -10);
  envScene.add(softbox1);

  const softbox2 = new THREE.Mesh(lightGeo, lightMat);
  softbox2.position.set(10, -6, 10);
  envScene.add(softbox2);

  const softbox3 = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 4), lightMat);
  softbox3.position.set(0, 12, 0);
  envScene.add(softbox3);

  const envTarget = pmremGenerator.fromScene(envScene);
  scene.environment = envTarget.texture;

  pmremGenerator.dispose();
}

// ── AUDIO UI ──────────────────────────────────────────────────────────────────
function setupAudio() {
  const audioToggle = document.getElementById('audio-toggle');
  const volumeSlider = document.getElementById('volume-slider');
  const volumePct = document.getElementById('volume-pct');
  const fileInput = document.getElementById('audio-file-input');
  const iconOn = document.getElementById('audio-icon-on');
  const iconOff = document.getElementById('audio-icon-off');

  audioToggle?.addEventListener('click', async () => {
    await audio.init();
    const isMuted = audio.toggleMute();
    if (isMuted) {
      iconOff?.classList.remove('hidden');
      iconOn?.classList.add('hidden');
    } else {
      iconOff?.classList.add('hidden');
      iconOn?.classList.remove('hidden');
    }
  });

  volumeSlider?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value) / 100;
    audio.setVolume(val);
    if (volumePct) volumePct.innerText = `${e.target.value}%`;
  });

  fileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await audio.loadCustomAmbient(file);
      if (audio.isMuted) {
        audio.toggleMute();
        iconOff?.classList.add('hidden');
        iconOn?.classList.remove('hidden');
      }
    }
  });
}

// ── EVENT LISTENERS ───────────────────────────────────────────────────────────
function setupEventListeners() {
  setupAudio();
  let resizeTimeout; window.addEventListener('resize', () => { clearTimeout(resizeTimeout); resizeTimeout = setTimeout(onWindowResize, 150); });

  // ── Custom cursor tracking ──────────────────────────────────────────────────
  const cursorDot  = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let ringX = 0, ringY = 0;

  // Cinematic Interaction Phase 4: Global Hover Tracking
  uiHoverFactor = 0.0;
  isUIHovered = false;
  hoverTargetCenter = null;
  mouseRelX = 0;
  mouseRelY = 0;

  window.addEventListener('mousemove', (e) => {
    if (cursorDot)  { cursorDot.style.left = e.clientX + 'px'; cursorDot.style.top = e.clientY + 'px'; }
    // Ring follows with lag
    ringX += (e.clientX - ringX) * 0.12;
    ringY += (e.clientY - ringY) * 0.12;
    if (cursorRing) { cursorRing.style.left = ringX + 'px'; cursorRing.style.top = ringY + 'px'; }

    // Relative mouse for camera pan/tilt (-1 to 1)
    mouseRelX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseRelY = -(e.clientY / window.innerHeight) * 2 + 1;
    
    // Check if hovering a cinematic card or any interactive links/buttons
    const target = e.target.closest('.skill-card, .achievement-card, .project-card, .journey-node, .contact-card, .contact-module');
    const isInteractive = e.target.closest('a, button, [onclick], .contact-node, .ac-navigation button, .sk-tab, .sk-row');

    if (isInteractive || target) {
      document.body.classList.add('cursor-hover');
    } else {
      document.body.classList.remove('cursor-hover');
    }

    if (target) {
      isUIHovered = true;
      const rect = target.getBoundingClientRect();
      hoverTargetCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    } else {
      isUIHovered = false;
      hoverTargetCenter = null;
    }
  });

  // Smooth ring animation
  function animateCursorRing() {
    requestAnimationFrame(animateCursorRing);
    if (cursorRing) { cursorRing.style.left = ringX + 'px'; cursorRing.style.top = ringY + 'px'; }
  }
  animateCursorRing();

  // Hide hint after 8s
  setTimeout(() => {
    const hint = document.getElementById('field-hint');
    if (hint) hint.style.opacity = '0';
  }, 9000);

  // Skill card hover listeners for swarm morphing
  const skillCards = document.querySelectorAll('.skill-card');
  skillCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      const skillName = card.dataset.skill;
      if (skillName && cube) {
        cube.setHoveredSkillLogo(skillName.toUpperCase());
      }
    });
    card.addEventListener('mouseleave', () => {
      if (cube) {
        cube.setHoveredSkillLogo(null);
      }
    });
  });

  // Scroll container setup — enabled initially for Phase 3 narrative flow
  const scrollContainer = document.getElementById('scroll-container');
  if (scrollContainer) {
    const inner = scrollContainer.firstElementChild;
    if (inner) inner.style.height = '800vh';
    scrollContainer.style.display = 'block';

    // Register scroll event listener immediately for robust tracking
    scrollContainer.addEventListener('scroll', () => {
      const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
      if (maxScroll > 0) {
        targetScrollProgress = scrollContainer.scrollTop / maxScroll;
        console.log(`[ScrollContainer] Scroll event: scrollTop = ${scrollContainer.scrollTop}, maxScroll = ${maxScroll}, targetScrollProgress = ${targetScrollProgress}`);
      }
    }, { passive: true });
  }

  // Global wheel/scroll forwarding to bypass overlay pointer-events conflicts
  window.addEventListener('wheel', (e) => {
    const container = document.getElementById('scroll-container');
    if (container && container.style.display !== 'none') {
      container.scrollTop += e.deltaY;
    }
  }, { passive: true });

  // Global touchmove forwarding to bypass touch scroll block on canvas
  let globalTouchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      globalTouchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    const container = document.getElementById('scroll-container');
    if (container && container.style.display !== 'none' && e.touches.length === 1) {
      const deltaY = globalTouchStartY - e.touches[0].clientY;
      container.scrollTop += deltaY;
      globalTouchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  // Intercept scroll/wheel/touch outside overlay to close it
  window.addEventListener('wheel', (e) => {
    if (isOverlayOpen) {
      if (!e.target.closest('.overlay-content-panel') && !e.target.closest('.overlay-back-btn')) {
        closeSectionOverlay();
      }
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isOverlayOpen) {
      if (!e.target.closest('.overlay-content-panel') && !e.target.closest('.overlay-back-btn')) {
        closeSectionOverlay();
      }
    }
  }, { passive: true });

  const overlay = document.getElementById('cube-section-overlay');
  overlay?.addEventListener('wheel', (e) => {
    e.stopPropagation();
  });
  overlay?.addEventListener('touchmove', (e) => {
    e.stopPropagation();
  });

  const backBtn = document.getElementById('overlay-back-btn');
  backBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeSectionOverlay();
  });

  // Reactor Overload / Restore Dashboard Button (Scroll-linked)
  const overloadBtn = document.getElementById('overload-btn');
  if (overloadBtn) {
    overloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!cube) return;
      const container = document.getElementById('scroll-container');
      if (!container) return;
      const maxScroll = container.scrollHeight - container.clientHeight;
      
      if (scrollProgress < 0.15) {
        // Smoothly scroll to 15% to trigger explosion
        gsap.to(container, {
          scrollTop: maxScroll * 0.15,
          duration: 4.5,
          ease: 'power2.out'
        });
      } else {
        // Smoothly scroll back to 0 to restore integrated cube
        gsap.to(container, {
          scrollTop: 0,
          duration: 4.5,
          ease: 'power3.inOut'
        });
      }
    });
  }

  // Mouse drag spinning registered globally to avoid blocking scroll actions
  let mouseDownHoveredFace = null;
  window.addEventListener('mousedown', (e) => {
    if (e.target.closest('#audio-control') || e.target.closest('.audio-control') || e.target.closest('#minicube-hud') || e.target.closest('.minicube-hud')) return;
    if (cube.clickedFaceKey) return;
    isPointerDown = true;
    lastMouse.set(e.clientX, e.clientY);
    startMousePos.set(e.clientX, e.clientY);
    mouseDownHoveredFace = cube.hoveredFace;
  });

  window.addEventListener('mousemove', (e) => {
    const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

    // Gentle camera parallax offset + Cinematic Director offsets
    targetCameraOffset.x = mouseX * 1.5 + window.cinematicCamera.offsetX;
    targetCameraOffset.y = mouseY * 1.0 + window.cinematicCamera.offsetY;

    // Mouse movement influences cube rotation
    if (cube) {
      cube.targetMouseRotation.x = mouseY * 0.22;
      cube.targetMouseRotation.y = mouseX * 0.22;
    }

    // Project mouse onto z=0 world plane for field interaction
    _mouseNDC.set(mouseX, mouseY);
    _mouseRay.setFromCamera(_mouseNDC, camera);
    _mouseRay.ray.intersectPlane(_mousePlane, _mouseWorld);
    if (field && _mouseWorld) field.setMouseWorld(_mouseWorld.x, _mouseWorld.y);

    if (isPointerDown) {
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      cube.handleDrag(dx, dy);
      lastMouse.set(e.clientX, e.clientY);
    }

    // Raycast check for social connections or face hovering
    updateRaycast(mouseX, mouseY);
  });

  window.addEventListener('mouseup', (e) => {
    if (isPointerDown) {
      isPointerDown = false;
      cube.releaseDrag();

      // Trigger portal click energy wave on quick clicks
      const dist = startMousePos.distanceTo(new THREE.Vector2(e.clientX, e.clientY));
      if (dist < 15) {
        // If we are in CONNECTION_ICONS state and click on one of the targets:
        if (cube.currentState === 'CONNECTION_ICONS' && hoveredTargetIdx !== -1) {
          const target = connectionTargets[hoveredTargetIdx];
          if (target && target.userData && target.userData.url) {
            audio.playClickChime();
            window.open(target.userData.url, '_blank');
            return;
          }
        }

        const face = mouseDownHoveredFace || cube.hoveredFace;
        const isCenterPortal = (face && cube.hoveredGridCoords && cube.hoveredGridCoords.u === 0 && cube.hoveredGridCoords.v === 0);
        if (isCenterPortal && !cube.dormant) {
          audio.playClickChime();
          // Trigger a beautiful light flash pulse on the center portal!
          gsap.fromTo(cube, { centerPortalGlow: 5.5 }, { centerPortalGlow: 2.0, duration: 1.0, ease: 'power2.out' });
          openSectionOverlay(face);
        }
      }
    }
  });

  // Touch spin interactions registered globally
  let touchStartHoveredFace = null;
  window.addEventListener('touchstart', (e) => {
    if (e.target.closest('#audio-control') || e.target.closest('.audio-control') || e.target.closest('#minicube-hud') || e.target.closest('.minicube-hud')) return;
    if (cube.clickedFaceKey) return;
    if (e.touches.length === 1) {
      isPointerDown = true;
      lastMouse.set(e.touches[0].clientX, e.touches[0].clientY);
      startMousePos.set(e.touches[0].clientX, e.touches[0].clientY);

      const touchX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      const touchY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
      mouseVec.set(touchX, touchY);
      raycaster.setFromCamera(mouseVec, camera);
      const intersects = raycaster.intersectObjects(cube.faceDetectorGroup.children);
      if (intersects.length > 0) {
        touchStartHoveredFace = intersects[0].object.userData.faceName;
      } else {
        touchStartHoveredFace = null;
      }
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1 && isPointerDown) {
      const dx = e.touches[0].clientX - lastMouse.x;
      const dy = e.touches[0].clientY - lastMouse.y;
      // Drag left/right to orbit, ignore heavy vertical swipes meant for scrolling
      if (Math.abs(dx) > Math.abs(dy) * 0.5) {
        cube.handleDrag(dx * 1.4, dy * 1.4); 
      }
      lastMouse.set(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (isPointerDown) {
      isPointerDown = false;
      cube.releaseDrag();

      const endX = e.changedTouches[0]?.clientX || lastMouse.x;
      const endY = e.changedTouches[0]?.clientY || lastMouse.y;
      const dist = startMousePos.distanceTo(new THREE.Vector2(endX, endY));
      if (dist < 15) {
        const touchX = (endX / window.innerWidth) * 2 - 1;
        const touchY = -(endY / window.innerHeight) * 2 + 1;
        
        // If we are in CONNECTION_ICONS state and click on one of the targets:
        if (cube.currentState === 'CONNECTION_ICONS' && hoveredTargetIdx !== -1) {
          const target = connectionTargets[hoveredTargetIdx];
          if (target && target.userData && target.userData.url) {
            audio.playClickChime();
            window.open(target.userData.url, '_blank');
            return;
          }
        }

        mouseVec.set(touchX, touchY);
        raycaster.setFromCamera(mouseVec, camera);
        const intersects = raycaster.intersectObjects(cube.faceDetectorGroup.children);
        if (intersects.length > 0) {
          const faceName = intersects[0].object.userData.faceName;
          const uv = intersects[0].uv;
          
          const gridCoords = cube.getGridCoords(uv);
          const isCenterPortal = (gridCoords.u === 0 && gridCoords.v === 0);
          
          if (isCenterPortal && !cube.dormant) {
            audio.playClickChime();
            gsap.fromTo(cube, { centerPortalGlow: 5.5 }, { centerPortalGlow: 2.0, duration: 1.0, ease: 'power2.out' });
            openSectionOverlay(faceName);
          } else {
            // General tap on a face: toggle preview hover state!
            if (cube.hoveredFace === faceName) {
              cube.setHoveredFace(null);
            } else {
              cube.setHoveredFace(faceName, uv);
            }
          }
        } else {
          // Tap outside: clear hover preview
          cube.setHoveredFace(null);
        }
      }
    }
  });
}

// ── RESIZE ────────────────────────────────────────────────────────────────────
function onWindowResize() {
  currentDeviceProfile = getDeviceProfile();
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, currentDeviceProfile.pixelRatio));
  composer.setSize(window.innerWidth, window.innerHeight);
  
  // Dynamically adapt bloom and noise base intensities on resize
  if (bloomPass) bloomPass.strength = 1.8 * currentDeviceProfile.bloomBase;
  if (cameraEffects && cameraEffects.uniforms && cameraEffects.uniforms.uGrainIntensity) {
    cameraEffects.uniforms.uGrainIntensity.value = 0.032 * currentDeviceProfile.noiseBase;
  }
}

// ── REACTOR OVERLOAD DASHBOARD PANEL UPDATE ────────────────────────────────────
let lastOverloadState = null;
function updateOverloadPanel() {
  if (!cube || !cube.stateMachine) return;
  const state = cube.stateMachine.state;
  if (state === lastOverloadState) return;
  lastOverloadState = state;

  const panel = document.getElementById('overload-panel');
  const btnText = document.querySelector('#overload-btn .overload-btn-text');
  const status = document.getElementById('overload-status');

  if (!panel || !btnText || !status) return;

  // Clear existing state classes
  panel.classList.remove('warning', 'critical', 'blue-restore');

  switch (state) {
    case 'INTEGRATED':
      btnText.textContent = 'EXPLORE JOURNEY';
      status.textContent = 'REACTOR CORE: STABLE';
      break;
    case 'DESTABILIZING':
      panel.classList.add('warning');
      btnText.textContent = 'OVERLOADING...';
      status.textContent = 'WARNING: CORE UNSTABLE';
      break;
    case 'CRACKING':
      panel.classList.add('critical');
      btnText.textContent = 'CRACKING...';
      status.textContent = 'CRITICAL: SEAM SPARKS ACTIVE';
      break;
    case 'LEVITATING':
      panel.classList.add('critical');
      btnText.textContent = 'LEVITATING...';
      status.textContent = 'GRAVITY FIELD: COLLAPSED';
      break;
    case 'TIME_SUSPENSION':
      panel.classList.add('critical');
      btnText.textContent = 'TIME FROZEN';
      status.textContent = 'TIME SUSPENSION FIELD ACTIVE';
      break;
    case 'EXPLODING':
      panel.classList.add('critical');
      btnText.textContent = 'DETONATING...';
      status.textContent = 'CORE DETONATION: RUPTURE';
      break;
    case 'VOXEL_CLOUD':
      panel.classList.add('blue-restore');
      btnText.textContent = 'RESTORE CUBE CORE';
      status.textContent = 'VOXEL FIELD: STABLE CLOUD';
      break;
    case 'REASSEMBLING':
      panel.classList.add('blue-restore');
      btnText.textContent = 'RESTORING...';
      status.textContent = 'RECONSTRUCTION INITIATED';
      break;
  }
}

// ── RENDER LOOP ───────────────────────────────────────────────────────────────
function animate(timestamp) {
  requestAnimationFrame(animate);
  const time = timestamp * 0.001;
  const deltaTime = Math.min(0.1, time - lastTime);
  lastTime = time;

  updateOverloadPanel();

  // Smooth scroll interpolation (cinematic lag / inertia)
  const easeFactor = 1.0 - Math.exp(-6.0 * deltaTime);
  scrollProgress = THREE.MathUtils.lerp(scrollProgress, targetScrollProgress, easeFactor);
  //Hero HUD visiblility 
  const heroVisibility = Math.max(0 , 
    Math.min(1 , (0.12 - scrollProgress) / 0.12)
  );

  if(hud){
    hud.style.opacity = heroVisibility; 
    hud.style.pointerEvents = heroVisibility > 0.05 ? 'auto' : 'none';
    hud.style.visibility = heroVisibility > 0.05 ? 'visible' : 'hidden';

    hud.style.transform = `translateY(${(1 - heroVisibility) * -30}px)`;
  }

  const heroFooter = document.querySelector('.hero-footer');
  const heroHeader = document.querySelector('.hero-header');
  if (heroFooter) {
    heroFooter.style.opacity = heroVisibility;
    heroFooter.style.pointerEvents = heroVisibility > 0.05 ? 'auto' : 'none';
    heroFooter.style.visibility = heroVisibility > 0.05 ? 'visible' : 'hidden';
  }
  if (heroHeader) {
    heroHeader.style.opacity = heroVisibility;
    heroHeader.style.pointerEvents = heroVisibility > 0.05 ? 'auto' : 'none';
    heroHeader.style.visibility = heroVisibility > 0.05 ? 'visible' : 'hidden';
  }

  if (livingUniverse) {
    livingUniverse.update(time, deltaTime);
  }
  if (energyStreams && cube) {
    energyStreams.update(deltaTime, time, cube.currentCompressionIntensity || 0.0);
  }

  const clampedProgress = Math.max(0, Math.min(1, scrollProgress));

  const FRACTURE_STATES = ['DESTABILIZING', 'CRACKING', 'LEVITATING', 'TIME_SUSPENSION', 'EXPLODING'];
  const inFractureSequence = FRACTURE_STATES.includes(cube?.stateMachine?.state);
  const inPostDetonation = cube?.currentState === 'VOXEL_CLOUD' && phase4ScrollReady;

  // Calculate scroll speed & velocity
  scrollVelocity = (scrollProgress - lastScrollProgress) / (deltaTime || 0.016);
  lastScrollProgress = scrollProgress;
  scrollSpeed = Math.min(Math.abs(scrollVelocity), 1.5);
  // Cinematic Interaction Phase 4: Compute UI Hover state
  uiHoverFactor = THREE.MathUtils.lerp(uiHoverFactor, isUIHovered ? 1.0 : 0.0, 0.08);

  // Cinematic Interaction Phase 5: Ambient Particle Intelligence (Subconscious Formation Attraction)
  let formationAttract = 0;
  if (cube && cube.currentState === 'VOXEL_CLOUD') {
     const formations = [
       cube.getSkillsFormation(),
       cube.getAchievementFormation(),
       cube.getProjectFormation(),
       cube.getJourneyFormation(),
       cube.getGatewayFormation(),
       cube.getFinaleFormation()
     ];
     for (let i=0; i<formations.length; i++) {
       const fm = formations[i];
       if (fm && fm.state === 'FORMING') {
          // Compression peaks around 22% of formation progress
          const fp = fm.formationProgress || 0;
          if (fp < 0.22) {
             // Ramp up during compression
             formationAttract = Math.max(formationAttract, fp / 0.22);
          } else {
             // Slowly relax after compression
             formationAttract = Math.max(formationAttract, 1.0 - (fp - 0.22) / 0.78);
          }
       }
     }
  }

  // Unproject for particles (PART 2)
  if (isUIHovered && hoverTargetCenter && field) {
    const vec = new THREE.Vector3(
       (hoverTargetCenter.x / window.innerWidth) * 2 - 1,
       -(hoverTargetCenter.y / window.innerHeight) * 2 + 1,
       0.5
    );
    vec.unproject(camera);
    const dir = vec.sub(camera.position).normalize();
    const distance = -camera.position.z / (dir.z || -0.001); 
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));
    field.setHoverTarget(pos.x, pos.y, 0);
  } else if (field) {
    field.clearHoverTarget();
  }

  // Energy response: Bloom (PART 3)
  let dynamicBloomTarget = 0.24;
  if (window.bloomPass) {
    const baseStrength = currentDeviceProfile.bloomBase * 0.24;
    dynamicBloomTarget = baseStrength + (uiHoverFactor * 0.05) + (formationAttract * 0.08);

    // Smoothly transition skillsBloomFactor (active during Skills section)
    const targetSkillsFactor = (clampedProgress >= 0.15 && clampedProgress < 0.30) ? 1.0 : 0.0;
    skillsBloomFactor = THREE.MathUtils.lerp(skillsBloomFactor, targetSkillsFactor, 0.08);

    // Apply Skills section refinements to bloom strength, radius, and threshold
    const finalStrength = THREE.MathUtils.lerp(Math.min(dynamicBloomTarget, 0.18), Math.min(dynamicBloomTarget, 0.18) * 0.75, skillsBloomFactor);
    window.bloomPass.strength = finalStrength;
    window.bloomPass.radius = THREE.MathUtils.lerp(0.55, 0.42, skillsBloomFactor);
    window.bloomPass.threshold = THREE.MathUtils.lerp(0.84, 0.89, skillsBloomFactor);
  }

  // Camera Reaction: Pan, Tilt, Push-in (PART 1)
  window.cinematicCamera.targetZOffset = -uiHoverFactor * 0.25 - (formationAttract * 0.3);
  // Apply continuous parallax override
  targetCameraOffset.x = (mouseRelX * 1.5) + (mouseRelX * 0.15 * uiHoverFactor);
  targetCameraOffset.y = (mouseRelY * 1.0) + (mouseRelY * 0.15 * uiHoverFactor);

  // Update voxel swarm and ambient cube field
  cube._globalHoverFactor = uiHoverFactor;
  cube.update(time, deltaTime, scrollProgress, scrollSpeed);
  if (field) {
    field.formationAttractionFactor = THREE.MathUtils.lerp(field.formationAttractionFactor || 0, formationAttract, 0.05);
  }
  field.update(time, scrollSpeed, scrollVelocity, inPostDetonation, clampedProgress);
  volumetricLight.update(time);



  // ── Section progress bar ────────────────────────────────────────────────────
  const progressBar = document.getElementById('section-progress-bar');
  if (progressBar) progressBar.style.width = `${clampedProgress * 100}%`;

  // Dynamic HTML Section Fades based on scrollPosition
  const scrollContainer = document.getElementById('scroll-container');
  if (scrollContainer && !inFractureSequence && !inPostDetonation) {
    const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
    const currentScrollTop = scrollProgress * maxScroll;
    const vh = window.innerHeight;

    const sections = [
      { id: 'section-projects', top: 4.0 },
      { id: 'section-skills', top: 7.0 },
      { id: 'section-achievements', top: 12.0 },
      { id: 'section-about', top: 15.0 },
      { id: 'section-experience', top: 18.0 },
      { id: 'section-contact', top: 21.0 }
    ];

    sections.forEach(sec => {
      const el = document.getElementById(sec.id);
      if (el) {
        const targetY = sec.top * vh;
        const diff = Math.abs(currentScrollTop - targetY);
        const fadeRange = vh * 0.8;
        let opacity = 1.0 - (diff / fadeRange);
        opacity = Math.max(0, Math.min(1, opacity));
        el.style.opacity = opacity;
        if (opacity > 0.1) {
          el.style.pointerEvents = 'auto';
        } else {
          el.style.pointerEvents = 'none';
        }
      }
    });
  }

  // ── Section label (bottom center) ──────────────────────────────────────────
  const sectionLabel = document.getElementById('section-label');
  if (sectionLabel && inPostDetonation) {
    const sfm = cube.getSkillsFormation();
    const labels = {
      IDLE: 'LIVING VOXEL CLOUD',
      FORMING: 'ENGINEERING SYMBOL FORMING',
      ACTIVE: 'SKILLS FORGED FROM FRACTURE',
      DISSOLVING: 'CLOUD REFORMS — JOURNEY CONTINUES'
    };
    sectionLabel.textContent = labels[sfm?.state] || 'LIVING VOXEL CLOUD';
  } else if (sectionLabel && !inFractureSequence && !inPostDetonation) {
    const SECTION_NAMES = [
      'CUBE NAVIGATOR', 'EXPANDING', 'FLOWING', 'RIVER',
      'PROJECT: SHELLSAGE', 'PROJECT: RISK ENGINE', 'PROJECT: VISUALIZER',
      'SKILL: REACT', 'SKILL: PYTHON', 'SKILL: GIT', 'SKILL: NODE.JS',
      'SKILL UNIVERSE', 'ACHIEVEMENT: TROPHY', 'ACHIEVEMENT: CERTIFICATE',
      'ACHIEVEMENT: MEDAL', 'ABOUT ME', 'DNA HELIX', 'NEURAL MAP',
      'EXPERIENCE: WORK', 'EXPERIENCE: TIMELINE', 'SINGULARITY COMPRESSING', 'CONNECT',
      'FINALE: REACT', 'FINALE: PYTHON', 'FINALE: GITHUB', 'FINALE: SHELLSAGE',
      'FINALE: PORTRAIT', 'THANK YOU FOR VISITING!'
    ];
    const labelIdx = Math.max(0, Math.min(27, Math.round(clampedProgress * 27)));
    sectionLabel.textContent = SECTION_NAMES[labelIdx];
  }

  // Group side-shifting when face is opened
  if (clampedProgress < 0.01 && cube.clickedFaceKey) {
    // Dynamic mobile positioning from device profile
    const targetGroupPos = new THREE.Vector3(currentDeviceProfile.targetX, (currentDeviceProfile.type === 'mobile' || currentDeviceProfile.type === 'mobileSmall') ? -1.3 : 0, (currentDeviceProfile.type === 'mobile' || currentDeviceProfile.type === 'mobileSmall') ? -1.0 : 0);
    cube.group.position.lerp(targetGroupPos.clone().multiplyScalar(cube.clickedFaceProgress), 1.0 - Math.exp(-6.0 * deltaTime));
  } else {
    cube.group.position.lerp(new THREE.Vector3(0, 0, 0), 1.0 - Math.exp(-6.0 * deltaTime));
  }

  // Camera targets for all 28 keyframes
  // Phase 3: Camera Director V2
  // Max movement between states: ~0.5 units
  // Smooth interpolation only, no sudden snaps.
  const cameraKeyframes = [
    // 0-3: HERO (slow orbit, breathing motion)
    { z: 11.0, y: 0.0, orbitSpeed: 0.08 },  // 0: Rubik
    { z: 11.2, y: 0.1, orbitSpeed: 0.08 },  // 1: Separated
    { z: 11.4, y: 0.2, orbitSpeed: 0.08 },  // 2: River 1
    { z: 11.5, y: 0.3, orbitSpeed: 0.08 },  // 3: River 2

    // 4-6: PROJECTS (gentle push-in)
    { z: 11.2, y: 0.3, orbitSpeed: 0.04 },  // 4: ShellSage
    { z: 10.9, y: 0.3, orbitSpeed: 0.04 },  // 5: Risk Engine
    { z: 10.6, y: 0.3, orbitSpeed: 0.04 },  // 6: Network Visualizer

    // 7-11: SKILLS (rotational orbit, precision drift)
    { z: 10.7, y: 0.2, orbitSpeed: 0.18 },  // 7: React
    { z: 10.8, y: 0.1, orbitSpeed: 0.18 },  // 8: Python
    { z: 10.9, y: 0.0, orbitSpeed: 0.18 },  // 9: Git
    { z: 11.0, y: -0.1, orbitSpeed: 0.18 }, // 10: Node
    { z: 11.1, y: -0.2, orbitSpeed: 0.18 }, // 11: Constellation

    // 12-14: ACHIEVEMENTS (lower camera, slight upward tilt)
    { z: 11.3, y: -0.5, orbitSpeed: 0.06 }, // 12: Trophy
    { z: 11.5, y: -0.6, orbitSpeed: 0.06 }, // 13: Certificate
    { z: 11.7, y: -0.7, orbitSpeed: 0.06 }, // 14: Medal

    // 15-17: ABOUT (emotional orbit, elegant movement)
    { z: 11.5, y: -0.4, orbitSpeed: 0.04 }, // 15: Creator (smooth rise)
    { z: 11.3, y: -0.1, orbitSpeed: 0.04 }, // 16: DNA
    { z: 11.1, y: 0.1, orbitSpeed: 0.04 },  // 17: Brain

    // 18-19: EXPERIENCE (bridge)
    { z: 11.0, y: 0.2, orbitSpeed: 0.05 },  // 18: Work
    { z: 10.8, y: 0.3, orbitSpeed: 0.05 },  // 19: Timeline

    // 20-21: CONTACT (portal reveal movement)
    { z: 10.5, y: 0.4, orbitSpeed: 0.06 },  // 20: Singularity
    { z: 10.2, y: 0.5, orbitSpeed: 0.06 },  // 21: Connections

    // 22-27: FINALE (gradual pullback, slow settle)
    { z: 10.5, y: 0.4, orbitSpeed: 0.05 },  // 22: Finale React
    { z: 10.8, y: 0.3, orbitSpeed: 0.05 },  // 23: Finale Python
    { z: 11.1, y: 0.2, orbitSpeed: 0.04 },  // 24: Finale GitHub
    { z: 11.4, y: 0.1, orbitSpeed: 0.03 },  // 25: Finale ShellSage
    { z: 11.7, y: 0.0, orbitSpeed: 0.02 },  // 26: Finale Portrait
    { z: 12.0, y: 0.0, orbitSpeed: 0.01 }   // 27: Finale THANK YOU
  ];

  const segmentCount = 27;
  const rawProgress = clampedProgress * segmentCount;
  const indexA = Math.floor(rawProgress);
  const indexB = Math.min(indexA + 1, segmentCount);
  const progress = rawProgress - indexA;

  const camA = cameraKeyframes[indexA];
  const camB = cameraKeyframes[indexB];

  if (!inFractureSequence && !inPostDetonation) {
    targetCameraZ = THREE.MathUtils.lerp(camA.z, camB.z, progress);
  }
  const targetCameraY = (!inFractureSequence && !inPostDetonation)
    ? THREE.MathUtils.lerp(camA.y, camB.y, progress)
    : 0.0;
  const targetOrbitSpeed = (!inFractureSequence && !inPostDetonation)
    ? THREE.MathUtils.lerp(camA.orbitSpeed, camB.orbitSpeed, progress)
    : 0.12;

  let actualOrbitSpeed = targetOrbitSpeed;
  const activeFace = cube.clickedFaceKey || cube.hoveredFace;
  if (cube.currentState === 'TIME_SUSPENSION') {
    actualOrbitSpeed = 0;
  } else if (clampedProgress < 0.01 && activeFace) {
    actualOrbitSpeed = 0;
    const angleEase = 1.0 - Math.exp(-8.0 * deltaTime);
    orbitAngle = THREE.MathUtils.lerp(orbitAngle, 0, angleEase);
  }

  // Apply camera orbit and parallax shifts
  if (!isPointerDown) {
    orbitAngle += deltaTime * actualOrbitSpeed;
  }

  currentCameraOffset.lerp(targetCameraOffset, 0.042);
  currentCameraZ = THREE.MathUtils.lerp(currentCameraZ, targetCameraZ, 0.055);

  // Subtle camera breathing motion
  let breatheOffsetZ = 0;
  let breatheOffsetY = 0;
  if (cube && !cube.dormant && cube.currentState !== 'TIME_SUSPENSION') {
    breatheOffsetZ = Math.sin(time * 0.5) * 0.35 * cube.dormantProgress;
    breatheOffsetY = Math.cos(time * 0.4) * 0.18 * cube.dormantProgress;
  }

  const cameraDist = currentCameraZ + breatheOffsetZ;
  // About chapter: gentle side-angle orbit — "meeting the creator"
  const inAboutChapter = clampedProgress >= 0.68 && clampedProgress < 0.85;
  const aboutCamBlend = inAboutChapter
    ? THREE.MathUtils.smoothstep(clampedProgress, 0.68, 0.74) * (1.0 - THREE.MathUtils.smoothstep(clampedProgress, 0.82, 0.85))
    : 0.0;
  const aboutOrbitBias = aboutCamBlend * 0.42;
  const aboutLookY = aboutCamBlend * 0.38;

  camera.position.x = Math.sin(orbitAngle + aboutOrbitBias) * cameraDist + currentCameraOffset.x;
  camera.position.y = targetCameraY + currentCameraOffset.y + breatheOffsetY + aboutCamBlend * 0.12;
  camera.position.z = Math.cos(orbitAngle + aboutOrbitBias) * cameraDist;
  camera.lookAt(0, aboutLookY, 0);

  // Position updates for lighting (locked to Y=0 center)
  if (centerAmberLight) centerAmberLight.position.y = 0;
  if (accentLight) accentLight.position.y = -5.0;
  if (volumetricLight && volumetricLight.mesh) volumetricLight.mesh.position.y = 10.0;
  if (spotLight) {
    spotLight.position.y = 10.0;
    spotLight.target.position.set(0, 0, 0);
  }

  // ── PHASE 2 CONTROLLER UPDATES ───────────────────────────────────────────
  const e = phase2EnergyLevel;

  // 1. Portal Energy
  if (portalEnergyCtrl) {
    portalEnergyCtrl.update(deltaTime, time, e, cube?.hoveredFace);
    if (cube && !cube.dormant) {
      // Drive cube.centerPortalGlow directly
      const targetGlow = portalEnergyCtrl.getPortalIntensity();
      cube.centerPortalGlow = THREE.MathUtils.lerp(cube.centerPortalGlow, targetGlow, deltaTime * 3.0);
      // Expose ripple speed to swarm
      cube._phase2RippleSpeed = portalEnergyCtrl.getRippleSpeed();
      cube._phase2FaceFlowProgress = (face) => portalEnergyCtrl.getFaceFlowProgress(face);
    }
  }

  // 2. Destabilization
  if (destabilizationCtrl) {
    destabilizationCtrl.update(deltaTime, time, e);
    if (cube) {
      cube._phase2DestabilizationCtrl = destabilizationCtrl;
      cube._phase2EnergyLevel = e;
    }
  }

  // 3. Particle state
  if (particleStateCtrl && field) {
    // Determine portal world position based on active face
    const activePortalPos = cube?.hoveredFace ? PORTAL_WORLD_POS : null;
    particleStateCtrl.update(deltaTime, time, e, field, activePortalPos);
  }

  // 4. Reality Distortion — returns adjusted targetCameraZ
  let baseZ = 11.0;
  // Portal hover still overrides
  const isPortalHovered = cube && cube.hoveredFace && cube.hoveredGridCoords &&
    cube.hoveredGridCoords.u === 0 && cube.hoveredGridCoords.v === 0;
  if (isPortalHovered) baseZ = 9.4;

  if (cube && cube.currentState === 'TIME_SUSPENSION') {
    // Time Suspension: slowly push camera in from 11.0 to 7.8 units
    const tProgress = cube.stateMachine.timer / 0.8;
    targetCameraZ = THREE.MathUtils.lerp(11.0, 7.8, tProgress);
  } else if (cube && cube.currentState === 'VOXEL_CLOUD') {
    if (clampedProgress < 0.20) {
      const sfm = cube.getSkillsFormation();
      const fp = sfm ? sfm.formationProgress * (1.0 - (sfm.dissolvingProgress || 0)) : 0;
      targetCameraZ = THREE.MathUtils.lerp(13.5, 10.5, Math.min(fp * 1.2, 1.0));
    } else if (clampedProgress < 0.40) {
      const afm = cube.getAchievementFormation();
      const afp = afm ? afm.formationProgress * (1.0 - (afm.dissolvingProgress || 0)) : 0;
      let baseZ = THREE.MathUtils.lerp(13.5, 10.8, Math.min(afp * 1.2, 1.0));
      
      // Subtle zoom on hover
      if (achievementExperienceCtrl && achievementExperienceCtrl.hoveredIndex !== null) {
        baseZ -= 0.85;
      }
      targetCameraZ = baseZ;
    } else if (clampedProgress < 0.60) {
      const pfm = cube.getProjectFormation();
      const pfp = pfm ? pfm.formationProgress * (1.0 - (pfm.dissolvingProgress || 0)) : 0;
      let baseZ = THREE.MathUtils.lerp(13.5, 10.8, Math.min(pfp * 1.2, 1.0));
      
      // Subtle zoom on hover
      if (projectExperienceCtrl && projectExperienceCtrl.hoveredIndex !== null) {
        baseZ -= 0.95;
      }
      targetCameraZ = baseZ;
    } else if (clampedProgress < 0.80) {
      const cfm = cube.getJourneyFormation();
      const cfp = cfm ? cfm.formationProgress * (1.0 - (cfm.dissolvingProgress || 0)) : 0;
      let baseZ = THREE.MathUtils.lerp(14.0, 11.2, Math.min(cfp * 1.15, 1.0));
      
      // Subtle zoom on hover
      if (aboutExperienceCtrl && aboutExperienceCtrl.hoveredIndex !== null) {
        baseZ -= 0.85;
      }
      targetCameraZ = baseZ;
    } else if (clampedProgress < 0.833) {
      const gfm = cube.getGatewayFormation();
      const gfp = gfm ? gfm.formationProgress * (1.0 - (gfm.dissolvingProgress || 0)) : 0;
      let baseZ = THREE.MathUtils.lerp(13.5, 10.8, Math.min(gfp * 1.2, 1.0));
      
      // Subtle zoom on hover
      if (contactExperienceCtrl && contactExperienceCtrl.hoveredIndex !== null) {
        baseZ -= 0.95;
      }
      targetCameraZ = baseZ;
    } else {
      const fnm = cube.getFinaleFormation();
      const fnp = fnm ? fnm.progress : 0;
      let baseZ = 12.0;

      if (fnm) {
        if (fnm.state === 'TEXT') {
          baseZ = 12.0;
        } else if (fnm.state === 'HEART') {
          baseZ = 10.2; // zoom in closer on the heart
        } else if (fnm.state === 'SUPERNOVA') {
          const sp = (fnp - 0.75) / 0.15;
          baseZ = THREE.MathUtils.lerp(10.2, 15.0, sp);
        } else if (fnm.state === 'REASSEMBLING') {
          const rp = (fnp - 0.90) / 0.10;
          baseZ = THREE.MathUtils.lerp(15.0, 11.0, rp);
        }
      }
      targetCameraZ = baseZ;
    }
  } else if (realityDistortionCtrl && !inFractureSequence) {
    targetCameraZ = realityDistortionCtrl.update(deltaTime, time, e, cameraEffects, bloomPass, baseZ);
  } else {
    targetCameraZ = isPortalHovered ? 9.4 : 11.0;
  }

  // Apply Cinematic Z Offset
  targetCameraZ += window.cinematicCamera.targetZOffset;

  // ── PHASE 3 CONTROLLER & SCROLL NARRATIVE UPDATES ────────────────────────
  // 1. Chapter 1: Hero Cube Automatic State & Levitation Mapping
  // ── PHASE 3 CONTROLLER & SCROLL NARRATIVE UPDATES ────────────────────────
  // 1. Chapter 1: Hero Cube Automatic State & Levitation Mapping
  if (clampedProgress < 0.15) {
    let targetState = CUBE_STATES.INTEGRATED;
    if (clampedProgress >= 0.00 && clampedProgress < 0.03) {
      targetState = CUBE_STATES.INTEGRATED;
    } else if (clampedProgress >= 0.03 && clampedProgress < 0.06) {
      targetState = CUBE_STATES.DESTABILIZING;
    } else if (clampedProgress >= 0.06 && clampedProgress < 0.09) {
      targetState = CUBE_STATES.CRACKING;
    } else if (clampedProgress >= 0.09 && clampedProgress < 0.12) {
      targetState = CUBE_STATES.LEVITATING;
    } else if (clampedProgress >= 0.12 && clampedProgress < 0.135) {
      targetState = CUBE_STATES.TIME_SUSPENSION;
    } else if (clampedProgress >= 0.135 && clampedProgress < 0.15) {
      targetState = CUBE_STATES.EXPLODING;
    }

    if (cube.stateMachine && cube.stateMachine.state !== targetState) {
      cube.stateMachine.transitionTo(targetState);
    }

    // Drive destabilization and leakage glow
    phase2EnergyLevel = Math.max(0.0, Math.min(1.0, clampedProgress / 0.12));
    cube._phase2EnergyLevel = phase2EnergyLevel;
    if (destabilizationCtrl) {
      destabilizationCtrl.update(deltaTime, time, phase2EnergyLevel);
      cube._phase2DestabilizationCtrl = destabilizationCtrl;
    }

    // Force levitation progress matching scroll progress
    if (targetState === CUBE_STATES.LEVITATING) {
      cube.levitationProgress = (clampedProgress - 0.09) / 0.03;
    } else {
      cube.levitationProgress = 0.0;
    }

    // Set all subsequent formation progress to 0
    cube.setFormationScrollProgress(0.0);
    cube.setAchievementScrollProgress(0.0);
    cube.setProjectScrollProgress(0.0);
    cube.setAboutScrollProgress(0.0);
    cube.setContactScrollProgress(0.0);
    cube.setFinaleScrollProgress(0.0);

    // Hide experience panels
    skillsExperienceCtrl?.hide();
    achievementExperienceCtrl?.hide();
    projectExperienceCtrl?.hide();
    aboutExperienceCtrl?.hide();
    contactExperienceCtrl?.hide();
  } else {
    // 2. Chapters 2-7: Voxel Cloud & Morph Formations
    if (cube.stateMachine && cube.stateMachine.state !== CUBE_STATES.VOXEL_CLOUD && cube.stateMachine.state !== CUBE_STATES.REASSEMBLING) {
      cube.stateMachine.transitionTo(CUBE_STATES.VOXEL_CLOUD);
    }

    let skillsProg = 0.0;
    let achProg = 0.0;
    let projProg = 0.0;
    let aboutProg = 0.0;
    let contactProg = 0.0;
    let finaleProg = 0.0;

    if (clampedProgress < 0.30) {
      if (clampedProgress < 0.15) {
        skillsProg = 0.0;
      } else {
        skillsProg = (clampedProgress - 0.15) / 0.15;
      }
    } else if (clampedProgress < 0.50) {
      skillsProg = 1.0;
      achProg = (clampedProgress - 0.30) / 0.20;
    } else if (clampedProgress < 0.70) {
      skillsProg = 1.0;
      achProg = 1.0;
      projProg = (clampedProgress - 0.50) / 0.20;
    } else if (clampedProgress < 0.85) {
      skillsProg = 1.0;
      achProg = 1.0;
      projProg = 1.0;
      aboutProg = (clampedProgress - 0.70) / 0.15;
    } else if (clampedProgress < 0.95) {
      skillsProg = 1.0;
      achProg = 1.0;
      projProg = 1.0;
      aboutProg = 1.0;
      contactProg = (clampedProgress - 0.85) / 0.10;
    } else {
      skillsProg = 1.0;
      achProg = 1.0;
      projProg = 1.0;
      aboutProg = 1.0;
      contactProg = 1.0;
      finaleProg = Math.min(1.0, (clampedProgress - 0.95) / 0.05);
    }

    cube.setFormationScrollProgress(skillsProg);
    cube.setAchievementScrollProgress(achProg);
    cube.setProjectScrollProgress(projProg);
    cube.setAboutScrollProgress(aboutProg);
    cube.setContactScrollProgress(contactProg);
    cube.setFinaleScrollProgress(finaleProg);

    skillsExperienceCtrl?.update(skillsProg > 0.05 && achProg <= 0.05);
    achievementExperienceCtrl?.update(achProg > 0.05 && projProg <= 0.05);
    projectExperienceCtrl?.update(projProg > 0.05 && aboutProg <= 0.05);
    aboutExperienceCtrl?.update(aboutProg > 0.05 && contactProg <= 0.05);
    contactExperienceCtrl?.update(contactProg > 0.05 && finaleProg <= 0.05);

    skillAttractorField?.update(field, deltaTime);

    // Loop check: if the scroll is complete (reaches the end of the Finale / Reassembly), trigger reassembly reset loop
    if (clampedProgress >= 0.999 && cube && cube.stateMachine?.state === 'VOXEL_CLOUD') {
      console.log(`[Main] Finale complete! Initiating Rubik's Cube reassembly & eternal loop...`);
      cube.triggerReassembly();
      
      // Hide all panels immediately
      skillsExperienceCtrl?.hide();
      achievementExperienceCtrl?.hide();
      projectExperienceCtrl?.hide();
      aboutExperienceCtrl?.hide();
      contactExperienceCtrl?.hide();
      cube.getFinaleFormation()?.hide();
      
      targetScrollProgress = 0;
      scrollProgress = 0;
      phase4ScrollReady = false;
      lastActiveState = '';
      const scrollContainer = document.getElementById('scroll-container');
      if (scrollContainer) {
        scrollContainer.scrollTop = 0;
        scrollContainer.style.display = 'none'; // hide scrolling until detonated again
      }
      
      const invite = document.getElementById('scroll-invite');
      if (invite) {
        gsap.to(invite, { opacity: 0, duration: 0.5 });
      }

      // Restore face hud & hint info
      const hudHint = document.getElementById('hud-hint');
      if (hudHint) gsap.to(hudHint, { opacity: 1, duration: 1.5, delay: 4.0 });
    }
  }

  // 2. Camera Impact Controller update
  if (cameraImpactCtrl) {
    cameraImpactCtrl.update(deltaTime, time);
  }

  // 3. Universe Reaction Controller update
  if (universeReactionCtrl && field) {
    universeReactionCtrl.update(field, cube.currentState, cube.stateMachine?.timer || 0.0, deltaTime);
  }

  // ── LIGHTING BASED ON PHASE 2 ─────────────────────────────────────────────
  const closestIdx = Math.max(0, Math.min(27, Math.round(clampedProgress * 27)));
  let targetCenterLight = THREE.MathUtils.lerp(4.0, 12.0, e);
  let targetAccentLight = THREE.MathUtils.lerp(2.0, 4.5, e);
  let targetRimLight    = THREE.MathUtils.lerp(1.6, 3.8, e);

  // Pulse the portal light to portal energy rhythm during overload
  if (e > 0.7 && portalEnergyCtrl) {
    const pulse = (portalEnergyCtrl.getPortalIntensity() / 18.0) * 4.0;
    targetCenterLight += pulse;
  }

  // Burst flicker during leakage
  if (e > 0.7 && destabilizationCtrl) {
    const leak = destabilizationCtrl.getLeakIntensity();
    targetCenterLight += leak * 6.0;
    targetRimLight    += leak * 2.0;
  }

  if (cube && !cube.dormant) {
    const whiteHot = cube._getWhiteHotIntensity?.() || 0;
    if (whiteHot > 0.01 && centerAmberLight) {
      targetCenterLight = THREE.MathUtils.lerp(targetCenterLight, 18.0 + whiteHot * 24.0, 0.12);
    }
    if (centerAmberLight) centerAmberLight.intensity = THREE.MathUtils.lerp(centerAmberLight.intensity, targetCenterLight, 0.08);
    if (accentLight)      accentLight.intensity      = THREE.MathUtils.lerp(accentLight.intensity,      targetAccentLight, 0.08);
    if (rimLight)         rimLight.intensity         = THREE.MathUtils.lerp(rimLight.intensity,         targetRimLight,    0.08);
    if (rimLight2)        rimLight2.intensity        = THREE.MathUtils.lerp(rimLight2.intensity,        targetRimLight * 0.88, 0.08);
  }

  // Audio volume
  audio.fadeVolumeTo(0.15, 1.2);

  // ── HUD STATUS LABEL ───────────────────────────────────────────────────────
  if (!inFractureSequence && !inPostDetonation) {
    const phase2Label = realityDistortionCtrl?.getStageLabel(e) || 'SYSTEM: INTEGRATED';
    if (phase2Label !== lastActiveState) {
      lastActiveState = phase2Label;
      const statusHud = document.getElementById('status-hud');
      if (statusHud) statusHud.textContent = phase2Label;
    }
  }

  // Update post-processing vignette pass uTime
  if (composer?.passes[2]) {
    composer.passes[2].uniforms.uTime.value = time;
  }

  // Bloom managed by RealityDistortionController (above)
  // (No separate bloomPass.strength override here)

  // Update HTML Preview Hub based on hovered face
  if (!inFractureSequence && !inPostDetonation) {
    updateHTMLPreviewHub(cube.hoveredFace);
  } else {
    const hub = document.getElementById('preview-hub-grid');
    if (hub) hub.classList.remove('visible');
        document.body.classList.remove('focus-mode');
  }

  // Render and update the Mini Cube HUD
  updateMiniCubeHUD(time);

  if (typeof updateNavigation === 'function') {
    updateNavigation(clampedProgress);
  }

  composer.render();
}

function preparePhase4Scroll() {
  console.log(`[Main] preparePhase4Scroll() called. Initializing Phase 4 scroll container...`);
  if (phase4ScrollReady) return;
  phase4ScrollReady = true;

  const scrollContainer = document.getElementById('scroll-container');
  if (scrollContainer) {
    const inner = scrollContainer.firstElementChild;
    if (inner) inner.style.height = '800vh'; // Total scroll height for Skills + Achievements + Projects + About + Contact + Finale
    scrollContainer.style.display = 'block';
    scrollContainer.scrollTop = 0;
  }

  targetScrollProgress = 0;
  scrollProgress = 0;

  if (field) field.mesh.visible = true;

  let invite = document.getElementById('scroll-invite');
  if (!invite) {
    invite = document.createElement('div');
    invite.id = 'scroll-invite';
    invite.innerHTML = `
      <div class="scroll-invite-inner">
        <div class="scroll-invite-arrow">↓</div>
        <span class="scroll-invite-text">SCROLL TO FORGE KNOWLEDGE</span>
      </div>
    `;
    document.body.appendChild(invite);
  } else {
    const text = invite.querySelector('.scroll-invite-text');
    if (text) text.textContent = 'SCROLL TO FORGE KNOWLEDGE';
  }

  gsap.fromTo(invite,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 1.4, ease: 'power2.out', delay: 1.2 }
  );

  const hudHint = document.getElementById('hud-hint');
  if (hudHint) {
    const hintText = hudHint.querySelector('.hud-hint-text');
    if (hintText) hintText.textContent = 'FRAGMENTS AWAIT PURPOSE';
    gsap.to(hudHint, { opacity: 1, duration: 0.8, delay: 1.0 });
  }
}

function showScrollInvite() {
  // Create the scroll invite element if it doesn't exist
  let invite = document.getElementById('scroll-invite');
  if (!invite) {
    invite = document.createElement('div');
    invite.id = 'scroll-invite';
    invite.innerHTML = `
      <div class="scroll-invite-inner">
        <div class="scroll-invite-arrow">↓</div>
        <span class="scroll-invite-text">SCROLL TO DETONATE</span>
      </div>
    `;
    document.body.appendChild(invite);
  }

  // Animate in with GSAP
  gsap.fromTo(invite,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 1.4, ease: 'power2.out', delay: 0.5 }
  );

  // Re-enable scroll for Phase 3
  const scrollContainer = document.getElementById('scroll-container');
  if (scrollContainer) {
    scrollContainer.style.display = 'block';
  }
}

function startDestabilizationSequence() {
  console.log(`[Main] startDestabilizationSequence() called.`);
  if (activeDestabilizationTimeline) {
    activeDestabilizationTimeline.kill();
  }
  phase2EnergyLevel = 0.0;
  
  // Re-enable/reset any other things
  const invite = document.getElementById('scroll-invite');
  if (invite) {
    invite.style.opacity = '0';
    invite.style.transform = 'translateY(20px)';
  }

  const phase2 = gsap.timeline({ delay: 0 });
  activeDestabilizationTimeline = phase2;

  // Stage 1 — Stable (3 s hold)
  phase2.to({}, { duration: 3.0 });

  // Stage 2 — Energy Surge: seams brighten, rims intensify (0→0.35)
  phase2.to({ v: 0 }, {
    v: 0.35,
    duration: 3.5,
    ease: 'power1.inOut',
    onUpdate: function() { phase2EnergyLevel = this.targets()[0].v; }
  });

  // Stage 3 — Portal Intelligence: portal pulse accelerates (0.35→0.55)
  phase2.to({ v: 0.35 }, {
    v: 0.55,
    duration: 3.0,
    ease: 'power1.inOut',
    onUpdate: function() { phase2EnergyLevel = this.targets()[0].v; }
  });

  // Stage 4 — Micro Destabilization: voxels start vibrating (0.55→0.72)
  phase2.to({ v: 0.55 }, {
    v: 0.72,
    duration: 3.0,
    ease: 'power2.in',
    onUpdate: function() { phase2EnergyLevel = this.targets()[0].v; }
  });

  // Stage 5 — Energy Leakage: seams flicker, burst events (0.72→0.88)
  phase2.to({ v: 0.72 }, {
    v: 0.88,
    duration: 3.0,
    ease: 'power2.in',
    onUpdate: function() { phase2EnergyLevel = this.targets()[0].v; }
  });

  // Stage 6+7 — Portal Overload + Reality Distortion (0.88→1.0)
  phase2.to({ v: 0.88 }, {
    v: 1.0,
    duration: 3.5,
    ease: 'power3.in',
    onUpdate: function() { phase2EnergyLevel = this.targets()[0].v; },
    onComplete: () => {
      showScrollInvite();
    }
  });
}

function updateHUD(state) {
  const statusHud = document.getElementById('status-hud');
  if (statusHud) {
    let label = `SYSTEM: ${state}`;
    if (state === 'INTEGRATED') label = 'SYSTEM: INTEGRATED';
    else if (state === 'SEPARATED') label = 'SYSTEM: SEPARATED';
    else if (state === 'CUBE_RIVER_1') label = 'STREAM: INITIATING';
    else if (state === 'CUBE_RIVER_2') label = 'STREAM: FLOWING';
    else if (state === 'ICON_REACT') label = 'ICON: REACT SYSTEM';
    else if (state === 'ICON_PYTHON') label = 'ICON: PYTHON INTERFACE';
    else if (state === 'ICON_NODE') label = 'ICON: NODEJS RUNTIME';
    else if (state === 'ICON_GIT') label = 'ICON: GIT ARCHIVE';
    else if (state === 'SKILL_CONSTELLATION') label = 'CONSTELLATION: A UNIVERSE OF SKILLS';
    else if (state === 'PROJECT_SHELLSAGE') label = 'PROJECT: SHELLSAGE';
    else if (state === 'PROJECT_RISKENGINE') label = 'PROJECT: ML RISK ENGINE';
    else if (state === 'PROJECT_VISUALIZER') label = 'PROJECT: NETWORK VISUALIZER';
    else if (state === 'ACHIEVEMENT_TROPHY') label = 'ACHIEVEMENT: TROPHY';
    else if (state === 'ACHIEVEMENT_CERTIFICATE') label = 'ACHIEVEMENT: CERTIFICATE';
    else if (state === 'ACHIEVEMENT_MEDAL') label = 'ACHIEVEMENT: MEDAL';
    else if (state === 'ABOUT_PERSON') label = 'PROFILE: SANYA JAISWAL';
    else if (state === 'ABOUT_DNA') label = 'BIOMETRIC: HELIX TOPOLOGY';
    else if (state === 'ABOUT_BRAIN') label = 'COGNITIVE: NEURAL MAP';
    else if (state === 'SOURCE_SINGULARITY') label = 'SINGULARITY: COMPRESSING';
    else if (state === 'TEXT_THANKYOU') label = 'TRANSMISSION: THANK YOU';
    else if (state === 'TEXT_VISITING') label = 'TRANSMISSION: FOR VISITING';
    else if (state === 'CONNECTION_ICONS') label = 'CONNECTION: LET\'S BUILD TOGETHER';
    else if (state === 'FINALE_REACT') label = 'FINALE: REACT ATOM';
    else if (state === 'FINALE_PYTHON') label = 'FINALE: PYTHON MODULE';
    else if (state === 'FINALE_GITHUB') label = 'FINALE: GITHUB CORE';
    else if (state === 'FINALE_SHELLSAGE') label = 'FINALE: SHELLSAGE TERMINAL';
    else if (state === 'FINALE_PORTRAIT') label = 'FINALE: PROFILE SILHOUETTE';
    else if (state === 'FINALE_THANKYOU') label = 'TRANSMISSION: THANK YOU!';

    statusHud.innerText = label;
    
    const stateColors = {
      INTEGRATED: '#ff6b00',
      SEPARATED: '#ffa500',
      CUBE_RIVER_1: '#ffa500',
      CUBE_RIVER_2: '#ffa500',
      ICON_REACT: '#00ffd8',
      ICON_PYTHON: '#ffd43b',
      ICON_NODE: '#39c120',
      ICON_GIT: '#f05032',
      SKILL_CONSTELLATION: '#00ffd8',
      PROJECT_SHELLSAGE: '#00ff66',
      PROJECT_RISKENGINE: '#ff3c00',
      PROJECT_VISUALIZER: '#00ffd8',
      ACHIEVEMENT_TROPHY: '#ffdf73',
      ACHIEVEMENT_CERTIFICATE: '#ffdf73',
      ACHIEVEMENT_MEDAL: '#ffdf73',
      ABOUT_PERSON: '#00E5FF',
      ABOUT_DNA: '#8B5CF6',
      ABOUT_BRAIN: '#FFFFFF',
      SOURCE_SINGULARITY: '#ffdf73',
      TEXT_THANKYOU: '#ffffff',
      TEXT_VISITING: '#ffffff',
      CONNECTION_ICONS: '#00ffd8',
      FINALE_REACT: '#00ffd8',
      FINALE_PYTHON: '#ffd43b',
      FINALE_GITHUB: '#ffffff',
      FINALE_SHELLSAGE: '#00ff66',
      FINALE_PORTRAIT: '#ffaa00',
      FINALE_THANKYOU: '#00ffd8'
    };

    statusHud.style.color = stateColors[state] || '#ffffff';
    statusHud.style.textShadow = `0 0 10px ${stateColors[state] || '#ffffff'}`;
  }

  // Toggle HUD overlays
  const isProjectState = state.startsWith('PROJECT_');
  const isAchState = state.startsWith('ACHIEVEMENT_');
  const isAboutState = state.startsWith('ABOUT_');
  const isExperienceState = state.startsWith('EXPERIENCE_');
  const isConnectionState = state === 'CONNECTION_ICONS';
  const showHud = isProjectState || isAchState || isAboutState || isExperienceState || isConnectionState;

  if (showHud) {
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

    const EXPERIENCE_DATA = {
      EXPERIENCE_WORK: {
        title: 'Lead Architect',
        category: 'WORK EXPERIENCE',
        summary: 'Designed low-latency microservices, 3D interactive dashboards, and scalable data pipeline architectures handling millions of daily events.'
      },
      EXPERIENCE_TIMELINE: {
        title: 'Growth Timeline',
        category: 'CAREER EVOLUTION',
        summary: 'Progressed from writing low-level scripts to orchestrating complex distributed networks, always pushing technical boundaries.'
      }
    };

    let data = null;
    let stackColor = '#ff6b00';
    if (isProjectState) {
      data = PROJECT_DATA[state];
      stackColor = state === 'PROJECT_SHELLSAGE' ? '#00ff66' : (state === 'PROJECT_RISKENGINE' ? '#ff3c00' : '#00ffd8');
    } else if (isAchState) {
      data = {
        title: ACHIEVEMENT_DATA[state]?.title || 'Achievement',
        stack: ACHIEVEMENT_DATA[state]?.category || 'Honors',
        summary: ACHIEVEMENT_DATA[state]?.summary || ''
      };
      stackColor = '#ffdf73';
    } else if (isAboutState) {
      data = {
        title: ABOUT_DATA[state]?.title || 'Biography',
        stack: ABOUT_DATA[state]?.category || 'Personal',
        summary: ABOUT_DATA[state]?.summary || ''
      };
      stackColor = '#ffaa00';
    } else if (isExperienceState) {
      data = EXPERIENCE_DATA[state];
      stackColor = '#8a2be2';
    } else if (isConnectionState) {
      data = {
        title: "Let's Build",
        stack: "SOMETHING AMAZING TOGETHER",
        summary: "Explore the 3D interactive connection nodes above to view repositories, professional networks, career credentials, or open direct messaging."
      };
      stackColor = '#00ffd8';
    }

    if (data) {
      const pTitle = document.getElementById('project-title');
      const pStack = document.getElementById('project-stack');
      const pSummary = document.getElementById('project-summary');
      const pHud = document.getElementById('project-hud');

      if (pHud) {
        pHud.classList.add('hidden');
        setTimeout(() => {
          if (pTitle) pTitle.innerText = data.title.toUpperCase();
          if (pStack) {
            pStack.innerText = data.stack;
            pStack.style.color = stackColor;
          }
          if (pSummary) pSummary.innerText = data.summary;
          pHud.classList.remove('hidden');
        }, 200);
      }
    }
  } else {
    const pHud = document.getElementById('project-hud');
    if (pHud) {
      pHud.classList.add('hidden');
    }
  }
}

function createConnectionTargets() {
  const scaleMult = currentDeviceProfile.scale * 1.3;
  const radius = 0.85 * scaleMult;
  const geom = new THREE.SphereGeometry(radius, 12, 12);
  const mat = new THREE.MeshBasicMaterial({ visible: false });

  // Clear existing targets if any
  connectionTargets.forEach(t => cube.group.remove(t));
  connectionTargets = [];

  // Github
  const gh = new THREE.Mesh(geom, mat);
  gh.position.set(-2.7 * scaleMult, 0, 0);
  gh.userData = { index: 0, url: CONNECTION_URLS[0], name: CONNECTION_NAMES[0] };
  cube.group.add(gh);
  connectionTargets.push(gh);

  // Linkedin
  const li = new THREE.Mesh(geom, mat);
  li.position.set(-0.9 * scaleMult, 0, 0);
  li.userData = { index: 1, url: CONNECTION_URLS[1], name: CONNECTION_NAMES[1] };
  cube.group.add(li);
  connectionTargets.push(li);

  // Resume
  const res = new THREE.Mesh(geom, mat);
  res.position.set(0.9 * scaleMult, 0, 0);
  res.userData = { index: 2, url: CONNECTION_URLS[2], name: CONNECTION_NAMES[2] };
  cube.group.add(res);
  connectionTargets.push(res);

  // Email
  const em = new THREE.Mesh(geom, mat);
  em.position.set(2.7 * scaleMult, 0, 0);
  em.userData = { index: 3, url: CONNECTION_URLS[3], name: CONNECTION_NAMES[3] };
  cube.group.add(em);
  connectionTargets.push(em);
}

const raycaster = new THREE.Raycaster();
const mouseVec = new THREE.Vector2();

function updateRaycast(mouseX, mouseY) {
  if (isOverlayOpen) return;
  const clampedProgress = Math.max(0, Math.min(1, scrollProgress));
  
  if (clampedProgress < 0.01) {
    if (isPointerDown) {
      cube.setHoveredFace(null);
      document.body.style.cursor = 'crosshair';
      if (field) {
        field.clearHoverTarget();
        field.isPortalHovered = false;
      }
      const tooltip = document.getElementById('portal-tooltip');
      if (tooltip) tooltip.classList.remove('visible');
      return;
    }
    mouseVec.set(mouseX, mouseY);
    raycaster.setFromCamera(mouseVec, camera);
    const intersects = raycaster.intersectObjects(cube.faceDetectorGroup.children);
    if (intersects.length > 0) {
      const faceName = intersects[0].object.userData.faceName;
      const uv = intersects[0].uv;
      cube.setHoveredFace(faceName, uv);
      document.body.style.cursor = 'pointer';
      
      const hoverPos = cube.getHoveredFaceWorldPosition();
      if (hoverPos && field) {
        field.setHoverTarget(hoverPos.x, hoverPos.y, hoverPos.z);
      }

      // Portal hover detection (Center piece where u=0, v=0 of any face)
      const isCenterPortal = (cube.hoveredGridCoords && cube.hoveredGridCoords.u === 0 && cube.hoveredGridCoords.v === 0);
      const tooltip = document.getElementById('portal-tooltip');
      if (isCenterPortal && !cube.dormant) {
        if (tooltip) {
          const sectionNames = {
            FRONT:  'PROJECTS',
            LEFT:   'SKILLS',
            RIGHT:  'ACHIEVEMENTS',
            TOP:    'ABOUT',
            BACK:   'CONTACT',
            BOTTOM: 'FINALE'
          };
          const title = sectionNames[faceName] || 'PORTAL';
          tooltip.innerHTML = `<div class="tooltip-content"><span class="tooltip-accent">✦</span> Click to Open ${title}</div>`;
          tooltip.classList.add('visible');
        }
        if (field) field.isPortalHovered = true;
      } else {
        if (tooltip) tooltip.classList.remove('visible');
        if (field) field.isPortalHovered = false;
      }
    } else {
      cube.setHoveredFace(null);
      document.body.style.cursor = 'crosshair';
      if (field) {
        field.clearHoverTarget();
        field.isPortalHovered = false;
      }
      const tooltip = document.getElementById('portal-tooltip');
      if (tooltip) tooltip.classList.remove('visible');
    }
    return;
  }
  
  // Clean up homepage hover state if we scrolled down
  if (cube.hoveredFace) {
    cube.setHoveredFace(null);
    if (field) field.clearHoverTarget();
  }

  if (cube.currentState !== 'CONNECTION_ICONS') {
    if (hoveredTargetIdx !== -1) {
      document.body.style.cursor = 'crosshair';
      hoveredTargetIdx = -1;
    }
    return;
  }

  mouseVec.set(mouseX, mouseY);
  raycaster.setFromCamera(mouseVec, camera);
  const intersects = raycaster.intersectObjects(connectionTargets);

  if (intersects.length > 0) {
    const target = intersects[0].object;
    const idx = target.userData.index;

    if (hoveredTargetIdx !== idx) {
      hoveredTargetIdx = idx;
      document.body.style.cursor = 'pointer';
      audio.playHoverBeep();

      // Temporarily highlight the text description
      const pStack = document.getElementById('project-stack');
      const pSummary = document.getElementById('project-summary');
      if (pStack) {
        pStack.innerText = target.userData.name;
        pStack.style.color = '#00ffd8';
      }
      if (pSummary) {
        pSummary.innerText = `Click to navigate to Sanya Jaiswal's official ${target.userData.name.toLowerCase()}.`;
      }
    }
  } else {
    if (hoveredTargetIdx !== -1) {
      hoveredTargetIdx = -1;
      document.body.style.cursor = 'crosshair';

      // Revert stack description
      const pStack = document.getElementById('project-stack');
      const pSummary = document.getElementById('project-summary');
      if (pStack) {
        pStack.innerText = "SOMETHING AMAZING TOGETHER";
        pStack.style.color = '#00ffd8';
      }
      if (pSummary) {
        pSummary.innerText = "Explore the 3D interactive connection nodes above to view repositories, professional networks, career credentials, or open direct messaging.";
      }
    }
  }
}

// Helper to resolve 3x3 grid indices on hovered face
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

// Mini Rubik's Cube HUD setup
function initMiniCubeHUD() {
  const container = document.getElementById('minicube-hud');
  const canvas = document.getElementById('minicube-canvas');
  if (!container || !canvas) return;
  
  miniScene = new THREE.Scene();
  
  miniCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 10);
  miniCamera.position.set(0, 0, 4.2);
  
  miniRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  miniRenderer.setSize(72, 72);
  miniRenderer.setPixelRatio(window.devicePixelRatio);
  
  const ambient = new THREE.AmbientLight(0xffffff, 1.2);
  miniScene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
  dirLight.position.set(2, 4, 3);
  miniScene.add(dirLight);
  
  miniCubeGroup = new THREE.Group();
  miniScene.add(miniCubeGroup);
  
  const geom = new RoundedBoxGeometry(0.28, 0.28, 0.28, 2, 0.03);
  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0x111113,
    roughness: 0.2,
    metalness: 0.8
  });
  
  const faceColors = [
    0x00ffd8, // FRONT
    0xff6b00, // BACK
    0xffdf73, // TOP
    0x00ff66, // BOTTOM
    0xffaa00, // LEFT
    0xffffff  // RIGHT
  ];
  
  const stickerMaterials = faceColors.map(color => new THREE.MeshStandardMaterial({
    color,
    roughness: 0.1,
    metalness: 0.9,
    emissive: color,
    emissiveIntensity: 0.3
  }));
  
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const piece = new THREE.Group();
        piece.position.set(x * 0.32, y * 0.32, z * 0.32);
        
        const baseBox = new THREE.Mesh(geom, edgeMaterial);
        piece.add(baseBox);
        
        const stickerGeom = new THREE.PlaneGeometry(0.22, 0.22);
        
        if (z === 1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[0]);
          st.position.set(0, 0, 0.141);
          piece.add(st);
        }
        if (z === -1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[1]);
          st.position.set(0, 0, -0.141);
          st.rotation.y = Math.PI;
          piece.add(st);
        }
        if (y === 1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[2]);
          st.position.set(0, 0.141, 0);
          st.rotation.x = -Math.PI / 2;
          piece.add(st);
        }
        if (y === -1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[3]);
          st.position.set(0, -0.141, 0);
          st.rotation.x = Math.PI / 2;
          piece.add(st);
        }
        if (x === -1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[4]);
          st.position.set(-0.141, 0, 0);
          st.rotation.y = -Math.PI / 2;
          piece.add(st);
        }
        if (x === 1) {
          const st = new THREE.Mesh(stickerGeom, stickerMaterials[5]);
          st.position.set(0.141, 0, 0);
          st.rotation.y = Math.PI / 2;
          piece.add(st);
        }
        
        miniCubeGroup.add(piece);
      }
    }
  }
  
  container.addEventListener('click', () => {
    audio.playClickChime();
    const scrollContainer = document.getElementById('scroll-container');
    if (typeof cube !== 'undefined' && cube && cube.group) gsap.killTweensOf(cube.group); gsap.to(scrollContainer, {
      scrollTop: 0,
      duration: 2.2,
      ease: 'power3.inOut'
    });
  });
}

function updateMiniCubeHUD(time) {
  const container = document.getElementById('minicube-hud');
  if (!container || !miniCubeGroup) return;

  const inCloud = cube?.currentState === 'VOXEL_CLOUD';
  const inFracture = ['DESTABILIZING', 'CRACKING', 'LEVITATING', 'TIME_SUSPENSION', 'EXPLODING']
    .includes(cube?.stateMachine?.state);

  if (scrollProgress > 0.05 && !inCloud && !inFracture) {
    container.classList.remove('hidden');
    container.classList.add('visible');
  } else {
    container.classList.remove('visible');
    container.classList.add('hidden');
  }
  
  miniCubeGroup.rotation.x = time * 0.8;
  miniCubeGroup.rotation.y = time * 1.2;
  
  miniRenderer.render(miniScene, miniCamera);
}

function openSectionOverlay(face) {
  if (isOverlayOpen) return;
  isOverlayOpen = true;
  document.body.classList.add('focus-mode');

  audio.playClickChime();

  // 1. Populate the HTML content overlay first
  populateOverlayContent(face);

  // 2. Trigger the 3D unfold animation on the Rubik's Cube face
  cube.clickedFaceKey = face;
  cube.clickedFaceProgress = 0;

  gsap.killTweensOf(cube);
  gsap.to(cube, {
    clickedFaceProgress: 1.0,
    duration: 0.8,
    ease: 'power2.out'
  });

  // 3. Slide the HTML content overlay in
  const overlay = document.getElementById('cube-section-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    // Allow a tiny delay so the transition triggers smoothly
    requestAnimationFrame(() => {
      overlay.classList.add('visible');
    });
  }
}

function closeSectionOverlay() {
  if (!isOverlayOpen) return;
  isOverlayOpen = false;
  document.body.classList.remove('focus-mode');
  
  audio.playClickChime();
  
  gsap.killTweensOf(cube);
  gsap.to(cube, {
    clickedFaceProgress: 0.0,
    duration: 1.0,
    ease: 'power3.out',
    onComplete: () => {
      cube.clickedFaceKey = null;
      const overlay = document.getElementById('cube-section-overlay');
      if (overlay) {
        overlay.classList.add('hidden');
      }
    }
  });
  
  const overlay = document.getElementById('cube-section-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
  }
}

function populateOverlayContent(face) {
  const panel = document.getElementById('overlay-content-panel');
  if (!panel) return;
  
  const faceColors = {
    FRONT:  '#ff7300', // Neon Orange (Projects)
    LEFT:   '#00ffd8', // Electric Blue (Skills)
    RIGHT:  '#ffdf73', // Gold/Purple (Achievements)
    TOP:    '#00E5FF', // Electric Cyan (About)
    BACK:   '#00ffd8', // Blue (Contact)
    BOTTOM: '#ff007f'  // Pink (Finale)
  };
  
  const accentColor = faceColors[face] || '#ff6b00';
  const overlay = document.getElementById('cube-section-overlay');
  if (overlay) {
    overlay.style.setProperty('--overlay-accent-color', accentColor);
    overlay.style.setProperty('--overlay-accent-gradient', `linear-gradient(135deg, #ffffff 40%, ${accentColor} 100%)`);
  }
  
  let html = '';
  if (face === 'FRONT') {
    // Projects
    html = `
      <div>
        <h2 class="overlay-title">FEATURED PROJECTS</h2>
        <div class="overlay-subtitle">ENGINEERED ECOSYSTEMS</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 20px; padding-bottom: 40px;">
        ${renderProjectCard('NeuroAssist AI', 'PYTHON / FASTAPI / REACT', 'An AI-powered therapy assistant supporting children with Cerebral Palsy through interactive rehabilitation.', 'https://github.com/sanya-6976/NEURO-NEXUS')}
        ${renderProjectCard('Fraud Detection Model', 'PYTHON / SCIKIT-LEARN', 'A machine learning model analyzing transaction patterns to reliably identify fraudulent financial activities.', 'https://github.com/sanya-6976/FRAUD_DETECTION_MODEL')}
        ${renderProjectCard('Notion AI Study Planner', 'REACT / NODE / LANGCHAIN', 'An AI-powered study planner generating personalized schedules, summaries, and quizzes for students.', 'https://github.com/sanya-6976/notion-ai-study-planner')}
        ${renderProjectCard('BudgetMate', 'REACT / NODE / EXPRESS / MONGO', 'A smart personal finance application that helps users manage expenses, monitor budgets, and gain better control.', 'https://github.com/sanya-6976/BUDGET-MATE')}
        ${renderProjectCard('VoiceFlow Pro', 'REACT / NODE / WEB AUDIO', 'A modern multilingual text-to-speech platform featuring tone presets, speech synthesis, playback controls, and visualization.', 'https://github.com/sanya-6976/VOICEFLOW_PRO')}
        ${renderProjectCard('Cipher Cloud', 'REACT / NODE / CRYPTOGRAPHY', 'A cyber-terminal encryption platform supporting Caesar Cipher, Hashing, Morse Code, encrypted QR generation, and scanning.', 'https://github.com/sanya-6976/CIPHER_CLOUD')}
      </div>
    `;
  } else if (face === 'LEFT') {
    // Skills
    html = `
      <div>
        <h2 class="overlay-title">TECHNICAL SKILLS</h2>
        <div class="overlay-subtitle">CORE COMPETENCY STACK</div>
      </div>
      <div class="overlay-skills-list">
        ${renderSkillRow('Python', 95)}
        ${renderSkillRow('JavaScript', 90)}
        ${renderSkillRow('TypeScript', 85)}
        ${renderSkillRow('React', 92)}
        ${renderSkillRow('Node.js', 88)}
        ${renderSkillRow('MongoDB', 80)}
        ${renderSkillRow('Git & GitHub', 90)}
        ${renderSkillRow('Tailwind CSS', 85)}
      </div>
    `;
  } else if (face === 'RIGHT') {
    // Achievements
    html = `
      <div>
        <h2 class="overlay-title">ACHIEVEMENTS</h2>
        <div class="overlay-subtitle">ACCOLADES & CREDENTIALS</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        ${renderCard('Academic Excellence', '9.40 CGPA', 'Maintaining a 9.40 CGPA throughout my B.Tech while balancing AI projects, hackathons, DSA, and technical communities.')}
        ${renderCard('IEEE & CSI Leadership', 'CORE MEMBER', 'Serving as a Junior Core Team Member, contributing to technical events, workshops, and community initiatives.')}
        ${renderCard('WIE IEEE Internship', 'PROFESSIONAL DEV', 'Participated in the WIE IEEE Internship Series, gaining exposure to technical evaluation and industry-oriented learning.')}
      </div>
    `;
  } else if (face === 'TOP') {
    // About
    html = `
      <div>
        <h2 class="overlay-title">MY JOURNEY</h2>
        <div class="overlay-subtitle">MILESTONES & PATH</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        ${renderCard('Foundation', '2025', 'Mastering core computer science subjects, data structures, and developing a relentless problem-solving mindset.')}
        ${renderCard('Building Skills', '2026', 'Developing full-stack architectures, databases, and bridging theoretical knowledge with real-world execution.')}
        ${renderCard('AI & Projects', '2026', 'Developing real-world AI applications, applying machine learning models, and building intelligent software solutions.')}
      </div>
    `;
  } else if (face === 'BACK') {
    // Contact
    html = `
      <div>
        <h2 class="overlay-title">LET'S CONNECT</h2>
        <div class="overlay-subtitle">BUILD THE FUTURE TOGETHER</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        ${renderProjectCard('Email', 'DIRECT MESSAGE', 'Drop me an email directly for collaborations, inquiries, or coffee chats.', 'mailto:sanyakumarjaiswal@gmail.com')}
        ${renderProjectCard('LinkedIn', 'PROFESSIONAL NETWORK', 'Connect with my professional network, career progress, and updates.', 'https://linkedin.com/in/sanya-jaiswal-ba1a55354')}
        ${renderProjectCard('GitHub', 'DEVELOPMENT ARCHIVE', 'Explore my open source contributions, repositories, and active development.', 'https://github.com/sanya-6976')}
        ${renderProjectCard('Portfolio', 'LIVE DEMO', 'Explore the interactive WebGL anti-gravity cube portfolio website.', 'https://portfolio-website-psi-orpin-23.vercel.app')}
        ${renderProjectCard('Resume', 'CREDENTIAL PORTFOLIO', 'Download my professional resume detailing career history and skills.', '#')}
      </div>
    `;
  } else if (face === 'BOTTOM') {
    // Finale
    html = `
      <div>
        <h2 class="overlay-title">CUBE SYSTEM</h2>
        <div class="overlay-subtitle">UNDER THE HOOD</div>
      </div>
      <div style="display: flex; flex-direction: column; gap: 20px;">
        ${renderCard('Voxel Swarm Engine', 'WebGL InstancedMesh', 'A custom high-performance WebGL instanced mesh engine with real-time parametric layout solvers.')}
        ${renderCard('Dynamic Lighting', 'Bloom & Vignette', 'Physically based rendering with custom volumetric light scattering and bloom post-processing passes.')}
        ${renderCard('Atmospheric Pulse', 'Immersive UX', 'Cinematic audio integration and particle dust field for a fully immersive interactive environment.')}
      </div>
    `;
  }
  
  panel.innerHTML = html;
  
  if (face === 'LEFT') {
    setTimeout(() => {
      const fills = panel.querySelectorAll('.overlay-skill-bar-fill');
      fills.forEach(fill => {
        const pct = fill.getAttribute('data-pct');
        fill.style.width = `${pct}%`;
      });
    }, 100);
  }
}

function renderSkillRow(name, pct) {
  return `
    <div class="overlay-skill-row">
      <div class="overlay-skill-info">
        <span>${name}</span>
        <span style="opacity: 0.6;">${pct}%</span>
      </div>
      <div class="overlay-skill-bar-bg">
        <div class="overlay-skill-bar-fill" data-pct="${pct}"></div>
      </div>
    </div>
  `;
}

function renderProjectCard(title, subtitle, desc, url) {
  return `
    <div class="overlay-card">
      <div class="overlay-card-header">
        <span class="overlay-card-title">${title}</span>
        <span class="overlay-card-tag">${subtitle}</span>
      </div>
      <p class="overlay-card-desc">${desc}</p>
      ${url && url !== '#' ? `<a href="${url}" target="_blank" class="overlay-card-action">EXPLORE PORTAL <span class="arrow">→</span></a>` : ''}
    </div>
  `;
}

function renderCard(title, tag, desc) {
  return `
    <div class="overlay-card">
      <div class="overlay-card-header">
        <span class="overlay-card-title">${title}</span>
        <span class="overlay-card-tag">${tag}</span>
      </div>
      <p class="overlay-card-desc">${desc}</p>
    </div>
  `;
}

// ── HTML PREVIEW HUB ──────────────────────────────────────────────────────────
const FACE_ACCENT = {
  FRONT:  '#00E5FF',
  LEFT:   '#00E5FF',
  RIGHT:  '#8B5CF6',
  TOP:    '#8B5CF6',
  BACK:   '#00E5FF',
  BOTTOM: '#8B5CF6'
};

const FACE_LABELS = {
  FRONT:  'PROJECTS',
  LEFT:   'SKILLS',
  RIGHT:  'ACHIEVEMENTS',
  TOP:    'ABOUT',
  BACK:   'CONTACT',
  BOTTOM: 'FINALE'
};

const FACE_CONTENT = {
  FRONT: [
    { title: 'NeuroAssist AI ⭐', tag: 'AI HEALTHCARE', desc: 'AI-powered rehabilitation platform for children with Cerebral Palsy featuring posture detection, therapy guidance, parent dashboard, progress tracking, and computer vision.', img: '/projects/neuroassist.png' },
    { title: 'Fraud Detection Model', tag: 'MACHINE LEARNING', desc: 'Machine learning model that predicts fraudulent financial transactions using feature engineering and predictive analytics.', img: '/projects/fraud-detection.png' },
    { title: 'Notion AI Study Planner', tag: 'GENERATIVE AI', desc: 'AI study planner that generates schedules, quizzes, notes, and personalized learning plans using modern LLM workflows.', img: '/projects/notion-ai.png' },
    { title: 'BudgetMate', tag: 'PERSONAL FINANCE', desc: 'Expense management platform that visualizes spending habits and helps users build better financial discipline.', img: '/projects/budgetmate.png' },
    { title: 'VoiceFlow Pro', tag: 'AI VOICE', desc: 'Modern multilingual text-to-speech platform featuring tone presets, speech synthesis, playback controls, and real-time visualization.', img: '/projects/voiceflow.png' },
    { title: 'Cipher Cloud', tag: 'CYBER SECURITY', desc: 'Cyber-terminal encryption platform supporting Caesar Cipher, Hashing, Morse Code, encrypted QR generation, QR scanning, and secure messaging.', img: '/projects/cipher-cloud.png' }
  ],
  LEFT: [
    { title: 'Python', tag: 'Programming Language', desc: 'Building AI, automation, and backend systems.', logo: 'python' },
    { title: 'Java', tag: 'Programming Language', desc: 'Strong foundation in OOP, DSA, and scalable software development.', logo: 'java' },
    { title: 'Data Structures & Algorithms', tag: 'Problem Solving', desc: 'Developing efficient algorithms through continuous LeetCode practice.', logo: 'dsa' },
    { title: 'Machine Learning', tag: 'Artificial Intelligence', desc: 'Building predictive models using supervised and unsupervised learning.', logo: 'ml' },
    { title: 'Generative AI', tag: 'LLMs', desc: 'Creating intelligent applications with LangChain, Gemini, and modern AI workflows.', logo: 'genai' },
    { title: 'Computer Vision', tag: 'AI', desc: 'Developing vision-based applications using MediaPipe, OpenCV, and deep learning.', logo: 'cv' },
    { title: 'React', tag: 'Frontend', desc: 'Building responsive and interactive modern web applications.', logo: 'react' },
    { title: 'Node.js', tag: 'Backend', desc: 'Developing REST APIs and scalable backend services.', logo: 'node' }
  ],
  RIGHT: [
    { title: 'Academic Excellence', tag: 'ACADEMICS', desc: 'Maintaining a CGPA of 9.40 while balancing projects, hackathons, leadership, and DSA.' },
    { title: 'IEEE', tag: 'LEADERSHIP', desc: 'Junior Core Team Member at IEEE.' },
    { title: 'CSI', tag: 'LEADERSHIP', desc: 'Junior Tech Core Member at Computer Society of India.' },
    { title: 'SmartBU Hackathon', tag: 'HACKATHON', desc: 'Ranked 189 among 200+ participating teams.' },
    { title: 'INFUTURUM 4.0', tag: 'PROJECT SHOWCASE', desc: 'Presented NeuroAssist AI during ACM INFUTURUM 4.0.' },
    { title: 'WIE IEEE Internship Series', tag: 'CERTIFICATE', desc: 'Participation Certificate • 16 March 2026' }
  ],
  TOP: [
    { title: 'Learning', tag: 'CURRENT FOCUS', desc: 'Advanced DSA in Java' },
    { title: 'Building', tag: 'AI PRODUCTS', desc: 'NeuroAssist AI' },
    { title: 'Exploring', tag: 'GENERATIVE AI', desc: 'LangChain & LLMs' },
    { title: 'Preparing', tag: 'INTERNSHIPS', desc: 'AI/ML & Software Engineering' }
  ],
  BACK: [
    { title: 'GitHub', tag: 'CODE', desc: 'https://github.com/sanya-6976', link: 'https://github.com/sanya-6976' },
    { title: 'LinkedIn', tag: 'NETWORK', desc: 'https://www.linkedin.com/in/sanya-jaiswal-ba1a55354', link: 'https://www.linkedin.com/in/sanya-jaiswal-ba1a55354' },
    { title: 'Email', tag: 'CONTACT', desc: 'sanyakumarjaiswal@gmail.com', link: 'mailto:sanyakumarjaiswal@gmail.com' },
    { title: 'Location', tag: 'AVAILABLE', desc: 'Delhi NCR • Gurgaon • Noida' },
    { title: 'Resume', tag: 'DOWNLOAD', desc: 'View / Download my professional PDF resume.', link: '/Sanya_Jaiswal_Resume.pdf' },
    { title: 'Portfolio', tag: 'LIVE NOW', desc: 'https://portfolio-website-psi-orpin-23.vercel.app', link: 'https://portfolio-website-psi-orpin-23.vercel.app' }
  ],
  BOTTOM: [
    { title: 'Google Certifications', tag: 'MILESTONE', desc: 'Future roadmap milestone' },
    { title: 'AWS Certification', tag: 'MILESTONE', desc: 'Future roadmap milestone' },
    { title: 'Open Source', tag: 'MILESTONE', desc: 'Hacktoberfest' },
    { title: 'Research', tag: 'MILESTONE', desc: 'Future roadmap milestone' },
    { title: 'Internships', tag: 'MILESTONE', desc: 'Future roadmap milestone' },
    { title: 'Placements', tag: 'MILESTONE', desc: 'Future roadmap milestone' }
  ]
};

const SKILL_SVGS = {
  python:     `<svg viewBox="0 0 128 128" class="preview-card-logo"><path d="M63.39 4c-8.48 0-14.7 3.77-14.7 11.64v7.37h22v3.45H35.23C27.35 26.46 20 32.67 20 48.57c0 15.9 8.24 20.84 17.1 20.84H44v-9.2c0-10.27 8.75-17.1 17.97-17.1h22.32c7.94 0 14.71-5.62 14.71-14.15V15.64C99 7.46 92.79 4 84.31 4H63.39zm-7.95 8.24a4.77 4.77 0 1 1 0 9.55 4.77 4.77 0 0 1 0-9.55z" fill="#4776ca"/><path d="M101 40.8v8.94c0 10.67-9.06 17.6-18 17.6H60.69c-7.78 0-14.71 5.88-14.71 14.2v26.5c0 8.17 6.51 12.92 14.71 12.92h21.92c8.49 0 14.71-3.77 14.71-11.65V102H75v-3.46h29.62c7.88 0 15.23-6.06 15.23-21.95 0-15.9-8.24-20.84-17.1-20.84H96v9.2c0 10.27-8.75 17.1-17.97 17.1H55.71c-7.94 0-14.71 5.62-14.71 14.15v15.64c0 8.17 6.24 11.65 14.71 11.65H76.3c8.48 0 14.7-3.77 14.7-11.65v-7.37H69v-3.45h33.07C110 101.54 116 95.33 116 79.43c0-15.9-8.24-20.84-17.1-20.84H95v9.2c0 10.27-8.5 17.1-17.97 17.1H55.71c-7.94 0-14.71-5.62-14.71-14.15V45.1C41 36.93 47.24 33.46 55.71 33.46H80.3A14.7 14.7 0 0 0 95 18.75V11.4A14.72 14.72 0 0 0 80.3 0H55.71C47.24 0 41 3.77 41 11.64v7.37h22" fill="#ffdd57"/><circle cx="71.56" cy="106.24" r="4.77" fill="#ffdd57"/></svg>`,
  react:      `<svg viewBox="0 0 128 128" class="preview-card-logo"><circle cx="64" cy="64" r="11.4" fill="#00D8FF"/><g stroke="#00D8FF" stroke-width="5" fill="none"><ellipse cx="64" cy="64" rx="60" ry="22"/><ellipse cx="64" cy="64" rx="60" ry="22" transform="rotate(60 64 64)"/><ellipse cx="64" cy="64" rx="60" ry="22" transform="rotate(120 64 64)"/></g></svg>`,
  node:       `<svg viewBox="0 0 128 128" class="preview-card-logo"><path d="M64 4L8 36v56l56 32 56-32V36L64 4z" fill="#8CC84B"/><path d="M64 16L20 40v48l44 24 44-24V40L64 16z" fill="#404137"/><path d="M64 30L34 47v30l30 17 30-17V47L64 30z" fill="#8CC84B"/></svg>`,
  tensorflow: `<svg viewBox="0 0 128 128" class="preview-card-logo"><path d="M64 8L12 38v52l52 30 52-30V38L64 8zm0 8l44 25.4V90L64 115.4 20 90V41.4L64 16zm-2 18v60l-24-14V48l24-14zm4 0l24 14v30l-24 14V34z" fill="#FF6F00"/></svg>`,
  docker:     `<svg viewBox="0 0 128 128" class="preview-card-logo"><rect x="8" y="48" width="20" height="16" rx="2" fill="#2391E6"/><rect x="32" y="48" width="20" height="16" rx="2" fill="#2391E6"/><rect x="56" y="48" width="20" height="16" rx="2" fill="#2391E6"/><rect x="32" y="28" width="20" height="16" rx="2" fill="#2391E6"/><rect x="56" y="28" width="20" height="16" rx="2" fill="#2391E6"/><rect x="56" y="8"  width="20" height="16" rx="2" fill="#2391E6"/><path d="M8 72c0 24 20 44 56 44s56-20 56-44" stroke="#2391E6" stroke-width="4" fill="none"/><circle cx="96" cy="58" r="6" fill="#2391E6"/></svg>`,
  git:        `<svg viewBox="0 0 128 128" class="preview-card-logo"><path d="M124.74 58.38L69.62 3.26a8.17 8.17 0 00-11.5 0L46.68 14.71l14.52 14.52a9.68 9.68 0 0112.3 12.3L87.5 55.53a9.68 9.68 0 11-5.87 5.95L69.1 48.99v35a9.69 9.69 0 11-10.63-1.33v-34.9a9.69 9.69 0 01-5.3-12.66L38.57 20.6 3.26 55.92a8.17 8.17 0 000 11.5l55.12 55.12a8.17 8.17 0 0011.5 0l54.86-54.86a8.17 8.17 0 000-11.3z" fill="#F54D27"/></svg>`,
  fastapi:    `<svg viewBox="0 0 128 128" class="preview-card-logo"><circle cx="64" cy="64" r="56" fill="#059669"/><path d="M72 24L36 72h32l-12 32L100 56H68z" fill="#fff"/></svg>`,
  sql:        `<svg viewBox="0 0 128 128" class="preview-card-logo"><rect x="10" y="10" width="108" height="108" rx="14" fill="#336791"/><ellipse cx="64" cy="36" rx="40" ry="14" fill="#fff" opacity="0.9"/><rect x="24" y="36" width="80" height="56" fill="#336791"/><ellipse cx="64" cy="70" rx="40" ry="14" fill="#fff" opacity="0.7"/><ellipse cx="64" cy="92" rx="40" ry="14" fill="#fff" opacity="0.5"/></svg>`
};

let _lastPreviewFace = null;

function updateHTMLPreviewHub(hoveredFace) {
  const hub = document.getElementById('preview-hub-grid');
  if (!hub) return;

  if (!hoveredFace) {
    hub.classList.remove('visible');
    if (!isOverlayOpen) document.body.classList.remove('focus-mode');
    _lastPreviewFace = null;
    return;
  }

  // Only rebuild HTML when face changes
  if (hoveredFace !== _lastPreviewFace) {
    _lastPreviewFace = hoveredFace;
    const accent = FACE_ACCENT[hoveredFace] || '#00E5FF';
    const label  = FACE_LABELS[hoveredFace]  || 'EXPLORE';
    const content = FACE_CONTENT[hoveredFace] || [];

    // Update header text
    const headerTitle = document.getElementById('preview-hub-title');
    const headerSub   = document.getElementById('preview-hub-subtitle');
    if (headerTitle) { headerTitle.textContent = label; headerTitle.style.color = accent; }
    if (headerSub)   { headerSub.textContent = 'DATA SCIENCE  •  SOFTWARE ENGINEERING  •  AI'; }

    const CELL_IDS = [
      'cell-top-left', 'cell-top-center', 'cell-top-right',
      'cell-middle-left', 'cell-middle-right',
      'cell-bottom-left', 'cell-bottom-center', 'cell-bottom-right'
    ];

    CELL_IDS.forEach((cellId, idx) => {
      const cell = document.getElementById(cellId);
      if (!cell) return;
      const item = content[idx];
      if (!item) { cell.innerHTML = ''; return; }

      if (hoveredFace === 'LEFT') {
        // Skills — logo cards
        const logoSvg = SKILL_SVGS[item.logo] || `<div class="preview-card-logo-placeholder">${item.title[0]}</div>`;
        cell.innerHTML = `
          <div class="preview-glass-card">
            <div class="preview-card-header">
              <div class="preview-card-logo-row">
                ${logoSvg}
                <span class="preview-card-title">${item.title}</span>
              </div>
              <span class="preview-card-tag" style="border-color:${accent}33;color:${accent}">${item.tag}</span>
            </div>
            <p class="preview-card-desc">${item.desc}</p>
          </div>`;
      } else if (hoveredFace === 'FRONT') {
        // Projects — screenshot cards
        cell.innerHTML = `
          <div class="preview-glass-card">
            <div class="preview-card-header">
              <span class="preview-card-title">${item.title}</span>
              <span class="preview-card-tag" style="border-color:${accent}33;color:${accent}">${item.tag}</span>
            </div>
            ${item.img ? `<img class="preview-card-screenshot" src="${item.img}" alt="${item.title}" loading="lazy">` : ''}
          </div>`;
      } else {
        // Generic (Achievements, About, Contact, Finale)
        const linkHTML = item.link && item.link !== '#'
          ? `<a href="${item.link}" target="_blank" rel="noopener" class="preview-card-link" style="color:${accent}">OPEN →</a>`
          : '';
        cell.innerHTML = `
          <div class="preview-glass-card">
            <div class="preview-card-header">
              <span class="preview-card-title">${item.title}</span>
              <span class="preview-card-tag" style="border-color:${accent}33;color:${accent}">${item.tag}</span>
            </div>
            <p class="preview-card-desc">${item.desc}</p>
            ${linkHTML}
          </div>`;
      }
    });
  }

  hub.classList.add('visible');
      document.body.classList.add('focus-mode');
}

// ── SANYAOS NAVBAR CONTROLLER ────────────────────────────────────────────────
const NAV_PHASES = {
  skills: 0.22,
  achievements: 0.40,
  projects: 0.60,
  journey: 0.77,
  connect: 0.90
};

const SECTION_RANGES = [
  { id: "skills", start: 0.10, end: 0.26 },
  { id: "achievements", start: 0.26, end: 0.44 },
  { id: "projects", start: 0.44, end: 0.64 },
  { id: "journey", start: 0.64, end: 0.82 },
  { id: "connect", start: 0.82, end: 1.0 }
];

function navigateToPhase(target) {
  // CRITICAL FIX: Close any open 3D interactive overlays (e.g. Featured Projects) 
  // before jumping to a new section to prevent cluttered overlapping!
  if (typeof closeSectionOverlay === 'function') {
    closeSectionOverlay();
  }

  const targetProgress = NAV_PHASES[target];
  if (targetProgress === undefined) return;

  if (!phase4ScrollReady) {
    preparePhase4Scroll();
  }

  const scrollContainer = document.getElementById('scroll-container');
  if (!scrollContainer) return;
  
  const maxScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
  
  if (typeof cube !== 'undefined' && cube && cube.group) gsap.killTweensOf(cube.group); gsap.to(scrollContainer, {
    scrollTop: maxScroll * targetProgress,
    duration: 1.5,
    ease: "power3.inOut"
  });
}

function updateNavigation(progress) {
  const navLinks = document.querySelectorAll('.hero-nav a');
  navLinks.forEach(link => {
    const target = link.dataset.target;
    const range = SECTION_RANGES.find(r => r.id === target);
    if (range && progress >= range.start && progress < range.end) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

const navLinks = document.querySelectorAll('.hero-nav a');
navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = link.dataset.target;
    navigateToPhase(target);
  });
});

// Mobile Hamburger Menu Logic
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mainNav = document.getElementById('main-nav');

if (mobileMenuBtn && mainNav) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('menu-open');
    mainNav.classList.toggle('menu-open');
  });

  // Close menu when clicking a link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenuBtn.classList.remove('menu-open');
      mainNav.classList.remove('menu-open');
    });
  });
}

init();
