/**
 * RoseBouquet.js
 * Buquê romântico 3D com 9 rosas paramétricas multicamadas que emergem
 * de dentro da caixa de presente e desabrocham pétala por pétala.
 */
export class RoseBouquet {
  constructor(parentGroup) {
    this.parentGroup = parentGroup;
    this.group = new THREE.Group();
    this.group.position.set(0, -19, 4);
    this.group.scale.set(0.96, 0.96, 0.96);

    this.flowerParts = [];
    this.petalParts = [];
    this.progress = 0;
    this.bloomElapsed = 0;

    this.initMaterials();
    this.petalGeo = this.createRosePetalGeometry();
    this.buildBouquet();

    this.parentGroup.add(this.group);
  }

  initMaterials() {
    this.stemMat = new THREE.MeshStandardMaterial({ color: 0x176b36, roughness: 0.7 });
    this.leafMat = new THREE.MeshPhysicalMaterial({ color: 0x167d3b, roughness: 0.42, clearcoat: 0.35 });
    this.leafLightMat = new THREE.MeshPhysicalMaterial({ color: 0x39a653, roughness: 0.4, clearcoat: 0.3 });

    this.roseMats = [
      new THREE.MeshPhysicalMaterial({ color: 0xffb8cf, emissive: 0x6b203c, emissiveIntensity: 0.04, roughness: 0.43, clearcoat: 0.42, clearcoatRoughness: 0.32, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0xff9fbe, emissive: 0x741d3e, emissiveIntensity: 0.045, roughness: 0.4, clearcoat: 0.48, clearcoatRoughness: 0.3, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0xf77fa8, emissive: 0x751b3d, emissiveIntensity: 0.05, roughness: 0.38, clearcoat: 0.52, clearcoatRoughness: 0.28, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0xe95f91, emissive: 0x64132f, emissiveIntensity: 0.055, roughness: 0.36, clearcoat: 0.56, clearcoatRoughness: 0.26, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0xffd4e2, emissive: 0x7b344d, emissiveIntensity: 0.03, roughness: 0.34, clearcoat: 0.58, clearcoatRoughness: 0.24, side: THREE.DoubleSide })
    ];
    this.roseCenterMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe0e9,
      emissive: 0x8a3b55,
      emissiveIntensity: 0.04,
      roughness: 0.36,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25
    });

    // Luzes dedicadas para realçar o brilho acetinado das rosas
    const mainLight = new THREE.PointLight(0xffa9c8, 1.65, 125, 1.35);
    mainLight.position.set(0, 28, 38);
    this.parentGroup.add(mainLight);

    const fillLight = new THREE.PointLight(0xffd0df, 0.85, 95, 1.5);
    fillLight.position.set(-25, 18, 25);
    this.parentGroup.add(fillLight);
  }

  createRosePetalGeometry() {
    const vertices = [];
    const indices = [];
    const rows = 12;
    const cols = 12;

    for (let r = 0; r <= rows; r++) {
      const t = r / rows;
      const halfWidth = Math.pow(Math.sin(Math.PI * t), 0.72) * (0.48 + 0.22 * t);
      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1;
        vertices.push(
          u * halfWidth,
          t,
          0.10 * (1 - u * u) * Math.sin(Math.PI * t) + 0.035 * t * t
        );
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

  addPetalRing(head, count, radius, y, width, height, depth, layer, variant, tilt) {
    const layerPalette = [[0, 1], [1, 2], [2, 3], [3, 4]];
    const shades = layerPalette[Math.min(layer, 3)];

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + layer * 0.19;
      const shadeIndex = shades[(i + variant) % shades.length];
      const petal = new THREE.Mesh(this.petalGeo, this.roseMats[shadeIndex]);

      const petalLength = height * 1.35;
      const openScale = new THREE.Vector3(width * 1.55, petalLength, depth * 0.72);
      const outward = radius + width * (0.28 + layer * 0.12);
      const openPosition = new THREE.Vector3(
        Math.cos(a) * outward,
        y - layer * height * 0.19 + Math.sin(i * 1.7 + layer) * 0.12,
        Math.sin(a) * outward
      );
      const openRotation = new THREE.Euler(
        -0.72 - layer * 0.16 + Math.sin(a) * 0.08,
        -a,
        tilt + Math.cos(a) * 0.10
      );

      petal.scale.set(width * 0.035, petalLength * 0.12, depth * 0.12);
      petal.position.set(0, -height * 0.16, 0);
      petal.rotation.set(0.05, -a, openRotation.z + 0.75);
      petal.castShadow = true;
      petal.receiveShadow = true;
      head.add(petal);

      this.petalParts.push({
        mesh: petal,
        openScale,
        openPosition,
        openRotation,
        delay: (3 - layer) * 0.34 + (i % 5) * 0.055
      });
    }
  }

  makeRose(x, z, height, size, variant) {
    const flower = new THREE.Group();
    flower.position.set(x, 0, z);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.0, height, 9), this.stemMat);
    stem.position.y = height / 2;
    flower.add(stem);

    for (let j = 0; j < 3; j++) {
      const side = j === 1 ? 1 : -1;
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(1, 16, 12),
        j === 1 ? this.leafLightMat : this.leafMat
      );
      leaf.scale.set(3.5, 0.72, 1.35);
      leaf.position.set(
        side * (2.2 + (j === 2 ? 1.2 : 0)),
        height * (0.34 + j * 0.13),
        j === 2 ? -1.2 : 0.8
      );
      leaf.rotation.z = side * (j === 2 ? 0.58 : 0.38);
      leaf.rotation.y = side * 0.28;
      flower.add(leaf);
    }

    const head = new THREE.Group();
    head.position.y = height + 1.5;

    const base = new THREE.Mesh(
      new THREE.SphereGeometry(size * 0.48, 20, 16),
      this.roseMats[(variant + 1) % this.roseMats.length]
    );
    base.scale.set(1.0, 0.82, 0.9);
    base.position.y = size * 0.05;
    head.add(base);

    this.addPetalRing(head, 18, size * 0.34, -size * 0.02, size * 0.43, size * 0.55, size * 0.24, 0, variant, 0.22);
    this.addPetalRing(head, 16, size * 0.25, size * 0.12, size * 0.39, size * 0.50, size * 0.23, 1, variant + 1, 0.08);
    this.addPetalRing(head, 13, size * 0.15, size * 0.25, size * 0.32, size * 0.43, size * 0.21, 2, variant + 2, -0.12);
    this.addPetalRing(head, 9, size * 0.075, size * 0.34, size * 0.24, size * 0.34, size * 0.18, 3, variant + 3, -0.25);

    for (let i = 0; i < 5; i++) {
      const a = i * 2.4;
      const inner = new THREE.Mesh(this.petalGeo, this.roseCenterMat);
      inner.scale.set(size * 0.16, size * 0.25, size * 0.13);
      inner.position.set(Math.cos(a) * size * 0.055, size * (0.38 + i * 0.025), Math.sin(a) * size * 0.055);
      inner.rotation.y = -a;
      inner.rotation.z = -0.18;
      head.add(inner);
    }

    flower.add(head);
    this.group.add(flower);
    this.flowerParts.push({ flower, head, phase: Math.random() * Math.PI * 2 });
  }

  buildBouquet() {
    this.makeRose(-19, 1, 31, 8.2, 0);
    this.makeRose(-11, -5, 38, 8.8, 1);
    this.makeRose(0, 2, 43, 9.4, 2);
    this.makeRose(11, -4, 38, 8.8, 3);
    this.makeRose(19, 2, 30, 8.0, 1);
    this.makeRose(-5, 9, 35, 8.4, 2);
    this.makeRose(7, 9, 34, 8.5, 0);
    this.makeRose(-22, 8, 27, 7.4, 3);
    this.makeRose(23, 8, 27, 7.4, 2);

    const budMat = this.roseMats[1];
    [[-25, 0, 27], [25, 0, 27], [-15, 12, 31], [16, 12, 31]].forEach(([x, z, h]) => {
      const budStem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, h, 8), this.stemMat);
      budStem.position.set(x, h / 2, z);
      this.group.add(budStem);

      const bud = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 12), budMat);
      bud.position.set(x, h + 1, z);
      bud.scale.set(1.05, 1.15, 0.95);
      this.group.add(bud);
    });

    for (let i = 0; i < 13; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const branchHeight = 23 + (i % 4) * 3;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, branchHeight, 7), this.stemMat);
      branch.position.set(side * (9 + (i % 5) * 3), 13 + (i % 3) * 1.5, (i - 6) * 2.0);
      branch.rotation.z = side * -0.3;
      this.group.add(branch);

      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(1, 14, 10),
        i % 2 ? this.leafMat : this.leafLightMat
      );
      leaf.scale.set(3.5, 0.7, 1.15);
      leaf.position.set(side * (17 + (i % 4) * 2), 22 + (i % 3) * 2, (i - 6) * 2.0);
      leaf.rotation.z = side * 0.38;
      leaf.rotation.y = side * 0.18;
      this.group.add(leaf);
    }
  }

  update(t, dt, isGiftOpen) {
    const target = isGiftOpen ? 1 : 0;
    this.progress += (target - this.progress) * Math.min(1, dt * 1.15);

    this.group.position.y = -19 + this.progress * 17;
    this.group.rotation.z = Math.sin(t * 1.35) * 0.055 * this.progress;
    this.group.rotation.x = Math.sin(t * 1.05) * 0.035 * this.progress;
    this.group.rotation.y = Math.sin(t * 0.8) * 0.045 * this.progress;

    if (isGiftOpen) this.bloomElapsed += dt;

    for (let i = 0; i < this.petalParts.length; i++) {
      const { mesh, openScale, openPosition, openRotation, delay } = this.petalParts[i];
      const raw = THREE.MathUtils.clamp((this.bloomElapsed - delay) / 1.75, 0, 1);
      const eased = raw * raw * (3 - 2 * raw);
      const open = eased * this.progress;
      const spread = 0.06 + open * 0.94;

      mesh.scale.set(
        openScale.x * (0.10 + open * 0.90),
        openScale.y * (0.12 + open * 0.88),
        openScale.z * (0.18 + open * 0.82)
      );
      mesh.position.set(
        openPosition.x * spread,
        THREE.MathUtils.lerp(-openScale.y * 0.10, openPosition.y, open),
        openPosition.z * spread
      );
      mesh.rotation.set(
        THREE.MathUtils.lerp(0.08, openRotation.x, open),
        openRotation.y,
        THREE.MathUtils.lerp(openRotation.z + 0.78, openRotation.z, open)
      );
    }

    for (let i = 0; i < this.flowerParts.length; i++) {
      const { flower, head, phase } = this.flowerParts[i];
      flower.rotation.z = Math.sin(t * 1.7 + phase) * 0.075 * this.progress;
      flower.rotation.x = Math.cos(t * 1.35 + phase) * 0.045 * this.progress;
      head.rotation.z = Math.sin(t * 2.1 + phase) * 0.11 * this.progress;
    }
  }
}
