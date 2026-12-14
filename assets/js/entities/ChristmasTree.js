/**
 * ChristmasTree.js
 * Árvore de Natal 3D realista (Abeto Nordmann / Pinheiro Natural):
 * - Tronco orgânico afilado com raízes aparentes na neve e textura procedural de casca;
 * - Galhos principais lenhosos radiando em verticilos irregulares com caimento natural;
 * - Milhares de ramos de agulhas de pinheiro (InstancedMesh 3D) com degradê botânico
 *   (verde-floresta profundo no miolo, pinho natural nos ramos e pontas levemente nevadas);
 * - Micro-luzes de fada (fairy lights) quentes embutidas dentro e fora da folhagem;
 * - Bolas natalinas metálicas/espelhadas com suporte dourado e estrela 3D de 5 pontas no topo.
 */
export class ChristmasTree {
  constructor(scene, x, z, scale = 1.0) {
    this.scene = scene;
    this.scale = scale;
    this.phase = Math.random() * Math.PI * 2;
    this.groundY = -55;

    this.group = new THREE.Group();
    this.group.position.set(x, this.groundY, z);

    this.bulbs = [];
    this.ornaments = [];

    this.ensureSharedResources();
    this.buildTree();
    this.scene.add(this.group);
  }

  /**
   * Cria texturas procedurais e geometrias compartilhadas entre todas as árvores
   * para alto realismo visual e desempenho leve em WebGL (desktop e mobile).
   */
  ensureSharedResources() {
    if (ChristmasTree._shared) return;

    // 1. Textura procedural de casca de pinheiro (difusa + relevo)
    const barkCanvas = document.createElement('canvas');
    barkCanvas.width = 256;
    barkCanvas.height = 256;
    const bctx = barkCanvas.getContext('2d');
    bctx.fillStyle = '#3b2414';
    bctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 420; i++) {
      const rx = Math.random() * 256;
      const ry = Math.random() * 256;
      const rw = 2 + Math.random() * 5;
      const rh = 18 + Math.random() * 48;
      bctx.fillStyle = i % 3 === 0 ? '#241409' : (i % 2 === 0 ? '#4d311d' : '#5c3c24');
      bctx.fillRect(rx, ry, rw, rh);
    }
    const barkTex = new THREE.CanvasTexture(barkCanvas);
    barkTex.wrapS = THREE.RepeatWrapping;
    barkTex.wrapT = THREE.RepeatWrapping;
    barkTex.repeat.set(2, 5);

    const barkMat = new THREE.MeshStandardMaterial({
      map: barkTex,
      bumpMap: barkTex,
      bumpScale: 0.45,
      color: 0x6e4a30,
      roughness: 0.92,
      metalness: 0.02
    });

    // 2. Textura procedural de ramo de agulhas de pinheiro (fronde botânica com alpha)
    const frondCanvas = document.createElement('canvas');
    frondCanvas.width = 256;
    frondCanvas.height = 256;
    const fctx = frondCanvas.getContext('2d');
    fctx.clearRect(0, 0, 256, 256);

    // Haste central lenhosa do raminho
    fctx.strokeStyle = '#3d2817';
    fctx.lineWidth = 4;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(128, 250);
    fctx.quadraticCurveTo(126, 130, 128, 12);
    fctx.stroke();

    // Centenas de agulhas finas em V ao longo do ramo (central e sub-ramos laterais)
    const drawNeedleFan = (ox, oy, length, angle, spread, count) => {
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const curX = ox + Math.sin(angle) * length * t;
        const curY = oy - Math.cos(angle) * length * t;
        const taper = Math.sin(Math.PI * (0.12 + 0.84 * t));
        const needleLen = (14 + taper * 34) * (length / 220);

        for (const side of [-1, 1]) {
          const jitter = ((i * 19 + (side > 0 ? 7 : 3)) % 11) * 0.025;
          const nAng = angle + side * (spread + jitter - 0.14 * t);
          const ex = curX + Math.sin(nAng) * needleLen;
          const ey = curY - Math.cos(nAng) * needleLen;

          const grad = fctx.createLinearGradient(curX, curY, ex, ey);
          grad.addColorStop(0, '#133d20');
          grad.addColorStop(0.55, '#236335');
          grad.addColorStop(1, '#37824b');

          fctx.strokeStyle = grad;
          fctx.lineWidth = 2.1;
          fctx.beginPath();
          fctx.moveTo(curX, curY);
          fctx.lineTo(ex, ey);
          fctx.stroke();
        }
      }
    };

    // Ramo principal + ramificações laterais em espinha de peixe
    drawNeedleFan(128, 246, 232, 0.0, 0.62, 68);
    drawNeedleFan(128, 205, 118, -0.56, 0.56, 34);
    drawNeedleFan(128, 195, 118, 0.56, 0.56, 34);
    drawNeedleFan(128, 148, 102, -0.50, 0.52, 30);
    drawNeedleFan(128, 138, 102, 0.50, 0.52, 30);
    drawNeedleFan(128, 92, 76, -0.44, 0.48, 22);
    drawNeedleFan(128, 84, 76, 0.44, 0.48, 22);

    const frondTex = new THREE.CanvasTexture(frondCanvas);
    frondTex.anisotropy = 4;

    // 3. Geometria 3D volumétrica de tufo de folhagem (3 planos cruzados e arqueados em 3D)
    // Garante volume real de qualquer ângulo da câmera sem parecer plano nem cone rígido.
    const build3DNeedleTuftGeometry = () => {
      const positions = [];
      const normals = [];
      const uvs = [];
      const indices = [];

      const planes = [
        { roll: 0.0, pitch: 0.0, yOff: 0.0, wScale: 1.0 },
        { roll: 0.58, pitch: 0.08, yOff: 0.04, wScale: 0.92 },
        { roll: -0.58, pitch: 0.08, yOff: 0.04, wScale: 0.92 }
      ];

      const segsL = 5;
      const segsW = 2;
      let vertOffset = 0;

      for (const pl of planes) {
        const cosR = Math.cos(pl.roll);
        const sinR = Math.sin(pl.roll);

        for (let il = 0; il <= segsL; il++) {
          const v = il / segsL; // 0 = base presa ao galho, 1 = ponta do ramo
          // Curvatura natural: cai suavemente no meio e arrebitada levemente na ponta
          const droop = -0.16 * Math.sin(Math.PI * v) + 0.09 * v * v + pl.pitch * v;

          for (let iw = 0; iw <= segsW; iw++) {
            const u = iw / segsW;
            const localX = (u - 0.5) * 1.15 * pl.wScale;
            const localY = droop + Math.abs(u - 0.5) * 0.12;
            const localZ = v;

            const rx = localX * cosR - localY * sinR;
            const ry = localX * sinR + localY * cosR + pl.yOff;

            positions.push(rx, ry, localZ);
            normals.push(-sinR * 0.35, cosR * 0.92, 0.15);
            uvs.push(u, v);
          }
        }

        for (let il = 0; il < segsL; il++) {
          for (let iw = 0; iw < segsW; iw++) {
            const a = vertOffset + il * (segsW + 1) + iw;
            const b = a + segsW + 1;
            indices.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
        vertOffset += (segsL + 1) * (segsW + 1);
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return geo;
    };

    const tuftGeo = build3DNeedleTuftGeometry();
    const foliageMat = new THREE.MeshStandardMaterial({
      map: frondTex,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.76,
      metalness: 0.03
    });

    // 4. Sprite radial suave para micro-luzes de Natal
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gctx = glowCanvas.getContext('2d');
    const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255, 252, 235, 1.0)');
    grad.addColorStop(0.32, 'rgba(255, 224, 140, 0.85)');
    grad.addColorStop(0.70, 'rgba(255, 195, 90, 0.25)');
    grad.addColorStop(1.0, 'rgba(255, 195, 90, 0.0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 64, 64);
    const lightGlowTex = new THREE.CanvasTexture(glowCanvas);

    // 5. Geometria da Estrela de 5 pontas chanfrada
    const starShape = new THREE.Shape();
    const outerR = 1.0;
    const innerR = 0.42;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(sx, sy);
      else starShape.lineTo(sx, sy);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08
    });
    starGeo.center();

    ChristmasTree._shared = {
      barkMat,
      tuftGeo,
      foliageMat,
      lightGlowTex,
      starGeo,
      baubleGeo: new THREE.SphereGeometry(1, 14, 12),
      capGeo: new THREE.CylinderGeometry(0.28, 0.32, 0.32, 8),
      baubleMats: [
        new THREE.MeshPhysicalMaterial({
          color: 0xb8142c,
          emissive: 0x33040b,
          emissiveIntensity: 0.2,
          roughness: 0.16,
          metalness: 0.45,
          clearcoat: 1.0,
          clearcoatRoughness: 0.1
        }),
        new THREE.MeshPhysicalMaterial({
          color: 0xe6be53,
          emissive: 0x3d2e06,
          emissiveIntensity: 0.2,
          roughness: 0.18,
          metalness: 0.85,
          clearcoat: 0.9
        }),
        new THREE.MeshPhysicalMaterial({
          color: 0xf5efe6,
          emissive: 0x2e2a24,
          emissiveIntensity: 0.15,
          roughness: 0.2,
          metalness: 0.25,
          clearcoat: 1.0
        })
      ],
      capMat: new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.85,
        roughness: 0.25
      }),
      starMat: new THREE.MeshStandardMaterial({
        color: 0xfff0a6,
        emissive: 0xffcb42,
        emissiveIntensity: 0.95,
        roughness: 0.18,
        metalness: 0.44
      })
    };
  }

  /**
   * Gerador pseudo-aleatório determinístico por árvore para variação natural
   * entre as árvores da cena sem deformações exageradas.
   */
  seededRandom(seed) {
    let s = Math.sin(seed * 12.9898 + this.phase * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  buildTree() {
    const s = this.scale;
    const shared = ChristmasTree._shared;
    const treeHeight = 92 * s;
    const maxBaseRadius = 29 * s;

    // 1. Pequeno monte de neve natural na base da árvore
    const snowBase = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5 * s, 16 * s, 3.2 * s, 20),
      new THREE.MeshStandardMaterial({ color: 0xeaf4fc, roughness: 0.88 })
    );
    snowBase.position.y = 1.2 * s;
    snowBase.receiveShadow = true;
    this.group.add(snowBase);

    // 2. Tronco afilado orgânico (LatheGeometry com curvatura sutil e casca real)
    const trunkPts = [];
    const trunkSteps = 16;
    for (let i = 0; i <= trunkSteps; i++) {
      const t = i / trunkSteps;
      const flare = t < 0.14 ? Math.pow((0.14 - t) / 0.14, 1.8) * 2.4 * s : 0;
      const r = (3.1 * (1 - t * 0.84) + 0.35) * s + flare;
      trunkPts.push(new THREE.Vector2(r, t * (treeHeight * 0.97)));
    }
    const trunkGeo = new THREE.LatheGeometry(trunkPts, 14);
    // Leve sinuosidade natural no tronco
    const tPos = trunkGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const y = tPos.getY(i);
      const frac = y / treeHeight;
      tPos.setX(i, tPos.getX(i) + Math.sin(frac * Math.PI * 1.6) * 0.65 * s);
      tPos.setZ(i, tPos.getZ(i) + Math.cos(frac * Math.PI * 1.3) * 0.45 * s);
    }
    trunkGeo.computeVertexNormals();

    const trunkMesh = new THREE.Mesh(trunkGeo, shared.barkMat);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    this.group.add(trunkMesh);

    // Raízes aparentes entrando na neve na base do tronco
    for (let r = 0; r < 5; r++) {
      const rAng = (r / 5) * Math.PI * 2 + this.phase * 0.4;
      const rootGeo = new THREE.CylinderGeometry(0.65 * s, 1.45 * s, 7.5 * s, 7);
      const root = new THREE.Mesh(rootGeo, shared.barkMat);
      root.position.set(
        Math.cos(rAng) * 3.8 * s,
        2.1 * s,
        Math.sin(rAng) * 3.8 * s
      );
      root.rotation.set(
        Math.sin(rAng) * 1.15,
        0,
        -Math.cos(rAng) * 1.15
      );
      this.group.add(root);
    }

    // 3. Estrutura de galhos principais + milhares de tufos de agulhas de pinheiro (InstancedMesh)
    const tuftTransforms = [];
    const tuftColors = [];
    const lightAnchors = [];
    const baubleAnchors = [];

    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();

    // Galhos principais lenhosos (visíveis entre os espaços da folhagem)
    const woodBranchPositions = [];

    const whorls = 19; // 19 níveis irregulares de galhos da base até o topo
    let seedCounter = 1;
    const nextRand = () => this.seededRandom(seedCounter++);

    for (let w = 0; w < whorls; w++) {
      const hFrac = w / (whorls - 1); // 0 = saia inferior, 1 = ponta superior
      const whorlY = (11 + hFrac * 78) * s;

      // Perfil natural de um Abeto Nordmann: base ampla, leve cintura orgânica e ápice cônico fino
      const profile = Math.pow(1 - hFrac, 0.84) * (1 + 0.10 * Math.sin(hFrac * Math.PI * 3.0));
      const whorlMaxR = Math.max(2.4 * s, maxBaseRadius * profile);

      // Quantidade de galhos principais neste verticilo
      const branchCount = Math.max(4, Math.round(11 * (1 - hFrac * 0.62) + (w % 2)));

      for (let b = 0; b < branchCount; b++) {
        const baseAngle = (b / branchCount) * Math.PI * 2 + w * 0.68 + (nextRand() - 0.5) * 0.28;
        const lengthJitter = 0.84 + nextRand() * 0.30;
        const branchLen = whorlMaxR * lengthJitter;

        // Inclinação do galho: galhos inferiores pendem para baixo, superiores apontam para cima
        const droopAngle = THREE.MathUtils.lerp(0.28, -0.48, Math.pow(hFrac, 0.9)) + (nextRand() - 0.5) * 0.08;

        const dirX = Math.cos(baseAngle);
        const dirZ = Math.sin(baseAngle);

        // Posição inicial no tronco (acompanhando a leve sinuosidade do tronco)
        const trunkOffsetX = Math.sin(hFrac * Math.PI * 1.6) * 0.65 * s;
        const trunkOffsetZ = Math.cos(hFrac * Math.PI * 1.3) * 0.45 * s;
        const startPos = new THREE.Vector3(trunkOffsetX, whorlY, trunkOffsetZ);

        // Registra galho lenhoso interno
        if (branchLen > 5.0 * s) {
          woodBranchPositions.push({
            start: startPos.clone(),
            dirX,
            dirZ,
            len: branchLen * 0.78,
            droop: droopAngle,
            thickness: (0.72 * (1 - hFrac * 0.65)) * s
          });
        }

        // Ao longo de cada galho principal, distribui sub-ramos e tufos de agulhas de pinheiro
        const segmentsAlongBranch = Math.max(3, Math.round((branchLen / (4.3 * s))));
        for (let seg = 0; seg <= segmentsAlongBranch; seg++) {
          const tSeg = seg / segmentsAlongBranch; // 0 = perto do tronco, 1 = ponta do galho
          const dist = (1.6 * s) + tSeg * branchLen;

          // Curva catenária do galho: desce sob o peso das agulhas e sobe levemente na extremidade
          const curveY = -Math.sin(tSeg * Math.PI * 0.85) * branchLen * 0.14 * (1 - hFrac * 0.55)
            + Math.pow(tSeg, 2.4) * branchLen * 0.07;

          const bx = startPos.x + dirX * dist;
          const by = startPos.y - Math.sin(droopAngle) * dist + curveY;
          const bz = startPos.z + dirZ * dist;

          // Em cada ponto do galho: tufo central + sub-ramos laterais esquerdo e direito
          const subBranches = tSeg > 0.15 ? [-0.52, 0.0, 0.52] : [0.0];
          for (const subYaw of subBranches) {
            if (subYaw !== 0 && tSeg > 0.88) continue;

            const yaw = baseAngle + subYaw + (nextRand() - 0.5) * 0.18;
            const pitch = droopAngle * 0.75 - 0.14 * tSeg + (nextRand() - 0.5) * 0.14;
            const roll = (nextRand() - 0.5) * 0.55;

            const tuftLen = (5.4 + (1 - hFrac) * 4.4) * (0.68 + 0.45 * (1 - tSeg * 0.35)) * s;
            const tuftWidth = tuftLen * (0.78 + nextRand() * 0.25);

            dummy.position.set(bx, by, bz);
            dummy.rotation.set(pitch, -yaw + Math.PI / 2, roll, 'YXZ');
            dummy.scale.set(tuftWidth, tuftWidth * 0.85, tuftLen);
            dummy.updateMatrix();
            tuftTransforms.push(dummy.matrix.clone());

            // Degradê botânico realista por instância:
            // - Interior (tSeg próximo de 0): verde-pinho escuro sombreado
            // - Meio: verde-abeto rico e natural
            // - Pontas externas superiores: toque sutil de neve / geada invernal
            const isOuterTip = tSeg > 0.72 && subYaw === 0;
            const snowKiss = isOuterTip && nextRand() > 0.42;
            if (snowKiss) {
              colorTmp.setRGB(
                0.68 + nextRand() * 0.22,
                0.82 + nextRand() * 0.15,
                0.86 + nextRand() * 0.12
              );
            } else {
              const shade = 0.58 + tSeg * 0.48 + (nextRand() - 0.5) * 0.16;
              colorTmp.setRGB(
                0.42 * shade,
                0.78 * shade,
                0.50 * shade
              );
            }
            tuftColors.push(colorTmp.r, colorTmp.g, colorTmp.b);
          }

          // Âncoras de micro-luzes de fada (internas e externas)
          if (seg > 0 && (seg + w + b) % 2 === 0 && nextRand() > 0.32) {
            lightAnchors.push({
              x: bx + (nextRand() - 0.5) * 1.4 * s,
              y: by + (0.4 + nextRand() * 0.9) * s,
              z: bz + (nextRand() - 0.5) * 1.4 * s,
              isInner: tSeg < 0.55
            });
          }

          // Âncoras de bolas natalinas penduradas sob os galhos externos
          if (tSeg > 0.65 && tSeg < 0.95 && hFrac < 0.84 && (b + w) % 3 === 0 && seg === segmentsAlongBranch - 1) {
            baubleAnchors.push({
              x: bx,
              y: by - 1.4 * s,
              z: bz,
              colorIdx: (b + w) % shared.baubleMats.length
            });
          }
        }
      }
    }

    // Broto apical (ponteira natural no topo da árvore)
    for (let top = 0; top < 10; top++) {
      const a = (top / 10) * Math.PI * 2;
      const topY = (85 + (top % 3) * 2.2) * s;
      dummy.position.set(Math.cos(a) * 0.6 * s, topY, Math.sin(a) * 0.6 * s);
      dummy.rotation.set(-1.18, -a + Math.PI / 2, 0, 'YXZ');
      dummy.scale.set(3.4 * s, 3.4 * s, 6.2 * s);
      dummy.updateMatrix();
      tuftTransforms.push(dummy.matrix.clone());
      tuftColors.push(0.55, 0.86, 0.62);
    }

    // InstancedMesh para os galhos lenhosos internos
    if (woodBranchPositions.length > 0) {
      const branchCylGeo = new THREE.CylinderGeometry(0.35, 1.0, 1, 6);
      branchCylGeo.translate(0, 0.5, 0);
      branchCylGeo.rotateX(Math.PI / 2);

      const woodInst = new THREE.InstancedMesh(branchCylGeo, shared.barkMat, woodBranchPositions.length);
      for (let i = 0; i < woodBranchPositions.length; i++) {
        const wb = woodBranchPositions[i];
        const yaw = Math.atan2(wb.dirZ, wb.dirX);
        dummy.position.copy(wb.start);
        dummy.rotation.set(wb.droop, -yaw + Math.PI / 2, 0, 'YXZ');
        dummy.scale.set(wb.thickness, wb.thickness, wb.len);
        dummy.updateMatrix();
        woodInst.setMatrixAt(i, dummy.matrix);
      }
      woodInst.instanceMatrix.needsUpdate = true;
      this.group.add(woodInst);
    }

    // InstancedMesh único para toda a folhagem de agulhas de pinheiro
    const foliageInst = new THREE.InstancedMesh(
      shared.tuftGeo,
      shared.foliageMat,
      tuftTransforms.length
    );
    foliageInst.castShadow = true;
    foliageInst.receiveShadow = true;

    for (let i = 0; i < tuftTransforms.length; i++) {
      foliageInst.setMatrixAt(i, tuftTransforms[i]);
      colorTmp.setRGB(tuftColors[i * 3], tuftColors[i * 3 + 1], tuftColors[i * 3 + 2]);
      foliageInst.setColorAt(i, colorTmp);
    }
    foliageInst.instanceMatrix.needsUpdate = true;
    if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
    this.group.add(foliageInst);

    // 4. Micro-luzes de fada (fairy lights) cálidas entrelaçadas nos galhos
    const warmPalette = [0xffe49e, 0xffd166, 0xfff3d1, 0xffb74d];
    const maxLights = Math.min(lightAnchors.length, 95);
    for (let i = 0; i < maxLights; i++) {
      const idx = Math.floor((i / maxLights) * lightAnchors.length);
      const la = lightAnchors[idx];
      const tint = warmPalette[i % warmPalette.length];

      const spriteMat = new THREE.SpriteMaterial({
        map: shared.lightGlowTex,
        color: tint,
        transparent: true,
        opacity: la.isInner ? 0.85 : 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(la.x, la.y, la.z);
      const baseSize = (la.isInner ? 2.6 : 2.1) * s;
      sprite.scale.set(baseSize, baseSize, 1);
      this.group.add(sprite);

      this.bulbs.push({
        sprite,
        baseSize,
        speed: 1.8 + (i % 5) * 0.55,
        offset: i * 0.73
      });
    }

    // 5. Bolas natalinas espelhadas penduradas nos galhos
    for (let i = 0; i < baubleAnchors.length; i++) {
      const ba = baubleAnchors[i];
      const baubleGroup = new THREE.Group();
      baubleGroup.position.set(ba.x, ba.y, ba.z);

      const r = 1.25 * s;
      const sphere = new THREE.Mesh(shared.baubleGeo, shared.baubleMats[ba.colorIdx]);
      sphere.scale.setScalar(r);
      sphere.position.y = -r;
      baubleGroup.add(sphere);

      const cap = new THREE.Mesh(shared.capGeo, shared.capMat);
      cap.scale.setScalar(r);
      cap.position.y = -0.15 * r;
      baubleGroup.add(cap);

      this.group.add(baubleGroup);
      this.ornaments.push({
        group: baubleGroup,
        phase: i * 0.9
      });
    }

    // 6. Estrela dourada chanfrada de 5 pontas no ápice da árvore com brilho vivo
    this.starBaseScale = 3.5 * s;
    this.star = new THREE.Mesh(shared.starGeo, shared.starMat);
    this.star.scale.setScalar(this.starBaseScale);
    this.star.position.y = 93.5 * s;
    this.group.add(this.star);

    // Halo luminoso pulsante ao redor da estrelinha do topo
    this.starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.lightGlowTex,
        color: 0xffeb99,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.starHaloBaseSize = 18 * s;
    this.starHalo.scale.set(this.starHaloBaseSize, this.starHaloBaseSize, 1);
    this.starHalo.position.y = 93.5 * s;
    this.group.add(this.starHalo);

    // Cintilação estelar em GLSL (raios finos girando e pulsando como estrela viva)
    this.starFlareUniforms = {
      uTime: { value: 0 },
      uPhase: { value: this.phase },
      uSize: { value: 26 * s }
    };
    const starFlareMat = new THREE.ShaderMaterial({
      uniforms: this.starFlareUniforms,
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
        uniform float uPhase;
        void main() {
          vec2 p = vUv - 0.5;
          float r = length(p);
          float edge = 1.0 - smoothstep(0.28, 0.48, r);
          if (edge <= 0.0) discard;

          float a = uTime * 0.55 + uPhase;
          float ca = cos(a);
          float sa = sin(a);
          vec2 q = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);

          float crossMain = exp(-abs(q.y) * 95.0) * exp(-abs(q.x) * 7.2)
                          + exp(-abs(q.x) * 95.0) * exp(-abs(q.y) * 7.2);
          float diag = exp(-abs(p.y) * 120.0) * exp(-abs(p.x) * 11.5)
                     + exp(-abs(p.x) * 120.0) * exp(-abs(p.y) * 11.5);
          float core = exp(-r * r * 140.0) * 1.35;

          float twinkle = 0.68 + 0.45 * pow(max(0.0, sin(uTime * 4.2 + uPhase * 2.1)), 2.0);
          float alpha = clamp((core + crossMain * 0.9 + diag * 0.55) * edge * twinkle, 0.0, 1.0);
          vec3 col = mix(vec3(1.0, 0.84, 0.38), vec3(1.0, 0.99, 0.92), smoothstep(0.3, 1.2, core + crossMain));
          gl_FragColor = vec4(col * alpha * 1.35, alpha);
        }
      `
    });
    this.starFlare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), starFlareMat);
    this.starFlare.position.y = 93.5 * s;
    this.starFlare.frustumCulled = false;
    this.group.add(this.starFlare);
  }

  update(t) {
    // Balanço natural e suave da árvore ao vento noturno
    this.group.rotation.z = Math.sin(t * 0.75 + this.phase) * 0.014;
    this.group.rotation.x = Math.cos(t * 0.55 + this.phase) * 0.008;

    if (this.star) {
      const shimmer = 1.0 + 0.11 * Math.sin(t * 3.8 + this.phase);
      this.star.rotation.y = t * 1.25;
      this.star.scale.setScalar(this.starBaseScale * shimmer);
    }
    if (this.starHalo) {
      const hPulse = 0.85 + 0.34 * Math.sin(t * 4.4 + this.phase * 1.5);
      this.starHalo.scale.set(this.starHaloBaseSize * hPulse, this.starHaloBaseSize * hPulse, 1);
      this.starHalo.material.opacity = 0.62 + 0.36 * Math.abs(Math.sin(t * 3.4 + this.phase));
    }
    if (this.starFlareUniforms) {
      this.starFlareUniforms.uTime.value = t;
    }

    // Cintilar orgânico das micro-luzes de Natal
    for (let i = 0; i < this.bulbs.length; i++) {
      const b = this.bulbs[i];
      const pulse = 0.72 + 0.38 * Math.sin(t * b.speed + b.offset);
      b.sprite.scale.set(b.baseSize * pulse, b.baseSize * pulse, 1);
    }

    // Leve pêndulo das bolas natalinas
    for (let i = 0; i < this.ornaments.length; i++) {
      const o = this.ornaments[i];
      o.group.rotation.z = Math.sin(t * 1.3 + o.phase) * 0.045;
    }
  }
}
