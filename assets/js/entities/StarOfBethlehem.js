/**
 * StarOfBethlehem.js
 * Estrela de Belém animada em 3D com raios luminosos aditivos e feixe celestial
 * direcionado ao Presépio do Nascimento de Jesus Cristo (substitui qualquer roda branca).
 */
export class StarOfBethlehem {
  constructor(scene, position = new THREE.Vector3(-68, 118, -125)) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.copy(position);

    this.buildStar();
    this.buildHeavenlyBeam();
    this.scene.add(this.group);
  }

  createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 252, 230, 1)');
    grad.addColorStop(0.2, 'rgba(255, 224, 130, 0.85)');
    grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.28)');
    grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Cruz de brilho estelar
    ctx.strokeStyle = 'rgba(255, 248, 215, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 6); ctx.lineTo(64, 122);
    ctx.moveTo(6, 64); ctx.lineTo(122, 64);
    ctx.stroke();

    return new THREE.CanvasTexture(canvas);
  }

  buildStar() {
    // Núcleo cristalino dourado
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(4.5, 0),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    this.group.add(core);
    this.core = core;

    // Halo estelar animado
    const spriteMat = new THREE.SpriteMaterial({
      map: this.createGlowTexture(),
      color: 0xffe999,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.halo = new THREE.Sprite(spriteMat);
    this.halo.scale.set(46, 46, 1);
    this.group.add(this.halo);

    // Luz pontual quente
    this.light = new THREE.PointLight(0xffe49e, 1.2, 320);
    this.group.add(this.light);
  }

  buildHeavenlyBeam() {
    // Cone de luz translúcido descendo suavemente até o Presépio
    const beamGeo = new THREE.ConeGeometry(26, 175, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe9a6,
      transparent: true,
      opacity: 0.065,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.beam = new THREE.Mesh(beamGeo, beamMat);
    this.beam.position.set(10, -84, 18);
    this.beam.rotation.z = 0.12;
    this.beam.rotation.x = 0.18;
    this.group.add(this.beam);
  }

  update(t) {
    this.core.rotation.y = t * 0.9;
    this.core.rotation.z = Math.sin(t * 1.2) * 0.25;

    const pulse = 44 + Math.sin(t * 2.6) * 6;
    this.halo.scale.set(pulse, pulse, 1);
    this.halo.material.rotation = Math.sin(t * 0.5) * 0.15;

    this.beam.material.opacity = 0.055 + Math.sin(t * 1.8) * 0.02;
  }
}
