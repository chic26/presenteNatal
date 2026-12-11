/**
 * NativityScene.js
 * Cena 3D do Nascimento de Jesus Cristo (Presépio em WebGL):
 * Estrebaria rústica iluminada, Maria, José, a Manjedoura com o Menino Jesus
 * envolto em luz dourada e partículas ascendentes de paz.
 */
export class NativityScene {
  constructor(scene, position = new THREE.Vector3(-56, -55, -78)) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = 0.34;

    this.buildStable();
    this.buildHolyFamily();
    this.buildSacredParticles();
    this.scene.add(this.group);
  }

  buildStable() {
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x4a2c16,
      roughness: 0.9
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x6e4726,
      roughness: 0.85
    });
    const snowRoofMat = new THREE.MeshStandardMaterial({
      color: 0xeef6fc,
      roughness: 0.8
    });

    // Pilares de madeira da estrebaria
    const postPositions = [
      [-18, 15, -10], [18, 15, -10],
      [-18, 15, 10],  [18, 15, 10]
    ];
    postPositions.forEach(([x, y, z]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(2.4, 30, 2.4), woodMat);
      post.position.set(x, y, z);
      post.castShadow = true;
      this.group.add(post);
    });

    // Telhado em duas águas coberto por leve camada de neve
    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(24, 1.8, 25), roofMat);
    roofLeft.position.set(-10, 34, 0);
    roofLeft.rotation.z = 0.42;
    this.group.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(24, 1.8, 25), roofMat);
    roofRight.position.set(10, 34, 0);
    roofRight.rotation.z = -0.42;
    this.group.add(roofRight);

    const snowLeft = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.9, 25.4), snowRoofMat);
    snowLeft.position.set(-10, 35.1, 0);
    snowLeft.rotation.z = 0.42;
    this.group.add(snowLeft);

    const snowRight = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.9, 25.4), snowRoofMat);
    snowRight.position.set(10, 35.1, 0);
    snowRight.rotation.z = -0.42;
    this.group.add(snowRight);
  }

  buildHolyFamily() {
    // José (à esquerda, manto terroso e cajado)
    const joseph = new THREE.Group();
    const josephRobe = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.85 })
    );
    josephRobe.position.y = 8;
    const josephHead = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.7 })
    );
    josephHead.position.y = 17.5;
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 21, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b2312 })
    );
    staff.position.set(-3.8, 10.5, 1.5);
    joseph.add(josephRobe, josephHead, staff);
    joseph.position.set(-8.5, 0, 0);
    this.group.add(joseph);

    // Maria (à direita, manto azul-celeste ajoelhada contemplando Jesus)
    const mary = new THREE.Group();
    const maryRobe = new THREE.Mesh(
      new THREE.ConeGeometry(4.0, 13.5, 14),
      new THREE.MeshStandardMaterial({ color: 0x24568c, roughness: 0.75 })
    );
    maryRobe.position.y = 6.75;
    const maryVeil = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xdbe9f6, roughness: 0.7 })
    );
    maryVeil.position.y = 14.5;
    mary.add(maryRobe, maryVeil);
    mary.position.set(8.5, 0, 1);
    this.group.add(mary);

    // Manjedoura no centro com o Menino Jesus
    const mangerGroup = new THREE.Group();
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, roughness: 0.9 });
    const crib = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.2, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x5a3519, roughness: 0.9 })
    );
    crib.position.y = 2.2;
    const straw = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 8), strawMat);
    straw.scale.set(1.1, 0.45, 0.75);
    straw.position.y = 3.8;

    const babyJesus = new THREE.Mesh(
      new THREE.CapsuleGeometry(1.1, 2.4, 8, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfff8e7,
        emissive: 0xffd269,
        emissiveIntensity: 0.65
      })
    );
    babyJesus.rotation.z = Math.PI / 2;
    babyJesus.position.y = 4.6;

    mangerGroup.add(crib, straw, babyJesus);
    mangerGroup.position.set(0, 0, 2);
    this.group.add(mangerGroup);

    // Aura dourada irradiando da Manjedoura
    this.mangerLight = new THREE.PointLight(0xffcf5c, 2.2, 75, 1.4);
    this.mangerLight.position.set(0, 8, 4);
    this.group.add(this.mangerLight);

    const haloGeo = new THREE.SphereGeometry(5.5, 16, 16);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffe082,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.mangerHalo = new THREE.Mesh(haloGeo, haloMat);
    this.mangerHalo.position.set(0, 5.2, 2);
    this.group.add(this.mangerHalo);
  }

  buildSacredParticles() {
    const count = 28;
    const positions = new Float32Array(count * 3);
    this.particlePhases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = 3 + Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      this.particlePhases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe28a,
      size: 1.6,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geo, mat);
    this.group.add(this.particles);
  }

  update(t, dt) {
    this.mangerLight.intensity = 2.0 + Math.sin(t * 2.8) * 0.45;
    const s = 1 + Math.sin(t * 2.4) * 0.08;
    this.mangerHalo.scale.set(s, s, s);

    const arr = this.particles.geometry.attributes.position.array;
    for (let i = 0; i < this.particlePhases.length; i++) {
      arr[i * 3 + 1] += dt * 4.5;
      arr[i * 3] += Math.sin(t * 1.5 + this.particlePhases[i]) * dt * 1.2;
      if (arr[i * 3 + 1] > 28) {
        arr[i * 3 + 1] = 3;
      }
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }
}
