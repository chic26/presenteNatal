/**
 * ParticleBurst.js
 * Explosão de partículas douradas e prateadas em shader aditivo
 * disparada quando o presente é aberto ou quando novas flores nascem.
 */
export class ParticleBurst {
  constructor(scene, isMobile = false, pixelRatio = 1) {
    this.scene = scene;
    this.count = isMobile ? 80 : 120;
    this.pixelRatio = pixelRatio;

    this.positions = new Float32Array(this.count * 3);
    this.sizes = new Float32Array(this.count);
    this.life = new Float32Array(this.count);
    this.colors = new Float32Array(this.count * 3);
    this.velocities = [];

    for (let i = 0; i < this.count; i++) {
      this.life[i] = 0;
      this.velocities.push({ x: 0, y: 0, z: 0, decay: 0.02 });
    }

    this.initParticles();
  }

  createGlowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,235,170,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  initParticles() {
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.setAttribute('aLife', new THREE.BufferAttribute(this.life, 1));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: this.createGlowTexture() },
        uPixelRatio: { value: this.pixelRatio }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aLife;
        attribute vec3 aColor;
        varying float vLife;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vLife = aLife;
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPixelRatio * aLife * (210.0 / max(-mv.z, 1.0));
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying float vLife;
        varying vec3 vColor;
        void main() {
          float a = texture2D(uMap, gl_PointCoord).a * vLife;
          if (a < 0.02) discard;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.points = new THREE.Points(this.geometry, material);
    this.scene.add(this.points);
  }

  spawn(origin, countSubset = this.count) {
    const n = Math.min(countSubset, this.count);
    for (let i = 0; i < n; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.2) * Math.PI * 0.7;
      const sp = 1.8 + Math.random() * 5.8;

      this.positions[i * 3] = origin.x;
      this.positions[i * 3 + 1] = origin.y;
      this.positions[i * 3 + 2] = origin.z;

      this.velocities[i].x = Math.cos(theta) * Math.cos(phi) * sp;
      this.velocities[i].y = Math.sin(phi) * sp + 1.6;
      this.velocities[i].z = Math.sin(theta) * Math.cos(phi) * sp * 0.7;
      this.velocities[i].decay = 0.011 + Math.random() * 0.018;

      this.sizes[i] = 5 + Math.random() * 13;
      this.life[i] = 1;

      const isGold = Math.random() > 0.3;
      this.colors[i * 3] = isGold ? 1.0 : 0.95;
      this.colors[i * 3 + 1] = isGold ? 0.80 : 0.97;
      this.colors[i * 3 + 2] = isGold ? 0.24 : 1.0;
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
    this.geometry.attributes.aLife.needsUpdate = true;
    this.geometry.attributes.aColor.needsUpdate = true;
  }

  update() {
    let anyActive = false;
    for (let i = 0; i < this.count; i++) {
      if (this.life[i] <= 0) continue;
      anyActive = true;

      this.positions[i * 3] += this.velocities[i].x;
      this.positions[i * 3 + 1] += this.velocities[i].y;
      this.positions[i * 3 + 2] += this.velocities[i].z;

      this.velocities[i].y -= 0.1;
      this.velocities[i].x *= 0.985;
      this.velocities[i].z *= 0.985;

      this.life[i] -= this.velocities[i].decay;
      if (this.life[i] < 0) this.life[i] = 0;
    }

    if (anyActive) {
      this.geometry.attributes.position.needsUpdate = true;
      this.geometry.attributes.aLife.needsUpdate = true;
    }
  }
}
