// ── CONTACT VOXEL RENDERER ──────────────────────────────────────────────────
// Modular canvas renderer for isolated voxel artifacts in the Contact section.

const TW = 5; // tile half-width
const TH = 3; // tile half-height
const TD = 4; // depth

function hex2rgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 229, 255];
}

function rgbaStr(rgb, a = 1) { return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`; }
function brighten(rgb, f) { return rgb.map(c => Math.min(255, Math.round(c * f))); }

function parseLayers(...strs) {
  const vs = [];
  strs.forEach((s, y) => {
    const rows = s.split('\n');
    rows.forEach((row, z) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') vs.push({ x, y, z });
      }
    });
  });
  if (!vs.length) return vs;
  let xMin = 1e9, xMax = -1e9, zMin = 1e9, zMax = -1e9;
  for (const v of vs) {
    xMin = Math.min(xMin, v.x); xMax = Math.max(xMax, v.x);
    zMin = Math.min(zMin, v.z); zMax = Math.max(zMax, v.z);
  }
  const cx = (xMin + xMax) / 2, cz = (zMin + zMax) / 2;
  return vs.map(v => ({ x: v.x - cx, y: v.y, z: v.z - cz }));
}

// Artifact definitions
const SCULPTS = {
  // Email: Floating diamond crystal
  crystal: parseLayers(
    '..#..\n..#..\n..#..',
    '.###.\n.###.\n.###.',
    '#####\n#####\n#####',
    '.###.\n.###.\n.###.',
    '..#..\n..#..\n..#..'
  ),
  // LinkedIn: Data Tower
  tower: parseLayers(
    '#####\n#####\n#####',
    '..#..\n.###.\n..#..',
    '..#..\n.###.\n..#..',
    '..#..\n.###.\n..#..',
    '.###.\n#####\n.###.'
  ),
  // GitHub: Code Core (cube with hole)
  code: parseLayers(
    '#####\n#####\n#####\n#####\n#####',
    '#####\n#...#\n#...#\n#...#\n#####',
    '#####\n#...#\n#...#\n#...#\n#####',
    '#####\n#####\n#####\n#####\n#####'
  ),
  // Resume: Data Archive (stacked disks)
  archive: parseLayers(
    '.###.\n#####\n.###.',
    '.....\n.....\n.....',
    '.###.\n#####\n.###.',
    '.....\n.....\n.....',
    '.###.\n#####\n.###.'
  ),
  // Location: Beacon Node
  beacon: parseLayers(
    '..#..\n..#..\n..#..',
    '..#..\n.###.\n..#..',
    '.###.\n#.#.#\n.###.',
    '.....\n..#..\n.....'
  ),
  
  // Mission Icons
  build: parseLayers('##\n##', '##\n##'),
  ai: parseLayers('.#.\n###\n.#.', '###\n#.#\n###', '.#.\n###\n.#.'),
  software: parseLayers('###\n...\n###', '...\n###\n...', '###\n...\n###'),
  creative: parseLayers('..#\n.#.\n#..', '.#.\n.#.\n.#.', '#..\n.#.\n..#')
};

function isoXY(gx, gy, gz, ox, oy) {
  return [ox + (gx - gz) * TW, oy + (gx + gz) * TH - gy * TD];
}

export class ContactVoxelRenderer {
  constructor(canvas, shapeKey, baseColor) {
    this.cvs = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.shape = SCULPTS[shapeKey] || SCULPTS.crystal;
    this.color = baseColor || '#00E5FF';
    this.isHovered = false;
    this.time = 0;
    this.particles = [];
    
    // Spawn initial particles
    for(let i=0; i<5; i++) {
      this.particles.push({
        x: (Math.random() - 0.5) * 4,
        y: Math.random() * 5,
        z: (Math.random() - 0.5) * 4,
        speed: 0.5 + Math.random()
      });
    }

    // Auto-resize
    const rect = canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;
    this.cvs.width = this.w * this.dpr;
    this.cvs.height = this.h * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setHover(state) {
    this.isHovered = state;
  }

  render(deltaTime) {
    this.time += deltaTime;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);

    const ox = w / 2;
    const oy = h / 2 + 10;
    const cubes = [];

    // Hover modifiers
    const hoverOffset = this.isHovered ? Math.sin(this.time * 4) * 0.5 : 0;
    const alpha = this.isHovered ? 1.0 : 0.6;
    const glow = this.isHovered ? 0.8 : 0.2;

    // Build artifact
    for (const v of this.shape) {
      // Disassembly effect when hovered
      const separation = this.isHovered ? (Math.sin(this.time * 2 + v.y) * 0.5) : 0;
      const sx = ox + (v.x - v.z) * TW * (1 + separation * 0.1);
      const sy = oy + (v.x + v.z) * TH * (1 + separation * 0.1) - (v.y + hoverOffset) * TD;
      cubes.push({ sx, sy, color: this.color, alpha, glow, scale: 1 });
    }

    // Update & build particles
    if (this.isHovered) {
      for (const p of this.particles) {
        p.y += deltaTime * 4 * p.speed;
        if (p.y > 8) p.y = -2;
        const [sx, sy] = isoXY(p.x, p.y, p.z, ox, oy);
        cubes.push({ sx, sy, color: '#FFFFFF', alpha: 0.8, glow: 1.0, scale: 0.4 });
      }
    }

    // Sort painter's algorithm
    cubes.sort((a, b) => a.sy - b.sy || a.sx - b.sx);

    for (const c of cubes) {
      this._drawCube(c.sx, c.sy, c.color, c.alpha, c.glow, c.scale);
    }
  }

  _drawCube(cx, cy, hexColor, alpha, glowIntensity, scale) {
    const { ctx } = this;
    const tw = TW * scale;
    const th = TH * scale;
    const td = TD * scale;
    
    const rgb = hex2rgb(hexColor);
    const topRgb = brighten(rgb, 1.4);
    const leftRgb = brighten(rgb, 0.8);
    const rightRgb = brighten(rgb, 0.5);

    if (glowIntensity > 0.01) {
      ctx.shadowBlur = 4 + glowIntensity * 12;
      ctx.shadowColor = rgbaStr(rgb, glowIntensity);
    }

    // Top
    ctx.beginPath();
    ctx.moveTo(cx, cy - th); ctx.lineTo(cx + tw, cy);
    ctx.lineTo(cx, cy + th); ctx.lineTo(cx - tw, cy);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(topRgb, alpha);
    ctx.fill();

    // Left
    ctx.beginPath();
    ctx.moveTo(cx - tw, cy); ctx.lineTo(cx, cy + th);
    ctx.lineTo(cx, cy + th + td); ctx.lineTo(cx - tw, cy + td);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(leftRgb, alpha);
    ctx.fill();

    // Right
    ctx.beginPath();
    ctx.moveTo(cx + tw, cy); ctx.lineTo(cx, cy + th);
    ctx.lineTo(cx, cy + th + td); ctx.lineTo(cx + tw, cy + td);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(rightRgb, alpha);
    ctx.fill();

    ctx.lineWidth = 0.5;
    ctx.strokeStyle = rgbaStr(topRgb, alpha * 0.4);
    ctx.stroke();

    ctx.shadowBlur = 0;
  }
}
