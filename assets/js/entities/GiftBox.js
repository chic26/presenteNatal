/**
 * GiftBox.js
 * Caixa de presente 3D de alta precisão (cavidade verdadeiramente oca, sem z-fighting):
 * - Base circular em veludo vermelho-rubi luminoso com duplo anel dourado;
 * - Paredes estruturais separadas (externas e internas) sem faces coplanares;
 * - Corações 3D chanfrados luminosos (ouro champanhe, rosa-pétala e pérola-creme);
 * - Iluminação interna cênica que acende e apaga em ondas douradas anunciando
 *   a saída do buquê de rosas.
 */
export class GiftBox {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, -23, 42);

    this.BOX_W = 60;
    this.BOX_H = 48;
    this.BOX_D = 60;
    this.WALL = 2.6;

    this.isOpen = false;
    this.isHovered = false;
    this.lidAngle = 0;
    this.lidTarget = 0;
    this.openElapsed = 0;
    this.lightPulse = 0;

    this.interactiveMeshes = [];
    this.initMaterials();
    this.heartGeo = this.create3DHeartGeometry();
    this.softGlowTex = this.createSoftRadialGlow();

    this.buildPedestal();
    this.buildBox();
    this.buildInteriorLightShow();
    this.buildLid();
    this.buildClickBeacon();

    this.scene.add(this.group);
  }

  createVelvetTextures() {
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = 256;
    colorCanvas.height = 256;
    const cctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 256;
    bumpCanvas.height = 256;
    const bctx = bumpCanvas.getContext('2d');

    const grad = cctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#d8294c');
    grad.addColorStop(0.5, '#c41e3f');
    grad.addColorStop(1.0, '#ae1836');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, 256, 256);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    // Trama fina de veludo fosco-acetinado (determinística, sem cintilação)
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const wave = Math.sin(x * 0.42 + y * 0.19) * Math.cos(y * 0.47 - x * 0.13);
        const shade = Math.round(128 + wave * 24);
        bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        bctx.fillRect(x, y, 2, 2);
        if (wave > 0.35) {
          cctx.fillStyle = 'rgba(255, 175, 195, 0.045)';
          cctx.fillRect(x, y, 2, 2);
        }
      }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    if ('SRGBColorSpace' in THREE) {
      map.colorSpace = THREE.SRGBColorSpace;
    }

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
  }

  /**
   * Textura sRGB natural do forro interno de cetim champanhe da tampa:
   * trama fina de seda diagonal + sombra suave natural ao longo das dobras
   * perimetrais (sem manchas circulares nem recortes artificiais).
   */
  createLidSatinTextures() {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext('2d');

    // Base champanhe-marfim sedosa com leve variação vertical (topo -> dobra traseira)
    const baseGrad = cctx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0.0, '#efe0c6');
    baseGrad.addColorStop(0.45, '#f7ebd6');
    baseGrad.addColorStop(1.0, '#e6d1b0');
    cctx.fillStyle = baseGrad;
    cctx.fillRect(0, 0, size, size);

    // Sombra suave e realista de oclusão junto às 4 bordas internas da tampa
    const edgeShade = 52;
    const topAO = cctx.createLinearGradient(0, 0, 0, edgeShade);
    topAO.addColorStop(0, 'rgba(92, 52, 42, 0.34)');
    topAO.addColorStop(1, 'rgba(92, 52, 42, 0.0)');
    cctx.fillStyle = topAO;
    cctx.fillRect(0, 0, size, edgeShade);

    const botAO = cctx.createLinearGradient(0, size, 0, size - edgeShade);
    botAO.addColorStop(0, 'rgba(78, 42, 34, 0.42)');
    botAO.addColorStop(1, 'rgba(78, 42, 34, 0.0)');
    cctx.fillStyle = botAO;
    cctx.fillRect(0, size - edgeShade, size, edgeShade);

    const leftAO = cctx.createLinearGradient(0, 0, edgeShade, 0);
    leftAO.addColorStop(0, 'rgba(92, 52, 42, 0.32)');
    leftAO.addColorStop(1, 'rgba(92, 52, 42, 0.0)');
    cctx.fillStyle = leftAO;
    cctx.fillRect(0, 0, edgeShade, size);

    const rightAO = cctx.createLinearGradient(size, 0, size - edgeShade, 0);
    rightAO.addColorStop(0, 'rgba(92, 52, 42, 0.32)');
    rightAO.addColorStop(1, 'rgba(92, 52, 42, 0.0)');
    cctx.fillStyle = rightAO;
    cctx.fillRect(size - edgeShade, 0, edgeShade, size);

    // Filete fino de acabamento costurado próximo à borda interna
    cctx.strokeStyle = 'rgba(186, 146, 86, 0.35)';
    cctx.lineWidth = 2;
    cctx.strokeRect(20, 20, size - 40, size - 40);

    // Trama diagonal delicada de cetim de seda no mapa de relevo
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const twill = Math.sin((x + y) * 0.55) * 0.65 + Math.cos((x - y) * 0.32) * 0.35;
        const v = Math.round(128 + twill * 16);
        bctx.fillStyle = `rgb(${v},${v},${v})`;
        bctx.fillRect(x, y, 2, 2);
      }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    if ('SRGBColorSpace' in THREE) {
      map.colorSpace = THREE.SRGBColorSpace;
    }
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    return { map, bumpMap };
  }

  createSoftRadialGlow() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    grad.addColorStop(0.0, 'rgba(255, 252, 232, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 224, 138, 0.88)');
    grad.addColorStop(0.62, 'rgba(255, 184, 82, 0.34)');
    grad.addColorStop(1.0, 'rgba(255, 165, 65, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }

  initMaterials() {
    const velvet = this.createVelvetTextures();

    // Vermelho-rubi festivo em veludo luminoso (vivo e acolhedor em qualquer ângulo)
    this.velvetRedMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: velvet.map,
      bumpMap: velvet.bumpMap,
      bumpScale: 0.14,
      emissive: 0x4c0a1a,
      emissiveIntensity: 0.36,
      roughness: 0.44,
      metalness: 0.04,
      sheen: 0.72,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0xff9eb6)
    });

    // Ouro champanhe acetinado (metalness equilibrado para nunca escurecer)
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4cf64,
      emissive: 0x704d0a,
      emissiveIntensity: 0.30,
      roughness: 0.28,
      metalness: 0.44
    });

    this.goldBrightMat = new THREE.MeshStandardMaterial({
      color: 0xffe382,
      emissive: 0x8a600e,
      emissiveIntensity: 0.38,
      roughness: 0.22,
      metalness: 0.48
    });

    // Corações 3D luminosos (ouro joia, rosa-pétala e pérola-creme)
    this.heartGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe894,
      emissive: 0x9e6e12,
      emissiveIntensity: 0.46,
      roughness: 0.22,
      metalness: 0.42,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2
    });

    this.heartPinkMat = new THREE.MeshPhysicalMaterial({
      color: 0xffadd0,
      emissive: 0x822048,
      emissiveIntensity: 0.38,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2
    });

    this.heartCreamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8ef,
      emissive: 0x755939,
      emissiveIntensity: 0.34,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.52,
      clearcoatRoughness: 0.22
    });

    // Revestimento interno em cetim champanhe quente (reage ao pulso dourado)
    this.innerLiningMat = new THREE.MeshStandardMaterial({
      color: 0xffe8b0,
      emissive: 0xffc65c,
      emissiveIntensity: 0.25,
      roughness: 0.46,
      metalness: 0.14
    });

    // Materiais PBR físicos da tampa (mesmo espaço sRGB, ACES e reflexos PMREM da caixa):
    // fechada é idêntica ao corpo; ao abrir, recebe sombra aveludada e reflexo quente natural.
    const lidSatin = this.createLidSatinTextures();

    this.lidVelvetMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: velvet.map,
      bumpMap: velvet.bumpMap,
      bumpScale: 0.14,
      emissive: 0x4c0a1a,
      emissiveIntensity: 0.36,
      roughness: 0.44,
      metalness: 0.04,
      sheen: 0.72,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0xff9eb6)
    });

    this.lidInnerSatinMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff1d6,
      map: lidSatin.map,
      bumpMap: lidSatin.bumpMap,
      bumpScale: 0.06,
      emissive: 0x5c2c1a,
      emissiveIntensity: 0.18,
      roughness: 0.42,
      metalness: 0.06,
      sheen: 0.55,
      sheenRoughness: 0.38,
      sheenColor: new THREE.Color(0xffe2a8)
    });

    this.lidGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffe382,
      emissive: 0x8a600e,
      emissiveIntensity: 0.38,
      roughness: 0.22,
      metalness: 0.48
    });

    // Cores pré-alocadas para interpolação suave durante a abertura (sem alocação por frame)
    this._lidColorClosed = new THREE.Color(0xffffff);
    this._lidColorShadow = new THREE.Color(0x9a7380);
    this._lidSheenClosed = new THREE.Color(0xff9eb6);
    this._lidSheenShadow = new THREE.Color(0xd992a8);
    this._lidEmissiveClosed = new THREE.Color(0x4c0a1a);
    this._lidEmissiveShadow = new THREE.Color(0x280611);

    this._satinColorClosed = new THREE.Color(0x9e746a);
    this._satinColorOpen = new THREE.Color(0xfff2d8);
    this._satinEmissiveClosed = new THREE.Color(0x3a1814);
    this._satinEmissiveWarm = new THREE.Color(0xcf8c38);

    this._goldColorClosed = new THREE.Color(0xffe382);
    this._goldColorShadow = new THREE.Color(0xd2af62);
    this._goldColorWarm = new THREE.Color(0xffea9c);
  }

  /**
   * Geometria de coração 3D chanfrado (ExtrudeGeometry) para os detalhes da caixa.
   */
  create3DHeartGeometry() {
    const shape = new THREE.Shape();
    const x = 0;
    const y = 0;
    shape.moveTo(x, y + 0.35);
    shape.bezierCurveTo(x, y + 0.35, x - 0.05, y + 0.75, x - 0.45, y + 0.75);
    shape.bezierCurveTo(x - 0.95, y + 0.75, x - 0.95, y + 0.15, x - 0.95, y + 0.15);
    shape.bezierCurveTo(x - 0.95, y - 0.25, x - 0.55, y - 0.62, x, y - 0.95);
    shape.bezierCurveTo(x + 0.55, y - 0.62, x + 0.95, y - 0.25, x + 0.95, y + 0.15);
    shape.bezierCurveTo(x + 0.95, y + 0.15, x + 0.95, y + 0.75, x + 0.45, y + 0.75);
    shape.bezierCurveTo(x + 0.15, y + 0.75, x, y + 0.35, x, y + 0.35);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.12
    });
    geo.center();
    return geo;
  }

  /**
   * Base circular vermelho-rubi com dois anéis dourados concêntricos sob a caixa.
   */
  buildPedestal() {
    const baseGroup = new THREE.Group();
    baseGroup.position.set(0, -this.BOX_H / 2 - 2.4, 0);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(64, 66, 4.4, 64),
      this.velvetRedMat
    );
    disc.receiveShadow = true;
    baseGroup.add(disc);
    this.interactiveMeshes.push(disc);

    // Borda metálica dourada lateral
    const rimBand = new THREE.Mesh(
      new THREE.CylinderGeometry(64.5, 66.4, 1.4, 64, 1, true),
      this.goldBrightMat
    );
    rimBand.position.y = 1.4;
    baseGroup.add(rimBand);

    // Anel dourado externo no topo do disco (afastado verticalmente para evitar z-fighting)
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(58.5, 61.5, 64),
      new THREE.MeshBasicMaterial({ color: 0xffe27a, side: THREE.DoubleSide })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 2.34;
    baseGroup.add(outerRing);

    // Anel dourado interno no topo do disco
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(53.5, 55.2, 64),
      new THREE.MeshBasicMaterial({ color: 0xf4cf64, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 2.38;
    baseGroup.add(innerRing);

    this.group.add(baseGroup);
  }

  buildBox() {
    this.boxBody = new THREE.Group();
    const W = this.BOX_W;
    const H = this.BOX_H;
    const D = this.BOX_D;
    const T = this.WALL;

    // 1. Fundo sólido da caixa (cavidade aberta por cima, zero sobreposição)
    const floorOuter = new THREE.Mesh(
      new THREE.BoxGeometry(W, T, D),
      this.velvetRedMat
    );
    floorOuter.position.y = -H / 2 + T / 2;
    floorOuter.receiveShadow = true;
    this.boxBody.add(floorOuter);
    this.interactiveMeshes.push(floorOuter);

    // 2. Quatro paredes externas independentes formando caixa realmente oca
    const wallSpecs = [
      { size: [W, H - T, T], pos: [0, T / 2, D / 2 - T / 2] },               // Frente
      { size: [W, H - T, T], pos: [0, T / 2, -D / 2 + T / 2] },              // Trás
      { size: [T, H - T, D - 2 * T], pos: [W / 2 - T / 2, T / 2, 0] },       // Direita
      { size: [T, H - T, D - 2 * T], pos: [-W / 2 + T / 2, T / 2, 0] }       // Esquerda
    ];

    wallSpecs.forEach((ws) => {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(...ws.size),
        this.velvetRedMat
      );
      wall.position.set(...ws.pos);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.boxBody.add(wall);
      this.interactiveMeshes.push(wall);
    });

    // 3. Revestimento interno em cetim champanhe (recuado e abaixo da borda superior)
    const innerW = W - 2 * T - 0.6;
    const innerD = D - 2 * T - 0.6;
    const innerH = H - T - 2.6;
    const innerLiningT = 0.5;
    const innerCenterY = -H / 2 + T + innerH / 2 + 0.5;

    const innerFloor = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, 0.6, innerD),
      this.innerLiningMat
    );
    innerFloor.position.y = -H / 2 + T + 0.35;
    this.boxBody.add(innerFloor);

    const innerWalls = [
      { size: [innerW, innerH, innerLiningT], pos: [0, innerCenterY, innerD / 2 - innerLiningT / 2] },
      { size: [innerW, innerH, innerLiningT], pos: [0, innerCenterY, -innerD / 2 + innerLiningT / 2] },
      { size: [innerLiningT, innerH, innerD - 2 * innerLiningT], pos: [innerW / 2 - innerLiningT / 2, innerCenterY, 0] },
      { size: [innerLiningT, innerH, innerD - 2 * innerLiningT], pos: [-innerW / 2 + innerLiningT / 2, innerCenterY, 0] }
    ];
    innerWalls.forEach((iw) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(...iw.size),
        this.innerLiningMat
      );
      m.position.set(...iw.pos);
      this.boxBody.add(m);
    });

    // 4. Moldura dourada oca na borda superior (4 barras perimetrais, nunca fecha a abertura)
    const collarH = 4.4;
    const collarT = 3.6;
    const collarY = H / 2 - collarH / 2 + 0.35;
    const collarBars = [
      { size: [W + 1.4, collarH, collarT], pos: [0, collarY, D / 2 - collarT / 2 + 0.7] },
      { size: [W + 1.4, collarH, collarT], pos: [0, collarY, -D / 2 + collarT / 2 - 0.7] },
      { size: [collarT, collarH, D - 2 * collarT + 1.4], pos: [W / 2 - collarT / 2 + 0.7, collarY, 0] },
      { size: [collarT, collarH, D - 2 * collarT + 1.4], pos: [-W / 2 + collarT / 2 - 0.7, collarY, 0] }
    ];
    collarBars.forEach((cb) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(...cb.size),
        this.goldBrightMat
      );
      bar.position.set(...cb.pos);
      this.boxBody.add(bar);
      this.interactiveMeshes.push(bar);
    });

    // Friso dourado inferior
    const bottomTrim = new THREE.Mesh(
      new THREE.BoxGeometry(W + 1.2, 2.2, D + 1.2),
      this.goldMat
    );
    bottomTrim.position.y = -H / 2 + 1.1;
    this.boxBody.add(bottomTrim);

    // 5. Fitas verticais douradas somente nas faces externas (jamais cruzam a abertura)
    const ribH = H - 0.8;
    const ribSpecs = [
      { size: [9.5, ribH, 0.55], pos: [0, 0, D / 2 + 0.32] },
      { size: [9.5, ribH, 0.55], pos: [0, 0, -D / 2 - 0.32] },
      { size: [0.55, ribH, 9.5], pos: [W / 2 + 0.32, 0, 0] },
      { size: [0.55, ribH, 9.5], pos: [-W / 2 - 0.32, 0, 0] }
    ];
    ribSpecs.forEach((rs) => {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(...rs.size),
        this.goldMat
      );
      rib.position.set(...rs.pos);
      this.boxBody.add(rib);
      this.interactiveMeshes.push(rib);
    });

    // 6. Corações 3D luminosos nas 4 faces (ouro joia, rosa-pétala e pérola-creme)
    const leftMats = [this.heartGoldMat, this.heartPinkMat, this.heartCreamMat];
    const rightMats = [this.heartPinkMat, this.heartCreamMat, this.heartGoldMat];
    const yRows = [9.5, -2.5, -14.5];
    const xCols = [-18.5, 18.5];

    const faces = [
      { pos: [0, 0, D / 2 + 0.72], rotY: 0 },
      { pos: [0, 0, -D / 2 - 0.72], rotY: Math.PI },
      { pos: [W / 2 + 0.72, 0, 0], rotY: Math.PI / 2 },
      { pos: [-W / 2 - 0.72, 0, 0], rotY: -Math.PI / 2 }
    ];

    faces.forEach((face) => {
      const faceGroup = new THREE.Group();
      faceGroup.position.set(...face.pos);
      faceGroup.rotation.y = face.rotY;

      xCols.forEach((hx, colIdx) => {
        yRows.forEach((hy, rowIdx) => {
          const mat = colIdx === 0 ? leftMats[rowIdx] : rightMats[rowIdx];
          const heart = new THREE.Mesh(this.heartGeo, mat);
          heart.scale.set(3.2, 3.2, 2.2);
          heart.position.set(hx, hy, 0);
          faceGroup.add(heart);
          this.interactiveMeshes.push(heart);
        });
      });

      this.boxBody.add(faceGroup);
    });

    // 7. Etiqueta frontal na fita dourada: "Nessinha, eu te amo"
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = 'rgba(255, 251, 245, 0.99)';
    if (ctx.roundRect) {
      ctx.roundRect(22, 46, 468, 164, 24);
      ctx.fill();
    } else {
      ctx.fillRect(22, 46, 468, 164);
    }

    ctx.strokeStyle = '#e5bd4b';
    ctx.lineWidth = 7;
    if (ctx.roundRect) {
      ctx.roundRect(22, 46, 468, 164, 24);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(196, 30, 63, 0.30)';
      ctx.lineWidth = 2.5;
      ctx.roundRect(34, 58, 444, 140, 16);
      ctx.stroke();
    }

    ctx.fillStyle = '#d8294c';
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', 256, 102);

    ctx.fillStyle = '#3a1518';
    const labelText = 'Nessinha, eu te amo';
    let fontSize = 42;
    ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    while (ctx.measureText(labelText).width > 420 && fontSize > 26) {
      fontSize -= 2;
      ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    }
    ctx.fillText(labelText, 256, 162);

    const tex = new THREE.CanvasTexture(labelCanvas);
    tex.anisotropy = 4;
    const tagPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 19),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    tagPlane.position.set(0, -1.5, D / 2 + 1.05);
    this.boxBody.add(tagPlane);
    this.interactiveMeshes.push(tagPlane);

    this.group.add(this.boxBody);
  }

  /**
   * Iluminação cênica no interior da cavidade:
   * - Núcleo dourado radial no fundo da caixa;
   * - Feixe volumétrico ascendente em GLSL (suave, sem arestas nem z-fighting);
   * - Partículas de luz dourada subindo de dentro do presente;
   * - Pulsa acendendo e apagando em ondas suaves que anunciam a saída das rosas.
   */
  buildInteriorLightShow() {
    this.innerGlowLight = new THREE.PointLight(0xffd97d, 0.15, 145, 1.35);
    this.innerGlowLight.position.set(0, 12, 0);
    this.boxBody.add(this.innerGlowLight);

    // Rebote físico suave que ilumina o forro interno da tampa conforme ela abre
    this.lidBounceLight = new THREE.PointLight(0xffdca0, 0.0, 125, 1.4);
    this.lidBounceLight.position.set(0, 38, -6);
    this.boxBody.add(this.lidBounceLight);

    // Disco luminoso quente no interior da caixa
    this.innerPoolMat = new THREE.MeshBasicMaterial({
      map: this.softGlowTex,
      color: 0xffe296,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.innerPool = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 52),
      this.innerPoolMat
    );
    this.innerPool.rotation.x = -Math.PI / 2;
    this.innerPool.position.y = -this.BOX_H / 2 + this.WALL + 1.4;
    this.boxBody.add(this.innerPool);

    // Feixe volumétrico suave saindo da cavidade aberta
    this.shaftUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uWarmColor: { value: new THREE.Color(0xffd26a) },
      uCoreColor: { value: new THREE.Color(0xfff6dc) }
    };

    const shaftMat = new THREE.ShaderMaterial({
      uniforms: this.shaftUniforms,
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
        uniform float uIntensity;
        uniform vec3 uWarmColor;
        uniform vec3 uCoreColor;

        void main() {
          float bottomFade = smoothstep(0.0, 0.16, vUv.y);
          float topFade = 1.0 - smoothstep(0.32, 1.0, vUv.y);
          float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.55);
          float rays = 0.78 + 0.22 * sin(vUv.x * 37.699 + uTime * 1.4) * cos(vUv.x * 25.132 - uTime * 0.9);
          float alpha = bottomFade * topFade * fresnel * rays * uIntensity * 0.56;
          if (alpha <= 0.002) discard;
          vec3 col = mix(uWarmColor, uCoreColor, (1.0 - vUv.y) * 0.65);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });

    // Cilindro truncado aberto (mais estreito dentro da caixa, abrindo para cima como luz de palco)
    this.lightShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(36, 20, 74, 36, 1, true),
      shaftMat
    );
    this.lightShaft.position.set(0, 22, 0);
    this.boxBody.add(this.lightShaft);

    // Centelhas douradas nascendo dentro da caixa e subindo com o feixe
    const moteCount = 42;
    const motePos = new Float32Array(moteCount * 3);
    this.moteSeeds = [];
    for (let i = 0; i < moteCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 20;
      motePos[i * 3] = Math.cos(a) * r;
      motePos[i * 3 + 1] = -14 + Math.random() * 52;
      motePos[i * 3 + 2] = Math.sin(a) * r;
      this.moteSeeds.push({
        angle: a,
        radius: r,
        speed: 0.36 + Math.random() * 0.42,
        phase: Math.random()
      });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.moteMat = new THREE.PointsMaterial({
      map: this.softGlowTex,
      color: 0xffe9a6,
      size: 3.2,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.innerMotes = new THREE.Points(moteGeo, this.moteMat);
    this.boxBody.add(this.innerMotes);
  }

  /**
   * Tampa de luxo sem frestas e sem faces coplanares (zero z-fighting):
   * - Todas as juntas encaixam dentro da espessura sólida vizinha (sem vãos abertos para o céu);
   * - Cantoneiras douradas finas arrematam os 4 cantos com acabamento de joalheria;
   * - Forro interno em cetim champanhe com sombra suave natural nas bordas;
   * - Fitas douradas contínuas assentadas sobre o veludo e laço volumoso no topo.
   */
  buildLid() {
    this.lidGroup = new THREE.Group();
    this.lidGroup.position.set(0, this.BOX_H / 2, -this.BOX_D / 2);

    const LW = this.BOX_W + 4.6;   // 64.6
    const LD = this.BOX_D + 4.6;   // 64.6
    const CZ = this.BOX_D / 2;     // 30.0
    const WALL_T = 2.6;

    // 1. Placa superior de veludo (y: 5.40 .. 8.60)
    const lidTopPlate = new THREE.Mesh(
      new THREE.BoxGeometry(LW, 3.2, LD),
      this.lidVelvetMat
    );
    lidTopPlate.position.set(0, 7.0, CZ);
    lidTopPlate.castShadow = true;
    lidTopPlate.receiveShadow = true;
    this.lidGroup.add(lidTopPlate);
    this.interactiveMeshes.push(lidTopPlate);

    // 2. Quatro abas laterais de veludo engastadas na placa superior (y: 1.50 .. 6.20, zero fresta)
    const skirtH = 4.7;
    const skirtY = 3.85;
    const lidSkirts = [
      { size: [LW - 0.6, skirtH, WALL_T], pos: [0, skirtY, CZ + LD / 2 - WALL_T / 2] },
      { size: [LW - 0.6, skirtH, WALL_T], pos: [0, skirtY, CZ - LD / 2 + WALL_T / 2] },
      { size: [WALL_T, skirtH, LD - 0.6], pos: [LW / 2 - WALL_T / 2, skirtY, CZ] },
      { size: [WALL_T, skirtH, LD - 0.6], pos: [-LW / 2 + WALL_T / 2, skirtY, CZ] }
    ];
    lidSkirts.forEach((sk) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(...sk.size),
        this.lidVelvetMat
      );
      m.position.set(...sk.pos);
      m.castShadow = true;
      m.receiveShadow = true;
      this.lidGroup.add(m);
      this.interactiveMeshes.push(m);
    });

    // 3. Quatro cantoneiras douradas delicadas selando os cantos externos da tampa
    const cornerSize = 1.4;
    const cornerH = 8.4;
    const cornerOffsets = [
      [LW / 2 - 0.25, CZ + LD / 2 - 0.25],
      [-LW / 2 + 0.25, CZ + LD / 2 - 0.25],
      [LW / 2 - 0.25, CZ - LD / 2 + 0.25],
      [-LW / 2 + 0.25, CZ - LD / 2 + 0.25]
    ];
    cornerOffsets.forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(
        new THREE.BoxGeometry(cornerSize, cornerH, cornerSize),
        this.lidGoldMat
      );
      corner.position.set(cx, 4.3, cz);
      this.lidGroup.add(corner);
      this.interactiveMeshes.push(corner);
    });

    // 4. Friso dourado inferior contínuo abraçando a base da tampa (y: 0.00 .. 2.30)
    const rimH = 2.3;
    const rimY = 1.15;
    const rimOuterW = LW + 0.9;
    const rimOuterD = LD + 0.9;
    const rimThick = 3.0;
    const rimBars = [
      { size: [rimOuterW, rimH, rimThick], pos: [0, rimY, CZ + rimOuterD / 2 - rimThick / 2] },
      { size: [rimOuterW, rimH, rimThick], pos: [0, rimY, CZ - rimOuterD / 2 + rimThick / 2] },
      { size: [rimThick, rimH, rimOuterD - 0.8], pos: [rimOuterW / 2 - rimThick / 2, rimY, CZ] },
      { size: [rimThick, rimH, rimOuterD - 0.8], pos: [-rimOuterW / 2 + rimThick / 2, rimY, CZ] }
    ];
    rimBars.forEach((rb) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(...rb.size),
        this.lidGoldMat
      );
      m.position.set(...rb.pos);
      this.lidGroup.add(m);
      this.interactiveMeshes.push(m);
    });

    // 5. Forro interno de cetim champanhe (teto + 4 laterais internas contínuas)
    const innerW = LW - 2 * WALL_T - 0.4;
    const innerD = LD - 2 * WALL_T - 0.4;
    const innerCeiling = new THREE.Mesh(
      new THREE.PlaneGeometry(innerW + 0.4, innerD + 0.4),
      this.lidInnerSatinMat
    );
    innerCeiling.rotation.x = Math.PI / 2;
    innerCeiling.position.set(0, 5.12, CZ);
    this.lidGroup.add(innerCeiling);

    const innerWallH = 3.1;
    const innerWallY = 3.65;
    const innerPanels = [
      { w: innerW + 0.4, pos: [0, innerWallY, CZ + innerD / 2], rotY: Math.PI },
      { w: innerW + 0.4, pos: [0, innerWallY, CZ - innerD / 2], rotY: 0 },
      { w: innerD + 0.4, pos: [innerW / 2, innerWallY, CZ], rotY: -Math.PI / 2 },
      { w: innerD + 0.4, pos: [-innerW / 2, innerWallY, CZ], rotY: Math.PI / 2 }
    ];
    innerPanels.forEach((ip) => {
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(ip.w, innerWallH),
        this.lidInnerSatinMat
      );
      panel.position.set(...ip.pos);
      panel.rotation.y = ip.rotY;
      this.lidGroup.add(panel);
    });

    // 6. Fitas douradas assentadas diretamente no veludo (sem frestas e com degrau no cruzamento)
    const ribTopV = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.56, LD + 1.25),
      this.lidGoldMat
    );
    ribTopV.position.set(0, 8.68, CZ);

    const ribTopH = new THREE.Mesh(
      new THREE.BoxGeometry(LW + 1.25, 0.56, 10.0),
      this.lidGoldMat
    );
    ribTopH.position.set(0, 8.86, CZ);
    this.lidGroup.add(ribTopV, ribTopH);
    this.interactiveMeshes.push(ribTopV, ribTopH);

    // Quedas verticais externas das fitas unindo o topo ao friso inferior sem descontinuidade
    const sideDropH = 8.92;
    const sideDropY = 4.46;
    const ribSideDrops = [
      { size: [10.0, sideDropH, 0.72], pos: [0, sideDropY, CZ + rimOuterD / 2 + 0.08] },
      { size: [10.0, sideDropH, 0.72], pos: [0, sideDropY, CZ - rimOuterD / 2 - 0.08] },
      { size: [0.72, sideDropH, 10.0], pos: [rimOuterW / 2 + 0.08, sideDropY, CZ] },
      { size: [0.72, sideDropH, 10.0], pos: [-rimOuterW / 2 - 0.08, sideDropY, CZ] }
    ];
    ribSideDrops.forEach((sd) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(...sd.size),
        this.lidGoldMat
      );
      m.position.set(...sd.pos);
      this.lidGroup.add(m);
      this.interactiveMeshes.push(m);
    });

    // 7. Laço dourado volumoso no topo da tampa (assentado sobre o cruzamento das fitas)
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 11.7, CZ);

    const loopGeo = new THREE.TorusGeometry(7.5, 3.1, 14, 28);
    const loopConfigs = [
      { x: -6.8, z: 0.8, ry: Math.PI / 2 - 0.22, rz: 0.38 },
      { x: 6.8, z: 0.8, ry: Math.PI / 2 + 0.22, rz: -0.38 },
      { x: -5.4, z: -2.2, ry: Math.PI / 2 + 0.35, rz: 0.55 },
      { x: 5.4, z: -2.2, ry: Math.PI / 2 - 0.35, rz: -0.55 }
    ];

    loopConfigs.forEach((cfg) => {
      const lp = new THREE.Mesh(loopGeo, this.lidGoldMat);
      lp.position.set(cfg.x, 0, cfg.z);
      lp.rotation.y = cfg.ry;
      lp.rotation.z = cfg.rz;
      lp.scale.set(1.0, 0.88, 0.72);
      bowGroup.add(lp);
      this.interactiveMeshes.push(lp);
    });

    const knot = new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 16), this.lidGoldMat);
    knot.scale.set(1.15, 0.9, 1.0);
    bowGroup.add(knot);
    this.interactiveMeshes.push(knot);

    const tailGeo = new THREE.BoxGeometry(4.6, 11.5, 1.3);
    const tailL = new THREE.Mesh(tailGeo, this.lidGoldMat);
    tailL.position.set(-6.5, -4.6, 4.9);
    tailL.rotation.set(0.35, 0.2, 0.42);

    const tailR = new THREE.Mesh(tailGeo, this.lidGoldMat);
    tailR.position.set(6.5, -4.6, 4.9);
    tailR.rotation.set(0.35, -0.2, -0.42);
    bowGroup.add(tailL, tailR);

    this.lidGroup.add(bowGroup);
    this.group.add(this.lidGroup);
  }

  buildClickBeacon() {
    // Anel luminoso pulsante ao redor da base indicando onde clicar
    const ringGeo = new THREE.RingGeometry(67, 71, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffe27a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.beaconRing = new THREE.Mesh(ringGeo, ringMat);
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.set(0, -this.BOX_H / 2 - 4.3, 0);
    this.group.add(this.beaconRing);

    // Seta dourada flutuando acima do laço
    const pointerGeo = new THREE.ConeGeometry(4.2, 9.5, 6);
    const pointerMat = new THREE.MeshBasicMaterial({
      color: 0xffe896,
      transparent: true,
      opacity: 0.92
    });
    this.pointerArrow = new THREE.Mesh(pointerGeo, pointerMat);
    this.pointerArrow.rotation.x = Math.PI;
    this.pointerArrow.position.set(0, 50, 0);
    this.group.add(this.pointerArrow);
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.openElapsed = 0;
    this.lidTarget = -2.18;
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.lidTarget = 0;
  }

  update(t, dt, bouquetProgress = 0) {
    if (!this.isOpen) {
      this.openElapsed = 0;
      this.lightPulse *= 0.85;

      const hoverBoost = this.isHovered ? 1.03 : 1.0;
      this.group.scale.lerp(new THREE.Vector3(hoverBoost, hoverBoost, hoverBoost), 0.12);
      this.group.position.y = -23 + Math.sin(t * 1.3) * 1.4;
      this.group.rotation.y = Math.sin(t * 0.55) * 0.12;
      this.group.rotation.x = 0.08 + Math.sin(t * 0.8) * 0.025;

      const ringPulse = 1 + Math.sin(t * 3.0) * 0.06;
      this.beaconRing.scale.set(ringPulse, ringPulse, 1);
      this.beaconRing.material.opacity = 0.45 + Math.sin(t * 3.0) * 0.3;

      this.pointerArrow.visible = true;
      this.beaconRing.visible = true;
      this.pointerArrow.position.y = 50 + Math.sin(t * 4.0) * 4.0;
      this.pointerArrow.rotation.y = t * 2.2;
    } else {
      this.openElapsed += dt;

      // Coreografia luminosa: acende e apaga em ondas douradas suaves anunciando as rosas
      const wave = 0.5 - 0.5 * Math.cos(this.openElapsed * 3.6);
      const introBoost = this.openElapsed < 2.1 ? (0.2 + 0.8 * Math.pow(wave, 0.85)) : (0.34 + 0.66 * Math.pow(wave, 1.1));
      this.lightPulse = introBoost;

      this.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      this.group.position.y += (-23 - this.group.position.y) * 0.08;
      this.group.rotation.y += (0 - this.group.rotation.y) * 0.08;
      this.group.rotation.x += (0.12 - this.group.rotation.x) * 0.08;

      this.beaconRing.material.opacity *= 0.88;
      this.pointerArrow.material.opacity *= 0.85;
      if (this.pointerArrow.material.opacity < 0.02) {
        this.pointerArrow.visible = false;
        this.beaconRing.visible = false;
      }
    }

    // Aplica o pulso cênico ao interior, luz pontual, feixe volumétrico e partículas
    const p = this.lightPulse;
    this.innerLiningMat.emissiveIntensity = 0.16 + p * 1.45;
    this.innerGlowLight.intensity = 0.15 + p * 4.2;
    this.innerPoolMat.opacity = p * 0.92;
    this.shaftUniforms.uTime.value = t;
    this.shaftUniforms.uIntensity.value = p;
    this.moteMat.opacity = p * 0.9;

    if (p > 0.02 && this.innerMotes) {
      const mAttr = this.innerMotes.geometry.attributes.position;
      for (let i = 0; i < this.moteSeeds.length; i++) {
        const ms = this.moteSeeds[i];
        const cyc = (t * ms.speed + ms.phase) % 1;
        const ang = ms.angle + t * 0.65;
        const rad = ms.radius * (0.65 + cyc * 0.7);
        mAttr.setXYZ(i, Math.cos(ang) * rad, -15 + cyc * 66, Math.sin(ang) * rad);
      }
      mAttr.needsUpdate = true;
    }

    this.lidAngle += (this.lidTarget - this.lidAngle) * Math.min(1, dt * 3.2);
    this.lidGroup.rotation.x = this.lidAngle;
    const openRatio = Math.min(1, Math.abs(this.lidAngle) / 2.18);
    this.lidGroup.position.z = -this.BOX_D / 2 - openRatio * 4.5;
    this.lidGroup.position.y = this.BOX_H / 2 + openRatio * 2.5;

    // Transição contínua e natural de sombra/luz conforme a tampa abre (zero saltos ou artefatos)
    const easeOpen = openRatio * openRatio * (3 - 2 * openRatio);

    if (this.lidVelvetMat) {
      this.lidVelvetMat.color.copy(this._lidColorClosed).lerp(this._lidColorShadow, easeOpen * 0.85);
      this.lidVelvetMat.sheenColor.copy(this._lidSheenClosed).lerp(this._lidSheenShadow, easeOpen * 0.75);
      this.lidVelvetMat.emissive.copy(this._lidEmissiveClosed).lerp(this._lidEmissiveShadow, easeOpen * 0.75);
      this.lidVelvetMat.emissiveIntensity = 0.36 - easeOpen * 0.16 + p * 0.06;
    }

    if (this.lidInnerSatinMat) {
      const warmth = THREE.MathUtils.clamp(easeOpen * (0.42 + 0.58 * p), 0, 1);
      this.lidInnerSatinMat.color.copy(this._satinColorClosed).lerp(this._satinColorOpen, easeOpen * (0.58 + 0.42 * p));
      this.lidInnerSatinMat.emissive.copy(this._satinEmissiveClosed).lerp(this._satinEmissiveWarm, warmth);
      this.lidInnerSatinMat.emissiveIntensity = 0.14 + warmth * 0.36;
    }

    if (this.lidGoldMat) {
      this.lidGoldMat.color.copy(this._goldColorClosed).lerp(this._goldColorShadow, easeOpen * 0.72);
      if (p > 0.02) {
        this.lidGoldMat.color.lerp(this._goldColorWarm, easeOpen * p * 0.28);
      }
      this.lidGoldMat.emissiveIntensity = 0.38 - easeOpen * 0.12 + p * 0.16;
    }

    if (this.lidBounceLight) {
      this.lidBounceLight.intensity = easeOpen * (0.25 + p * 1.45);
    }
  }
}
