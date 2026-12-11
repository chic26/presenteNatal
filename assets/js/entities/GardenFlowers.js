/**
 * GardenFlowers.js
 * Jardim floral natalino em 3D (Poinsétias vermelhas, Lírios brancos e Rosas douradas)
 * ao redor das árvores e do Presépio, além de permitir fazer novas flores 3D
 * desabrocharem onde o usuário clicar na neve.
 */
export class GardenFlowers {
  constructor(scene) {
    this.scene = scene;
    this.flowers = [];

    this.colors = [
      { petal: 0xd91e36, center: 0xffd700 }, // Poinsétia vermelha de Natal
      { petal: 0xfff8f0, center: 0xf5c842 }, // Lírio branco
      { petal: 0xf5b82e, center: 0xfff3b0 }  // Rosa dourada
    ];

    this.plantInitialGarden();
  }

  plantInitialGarden() {
    const spots = [
      [-82, -26, 0], [-72, -16, 1], [-94, -14, 2],
      [-36, -54, 1], [-24, -46, 0],
      [76, -24, 0],  [88, -14, 1],  [66, -12, 2],
      [-55, 22, 0],  [58, 25, 2]
    ];

    spots.forEach(([x, z, typeIdx], idx) => {
      this.spawnFlower(x, z, typeIdx, idx * 0.25);
    });
  }

  spawnFlower(x, z, typeIdx = Math.floor(Math.random() * 3), delay = 0) {
    const palette = this.colors[typeIdx % this.colors.length];
    const group = new THREE.Group();
    group.position.set(x, -55, z);

    // Folhas verdes na base
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x166e38, roughness: 0.75 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7.5, 5), leafMat);
      leaf.rotation.x = Math.PI / 2.3;
      leaf.rotation.z = a;
      leaf.position.set(Math.cos(a) * 3.2, 1.2, Math.sin(a) * 3.2);
      group.add(leaf);
    }

    // Pétalas da flor natalina
    const petalMat = new THREE.MeshStandardMaterial({
      color: palette.petal,
      emissive: palette.petal,
      emissiveIntensity: 0.14,
      roughness: 0.45,
      side: THREE.DoubleSide
    });

    const petals = [];
    const petalCount = 7;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(2.3, 8.2, 5), petalMat);
      petal.position.set(Math.cos(a) * 2.4, 3.2, Math.sin(a) * 2.4);
      petal.rotation.y = -a;
      petal.rotation.z = -1.05;
      group.add(petal);
      petals.push(petal);
    }

    // Miolo dourado brilhante
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 10, 10),
      new THREE.MeshBasicMaterial({ color: palette.center })
    );
    core.position.y = 3.5;
    group.add(core);

    group.scale.setScalar(0.01);
    this.scene.add(group);

    this.flowers.push({
      group,
      petals,
      age: -delay,
      phase: Math.random() * Math.PI * 2
    });
  }

  update(t, dt) {
    for (let i = 0; i < this.flowers.length; i++) {
      const f = this.flowers[i];
      f.age += dt;
      if (f.age <= 0) continue;

      const bloom = Math.min(1, f.age / 1.4);
      const eased = bloom * bloom * (3 - 2 * bloom);
      f.group.scale.setScalar(0.01 + eased * 1.15);
      f.group.rotation.y = Math.sin(t * 0.9 + f.phase) * 0.12;
    }
  }
}
