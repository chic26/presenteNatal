/**
 * RoseBouquet.js
 * Buquê botânico de rosas de jardim 3D de alto realismo:
 * - Texturas procedurais com nervuras finas, micro-veludo (bumpMap) e degradê
 *   natural da base carmim/framboesa até a borda translúcida rosa-marfim;
 * - Pétalas anatômicas (malha 20x20) com borda delicadamente ondulada, taça côncava,
 *   lábio superior recurvado (reflexed petal) e sombreamento de profundidade por vértice;
 * - 14 rosas esculpidas em espiral áurea (34 pétalas cada = 476 pétalas) com botão central
 *   alto, receptáculo cônico, 5 sépalas pontudas e gotículas sutis de orvalho;
 * - Folhas serrilhadas com nervuras reais, embrulho creme plissado, laço de cetim rosa,
 *   corações 3D luminosos, hélice verde e aura paramétrica sincronizada à luz da caixa.
 */
export class RoseBouquet {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;
    this.group = new THREE.Group();
    this.group.position.set(0, -18, 0);
    this.group.scale.set(0.95, 0.95, 0.95);
    this.group.visible = false;

    this.flowerParts = [];
    this.petalParts = [];
    this.floatingHearts = [];
    this.roseAnchors = [];
    this.progress = 0;
    this.bloomElapsed = 0;

    this.initMaterials();
    this.petalGeo = this.createBotanicalPetalGeometry();
    this.leafGeo = this.createBotanicalLeafGeometry();
    this.sepalGeo = this.createSepalGeometry();
    this.heartGeo = this.create3DHeartGeometry();
    this.glowSpriteTex = this.createGaussianGlowTexture();

    this.buildCreamPaperWrap();
    this.buildPinkSatinBowAndTag();
    this.buildRoseDome();
    this.buildFloatingHeartsAndSparks();
    this.buildGreenSwirlHelix();
    this.buildParametricRoseAura();

    this.parentGroup.add(this.group);
  }

  createGaussianGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.28)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  /**
   * Gera textura botânica realista de pétala de rosa (degradê da base ao ápice + nervuras + micro-relevo).
   */
  createRosePetalTextures(baseHex, midHex, edgeHex) {
    const size = 256;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const ctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext('2d');

    // Gradiente vertical da base (v=0 -> y=256) até a ponta da pétala (v=1 -> y=0)
    const vGrad = ctx.createLinearGradient(0, size, 0, 0);
    vGrad.addColorStop(0.0, baseHex);
    vGrad.addColorStop(0.42, midHex);
    vGrad.addColorStop(0.84, edgeHex);
    vGrad.addColorStop(1.0, '#fff5f8');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, size, size);

    // Leve rubor quente vindo do coração da pétala
    const glow = ctx.createRadialGradient(128, 224, 12, 128, 178, 155);
    glow.addColorStop(0.0, 'rgba(138, 14, 52, 0.42)');
    glow.addColorStop(0.65, 'rgba(205, 42, 92, 0.10)');
    glow.addColorStop(1.0, 'rgba(255, 238, 244, 0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    // Nervuras botânicas radiando da base para a borda curva
    for (let i = -18; i <= 18; i++) {
      const spread = i / 18;
      ctx.beginPath();
      ctx.moveTo(128 + spread * 14, size);
      ctx.quadraticCurveTo(128 + spread * 72, size * 0.48, 128 + spread * 132, 6);
      ctx.strokeStyle = i % 2 === 0
        ? 'rgba(255, 240, 246, 0.16)'
        : 'rgba(128, 18, 54, 0.10)';
      ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.9;
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(128 + spread * 14, size);
      bctx.quadraticCurveTo(128 + spread * 72, size * 0.48, 128 + spread * 132, 6);
      bctx.strokeStyle = i % 2 === 0 ? 'rgba(215,215,215,0.45)' : 'rgba(85,85,85,0.28)';
      bctx.lineWidth = 1.25;
      bctx.stroke();
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    if ('SRGBColorSpace' in THREE) {
      map.colorSpace = THREE.SRGBColorSpace;
    }
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    return { map, bumpMap };
  }

  createRoseLeafTextures() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    const g = ctx.createLinearGradient(0, size, 0, 0);
    g.addColorStop(0.0, '#184e24');
    g.addColorStop(0.55, '#267536');
    g.addColorStop(1.0, '#44994f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Nervura central e nervuras laterais da folha de roseira
    ctx.strokeStyle = 'rgba(136, 212, 130, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, size);
    ctx.lineTo(128, 8);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    for (let k = 1; k <= 7; k++) {
      const y0 = size - k * 30;
      ctx.beginPath();
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(88, y0 - 12, 26, y0 - 32);
      ctx.moveTo(128, y0);
      ctx.quadraticCurveTo(168, y0 - 12, 230, y0 - 32);
      ctx.stroke();
    }

    const map = new THREE.CanvasTexture(c);
    if ('SRGBColorSpace' in THREE) {
      map.colorSpace = THREE.SRGBColorSpace;
    }
    return map;
  }

  initMaterials() {
    this.stemMat = new THREE.MeshStandardMaterial({
      color: 0x1e632b,
      roughness: 0.62
    });

    const leafMap = this.createRoseLeafTextures();
    this.leafMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: leafMap,
      emissive: 0x09240d,
      emissiveIntensity: 0.14,
      roughness: 0.36,
      clearcoat: 0.34,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide
    });

    this.leafBrightMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff7dc,
      map: leafMap,
      emissive: 0x0f3615,
      emissiveIntensity: 0.16,
      roughness: 0.34,
      clearcoat: 0.38,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide
    });

    // 4 camadas botânicas: bordas porcelana-blush até o coração aveludado carmim-framboesa
    const layerSpecs = [
      { base: '#b82557', mid: '#f38ab2', edge: '#ffe2ee', sheen: 0xfff3f8, em: 0x451025 },
      { base: '#a11b49', mid: '#eb6c9d', edge: '#ffd2e4', sheen: 0xffe4f0, em: 0x4a0e25 },
      { base: '#87123b', mid: '#d94880', edge: '#ffb8d4', sheen: 0xffcee2, em: 0x450b21 },
      { base: '#690a2c', mid: '#be2a63', edge: '#f794ba', sheen: 0xffb3d1, em: 0x3b071b }
    ];

    this.roseMats = layerSpecs.map((sp) => {
      const tex = this.createRosePetalTextures(sp.base, sp.mid, sp.edge);
      return new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: tex.map,
        bumpMap: tex.bumpMap,
        bumpScale: 0.08,
        vertexColors: true,
        emissive: sp.em,
        emissiveIntensity: 0.20,
        roughness: 0.44,
        metalness: 0.02,
        clearcoat: 0.18,
        clearcoatRoughness: 0.38,
        sheen: 0.92,
        sheenRoughness: 0.44,
        sheenColor: new THREE.Color(sp.sheen),
        side: THREE.DoubleSide
      });
    });

    this.roseCoreMat = this.roseMats[3];

    // Gotículas de orvalho cristalino sobre pétalas externas
    this.dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: 0xffedf4,
      emissiveIntensity: 0.35,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    // Papel plissado creme/marfim do embrulho
    this.creamWrapMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf2e4,
      emissive: 0x4a3b28,
      emissiveIntensity: 0.10,
      roughness: 0.48,
      clearcoat: 0.18,
      side: THREE.DoubleSide
    });

    // Cetim rosa-pastel do laço do buquê
    this.pinkRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xf9a4c6,
      emissive: 0x5c1a34,
      emissiveIntensity: 0.16,
      roughness: 0.26,
      metalness: 0.06,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
      sheen: 0.85,
      sheenRoughness: 0.32,
      sheenColor: new THREE.Color(0xfff0f6),
      side: THREE.DoubleSide
    });

    // Corações flutuantes luminosos (rosa e ouro champanhe)
    this.floatPinkMat = new THREE.MeshPhysicalMaterial({
      color: 0xff8ec0,
      emissive: 0x7a1a42,
      emissiveIntensity: 0.36,
      roughness: 0.22,
      clearcoat: 0.65
    });

    this.floatGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffe486,
      emissive: 0x8f620c,
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.46
    });

    // Luz dedicada suave para esculpir o veludo das pétalas
    this.bouquetKeyLight = new THREE.PointLight(0xffdae8, 1.85, 145, 1.25);
    this.bouquetKeyLight.position.set(10, 46, 52);
    this.parentGroup.add(this.bouquetKeyLight);
  }

  /**
   * Pétala anatômica de rosa de jardim (20x20):
   * - Base estreita (unha), corpo arredondado obovado e sutil ondulação natural na margem;
   * - Taça côncava + lábio superior recurvado para fora com ponta clássica de rosa híbrida;
   * - Cores por vértice simulando oclusão interna (profundidade entre camadas).
   */
  createBotanicalPetalGeometry() {
    const vertices = [];
    const uvs = [];
    const colors = [];
    const indices = [];
    const rows = 20;
    const cols = 20;

    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const baseClaw = 0.22 + 0.78 * Math.pow(t, 0.52);
      const widthEnvelope = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.58) * baseClaw * 0.96;

      for (let c = 0; c <= cols; c++) {
        const s = c / cols;
        const u = s * 2 - 1;
        const absU = Math.abs(u);

        // Leve ponta central clássica de rosa híbrida + ondulação orgânica na margem superior
        const classicPoint = t > 0.72 ? Math.pow((t - 0.72) / 0.28, 1.4) * 0.08 * Math.exp(-absU * absU * 6.5) : 0;
        const marginRuffle = t > 0.62 ? Math.sin(u * Math.PI * 2.5) * 0.028 * ((t - 0.62) / 0.38) : 0;
        const y = t + classicPoint;

        const bowlCup = 0.25 * (1 - u * u) * Math.sin(Math.PI * Math.pow(t, 0.85));
        const lipCurl = t > 0.58
          ? -0.26 * Math.pow((t - 0.58) / 0.42, 1.65) * (0.65 + 0.35 * Math.cos(absU * 1.4))
          : 0;

        const x = u * widthEnvelope;
        const z = bowlCup + lipCurl + marginRuffle;
        vertices.push(x, y, z);
        uvs.push(s, t);

        // Oclusão suave na base interna e brilho delicado nas bordas
        const ao = 0.62 + 0.38 * Math.pow(t, 0.65) + 0.06 * absU;
        const rr = Math.min(1.0, ao);
        const gg = Math.min(1.0, ao * (0.94 + 0.06 * t));
        const bb = Math.min(1.0, ao * (0.96 + 0.04 * t));
        colors.push(rr, gg, bb);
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
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  createBotanicalLeafGeometry() {
    const vertices = [];
    const uvs = [];
    const indices = [];
    const rows = 12;
    const cols = 10;

    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const tooth = (r > 1 && r < rows) ? (r % 2 === 0 ? 1.06 : 0.94) : 1.0;
      const halfW = Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.52 * tooth;
      for (let c = 0; c <= cols; c++) {
        const s = c / cols;
        const u = s * 2 - 1;
        const x = u * halfW;
        const y = t;
        const arch = -0.18 * t * t + 0.075 * Math.abs(u) * Math.sin(Math.PI * t);
        vertices.push(x, y, arch);
        uvs.push(s, t);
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
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  createSepalGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.24, 0.36, 0.08, 0.85);
    shape.lineTo(0, 1.15);
    shape.lineTo(-0.08, 0.85);
    shape.quadraticCurveTo(-0.24, 0.36, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 8);
    return geo;
  }

  create3DHeartGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.35);
    shape.bezierCurveTo(0, 0.35, -0.05, 0.75, -0.45, 0.75);
    shape.bezierCurveTo(-0.95, 0.75, -0.95, 0.15, -0.95, 0.15);
    shape.bezierCurveTo(-0.95, -0.25, -0.55, -0.62, 0, -0.95);
    shape.bezierCurveTo(0.55, -0.62, 0.95, -0.25, 0.95, 0.15);
    shape.bezierCurveTo(0.95, 0.15, 0.95, 0.75, 0.45, 0.75);
    shape.bezierCurveTo(0.15, 0.75, 0, 0.35, 0, 0.35);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.30,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.12
    });
    geo.center();
    return geo;
  }

  buildCreamPaperWrap() {
    const wrapGroup = new THREE.Group();
    wrapGroup.position.set(0, 14, 0);

    const segs = 48;
    const coneGeo = new THREE.CylinderGeometry(24, 12.5, 24, segs, 6, true);
    const pos = coneGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const topFactor = (vy + 12) / 24;
      const pleat = Math.sin(ang * 18) * (0.45 + 0.75 * topFactor);
      const r = Math.hypot(vx, vz);
      if (r > 0.01) {
        pos.setX(i, vx + (vx / r) * pleat);
        pos.setZ(i, vz + (vz / r) * pleat);
      }
    }
    coneGeo.computeVertexNormals();

    const coneMesh = new THREE.Mesh(coneGeo, this.creamWrapMat);
    wrapGroup.add(coneMesh);

    const coneBottom = new THREE.Mesh(
      new THREE.CircleGeometry(12.5, 24),
      this.creamWrapMat
    );
    coneBottom.rotation.x = Math.PI / 2;
    coneBottom.position.y = -11.8;
    wrapGroup.add(coneBottom);

    this.group.add(wrapGroup);
  }

  buildPinkSatinBowAndTag() {
    const bowAnchor = new THREE.Group();
    bowAnchor.position.set(0, 16.5, 0);

    const sash = new THREE.Mesh(
      new THREE.CylinderGeometry(19.2, 17.5, 4.6, 36, 1, true),
      this.pinkRibbonMat
    );
    bowAnchor.add(sash);

    const frontBow = new THREE.Group();
    frontBow.position.set(0, -0.2, 18.8);

    const loopGeo = new THREE.TorusGeometry(5.6, 1.9, 12, 24);
    const leftLoop = new THREE.Mesh(loopGeo, this.pinkRibbonMat);
    leftLoop.position.set(-5.0, 1.0, 0.4);
    leftLoop.rotation.set(0.15, 0.28, 0.36);
    leftLoop.scale.set(1.22, 0.88, 0.58);

    const rightLoop = new THREE.Mesh(loopGeo, this.pinkRibbonMat);
    rightLoop.position.set(5.0, 1.0, 0.4);
    rightLoop.rotation.set(0.15, -0.28, -0.36);
    rightLoop.scale.set(1.22, 0.88, 0.58);

    const knot = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 16, 16),
      this.pinkRibbonMat
    );
    knot.scale.set(1.15, 0.95, 0.85);
    knot.position.set(0, 0.4, 1.2);

    const tailGeo = new THREE.BoxGeometry(3.6, 15.5, 0.45);
    const leftTail = new THREE.Mesh(tailGeo, this.pinkRibbonMat);
    leftTail.position.set(-4.6, -7.2, 1.1);
    leftTail.rotation.set(-0.12, 0.08, 0.34);

    const rightTail = new THREE.Mesh(tailGeo, this.pinkRibbonMat);
    rightTail.position.set(4.6, -7.2, 1.1);
    rightTail.rotation.set(-0.12, -0.08, -0.34);

    frontBow.add(leftLoop, rightLoop, knot, leftTail, rightTail);

    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 512;
    tagCanvas.height = 256;
    const ctx = tagCanvas.getContext('2d');

    ctx.fillStyle = '#fffcf7';
    if (ctx.roundRect) {
      ctx.roundRect(18, 22, 476, 212, 22);
      ctx.fill();
    } else {
      ctx.fillRect(18, 22, 476, 212);
    }

    ctx.strokeStyle = '#e5bd4b';
    ctx.lineWidth = 7;
    if (ctx.roundRect) {
      ctx.roundRect(18, 22, 476, 212, 22);
      ctx.stroke();
    }

    ctx.fillStyle = '#3a1518';
    const labelText = 'Nessinha, eu te amo';
    let fontSize = 44;
    ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    while (ctx.measureText(labelText).width > 430 && fontSize > 26) {
      fontSize -= 2;
      ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    }
    ctx.textAlign = 'center';
    ctx.fillText(labelText, 256, 128);

    ctx.fillStyle = '#e0245e';
    ctx.font = '32px Georgia, serif';
    ctx.fillText('♥', 256, 188);

    const tagTex = new THREE.CanvasTexture(tagCanvas);
    tagTex.anisotropy = 4;

    const tagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(17.5, 8.8),
      new THREE.MeshBasicMaterial({ map: tagTex, side: THREE.DoubleSide })
    );
    tagMesh.position.set(0, -6.4, 2.2);
    frontBow.add(tagMesh);

    bowAnchor.add(frontBow);
    this.group.add(bowAnchor);
  }

  makeSculptedPinkRose(x, z, height, size, paletteOffset, tiltX = 0, tiltZ = 0) {
    const flower = new THREE.Group();
    flower.position.set(x, 6, z);
    flower.rotation.set(tiltX, 0, tiltZ);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.85, height, 8),
      this.stemMat
    );
    stem.position.y = height / 2;
    flower.add(stem);

    const head = new THREE.Group();
    head.position.y = height + 0.8;

    // Receptáculo cônico realista + 5 sépalas arqueadas sob a coroa da rosa
    const receptacle = new THREE.Mesh(
      new THREE.ConeGeometry(size * 0.30, size * 0.42, 12),
      this.leafMat
    );
    receptacle.rotation.x = Math.PI;
    receptacle.position.y = -size * 0.16;
    head.add(receptacle);

    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2 + paletteOffset * 0.4;
      const sepal = new THREE.Mesh(this.sepalGeo, this.leafMat);
      sepal.scale.set(size * 0.44, size * 0.46, 1);
      sepal.position.set(Math.cos(sa) * size * 0.16, -size * 0.04, Math.sin(sa) * size * 0.16);
      sepal.rotation.set(1.36, -sa + Math.PI / 2, 0);
      head.add(sepal);
    }

    const goldenAngle = 2.399963229728653;
    const totalPetals = 34;

    for (let i = 0; i < totalPetals; i++) {
      const norm = i / (totalPetals - 1);
      const openness = 1 - norm;
      const angle = i * goldenAngle + paletteOffset * 0.85;

      let matIndex;
      if (openness > 0.72) matIndex = 0;
      else if (openness > 0.46) matIndex = 1;
      else if (openness > 0.22) matIndex = 2;
      else matIndex = 3;

      const petal = new THREE.Mesh(this.petalGeo, this.roseMats[matIndex]);

      const petalWidth = size * (0.38 + 0.68 * Math.pow(openness, 0.78));
      const petalHeight = size * (0.50 + 0.56 * Math.pow(openness, 0.76));
      const petalDepth = size * (0.32 + 0.38 * openness);

      const radialDist = size * (0.04 + 0.45 * Math.pow(openness, 1.08));
      const yPos = size * (0.40 * norm - 0.06 * openness);

      const openScale = new THREE.Vector3(petalWidth, petalHeight, petalDepth);
      const openPosition = new THREE.Vector3(
        Math.cos(angle) * radialDist,
        yPos,
        Math.sin(angle) * radialDist
      );

      // Pétalas internas formam botão alto e espiralado; externas abrem e recurvam suavemente
      const flareAngle = -0.10 - Math.pow(openness, 0.96) * 0.98;
      const openRotation = new THREE.Euler(
        flareAngle,
        -angle + Math.PI / 2,
        Math.sin(i * 1.45) * 0.055
      );

      petal.scale.set(petalWidth * 0.15, petalHeight * 0.22, petalDepth * 0.22);
      petal.position.set(
        Math.cos(angle) * radialDist * 0.12,
        yPos * 0.5,
        Math.sin(angle) * radialDist * 0.12
      );
      petal.rotation.set(-0.06, openRotation.y, openRotation.z);
      petal.castShadow = true;
      petal.receiveShadow = true;
      head.add(petal);

      // Gotícula sutil de orvalho nas pétalas mais abertas
      if (i < 3 && (paletteOffset + i) % 2 === 0) {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.dewMat);
        drop.position.set((i - 1) * 0.18, 0.72, 0.04);
        drop.scale.set(1.0, 0.72, 1.15);
        petal.add(drop);
      }

      this.petalParts.push({
        mesh: petal,
        openScale,
        openPosition,
        openRotation,
        delay: (1 - openness) * 0.75 + (i % 4) * 0.025
      });
    }

    // Miolo espiralado fechado de botão de rosa híbrida
    for (let c = 0; c < 6; c++) {
      const ca = c * goldenAngle;
      const corePetal = new THREE.Mesh(this.petalGeo, this.roseCoreMat);
      corePetal.scale.set(size * 0.22, size * 0.36, size * 0.24);
      corePetal.position.set(Math.cos(ca) * size * 0.026, size * 0.39, Math.sin(ca) * size * 0.026);
      corePetal.rotation.set(-0.04, -ca + Math.PI / 2, 0.08);
      head.add(corePetal);
    }

    flower.add(head);
    this.group.add(flower);

    const localHeadPos = new THREE.Vector3(0, height + 2.4, 0);
    localHeadPos.applyEuler(new THREE.Euler(tiltX, 0, tiltZ));
    localHeadPos.add(new THREE.Vector3(x, 6, z));
    this.roseAnchors.push({
      center: localHeadPos,
      radius: size * 0.74,
      tiltX,
      tiltZ
    });

    this.flowerParts.push({
      flower,
      head,
      baseTiltX: tiltX,
      baseTiltZ: tiltZ,
      phase: Math.random() * Math.PI * 2
    });
  }

  buildRoseDome() {
    const rosesSpec = [
      // Topo central
      { x: 0, z: -2, h: 36, s: 10.6, p: 0, tx: 0.04, tz: 0.0 },
      { x: -10.5, z: 2.5, h: 33.5, s: 10.2, p: 1, tx: 0.12, tz: 0.16 },
      { x: 10.5, z: 2.5, h: 33.5, s: 10.2, p: 2, tx: 0.12, tz: -0.16 },

      // Fileira média frontal e lateral
      { x: -18.5, z: 4.5, h: 27.5, s: 9.8, p: 0, tx: 0.18, tz: 0.28 },
      { x: 18.5, z: 4.5, h: 27.5, s: 9.8, p: 1, tx: 0.18, tz: -0.28 },
      { x: -8.5, z: 11.5, h: 27.0, s: 10.0, p: 2, tx: 0.28, tz: 0.12 },
      { x: 8.5, z: 11.5, h: 27.0, s: 10.0, p: 0, tx: 0.28, tz: -0.12 },
      { x: 0, z: 14.5, h: 23.0, s: 9.6, p: 1, tx: 0.38, tz: 0.0 },

      // Coroa traseira e laterais externas
      { x: -16.5, z: -6.5, h: 29.0, s: 9.6, p: 2, tx: -0.14, tz: 0.26 },
      { x: 16.5, z: -6.5, h: 29.0, s: 9.6, p: 0, tx: -0.14, tz: -0.26 },
      { x: -7.5, z: -11.5, h: 31.0, s: 9.8, p: 1, tx: -0.24, tz: 0.12 },
      { x: 7.5, z: -11.5, h: 31.0, s: 9.8, p: 2, tx: -0.24, tz: -0.12 },
      { x: -14.5, z: 11.5, h: 22.5, s: 9.2, p: 1, tx: 0.32, tz: 0.24 },
      { x: 14.5, z: 11.5, h: 22.5, s: 9.2, p: 0, tx: 0.32, tz: -0.24 }
    ];

    rosesSpec.forEach((r) => {
      this.makeSculptedPinkRose(r.x, r.z, r.h, r.s, r.p, r.tx, r.tz);
    });

    const leafCount = 26;
    for (let i = 0; i < leafCount; i++) {
      const angle = (i / leafCount) * Math.PI * 2;
      const isUpperRing = i % 2 === 0;
      const radius = isUpperRing ? 22.5 : 24.5;
      const yPos = isUpperRing ? 29.5 : 25.5;

      const leaf = new THREE.Mesh(
        this.leafGeo,
        i % 3 === 0 ? this.leafBrightMat : this.leafMat
      );
      leaf.scale.set(8.4, 15.2, 8.4);
      leaf.position.set(
        Math.cos(angle) * radius,
        yPos,
        Math.sin(angle) * radius
      );
      leaf.rotation.set(isUpperRing ? 0.92 : 1.12, -angle + Math.PI / 2, 0.12);
      this.group.add(leaf);
    }
  }

  buildFloatingHeartsAndSparks() {
    for (let i = 0; i < 22; i++) {
      const isGold = i % 2 === 0;
      const heartMesh = new THREE.Mesh(
        this.heartGeo,
        isGold ? this.floatGoldMat : this.floatPinkMat
      );
      heartMesh.visible = false;
      this.group.add(heartMesh);

      this.floatingHearts.push({
        mesh: heartMesh,
        angle: (i / 22) * Math.PI * 2 + (i % 3) * 0.25,
        radius: 22 + (i % 4) * 6.5,
        speed: 0.26 + (i % 5) * 0.055,
        phase: i * 0.85,
        baseScale: 1.5 + (i % 3) * 0.45
      });
    }

    const sparkCount = 44;
    const positions = new Float32Array(sparkCount * 3);
    this.sparkSeeds = [];

    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 16 + Math.random() * 26;
      const y = 18 + Math.random() * 38;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      this.sparkSeeds.push({
        angle,
        radius,
        speed: 0.42 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      });
    }

    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.sparkMat = new THREE.PointsMaterial({
      map: this.glowSpriteTex,
      color: 0xffe08a,
      size: 3.4,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.sparks = new THREE.Points(sparkGeo, this.sparkMat);
    this.group.add(this.sparks);
  }

  buildGreenSwirlHelix() {
    this.helixCount = 260;
    const positions = new Float32Array(this.helixCount * 3);
    const colors = new Float32Array(this.helixCount * 3);

    for (let i = 0; i < this.helixCount; i++) {
      const frac = i / (this.helixCount - 1);
      const intensity = Math.pow(frac, 1.35);
      colors[i * 3] = 0.12 + 0.55 * intensity;
      colors[i * 3 + 1] = 0.45 + 0.55 * intensity;
      colors[i * 3 + 2] = 0.22 + 0.42 * intensity;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.helixMat = new THREE.PointsMaterial({
      map: this.glowSpriteTex,
      size: 3.6,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.helixPoints = new THREE.Points(geo, this.helixMat);
    this.group.add(this.helixPoints);

    this.helixHeadSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowSpriteTex,
        color: 0x7dff9e,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.helixHeadSprite.scale.set(9.5, 9.5, 1);
    this.group.add(this.helixHeadSprite);
  }

  buildParametricRoseAura() {
    this.auraCount = 840;
    const positions = new Float32Array(this.auraCount * 3);
    const colors = new Float32Array(this.auraCount * 3);

    this.auraStart = new Float32Array(this.auraCount * 3);
    this.auraTarget = new Float32Array(this.auraCount * 3);
    this.auraPhases = new Float32Array(this.auraCount);

    const anchorCount = this.roseAnchors.length;
    const twoPi = Math.PI * 2;

    for (let i = 0; i < this.auraCount; i++) {
      const anchor = this.roseAnchors[i % anchorCount];

      const th = Math.random() * 20 * Math.PI;
      const r = Math.sqrt(Math.random());
      const phi = (Math.PI / 2) * Math.exp(-th / (8 * Math.PI));
      const modVal = ((3.6 * th) % twoPi) / Math.PI;
      const innerTerm = 1.25 * Math.pow(1 - modVal, 2) - 0.25;
      const X = 1 - 0.5 * innerTerm * innerTerm;

      const rad = X * r * anchor.radius * 1.06;
      const localPt = new THREE.Vector3(
        rad * Math.sin(phi) * Math.cos(th),
        rad * Math.cos(phi) * 0.62 - anchor.radius * 0.08,
        rad * Math.sin(phi) * Math.sin(th)
      );
      localPt.applyEuler(new THREE.Euler(anchor.tiltX, 0, anchor.tiltZ));
      localPt.add(anchor.center);

      this.auraTarget[i * 3] = localPt.x;
      this.auraTarget[i * 3 + 1] = localPt.y;
      this.auraTarget[i * 3 + 2] = localPt.z;

      const dispAngle = Math.random() * twoPi;
      const dispRad = 18 + Math.random() * 34;
      this.auraStart[i * 3] = Math.cos(dispAngle) * dispRad;
      this.auraStart[i * 3 + 1] = 22 + Math.random() * 44;
      this.auraStart[i * 3 + 2] = Math.sin(dispAngle) * dispRad;

      positions[i * 3] = this.auraStart[i * 3];
      positions[i * 3 + 1] = this.auraStart[i * 3 + 1];
      positions[i * 3 + 2] = this.auraStart[i * 3 + 2];

      this.auraPhases[i] = Math.random() * twoPi;

      const isGoldSpark = i % 9 === 0;
      if (isGoldSpark) {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.86;
        colors[i * 3 + 2] = 0.45;
      } else {
        const edgeGlow = Math.min(1, r * 1.15);
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.48 + 0.38 * edgeGlow;
        colors[i * 3 + 2] = 0.70 + 0.25 * edgeGlow;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.auraMat = new THREE.PointsMaterial({
      map: this.glowSpriteTex,
      size: 2.4,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.auraPoints = new THREE.Points(geo, this.auraMat);
    this.group.add(this.auraPoints);
  }

  update(t, dt, isGiftOpen, boxPulse = 0.6) {
    if (isGiftOpen) {
      this.bloomElapsed += dt;
    } else {
      this.bloomElapsed = 0;
    }

    // Aguarda o primeiro pulso luminoso da caixa antes de erguer o buquê com elegância
    const readyToRise = isGiftOpen && this.bloomElapsed > 0.35;
    const target = readyToRise ? 1 : 0;
    this.progress += (target - this.progress) * Math.min(1, dt * 1.85);

    this.group.visible = this.progress > 0.02;
    if (!this.group.visible) {
      return;
    }

    this.group.position.y = -20 + this.progress * 31.5;
    const popScale = 0.45 + 0.50 * this.progress;
    this.group.scale.set(popScale, popScale, popScale);
    this.group.rotation.z = Math.sin(t * 1.2) * 0.035 * this.progress;
    this.group.rotation.y = Math.sin(t * 0.65) * 0.05 * this.progress;

    if (this.bouquetKeyLight) {
      this.bouquetKeyLight.intensity = (1.65 + boxPulse * 0.85) * this.progress;
    }

    for (let i = 0; i < this.petalParts.length; i++) {
      const { mesh, openScale, openPosition, openRotation, delay } = this.petalParts[i];
      const raw = THREE.MathUtils.clamp((this.bloomElapsed - 0.35 - delay) / 1.35, 0, 1);
      const eased = raw * raw * (3 - 2 * raw);
      const open = eased * this.progress;
      const spread = 0.14 + open * 0.86;

      mesh.scale.set(
        openScale.x * (0.18 + open * 0.82),
        openScale.y * (0.24 + open * 0.76),
        openScale.z * (0.24 + open * 0.76)
      );
      mesh.position.set(
        openPosition.x * spread,
        THREE.MathUtils.lerp(openPosition.y * 0.5, openPosition.y, open),
        openPosition.z * spread
      );
      mesh.rotation.set(
        THREE.MathUtils.lerp(-0.06, openRotation.x, open),
        openRotation.y,
        openRotation.z
      );
    }

    for (let i = 0; i < this.flowerParts.length; i++) {
      const { flower, head, baseTiltX, baseTiltZ, phase } = this.flowerParts[i];
      flower.rotation.z = baseTiltZ + Math.sin(t * 1.5 + phase) * 0.04 * this.progress;
      flower.rotation.x = baseTiltX + Math.cos(t * 1.2 + phase) * 0.03 * this.progress;
      head.rotation.z = Math.sin(t * 1.9 + phase) * 0.055 * this.progress;
    }

    for (let i = 0; i < this.floatingHearts.length; i++) {
      const fh = this.floatingHearts[i];
      if (this.progress > 0.35) {
        fh.mesh.visible = true;
        const cycle = (t * fh.speed + fh.phase) % 1;
        const a = fh.angle + Math.sin(t * 0.9 + fh.phase) * 0.25;
        const r = fh.radius + Math.sin(t * 1.4 + fh.phase) * 3.2;
        fh.mesh.position.set(
          Math.cos(a) * r,
          14 + cycle * 46,
          Math.sin(a) * r
        );
        fh.mesh.rotation.set(
          Math.sin(t * 2.0 + fh.phase) * 0.22,
          Math.sin(t * 1.5 + fh.phase) * 0.55,
          Math.cos(t * 1.8 + fh.phase) * 0.18
        );
        const fade = Math.sin(Math.PI * cycle) * this.progress;
        const sc = fh.baseScale * fade;
        fh.mesh.scale.set(sc, sc, sc * 0.8);
      } else {
        fh.mesh.visible = false;
      }
    }

    if (this.sparks) {
      this.sparkMat.opacity = Math.min(0.95, this.progress * 0.95) * (0.75 + Math.sin(t * 2.6) * 0.25);
      const posAttr = this.sparks.geometry.attributes.position;
      for (let i = 0; i < this.sparkSeeds.length; i++) {
        const s = this.sparkSeeds[i];
        const cycle = (t * s.speed + s.phase) % 1;
        const curA = s.angle + t * 0.3;
        const curR = s.radius + Math.sin(t * 1.3 + s.phase) * 3.0;
        posAttr.setXYZ(
          i,
          Math.cos(curA) * curR,
          14 + cycle * 44,
          Math.sin(curA) * curR
        );
      }
      posAttr.needsUpdate = true;
    }

    if (this.helixPoints) {
      this.helixMat.opacity = Math.min(0.92, this.progress * 0.92);
      const hAttr = this.helixPoints.geometry.attributes.position;
      const turns = 2.6;
      for (let i = 0; i < this.helixCount; i++) {
        const frac = i / (this.helixCount - 1);
        const y = 4 + frac * 48;
        const radius = 14.5 + Math.sin(frac * Math.PI * 0.82) * 14.5;
        const angle = frac * Math.PI * 2 * turns - t * 2.4;
        const hx = Math.cos(angle) * radius;
        const hz = Math.sin(angle) * radius;
        hAttr.setXYZ(i, hx, y, hz);

        if (i === this.helixCount - 1 && this.helixHeadSprite) {
          this.helixHeadSprite.position.set(hx, y, hz);
          this.helixHeadSprite.material.opacity = this.helixMat.opacity * (0.8 + Math.sin(t * 6.0) * 0.2);
        }
      }
      hAttr.needsUpdate = true;
    }

    if (this.auraPoints) {
      const rawAssemble = THREE.MathUtils.clamp((this.bloomElapsed - 0.25) / 2.4, 0, 1);
      const assembleEase = (1 - Math.pow(1 - rawAssemble, 3)) * this.progress;
      this.auraMat.opacity = Math.min(0.84, this.progress * 0.84) * (0.76 + Math.sin(t * 2.4) * 0.24);

      const aAttr = this.auraPoints.geometry.attributes.position;
      for (let i = 0; i < this.auraCount; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        const iz = ix + 2;

        const phase = this.auraPhases[i];
        const shimmer = 0.45 * assembleEase;
        const tx = this.auraTarget[ix] + Math.cos(t * 1.9 + phase) * shimmer;
        const ty = this.auraTarget[iy] + Math.sin(t * 2.2 + phase) * shimmer;
        const tz = this.auraTarget[iz] + Math.sin(t * 1.7 + phase) * shimmer;

        aAttr.setXYZ(
          i,
          THREE.MathUtils.lerp(this.auraStart[ix], tx, assembleEase),
          THREE.MathUtils.lerp(this.auraStart[iy], ty, assembleEase),
          THREE.MathUtils.lerp(this.auraStart[iz], tz, assembleEase)
        );
      }
      aAttr.needsUpdate = true;
    }
  }
}
