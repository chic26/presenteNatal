/**
 * ChristmasTree.js
 * Árvore de Natal 3D em camadas com estrela dourada no topo e
 * guirlanda de luzes piscando com brilho aditivo (WebGL).
 */
export class ChristmasTree {
  constructor(scene, x, z, scale = 1.0) {
    this.scene = scene;
    this.scale = scale;
    this.phase = Math.random() * Math.PI * 2;

    this.group = new THREE.Group();
    this.group.position.set(x, 0, z);

    this.bulbs = [];
    this.buildTree();
    this.scene.add(this.group);
  }

  buildTree() {
    const s = this.scale;

    // Tronco
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6 * s, 3.8 * s, 15 * s, 8),
      new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.9 })
    );
    trunk.position.y = -48 + 7.5 * s;
    trunk.castShadow = true;
    this.group.add(trunk);

    // Camadas de pinheiro
    const pineMat = new THREE.MeshStandardMaterial({
      color: 0x145c32,
      roughness: 0.78
    });

    const bulbColors = [0xffd700, 0xff3b5c, 0x4deeea, 0xff9f1c, 0xffffff];
    const bulbGeo = new THREE.SphereGeometry(0.85 * s, 8, 8);

    for (let tier = 0; tier < 4; tier++) {
      const radius = (18 - tier * 3.4) * s;
      const height = 21 * s;
      const tierY = -35 + tier * 11 * s;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 10), pineMat);
      cone.position.y = tierY;
      cone.castShadow = true;
      this.group.add(cone);

      // Luzes decorativas ao redor de cada camada
      const lightsInTier = 7 - tier;
      for (let j = 0; j < lightsInTier; j++) {
        const angle = (j / lightsInTier) * Math.PI * 2 + tier * 0.7;
        const color = bulbColors[(j + tier) % bulbColors.length];
        const bulbMat = new THREE.MeshBasicMaterial({ color });
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);

        const r = radius * 0.88;
        bulb.position.set(
          Math.cos(angle) * r,
          tierY - height * 0.34,
          Math.sin(angle) * r
        );
        this.group.add(bulb);
        this.bulbs.push({
          mesh: bulb,
          baseScale: 1,
          speed: 2.2 + (j % 3) * 0.9,
          offset: angle + tier
        });
      }
    }

    // Estrela dourada no topo
    this.star = new THREE.Mesh(
      new THREE.OctahedronGeometry(3.8 * s, 0),
      new THREE.MeshBasicMaterial({ color: 0xffdf4d })
    );
    this.star.position.y = -35 + 44 * s;
    this.group.add(this.star);
  }

  update(t) {
    // Balanço suave ao vento
    this.group.rotation.z = Math.sin(t * 0.9 + this.phase) * 0.018;
    this.star.rotation.y = t * 1.4;

    // Piscar das luzes de Natal
    for (let i = 0; i < this.bulbs.length; i++) {
      const b = this.bulbs[i];
      const pulse = 0.75 + 0.45 * Math.sin(t * b.speed + b.offset);
      b.mesh.scale.setScalar(pulse);
    }
  }
}
