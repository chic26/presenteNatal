/**
 * StarOfBethlehem.js
 * Estrela de Belém procedural em GLSL com cintilação viva multi-harmônica,
 * raios de difração girando suavemente, núcleo diamante pulsante e feixe celestial.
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
      uSize: { value: 64.0 },
      uCoreColor: { value: new THREE.Color(0xffffff) },
      uGoldColor: { value: new THREE.Color(0xffcd5c) }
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

          float edge = 1.0 - smoothstep(0.30, 0.48, r);
          if (edge <= 0.0) discard;

          // Cintilação orgânica viva (respiração + faíscas rápidas de diamante)
          float breath = 0.85 + 0.15 * sin(uTime * 2.6);
          float sparkle = 0.90 + 0.24 * pow(max(0.0, sin(uTime * 5.2 + cos(uTime * 3.1))), 4.0);
          float twinkle = breath * sparkle;

          float core = exp(-r * r * 310.0) * 1.65;
          float corona = exp(-r * 8.4) * 0.72;

          // 4 raios principais afilados com leve oscilação viva
          float pX = exp(-abs(p.y) * 92.0) * exp(-abs(p.x) * 6.1);
          float pY = exp(-abs(p.x) * 92.0) * exp(-abs(p.y) * 6.1);
          float primary = (pX + pY) * (1.0 + 0.16 * sin(uTime * 3.8));

          // 4 raios secundários girando suavemente como brilho de cristal
          float a = 0.785398 + sin(uTime * 0.7) * 0.18;
          float ca = cos(a);
          float sa = sin(a);
          vec2 q = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
          float sX = exp(-abs(q.y) * 128.0) * exp(-abs(q.x) * 11.2);
          float sY = exp(-abs(q.x) * 128.0) * exp(-abs(q.y) * 11.2);
          float secondary = (sX + sY) * (0.58 + 0.22 * cos(uTime * 4.6));

          float intensity = (core + corona + primary + secondary) * edge * twinkle;
          vec3 color = mix(uGoldColor, uCoreColor, smoothstep(0.32, 1.45, intensity));
          gl_FragColor = vec4(color * min(intensity, 1.75), clamp(intensity, 0.0, 1.0));
        }
      `
    });

    this.starQuad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), starMat);
    this.starQuad.frustumCulled = false;
    this.group.add(this.starQuad);

    this.light = new THREE.PointLight(0xffe49e, 1.35, 320);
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
          float verticalFade = smoothstep(0.0, 0.65, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
          float edgeSoft = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.8);
          float shimmer = 0.08 + 0.03 * sin(uTime * 2.1);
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
    this.starUniforms.uSize.value = 60.0 + Math.sin(t * 2.6) * 5.5 + Math.cos(t * 5.3) * 2.0;
    this.beamUniforms.uTime.value = t;
    if (this.light) {
      this.light.intensity = 1.25 + Math.sin(t * 2.6) * 0.25;
    }
  }
}
