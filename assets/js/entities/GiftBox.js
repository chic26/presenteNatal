/**
 * GiftBox.js
 * Caixa de presente 3D interativa com tampa articulada, laço dourado,
 * etiqueta "Nessinha, eu te amo" e um anel luminoso pulsante no chão apontando
 * claramente onde o usuário deve clicar/tocar.
 */
export class GiftBox {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, -20, 42);

    this.BOX_W = 70;
    this.BOX_H = 45;
    this.BOX_D = 55;

    this.isOpen = false;
    this.isHovered = false;
    this.lidAngle = 0;
    this.lidTarget = 0;

    this.interactiveMeshes = [];
    this.buildBox();
    this.buildLid();
    this.buildClickBeacon();

    this.scene.add(this.group);
  }

  buildBox() {
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xc41e3a,
      roughness: 0.42,
      metalness: 0.15
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.72
    });

    this.boxBody = new THREE.Group();
    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W, this.BOX_H, this.BOX_D),
      redMat
    );
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.boxBody.add(bodyMesh);
    this.interactiveMeshes.push(bodyMesh);

    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(10, this.BOX_H + 0.5, this.BOX_D + 1), goldMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(this.BOX_W + 1, 10, this.BOX_D + 1), goldMat);
    this.boxBody.add(rib1, rib2);
    this.interactiveMeshes.push(rib1, rib2);

    // Interior verde-esmeralda
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W - 4, this.BOX_H - 2, this.BOX_D - 4),
      new THREE.MeshStandardMaterial({ color: 0x0d4a28, roughness: 0.7 })
    );
    inner.position.y = 1;
    this.boxBody.add(inner);

    // Etiqueta frontal romântica: "Nessinha, eu te amo"
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');

    ctx.fillStyle = 'rgba(255, 251, 244, 0.97)';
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
      ctx.strokeStyle = 'rgba(196, 30, 58, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.roundRect(34, 58, 444, 140, 16);
      ctx.stroke();
    }

    // Pequeno detalhe de coração dourado/carmim acima do nome
    ctx.fillStyle = '#c41e3a';
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', 256, 94);

    // Texto principal ajustado com nitidez
    ctx.fillStyle = '#3a1518';
    const labelText = 'Nessinha, eu te amo';
    let fontSize = 42;
    ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    while (ctx.measureText(labelText).width > 420 && fontSize > 26) {
      fontSize -= 2;
      ctx.font = `italic bold ${fontSize}px Georgia, "Playfair Display", serif`;
    }
    ctx.fillText(labelText, 256, 152);

    const tex = new THREE.CanvasTexture(labelCanvas);
    tex.anisotropy = 4;
    const tagPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 22),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    tagPlane.position.set(0, 8, this.BOX_D / 2 + 0.85);
    this.boxBody.add(tagPlane);

    this.group.add(this.boxBody);
  }

  buildLid() {
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xc41e3a,
      roughness: 0.42,
      metalness: 0.15
    });
    const goldBright = new THREE.MeshStandardMaterial({
      color: 0xf5d76e,
      roughness: 0.25,
      metalness: 0.75
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.7
    });

    this.lidGroup = new THREE.Group();
    this.lidGroup.position.set(0, this.BOX_H / 2, -this.BOX_D / 2);

    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.BOX_W + 6, 8, this.BOX_D + 6),
      redMat
    );
    lidMesh.position.set(0, 4, this.BOX_D / 2);
    lidMesh.castShadow = true;
    this.lidGroup.add(lidMesh);
    this.interactiveMeshes.push(lidMesh);

    const lidRibV = new THREE.Mesh(new THREE.BoxGeometry(11, 9, this.BOX_D + 7), goldBright);
    lidRibV.position.set(0, 4, this.BOX_D / 2);
    const lidRibH = new THREE.Mesh(new THREE.BoxGeometry(this.BOX_W + 7, 9, 11), goldBright);
    lidRibH.position.set(0, 4, this.BOX_D / 2);
    this.lidGroup.add(lidRibV, lidRibH);
    this.interactiveMeshes.push(lidRibV, lidRibH);

    // Laço dourado no topo
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 12, this.BOX_D / 2);
    const loopGeo = new THREE.TorusGeometry(8, 3.5, 8, 16);
    const loopL = new THREE.Mesh(loopGeo, goldBright);
    loopL.rotation.y = Math.PI / 2;
    loopL.rotation.z = 0.4;
    loopL.position.x = -7;

    const loopR = new THREE.Mesh(loopGeo, goldBright);
    loopR.rotation.y = Math.PI / 2;
    loopR.rotation.z = -0.4;
    loopR.position.x = 7;

    const knot = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 12), goldBright);
    bowGroup.add(loopL, loopR, knot);

    const tailGeo = new THREE.BoxGeometry(5, 14, 2);
    const tailL = new THREE.Mesh(tailGeo, goldMat);
    tailL.position.set(-6, -8, 0);
    tailL.rotation.z = 0.3;
    const tailR = new THREE.Mesh(tailGeo, goldMat);
    tailR.position.set(6, -8, 0);
    tailR.rotation.z = -0.3;
    bowGroup.add(tailL, tailR);

    this.lidGroup.add(bowGroup);
    this.group.add(this.lidGroup);
  }

  buildClickBeacon() {
    // Anel luminoso pulsante ao redor da caixa apontando onde clicar
    const ringGeo = new THREE.RingGeometry(46, 51, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf5d76e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.beaconRing = new THREE.Mesh(ringGeo, ringMat);
    this.beaconRing.rotation.x = -Math.PI / 2;
    this.beaconRing.position.set(0, -34, 0);
    this.group.add(this.beaconRing);

    // Seta/diamante dourado flutuando acima do laço indicando o clique
    const pointerGeo = new THREE.ConeGeometry(4.5, 10, 6);
    const pointerMat = new THREE.MeshBasicMaterial({
      color: 0xffe484,
      transparent: true,
      opacity: 0.92
    });
    this.pointerArrow = new THREE.Mesh(pointerGeo, pointerMat);
    this.pointerArrow.rotation.x = Math.PI; // Aponta para baixo, direto no presente!
    this.pointerArrow.position.set(0, 52, 0);
    this.group.add(this.pointerArrow);
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.lidTarget = -2.15;
  }

  update(t, dt) {
    if (!this.isOpen) {
      const hoverBoost = this.isHovered ? 1.04 : 1.0;
      this.group.scale.lerp(new THREE.Vector3(hoverBoost, hoverBoost, hoverBoost), 0.12);
      this.group.position.y = -20 + Math.sin(t * 1.3) * 3.8;
      this.group.rotation.y = Math.sin(t * 0.6) * 0.16;
      this.group.rotation.x = 0.12 + Math.sin(t * 0.8) * 0.04;

      // Animação do anel e da seta apontando onde clicar
      const ringPulse = 1 + Math.sin(t * 3.0) * 0.12;
      this.beaconRing.scale.set(ringPulse, ringPulse, 1);
      this.beaconRing.material.opacity = 0.45 + Math.sin(t * 3.0) * 0.3;

      this.pointerArrow.position.y = 52 + Math.sin(t * 4.0) * 4.5;
      this.pointerArrow.rotation.y = t * 2.2;
    } else {
      this.group.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      this.group.position.y += (-18 - this.group.position.y) * 0.06;
      this.group.rotation.y += (0 - this.group.rotation.y) * 0.06;
      this.group.rotation.x += (0.2 - this.group.rotation.x) * 0.06;

      // Esconde suavemente os indicadores de clique após abrir
      this.beaconRing.material.opacity *= 0.88;
      this.pointerArrow.material.opacity *= 0.85;
      if (this.pointerArrow.material.opacity < 0.02) {
        this.pointerArrow.visible = false;
        this.beaconRing.visible = false;
      }
    }

    this.lidAngle += (this.lidTarget - this.lidAngle) * Math.min(1, dt * 2.8);
    this.lidGroup.rotation.x = this.lidAngle;
  }
}
