import * as THREE from 'three';

// ── SKILL ATTRACTOR FIELD ─────────────────────────────────────────────────────
// Translates HTML element positions into 3D world-space targets and sets
// attraction vectors on the ambient field so fragments swarm around hovered skills.

export class SkillAttractorField {
  constructor() {
    this.hoveredSkill   = null;
    this.attractionPos  = new THREE.Vector3();
    this.attractionActive = false;
    this.attractionStrength = 0.0;
    this._targetStrength    = 0.0;
  }

  // Call when a skill card is hovered — passes the DOM element
  onSkillHover(el, camera) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width  * 0.5;
    const cy = rect.top  + rect.height * 0.5;
    // Convert screen coords → normalised device coords
    const ndcX = (cx / window.innerWidth)  * 2 - 1;
    const ndcY = -(cy / window.innerHeight) * 2 + 1;
    // Project onto z = 4.0 plane in world space
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const target = new THREE.Vector3();
    ray.ray.at(4.0, target);
    this.attractionPos.copy(target);
    this.hoveredSkill       = el.dataset?.skill || 'unknown';
    this.attractionActive   = true;
    this._targetStrength    = 1.0;
  }

  onSkillLeave() {
    this.attractionActive  = false;
    this._targetStrength   = 0.0;
    this.hoveredSkill      = null;
  }

  update(field, dt) {
    // Smooth strength transition
    this.attractionStrength = THREE.MathUtils.lerp(
      this.attractionStrength, this._targetStrength, dt * 4.0
    );

    if (!field) return;

    if (this.attractionActive && this.attractionStrength > 0.01) {
      field.setHoverTarget(
        this.attractionPos.x,
        this.attractionPos.y,
        this.attractionPos.z
      );
      field.isPortalHovered  = true;
      // Scale existing RETURN_F to pull particles toward the skill card
      field.RETURN_F = THREE.MathUtils.lerp(4.0, 1.5, this.attractionStrength);
      field.ATTRACT_F = THREE.MathUtils.lerp(4.0, 14.0, this.attractionStrength);
    } else {
      field.clearHoverTarget();
      field.isPortalHovered  = false;
      field.RETURN_F  = THREE.MathUtils.lerp(field.RETURN_F,  5.5, dt * 3.0);
      field.ATTRACT_F = THREE.MathUtils.lerp(field.ATTRACT_F, 4.0, dt * 3.0);
    }
  }
}
