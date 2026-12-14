/**
 * SceneManager.js
 * Responsável pelo contexto WebGL (Three.js), câmera perspectiva,
 * iluminação cinematográfica noturna, céu estrelado circular em GLSL e paralaxe suave.
 */
export class SceneManager {
  constructor(container) {
    this.container = container;
    this.isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
      || (navigator.maxTouchPoints > 0 && window.innerWidth < 900);
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.75 : 2);

    this.pointer = new THREE.Vector2(0, 0);
    this.targetCameraOffset = new THREE.Vector2(0, 0);

    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initLights();
    this.initEnvironment();
    this.bindEvents();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: this.isMobile ? 'low-power' : 'high-performance'
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x040b16, 1);
    this.renderer.shadowMap.enabled = !this.isMobile;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x040b16, 0.0016);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, 42, 325);
    this.camera.lookAt(0, 8, 10);
  }

  initLights() {
    // Luz ambiente azulada noturna
    this.scene.add(new THREE.AmbientLight(0x5b7fa8, 0.62));

    // Luz celestial principal vinda da direção da Estrela de Belém
    const starLight = new THREE.DirectionalLight(0xfff0d4, 0.95);
    starLight.position.set(-45, 130, 50);
    if (!this.isMobile) {
      starLight.castShadow = true;
      starLight.shadow.mapSize.set(1024, 1024);
    }
    this.scene.add(starLight);

    // Luz de preenchimento fria
    const fillLight = new THREE.DirectionalLight(0x7aa4d4, 0.3);
    fillLight.position.set(70, 45, -40);
    this.scene.add(fillLight);

    // Luz dourada de contorno sobre o presente
    const rimLight = new THREE.PointLight(0xd4af37, 0.55, 240);
    rimLight.position.set(0, 55, 85);
    this.scene.add(rimLight);
  }

  initEnvironment() {
    // Chão nevado com brilho suave
    this.ground = new THREE.Mesh(
      new THREE.CircleGeometry(540, 64),
      new THREE.MeshStandardMaterial({
        color: 0xe6f2fc,
        roughness: 0.85,
        metalness: 0.06
      })
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -55;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Campo de estrelas circulares suaves com tamanho e cintilação individual em GLSL
    const starCount = this.isMobile ? 220 : 420;
    const starPositions = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 900;
      starPositions[i * 3 + 1] = 20 + Math.random() * 280;
      starPositions[i * 3 + 2] = -220 - Math.random() * 260;
      starSizes[i] = 1.8 + Math.random() * 2.8;
      starPhases[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

    this.skyStarUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: this.pixelRatio },
      uColor: { value: new THREE.Color(0xfff8e7) }
    };

    const starMat = new THREE.ShaderMaterial({
      uniforms: this.skyStarUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aPhase;
        varying float vPhase;
        uniform float uPixelRatio;
        uniform float uTime;

        void main() {
          vPhase = aPhase;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.88 + 0.12 * sin(uTime * 1.9 + aPhase);
          gl_PointSize = clamp(aSize * uPixelRatio * pulse, 1.5, 14.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vPhase;
        uniform float uTime;
        uniform vec3 uColor;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          float disc = 1.0 - smoothstep(0.08, 0.5, dist);
          if (disc <= 0.0) discard;

          float core = exp(-dist * dist * 22.0);
          float twinkle = 0.55 + 0.45 * sin(uTime * 2.3 + vPhase * 1.7);
          float alpha = clamp((disc * 0.55 + core * 0.65) * twinkle, 0.0, 1.0);
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });

    this.skyStars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.skyStars);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.targetCameraOffset.set(nx * 14, ny * 6);
    }, { passive: true });
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  update(elapsedTime) {
    // Respiração suave da câmera + paralaxe ao mover o mouse/toque
    const autoX = Math.sin(elapsedTime * 0.16) * 8;
    const targetX = autoX + this.targetCameraOffset.x;
    const targetY = 42 + this.targetCameraOffset.y;

    this.camera.position.x += (targetX - this.camera.position.x) * 0.04;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.04;
    this.camera.lookAt(0, 6, 18);

    if (this.skyStarUniforms) {
      this.skyStarUniforms.uTime.value = elapsedTime;
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
