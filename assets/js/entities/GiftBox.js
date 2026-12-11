/**
 * GiftBox.js
 * Caixa de presente 3D inspirada no vídeo de referência:
 * - Base circular bordô com duplo anel dourado luminoso;
 * - Caixa cúbica bordô-veludo com fitas de cetim dourado e acabamento dourado nas bordas;
 * - Corações 3D em relevo (dourado, rosa-suave e creme) nas 4 faces laterais/frontal;
 * - Etiqueta frontal "Nessinha, eu te amo" posicionada suavemente abaixo do centro;
 * - Tampa articulada com laço dourado exuberante e brilho dourado interno ao abrir.
 */
export class GiftBox {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, -23, 42);

    this.BOX_W = 60;
    this.BOX_H = 48;
    this.BOX_D = 60;

    this.isOpen = false;
    this.isHovered = false;
    this.lidAngle = 0;
    this.lidTarget = 0;

    this.interactiveMeshes = [];
    this.initMaterials();
    this.heartGeo = this.create3DHeartGeometry();

    this.buildPedestal();
    this.buildBox();
    this.buildLid();
    this.buildClickBeacon();

    this.scene.add(this.group);
  }

  initMaterials() {
    // Bordô veludo profundo como no vídeo
    this.burgundyMat = new THREE.MeshPhysicalMaterial({
      color: 0x7e112b,
      emissive: 0x26030b,
      emissiveIntensity: 0.22,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28
    });

    // Ouro metálico acetinado para fitas e laço
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6be46,
      emissive: 0x4a3506,
      emissiveIntensity: 0.15,
      roughness: 0.26,
      metalness: 0.78
    });

    this.goldBrightMat = new THREE.MeshStandardMaterial({
      color: 0xf7d768,
      emissive: 0x5c4308,
      emissiveIntensity: 0.18,
      roughness: 0.22,
      metalness: 0.82
    });

    // Materiais dos corações 3D na caixa (dourado, rosa-blush e creme)
    this.heartPinkMat = new THREE.MeshPhysicalMaterial({
      color: 0xf799bf,
      emissive: 0x4d142b,
      emissiveIntensity: 0.12,
      roughness: 0.28,
      clearcoat: 0.55
    });

    this.heartCreamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5e8,
      emissive: 0x4a3822,
      emissiveIntensity: 0.10,
      roughness: 0.30,
      clearcoat: 0.50
    });

    // Interior dourado iluminado
    this.innerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf6c963,
      emissive: 0xffb732,
      emissiveIntensity: 0.35,
      roughness: 0.45
    });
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
      depth: 0.32,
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
   * Base circular bordô com dois anéis dourados concêntricos sob a caixa (como no vídeo).
   */
  buildPedestal() {
    const baseGroup = new THREE.Group();
    baseGroup.position.set(0, -this.BOX_H / 2 - 2.4, 0);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(64, 66, 4.4, 64),
      this.burgundyMat
    );
    disc.receiveShadow = true;
    baseGroup.add(disc);
    this.interactiveMeshes.push(disc);

    // Borda metálica dourada lateral
    const rimBand = new THREE.Mesh(
      new THREE.CylinderGeometry(64.4, 66.3, 1.4, 64, 1, true),
      this.goldBrightMat
    );
    rimBand.position.y = 1.4;
    baseGroup.add(rimBand);

    // Anel dourado externo no topo do disco
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(58.5, 61.5, 64),
      new THREE.MeshBasicMaterial({ color: 0xf7d768, side: THREE.DoubleSide })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 2.28;
    baseGroup.add(outerRing);

    // Anel dourado interno no topo do disco
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(53.5, 55.2, 64),
      new THREE.MeshBasicMaterial({ color: 0xe6be46, side: THREE.DoubleSide })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 2.28;
    baseGroup.add(innerRing);

    this.group.add(baseGroup);
  }

  buildBox() {
    this.boxBody = new THREE.Group();

    // Corpo bordô principal
    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W, this.BOX_H, this.BOX_D),
      this.burgundyMat
    );
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.boxBody.add(bodyMesh);
    this.interactiveMeshes.push(bodyMesh);

    // Fitas verticais douradas cruzando os 4 lados
    const ribV1 = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, this.BOX_H + 0.4, this.BOX_D + 0.8),
      this.goldMat
    );
    const ribV2 = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 0.8, this.BOX_H + 0.4, 9.5),
      this.goldMat
    );
    this.boxBody.add(ribV1, ribV2);
    this.interactiveMeshes.push(ribV1, ribV2);

    // Friso dourado na borda superior e inferior do corpo da caixa
    const topCollar = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 1.4, 5.2, this.BOX_D + 1.4),
      this.goldBrightMat
    );
    topCollar.position.y = this.BOX_H / 2 - 2.6;
    this.boxBody.add(topCollar);
    this.interactiveMeshes.push(topCollar);

    const bottomTrim = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 1.2, 2.2, this.BOX_D + 1.2),
      this.goldMat
    );
    bottomTrim.position.y = -this.BOX_H / 2 + 1.1;
    this.boxBody.add(bottomTrim);

    // Interior dourado luminoso
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W - 4.5, this.BOX_H - 2, this.BOX_D - 4.5),
      this.innerGoldMat
    );
    inner.position.y = 1.2;
    this.boxBody.add(inner);

    // Luz interna quente que brilha ao abrir o presente
    this.innerGlowLight = new THREE.PointLight(0xffcf6e, 0.2, 95, 1.4);
    this.innerGlowLight.position.set(0, 14, 0);
    this.boxBody.add(this.innerGlowLight);

    // Corações 3D nas 4 faces (2 colunas de 3 corações por face, igual ao vídeo)
    const leftMats = [this.goldBrightMat, this.heartPinkMat, this.heartCreamMat];
    const rightMats = [this.heartPinkMat, this.heartCreamMat, this.goldBrightMat];
    const yRows = [9.5, -2.5, -14.5];
    const xCols = [-18.5, 18.5];

    const faces = [
      { pos: [0, 0, this.BOX_D / 2 + 0.45], rotY: 0 },
      { pos: [0, 0, -this.BOX_D / 2 - 0.45], rotY: Math.PI },
      { pos: [this.BOX_W / 2 + 0.45, 0, 0], rotY: Math.PI / 2 },
      { pos: [-this.BOX_W / 2 - 0.45, 0, 0], rotY: -Math.PI / 2 }
    ];

    faces.forEach((face) => {
      const faceGroup = new THREE.Group();
      faceGroup.position.set(...face.pos);
      faceGroup.rotation.y = face.rotY;

      xCols.forEach((hx, colIdx) => {
        yRows.forEach((hy, rowIdx) => {
          const mat = colIdx === 0 ? leftMats[rowIdx] : rightMats[rowIdx];
          const heart = new THREE.Mesh(this.heartGeo, mat);
          heart.scale.set(3.2, 3.2, 2.4);
          heart.position.set(hx, hy, 0);
          faceGroup.add(heart);
          this.interactiveMeshes.push(heart);
        });
      });

      this.boxBody.add(faceGroup);
    });

    // Etiqueta frontal na fita dourada: "Nessinha, eu te amo" (levemente mais para baixo)
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = 'rgba(255, 250, 242, 0.98)';
    if (ctx.roundRect) {
      ctx.roundRect(22, 46, 468, 164, 24);
      ctx.fill();
    } else {
      ctx.fillRect(22, 46, 468, 164);
    }

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 7;
    if (ctx.roundRect) {
      ctx.roundRect(22, 46, 468, 164, 24);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(126, 17, 43, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.roundRect(34, 58, 444, 140, 16);
      ctx.stroke();
    }

    ctx.fillStyle = '#c41e3a';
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
    tagPlane.position.set(0, -1.5, this.BOX_D / 2 + 0.9);
    this.boxBody.add(tagPlane);
    this.interactiveMeshes.push(tagPlane);

    this.group.add(this.boxBody);
  }

  buildLid() {
    this.lidGroup = new THREE.Group();
    this.lidGroup.position.set(0, this.BOX_H / 2, -this.BOX_D / 2);

    // Corpo bordô da tampa
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 4.5, 8.5, this.BOX_D + 4.5),
      this.burgundyMat
    );
    lidMesh.position.set(0, 4.25, this.BOX_D / 2);
    lidMesh.castShadow = true;
    this.lidGroup.add(lidMesh);
    this.interactiveMeshes.push(lidMesh);

    // Borda inferior dourada da tampa
    const lidGoldRim = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 5.2, 3.0, this.BOX_D + 5.2),
      this.goldBrightMat
    );
    lidGoldRim.position.set(0, 1.5, this.BOX_D / 2);
    this.lidGroup.add(lidGoldRim);
    this.interactiveMeshes.push(lidGoldRim);

    // Fitas douradas cruzadas sobre a tampa
    const lidRibV = new THREE.Mesh(
      new THREE.BoxGeometry(10, 9.2, this.BOX_D + 5.5),
      this.goldBrightMat
    );
    lidRibV.position.set(0, 4.4, this.BOX_D / 2);
    const lidRibH = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 5.5, 9.2, 10),
      this.goldBrightMat
    );
    lidRibH.position.set(0, 4.4, this.BOX_D / 2);
    this.lidGroup.add(lidRibV, lidRibH);
    this.interactiveMeshes.push(lidRibV, lidRibH);

    // Laço dourado volumoso no topo da tampa (4 alças + nó central + 2 pontas)
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 11.5, this.BOX_D / 2);

    const loopGeo = new THREE.TorusGeometry(7.5, 3.1, 12, 24);
    const loopConfigs = [
      { x: -6.8, z: 0.8, ry: Math.PI / 2 - 0.22, rz: 0.38 },
      { x: 6.8, z: 0.8, ry: Math.PI / 2 + 0.22, rz: -0.38 },
      { x: -5.4, z: -2.2, ry: Math.PI / 2 + 0.35, rz: 0.55 },
      { x: 5.4, z: -2.2, ry: Math.PI / 2 - 0.35, rz: -0.55 }
    ];

    loopConfigs.forEach((cfg) => {
      const lp = new THREE.Mesh(loopGeo, this.goldBrightMat);
      lp.position.set(cfg.x, 0, cfg.z);
      lp.rotation.y = cfg.ry;
      lp.rotation.z = cfg.rz;
      lp.scale.set(1.0, 0.88, 0.72);
      bowGroup.add(lp);
      this.interactiveMeshes.push(lp);
    });

    const knot = new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 16), this.goldBrightMat);
    knot.scale.set(1.15, 0.9, 1.0);
    bowGroup.add(knot);
    this.interactiveMeshes.push(knot);

    const tailGeo = new THREE.BoxGeometry(4.6, 13, 1.6);
    const tailL = new THREE.Mesh(tailGeo, this.goldMat);
    tailL.position.set(-6.5, -5.5, 4.5);
    tailL.rotation.set(0.35, 0.2, 0.42);

    const tailR = new THREE.Mesh(tailGeo, this.goldMat);
    tailR.position.set(6.5, -5.5, 4.5);
    tailR.rotation.set(0.35, -0.2, -0.42);
    bowGroup.add(tailL, tailR);

    this.lidGroup.add(bowGroup);
    this.group.add(this.lidGroup);
  }

  buildClickBeacon() {
    // Anel luminoso pulsante ao redor da base indicando onde clicar
    const ringGeo = new THREE.RingGeometry(67, 71, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf7d768,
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
      color: 0xffe484,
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
    this.lidTarget = -2.18;
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.lidTarget = 0;
  }

  update(t, dt) {
    if (!this.isOpen) {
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

      if (this.innerGlowLight) {
        this.innerGlowLight.intensity += (0.2 - this.innerGlowLight.intensity) * 0.1;
      }
    } else {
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

      if (this.innerGlowLight) {
        const targetGlow = 2.4 + Math.sin(t * 2.6) * 0.35;
        this.innerGlowLight.intensity += (targetGlow - this.innerGlowLight.intensity) * 0.1;
      }
    }

    this.lidAngle += (this.lidTarget - this.lidAngle) * Math.min(1, dt * 3.2);
    this.lidGroup.rotation.x = this.lidAngle;
    // Ao abrir, a tampa recua levemente para trás para deixar o buquê livre
    const openRatio = Math.min(1, Math.abs(this.lidAngle) / 2.18);
    this.lidGroup.position.z = -this.BOX_D / 2 - openRatio * 4.5;
    this.lidGroup.position.y = this.BOX_H / 2 + openRatio * 2.5;
  }
}
