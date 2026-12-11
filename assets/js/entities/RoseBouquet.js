/**
 * RoseBouquet.js
 * Buquê romântico de alta-costura floral em WebGL (Three.js):
 * - 15 rosas esculpidas com filotaxia em ângulo áureo (137,5°), pétalas aveludadas
 *   com curvatura orgânica, bordas delicadamente onduladas e sépalas esmeralda;
 * - Botões entreabertos, nuvem de flores mosquitinho (Gypsophila) e gotas de orvalho;
 * - Laço de fita de cetim champanhe abraçando os caules;
 * - Pétalas soltas flutuando e centelhas douradas apaixonantes dançando ao redor.
 */
export class RoseBouquet {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;
    this.group = new THREE.Group();
    this.group.position.set(0, -19, 4);
    this.group.scale.set(0.98, 0.98, 0.98);

    this.flowerParts = [];
    this.petalParts = [];
    this.floatingPetals = [];
    this.progress = 0;
    this.bloomElapsed = 0;

    this.initMaterials();
    this.petalGeo = this.createSculptedPetalGeometry();
    this.leafGeo = this.createSculptedLeafGeometry();

    this.buildLuxuryBouquet();
    this.buildBabysBreathAndDew();
    this.buildSilkRibbonWrap();
    this.buildRomanticAura();

    this.parentGroup.add(this.group);
  }

  initMaterials() {
    // Caules e folhagens verde-esmeralda acetinados
    this.stemMat = new THREE.MeshStandardMaterial({
      color: 0x165e31,
      roughness: 0.62,
      metalness: 0.05
    });

    this.leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x157338,
      roughness: 0.36,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide
    });

    this.leafHighlightMat = new THREE.MeshPhysicalMaterial({
      color: 0x2e9c4e,
      roughness: 0.34,
      clearcoat: 0.42,
      clearcoatRoughness: 0.25,
      side: THREE.DoubleSide
    });

    // Paleta romântica de rosas: rubi profundo, carmim apaixonado, rosa-seda e champanhe
    this.roseMats = [
      new THREE.MeshPhysicalMaterial({
        color: 0xb81432,
        emissive: 0x4d0717,
        emissiveIntensity: 0.16,
        roughness: 0.38,
        clearcoat: 0.45,
        clearcoatRoughness: 0.32,
        sheen: 0.65,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(0xff94b2),
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xd9264b,
        emissive: 0x5c0c20,
        emissiveIntensity: 0.15,
        roughness: 0.36,
        clearcoat: 0.48,
        clearcoatRoughness: 0.3,
        sheen: 0.7,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color(0xffb3c8),
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xf25c7f,
        emissive: 0x66142c,
        emissiveIntensity: 0.12,
        roughness: 0.34,
        clearcoat: 0.52,
        clearcoatRoughness: 0.26,
        sheen: 0.75,
        sheenRoughness: 0.38,
        sheenColor: new THREE.Color(0xffd6e3),
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xff94b4,
        emissive: 0x6b223b,
        emissiveIntensity: 0.10,
        roughness: 0.32,
        clearcoat: 0.56,
        clearcoatRoughness: 0.24,
        sheen: 0.8,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(0xfff0f5),
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xffcad9,
        emissive: 0x733249,
        emissiveIntensity: 0.09,
        roughness: 0.30,
        clearcoat: 0.60,
        clearcoatRoughness: 0.22,
        sheen: 0.85,
        sheenRoughness: 0.3,
        sheenColor: new THREE.Color(0xffffff),
        side: THREE.DoubleSide
      })
    ];

    this.roseHeartMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe4ec,
      emissive: 0x8a3854,
      emissiveIntensity: 0.14,
      roughness: 0.30,
      clearcoat: 0.62,
      side: THREE.DoubleSide
    });

    // Iluminação quente e apaixonante dedicada às rosas
    this.mainRoseLight = new THREE.PointLight(0xff9ec0, 1.85, 140, 1.3);
    this.mainRoseLight.position.set(0, 32, 42);
    this.parentGroup.add(this.mainRoseLight);

    this.warmHaloLight = new THREE.PointLight(0xffd699, 1.15, 110, 1.4);
    this.warmHaloLight.position.set(-22, 26, 28);
    this.parentGroup.add(this.warmHaloLight);
  }

  /**
   * Cria geometria paramétrica de pétala de rosa com formato de coração suave,
   * concavidade central e borda superior delicadamente recurvada para fora.
   */
  createSculptedPetalGeometry() {
    const vertices = [];
    const indices = [];
    const rows = 16;
    const cols = 16;

    for (let r = 0; r <= rows; r++) {
      const t = r / rows; // 0 na base, 1 na ponta
      // Silhueta orgânica de pétala larga no topo
      const widthEnvelope = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.66) * (0.52 + 0.28 * t);

      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1; // -1 a +1
        const absU = Math.abs(u);

        // Leve recorte em coração na borda superior da pétala
        const heartDip = t > 0.72 ? (t - 0.72) * 0.18 * (1 - absU * absU) : 0;
        const y = t - heartDip;

        // Concavidade em concha no centro + borda superior dobrando suavemente para trás
        const bowlCup = 0.16 * (1 - u * u) * Math.sin(Math.PI * t);
        const lipCurl = t > 0.68 ? -0.14 * Math.pow((t - 0.68) / 0.32, 1.8) * (0.35 + 0.65 * absU) : 0;
        const ruffle = Math.sin(u * Math.PI * 2.5) * 0.015 * t * t;

        const x = u * widthEnvelope;
        const z = bowlCup + lipCurl + ruffle;

        vertices.push(x, y, z);
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c;
        const b = a + cols + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Folha botânica esculpida com nervura central e ponta afilada.
   */
  createSculptedLeafGeometry() {
    const vertices = [];
    const indices = [];
    const rows = 10;
    const cols = 8;

    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const halfW = Math.sin(Math.PI * Math.pow(t, 0.78)) * 0.46;
      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1;
        const x = u * halfW;
        const y = t;
        const arch = -0.16 * t * t + 0.05 * Math.abs(u) * Math.sin(Math.PI * t);
        vertices.push(x, y, arch);
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c;
        const b = a + cols + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Constrói uma rosa completa usando espiral de ângulo áureo (137,5°),
   * indo do miolo aveludado até as pétalas externas abertas.
   */
  makeSculptedRose(x, z, height, size, paletteOffset, tiltX = 0, tiltZ = 0) {
    const flower = new THREE.Group();
    flower.position.set(x, 0, z);
    flower.rotation.set(tiltX, 0, tiltZ);

    // Caule elegante
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.92, height, 10),
      this.stemMat
    );
    stem.position.y = height / 2;
    flower.add(stem);

    // Folhas esculpidas ao longo do caule
    for (let j = 0; j < 3; j++) {
      const side = j % 2 === 0 ? -1 : 1;
      const leaf = new THREE.Mesh(
        this.leafGeo,
        j === 1 ? this.leafHighlightMat : this.leafMat
      );
      leaf.scale.set(size * 0.65, size * 1.15, size * 0.65);
      leaf.position.set(
        side * 0.8,
        height * (0.42 + j * 0.14),
        j === 2 ? -0.6 : 0.6
      );
      leaf.rotation.set(0.45, side * 0.6, side * -0.95);
      flower.add(leaf);
    }

    // Cabeça da rosa
    const head = new THREE.Group();
    head.position.y = height + 1.2;

    // Cálice esmeralda com 5 sépalas abraçando a base da flor
    const calyxBase = new THREE.Mesh(
      new THREE.SphereGeometry(size * 0.34, 14, 12),
      this.leafMat
    );
    calyxBase.scale.set(1.0, 0.72, 1.0);
    calyxBase.position.y = -size * 0.08;
    head.add(calyxBase);

    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(this.leafGeo, this.leafMat);
      sepal.scale.set(size * 0.32, size * 0.75, size * 0.32);
      sepal.position.set(Math.cos(sa) * size * 0.22, -size * 0.06, Math.sin(sa) * size * 0.22);
      sepal.rotation.set(1.25, -sa + Math.PI / 2, 0);
      head.add(sepal);
    }

    // Espiral filotática de 32 pétalas (ângulo áureo = 2.399963 rad)
    const goldenAngle = 2.399963229728653;
    const totalPetals = 32;

    for (let i = 0; i < totalPetals; i++) {
      // i = 0 é a pétala mais externa; i = totalPetals - 1 é o coração central
      const norm = i / (totalPetals - 1); // 0 (fora) -> 1 (centro)
      const openness = 1 - norm; // 1 (fora) -> 0 (centro)
      const angle = i * goldenAngle + paletteOffset * 0.7;

      // Degradê natural: bordas em rubi/carmim profundo e centro iluminado
      let matIndex;
      if (openness > 0.72) matIndex = paletteOffset % 2;
      else if (openness > 0.45) matIndex = (paletteOffset + 1) % 3;
      else if (openness > 0.22) matIndex = (paletteOffset + 2) % 4;
      else matIndex = (paletteOffset + 3) % this.roseMats.length;

      const petal = new THREE.Mesh(this.petalGeo, this.roseMats[matIndex]);

      const petalWidth = size * (0.34 + 0.58 * Math.pow(openness, 0.85));
      const petalHeight = size * (0.48 + 0.54 * Math.pow(openness, 0.8));
      const petalDepth = size * (0.28 + 0.35 * openness);

      const radialDist = size * (0.04 + 0.42 * Math.pow(openness, 1.15));
      const yPos = size * (0.38 * norm - 0.06 * openness);

      const openScale = new THREE.Vector3(petalWidth, petalHeight, petalDepth);
      const openPosition = new THREE.Vector3(
        Math.cos(angle) * radialDist,
        yPos,
        Math.sin(angle) * radialDist
      );

      // Inclinação: centro vertical e pétalas externas abrindo em taça romântica
      const flareAngle = -0.18 - Math.pow(openness, 0.92) * 0.96;
      const openRotation = new THREE.Euler(
        flareAngle,
        -angle + Math.PI / 2,
        Math.sin(i * 1.3) * 0.08
      );

      // Estado inicial fechado em botão
      petal.scale.set(petalWidth * 0.14, petalHeight * 0.22, petalDepth * 0.22);
      petal.position.set(
        Math.cos(angle) * radialDist * 0.12,
        yPos * 0.5,
        Math.sin(angle) * radialDist * 0.12
      );
      petal.rotation.set(-0.08, openRotation.y, openRotation.z);
      petal.castShadow = true;
      petal.receiveShadow = true;
      head.add(petal);

      this.petalParts.push({
        mesh: petal,
        openScale,
        openPosition,
        openRotation,
        // Abre em onda suave de fora para dentro
        delay: norm * 1.15 + (i % 4) * 0.04
      });
    }

    // Botão central enrolado no coração da rosa
    for (let c = 0; c < 4; c++) {
      const ca = c * 1.57;
      const corePetal = new THREE.Mesh(this.petalGeo, this.roseHeartMat);
      corePetal.scale.set(size * 0.24, size * 0.38, size * 0.22);
      corePetal.position.set(Math.cos(ca) * size * 0.03, size * 0.34, Math.sin(ca) * size * 0.03);
      corePetal.rotation.set(-0.06, -ca, 0.12);
      head.add(corePetal);
    }

    flower.add(head);
    this.group.add(flower);
    this.flowerParts.push({
      flower,
      head,
      baseTiltX: tiltX,
      baseTiltZ: tiltZ,
      phase: Math.random() * Math.PI * 2
    });
  }

  buildLuxuryBouquet() {
    // 15 Rosas dispostas em cúpula harmoniosa (Rainha central + 2 coroas inclinadas para fora)
    const rosesSpec = [
      // Rosa Rainha no topo central
      { x: 0, z: 1, h: 45, s: 10.2, p: 0, tx: 0.06, tz: 0.0 },

      // Coroa interna (5 rosas exuberantes)
      { x: -10, z: 6, h: 40, s: 9.2, p: 1, tx: 0.14, tz: 0.14 },
      { x: 10, z: 6, h: 40, s: 9.2, p: 2, tx: 0.14, tz: -0.14 },
      { x: -11, z: -5, h: 41, s: 9.0, p: 3, tx: -0.10, tz: 0.15 },
      { x: 11, z: -5, h: 41, s: 9.0, p: 1, tx: -0.10, tz: -0.15 },
      { x: 0, z: 10, h: 38, s: 9.4, p: 0, tx: 0.22, tz: 0.0 },

      // Coroa externa (9 rosas em cascata romântica)
      { x: -20, z: 2, h: 33, s: 8.4, p: 2, tx: 0.08, tz: 0.26 },
      { x: 20, z: 2, h: 33, s: 8.4, p: 0, tx: 0.08, tz: -0.26 },
      { x: -17, z: 10, h: 31, s: 8.2, p: 3, tx: 0.24, tz: 0.22 },
      { x: 17, z: 10, h: 31, s: 8.2, p: 1, tx: 0.24, tz: -0.22 },
      { x: -8, z: 15, h: 30, s: 8.3, p: 2, tx: 0.30, tz: 0.10 },
      { x: 8, z: 15, h: 30, s: 8.3, p: 4, tx: 0.30, tz: -0.10 },
      { x: -19, z: -7, h: 34, s: 8.1, p: 1, tx: -0.14, tz: 0.24 },
      { x: 19, z: -7, h: 34, s: 8.1, p: 3, tx: -0.14, tz: -0.24 },
      { x: 0, z: -11, h: 37, s: 8.6, p: 2, tx: -0.20, tz: 0.0 }
    ];

    rosesSpec.forEach((r) => {
      this.makeSculptedRose(r.x, r.z, r.h, r.s, r.p, r.tx, r.tz);
    });

    // 6 Botões delicados entreabertos emoldurando o arranjo
    const buds = [
      [-25, 6, 28, 0.28],
      [25, 6, 28, -0.28],
      [-23, -3, 30, 0.24],
      [23, -3, 30, -0.24],
      [-13, 17, 27, 0.16],
      [13, 17, 27, -0.16]
    ];

    buds.forEach(([bx, bz, bh, tiltZ], idx) => {
      const budGroup = new THREE.Group();
      budGroup.position.set(bx, 0, bz);
      budGroup.rotation.set(0.18, 0, tiltZ);

      const bStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.65, bh, 8),
        this.stemMat
      );
      bStem.position.y = bh / 2;
      budGroup.add(bStem);

      const budHead = new THREE.Mesh(
        new THREE.ConeGeometry(3.1, 6.2, 14),
        this.roseMats[idx % 3]
      );
      budHead.position.y = bh + 2.4;
      budHead.scale.set(1.0, 1.15, 0.95);
      budGroup.add(budHead);

      const budCup = new THREE.Mesh(
        new THREE.SphereGeometry(2.9, 14, 12),
        this.roseMats[(idx + 1) % 3]
      );
      budCup.position.y = bh + 0.8;
      budGroup.add(budCup);

      this.group.add(budGroup);
    });

    // Colar de folhagens verde-esmeralda emoldurando a base do buquê
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const radius = 19 + (i % 3) * 3.5;
      const leaf = new THREE.Mesh(
        this.leafGeo,
        i % 2 === 0 ? this.leafMat : this.leafHighlightMat
      );
      leaf.scale.set(6.8, 12.5, 6.8);
      leaf.position.set(
        Math.cos(angle) * radius,
        24 + (i % 3) * 2.2,
        Math.sin(angle) * radius
      );
      leaf.rotation.set(1.05, -angle + Math.PI / 2, 0.15);
      this.group.add(leaf);
    }
  }

  /**
   * Adiciona nuvens delicadas de flores mosquitinho (Gypsophila) e gotas de orvalho
   * usando InstancedMesh para máximo realismo com leveza.
   */
  buildBabysBreathAndDew() {
    const blossomCount = 130;
    const blossomGeo = new THREE.OctahedronGeometry(0.68, 1);
    const blossomMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff9fc,
      emissive: 0xffd6e6,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      clearcoat: 0.7
    });

    const blossoms = new THREE.InstancedMesh(blossomGeo, blossomMat, blossomCount);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < blossomCount; i++) {
      const cluster = i % 16;
      const ca = (cluster / 16) * Math.PI * 2 + 0.2;
      const cr = 10 + (cluster % 3) * 7.5;
      const cx = Math.cos(ca) * cr;
      const cz = Math.sin(ca) * cr;
      const cy = 31 + (cluster % 4) * 3.2;

      dummy.position.set(
        cx + (Math.random() - 0.5) * 6.5,
        cy + (Math.random() - 0.5) * 5.0,
        cz + (Math.random() - 0.5) * 6.5
      );
      const sc = 0.65 + Math.random() * 0.75;
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      dummy.updateMatrix();
      blossoms.setMatrixAt(i, dummy.matrix);
    }
    this.group.add(blossoms);

    // Gotas de orvalho cristalinas sobre o arranjo
    const dewCount = 42;
    const dewGeo = new THREE.SphereGeometry(0.36, 10, 10);
    const dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85
    });

    const dews = new THREE.InstancedMesh(dewGeo, dewMat, dewCount);
    for (let i = 0; i < dewCount; i++) {
      const a = (i / dewCount) * Math.PI * 2 * 3;
      const r = 4 + (i % 10) * 2.1;
      dummy.position.set(
        Math.cos(a) * r,
        33 + Math.sin(i * 1.7) * 8,
        Math.sin(a) * r
      );
      const sc = 0.7 + (i % 4) * 0.25;
      dummy.scale.set(sc, sc * 0.8, sc);
      dummy.updateMatrix();
      dews.setMatrixAt(i, dummy.matrix);
    }
    this.group.add(dews);
  }

  /**
   * Laço de fita de cetim champanhe abraçando o feixe de caules do buquê.
   */
  buildSilkRibbonWrap() {
    const ribbonGroup = new THREE.Group();
    ribbonGroup.position.set(0, 21.5, 0);

    const silkMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7e1b5,
      emissive: 0x5c3d12,
      emissiveIntensity: 0.12,
      roughness: 0.28,
      metalness: 0.35,
      clearcoat: 0.65,
      side: THREE.DoubleSide
    });

    // Faixa envolvente ao redor dos caules
    const wrapBand = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 7.6, 5.2, 24, 1, true),
      silkMat
    );
    ribbonGroup.add(wrapBand);

    // Laço frontal de cetim
    const bowFront = new THREE.Group();
    bowFront.position.set(0, 0, 8.3);

    const loopGeo = new THREE.TorusGeometry(3.4, 1.05, 10, 20);
    const leftLoop = new THREE.Mesh(loopGeo, silkMat);
    leftLoop.position.set(-2.9, 0.4, 0);
    leftLoop.rotation.set(0.2, 0.35, 0.45);
    leftLoop.scale.set(1.25, 0.85, 0.6);

    const rightLoop = new THREE.Mesh(loopGeo, silkMat);
    rightLoop.position.set(2.9, 0.4, 0);
    rightLoop.rotation.set(0.2, -0.35, -0.45);
    rightLoop.scale.set(1.25, 0.85, 0.6);

    const centerKnot = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 14, 14),
      silkMat
    );
    centerKnot.scale.set(1.1, 0.95, 0.85);

    // Pontas fluidas do laço
    const tailGeo = new THREE.PlaneGeometry(2.1, 9.5, 2, 6);
    const leftTail = new THREE.Mesh(tailGeo, silkMat);
    leftTail.position.set(-2.2, -4.6, 0.3);
    leftTail.rotation.set(-0.15, 0.1, 0.28);

    const rightTail = new THREE.Mesh(tailGeo, silkMat);
    rightTail.position.set(2.2, -4.6, 0.3);
    rightTail.rotation.set(-0.15, -0.1, -0.28);

    bowFront.add(leftLoop, rightLoop, centerKnot, leftTail, rightTail);
    ribbonGroup.add(bowFront);
    this.group.add(ribbonGroup);
  }

  /**
   * Aura apaixonante: centelhas douradas-rosadas subindo como vaga-lumes
   * e pétalas de rosa flutuando suavemente ao redor do buquê.
   */
  buildRomanticAura() {
    // 1. Centelhas luminosas douradas/rosadas
    const sparkCount = 48;
    const positions = new Float32Array(sparkCount * 3);
    this.sparkSeeds = [];

    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 12 + Math.random() * 24;
      const y = 18 + Math.random() * 34;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      this.sparkSeeds.push({
        angle,
        radius,
        baseY: y,
        speed: 0.45 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      });
    }

    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const sparkCanvas = document.createElement('canvas');
    sparkCanvas.width = 64;
    sparkCanvas.height = 64;
    const sctx = sparkCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 250, 235, 1)');
    grad.addColorStop(0.35, 'rgba(255, 200, 220, 0.85)');
    grad.addColorStop(0.7, 'rgba(245, 215, 110, 0.3)');
    grad.addColorStop(1, 'rgba(245, 215, 110, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);

    this.sparkMat = new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(sparkCanvas),
      size: 3.4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.sparks = new THREE.Points(sparkGeo, this.sparkMat);
    this.group.add(this.sparks);

    // 2. Pétalas soltas flutuando e dançando ao redor do buquê
    for (let i = 0; i < 16; i++) {
      const fp = new THREE.Mesh(this.petalGeo, this.roseMats[i % this.roseMats.length]);
      fp.scale.set(2.4, 3.0, 2.0);
      fp.visible = false;
      this.group.add(fp);

      this.floatingPetals.push({
        mesh: fp,
        angle: (i / 16) * Math.PI * 2,
        radius: 18 + (i % 4) * 5.5,
        speed: 0.28 + (i % 5) * 0.06,
        phase: i * 1.15
      });
    }
  }

  update(t, dt, isGiftOpen) {
    const target = isGiftOpen ? 1 : 0;
    this.progress += (target - this.progress) * Math.min(1, dt * 1.15);

    // Elevação graciosa de dentro do presente e leve inclinação em direção a ela
    this.group.position.y = -19 + this.progress * 17.5;
    this.group.rotation.z = Math.sin(t * 1.25) * 0.048 * this.progress;
    this.group.rotation.x = (0.08 + Math.sin(t * 0.95) * 0.03) * this.progress;
    this.group.rotation.y = Math.sin(t * 0.72) * 0.055 * this.progress;

    // Luz quente pulsante como luz de velas
    if (this.mainRoseLight) {
      this.mainRoseLight.intensity = (1.65 + Math.sin(t * 2.4) * 0.25) * (0.4 + 0.6 * this.progress);
    }
    if (this.warmHaloLight) {
      this.warmHaloLight.intensity = (1.05 + Math.cos(t * 1.9) * 0.2) * (0.3 + 0.7 * this.progress);
    }

    if (isGiftOpen) {
      this.bloomElapsed += dt;
    }

    // Desabrochar progressivo de cada pétala
    for (let i = 0; i < this.petalParts.length; i++) {
      const { mesh, openScale, openPosition, openRotation, delay } = this.petalParts[i];
      const raw = THREE.MathUtils.clamp((this.bloomElapsed - delay) / 1.85, 0, 1);
      const eased = raw * raw * (3 - 2 * raw);
      const open = eased * this.progress;
      const spread = 0.10 + open * 0.90;

      mesh.scale.set(
        openScale.x * (0.14 + open * 0.86),
        openScale.y * (0.20 + open * 0.80),
        openScale.z * (0.22 + open * 0.78)
      );
      mesh.position.set(
        openPosition.x * spread,
        THREE.MathUtils.lerp(openPosition.y * 0.45, openPosition.y, open),
        openPosition.z * spread
      );
      mesh.rotation.set(
        THREE.MathUtils.lerp(-0.08, openRotation.x, open),
        openRotation.y,
        openRotation.z
      );
    }

    // Respiração suave de cada rosa
    for (let i = 0; i < this.flowerParts.length; i++) {
      const { flower, head, baseTiltX, baseTiltZ, phase } = this.flowerParts[i];
      flower.rotation.z = baseTiltZ + Math.sin(t * 1.55 + phase) * 0.055 * this.progress;
      flower.rotation.x = baseTiltX + Math.cos(t * 1.25 + phase) * 0.038 * this.progress;
      head.rotation.z = Math.sin(t * 1.95 + phase) * 0.075 * this.progress;
    }

    // Animação das centelhas douradas-rosadas e das pétalas flutuantes
    if (this.sparks && this.progress > 0.05) {
      this.sparkMat.opacity = Math.min(0.92, this.progress * 0.95) * (0.75 + Math.sin(t * 2.5) * 0.25);
      const posAttr = this.sparks.geometry.attributes.position;
      for (let i = 0; i < this.sparkSeeds.length; i++) {
        const s = this.sparkSeeds[i];
        const cycle = (t * s.speed + s.phase) % 1;
        const curA = s.angle + t * 0.35;
        const curR = s.radius + Math.sin(t * 1.4 + s.phase) * 3.0;
        posAttr.setXYZ(
          i,
          Math.cos(curA) * curR,
          18 + cycle * 38,
          Math.sin(curA) * curR
        );
      }
      posAttr.needsUpdate = true;
    }

    for (let i = 0; i < this.floatingPetals.length; i++) {
      const fp = this.floatingPetals[i];
      if (this.progress > 0.35) {
        fp.mesh.visible = true;
        const fallCycle = (t * fp.speed + fp.phase) % 1;
        const a = fp.angle + t * 0.42;
        const r = fp.radius + Math.sin(t * 1.6 + fp.phase) * 3.5;
        fp.mesh.position.set(
          Math.cos(a) * r,
          52 - fallCycle * 34,
          Math.sin(a) * r
        );
        fp.mesh.rotation.set(
          Math.sin(t * 2.1 + fp.phase) * 0.9,
          t * 1.3 + fp.phase,
          Math.cos(t * 1.8 + fp.phase) * 0.8
        );
        const s = Math.sin(Math.PI * fallCycle) * this.progress;
        fp.mesh.scale.set(2.3 * s, 2.9 * s, 1.9 * s);
      } else {
        fp.mesh.visible = false;
      }
    }
  }
}
