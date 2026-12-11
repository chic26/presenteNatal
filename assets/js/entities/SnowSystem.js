/**
 * SnowSystem.js
 * Sistema de neve 3D em 3 camadas de profundidade usando GLSL Shader customizado,
 * com brilho estelar (sparkle) e reação interativa ao toque/cursor.
 */
export class SnowSystem {
  constructor(scene, camera, isMobile = false, pixelRatio = 1) {
    this.scene = scene;
    this.camera = camera;
    this.count = isMobile ? 180 : 340;
    this.pixelRatio = pixelRatio;

    this.raycaster = new THREE.Raycaster();
    this.interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -40);

    this.initSnow();
    this.bindPointer();
  }

  createSoftTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.55, 'rgba(220,235,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  initSnow() {
    const snowVert = `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aPhase;
      attribute float aLayer;
      varying float vAlpha;
      varying float vLayer;
      varying float vSpark;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec2 uMouse;
      uniform float uMouseActive;

      void main() {
        vAlpha = aAlpha;
        vLayer = aLayer;
        vSpark = aPhase;

        vec3 pos = position;
        float layerAmp = mix(10.0, 4.0, aLayer);
        float layerSpeed = mix(0.45, 0.22, aLayer);

        pos.x += sin(uTime * layerSpeed + aPhase * 6.2832 + position.y * 0.01) * layerAmp;
        pos.z += cos(uTime * (layerSpeed * 0.8) + aPhase * 4.0) * (layerAmp * 0.55);

        float orbit = sin(uTime * 0.12 + aPhase * 6.28) * (6.0 - aLayer * 2.0);
        pos.x += orbit * 0.4;
        pos.z += cos(uTime * 0.1 + aPhase) * 3.0 * (1.0 - aLayer * 0.3);

        if (uMouseActive > 0.5) {
          vec2 d = pos.xz - uMouse;
          float dist = length(d);
          float influence = smoothstep(100.0, 8.0, dist);
          vec2 dir = normalize(d + 0.001);
          pos.x += dir.x * influence * 22.0;
          pos.z += dir.y * influence * 22.0;
          pos.y += influence * 16.0;
        }

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        float distCam = max(-mv.z, 1.0);
        float sizeMul = mix(1.25, 0.7, aLayer);
        gl_PointSize = aSize * sizeMul * uPixelRatio * (240.0 / distCam);
      }
    `;

    const snowFrag = `
      uniform sampler2D uMap;
      uniform float uTime;
      varying float vAlpha;
      varying float vLayer;
      varying float vSpark;

      void main() {
        vec4 t = texture2D(uMap, gl_PointCoord);
        float sparkle = 0.82 + 0.18 * sin(uTime * 3.2 + vSpark * 14.0);
        float layerFade = mix(1.0, 0.55, vLayer);
        float a = t.a * vAlpha * sparkle * layerFade;
        if (a < 0.02) discard;
        vec3 col = mix(vec3(0.95, 0.97, 1.0), vec3(0.75, 0.85, 1.0), vLayer * 0.5);
        gl_FragColor = vec4(col, a);
      }
    `;

    this.geometry = new THREE.BufferGeometry();
    const sPos = new Float32Array(this.count * 3);
    const sSize = new Float32Array(this.count);
    const sAlpha = new Float32Array(this.count);
    const sPhase = new Float32Array(this.count);
    const sLayer = new Float32Array(this.count);
    this.velY = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      const layer = i < this.count * 0.35 ? 0 : (i < this.count * 0.7 ? 1 : 2);
      sLayer[i] = layer;
      const spread = 280 + layer * 80;
      sPos[i * 3] = (Math.random() - 0.5) * spread * 1.5;
      sPos[i * 3 + 1] = Math.random() * 300 - 50;
      sPos[i * 3 + 2] = (Math.random() - 0.5) * spread - 20;
      sSize[i] = 3.2 + Math.random() * 9;
      sAlpha[i] = 0.28 + Math.random() * 0.55;
      sPhase[i] = Math.random();
      this.velY[i] = -(0.2 + Math.random() * 0.75) * (1.15 - layer * 0.25);
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(sAlpha, 1));
    this.geometry.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));
    this.geometry.setAttribute('aLayer', new THREE.BufferAttribute(sLayer, 1));

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMap: { value: this.createSoftTexture() },
        uPixelRatio: { value: this.pixelRatio },
        uMouse: { value: new THREE.Vector2(9999, 9999) },
        uMouseActive: { value: 0 }
      },
      vertexShader: snowVert,
      fragmentShader: snowFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.points);
  }

  bindPointer() {
    const updatePointer = (clientX, clientY) => {
      const ndcX = (clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
      const hit = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.interactionPlane, hit)) {
        this.material.uniforms.uMouse.value.set(hit.x, hit.z);
        this.material.uniforms.uMouseActive.value = 1;
      }
    };
    const clearPointer = () => {
      this.material.uniforms.uMouseActive.value = 0;
    };

    window.addEventListener('pointermove', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerdown', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerup', clearPointer, { passive: true });
    window.addEventListener('pointerleave', clearPointer, { passive: true });
  }

  update(t) {
    this.material.uniforms.uTime.value = t;
    const posArr = this.geometry.attributes.position.array;

    for (let i = 0; i < this.count; i++) {
      posArr[i * 3 + 1] += this.velY[i];
      if (posArr[i * 3 + 1] < -60) {
        posArr[i * 3 + 1] = 230;
        posArr[i * 3] = (Math.random() - 0.5) * 420;
        posArr[i * 3 + 2] = (Math.random() - 0.5) * 340 - 20;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
  }
}
