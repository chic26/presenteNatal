/**
 * StarOfBethlehem.js
 * Estrela de Belém procedural em GLSL (8 pontas suaves) com corona exponencial,
 * cintilação contínua e feixe celestial com atenuação vertical e de borda (Fresnel).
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

  buildStar() {
    this.starUniforms = {
      uTime: { value: 0 },
      uSize: { value: 58.0 },
      uCoreColor: { value: new THREE.Color(0xfffdf2) },
      uGoldColor: { value: new THREE.Color(0xf5c451) }
    };

    const starMat = new THREE.ShaderMaterial({
      uniforms: this.starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uSize;
        void main() {
          vUv = uv;
          vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mvCenter.xy += position.xy * uSize;
          gl_Position = projectionMatrix * mvCenter;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uCoreColor;
        uniform vec3 uGoldColor;

        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p);

          // Garante intensidade zero na borda do quad (sem recorte quadrado)
          float edge = 1.0 - smoothstep(0.30, 0.48, r);
          if (edge <= 0.0) discard;

          float twinkle = 0.92 + 0.08 * sin(uTime * 3.1) * cos(uTime * 1.7);

          // Núcleo quente + corona exponencial
          float core = exp(-r * r * 360.0) * 1.4;
          float corona = exp(-r * 9.5) * 0.65;

          // 4 raios principais afilados
          float pX = exp(-abs(p.y) * 95.0) * exp(-abs(p.x) * 6.8);
          float pY = exp(-abs(p.x) * 95.0) * exp(-abs(p.y) * 6.8);
          float primary = (pX + pY) * 0.95;

          // 4 raios secundários em 45° (mais curtos, compondo 8 pontas)
          vec2 q = vec2(p.x - p.y, p.x + p.y) * 0.70710678;
          float sX = exp(-abs(q.y) * 135.0) * exp(-abs(q.x) * 12.5);
          float sY = exp(-abs(q.x) * 135.0) * exp(-abs(q.y) * 12.5);
          float secondary = (sX + sY) * 0.50;

          float intensity = (core + corona + primary + secondary) * edge * twinkle;
          vec3 color = mix(uGoldColor, uCoreColor, smoothstep(0.35, 1.6, intensity));
          gl_FragColor = vec4(color * min(intensity, 1.5), clamp(intensity, 0.0, 1.0));
        }
      `
    });

    this.starQuad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), starMat);
    this.starQuad.frustumCulled = false;
    this.group.add(this.starQuad);

    this.light = new THREE.PointLight(0xffe49e, 1.2, 320);
    this.group.add(this.light);
  }

  buildHeavenlyBeam() {
    this.beamUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xffe9a6) }
    };

    const beamMat = new THREE.ShaderMaterial({
      uniforms: this.beamUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        uniform float uTime;
        uniform vec3 uColor;

        void main() {
          // Dissolve o feixe na base (vUv.y = 0) e no encontro com o núcleo (vUv.y = 1)
          float verticalFade = smoothstep(0.0, 0.65, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
          // Suaviza as bordas laterais do cone
          float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.8);
          float shimmer = 0.075 + 0.02 * sin(uTime * 1.8);
          float alpha = verticalFade * edgeSoft * shimmer;
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });

    this.beam = new THREE.Mesh(new THREE.ConeGeometry(26, 175, 32, 1, true), beamMat);
    this.beam.position.set(10, -84, 18);
    this.beam.rotation.z = 0.12;
    this.beam.rotation.x = 0.18;
    this.group.add(this.beam);
  }

  update(t) {
    this.starUniforms.uTime.value = t;
    this.starUniforms.uSize.value = 56.0 + Math.sin(t * 2.1) * 4.0;
    this.beamUniforms.uTime.value = t;
  }
}
