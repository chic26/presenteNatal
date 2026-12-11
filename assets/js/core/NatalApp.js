/**
 * NatalApp.js
 * Classe principal que integra todos os módulos WebGL 3D, interatividade de clique
 * (Raycaster), áudio MP3 e interface da Família Gambarra.
 */
import { SceneManager } from './SceneManager.js';
import { AudioController } from './AudioController.js';
import { UIController } from '../ui/UIController.js';
import { StarOfBethlehem } from '../entities/StarOfBethlehem.js';
import { NativityScene } from '../entities/NativityScene.js';
import { ChristmasTree } from '../entities/ChristmasTree.js';
import { GiftBox } from '../entities/GiftBox.js';
import { RoseBouquet } from '../entities/RoseBouquet.js';
import { GardenFlowers } from '../entities/GardenFlowers.js';
import { SnowSystem } from '../entities/SnowSystem.js';
import { ParticleBurst } from '../entities/ParticleBurst.js';

export class NatalApp {
  constructor() {
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.giftOpened = false;

    this.initCore();
    this.initWorldEntities();
    this.bindInteractions();
  }

  initCore() {
    const container = document.getElementById('canvas-wrap');
    this.sceneManager = new SceneManager(container);
    this.audio = new AudioController('./assets/audio/Christmas_Is_You_Make_My_Wish_Come_True.mp3');
    this.ui = new UIController();
  }

  initWorldEntities() {
    const { scene, camera, isMobile, pixelRatio } = this.sceneManager;

    // Estrela de Belém animada com feixe celestial (substitui a roda branca)
    this.starOfBethlehem = new StarOfBethlehem(scene, new THREE.Vector3(-68, 118, -125));

    // Presépio 3D: Nascimento de Jesus Cristo, Maria e José
    this.nativityScene = new NativityScene(scene, new THREE.Vector3(-56, -55, -78));

    // Árvores de Natal 3D iluminadas
    this.trees = [
      new ChristmasTree(scene, -115, -45, 1.15),
      new ChristmasTree(scene, -22, -98, 0.72),
      new ChristmasTree(scene, 98, -52, 1.05),
      new ChristmasTree(scene, 132, -18, 0.82)
    ];

    // Jardim de flores natalinas 3D
    this.garden = new GardenFlowers(scene);

    // Caixa de presente 3D com marcador animado apontando onde clicar
    this.giftBox = new GiftBox(scene);

    // Buquê de rosas 3D dentro da caixa
    this.roseBouquet = new RoseBouquet(this.giftBox.group);

    // Neve 3D interativa com shader GLSL
    this.snow = new SnowSystem(scene, camera, isMobile, pixelRatio);

    // Explosão de partículas douradas
    this.burst = new ParticleBurst(scene, isMobile, pixelRatio);
  }

  bindInteractions() {
    const dom = this.sceneManager.renderer.domElement;

    // Hover para mudar o cursor ao passar sobre o presente
    dom.addEventListener('pointermove', (e) => {
      if (this.giftOpened) {
        dom.style.cursor = 'pointer';
        return;
      }
      this.updateNDC(e);
      this.raycaster.setFromCamera(this.pointerNDC, this.sceneManager.camera);
      const hits = this.raycaster.intersectObjects(this.giftBox.interactiveMeshes, false);
      this.giftBox.isHovered = hits.length > 0;
      dom.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    }, { passive: true });

    // Clique/Toque na cena 3D
    dom.addEventListener('pointerup', (e) => {
      this.updateNDC(e);
      this.raycaster.setFromCamera(this.pointerNDC, this.sceneManager.camera);

      // Se o presente ainda não abriu, verifica clique direto nele ou na área central
      if (!this.giftOpened) {
        const hits = this.raycaster.intersectObjects(this.giftBox.interactiveMeshes, false);
        const cx = e.clientX / window.innerWidth;
        const cy = e.clientY / window.innerHeight;
        if (hits.length > 0 || (cx > 0.22 && cx < 0.78 && cy > 0.25 && cy < 0.85)) {
          this.triggerOpenGift();
          return;
        }
      }

      // Após abrir, clicar em qualquer ponto do chão nevado faz uma nova flor 3D desabrochar!
      const groundHit = this.raycaster.intersectObject(this.sceneManager.ground, false);
      if (groundHit.length > 0) {
        const pt = groundHit[0].point;
        if (Math.hypot(pt.x, pt.z) < 230) {
          this.garden.spawnFlower(pt.x, pt.z);
          this.burst.spawn(new THREE.Vector3(pt.x, -50, pt.z), 24);
        }
      }
    });
  }

  updateNDC(e) {
    this.pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  triggerOpenGift() {
    if (this.giftOpened) return;
    this.giftOpened = true;

    this.giftBox.open();
    this.ui.onGiftOpened();
    this.audio.playWithFadeIn();

    const origin = this.giftBox.group.position.clone();
    origin.y += 28;
    this.burst.spawn(origin);
  }

  start() {
    const loadingEl = document.getElementById('loading');
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (loadingEl) loadingEl.classList.add('hide');
        this.animate();
      }, 220);
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    this.sceneManager.update(t);
    this.starOfBethlehem.update(t);
    this.nativityScene.update(t, dt);
    this.trees.forEach((tree) => tree.update(t));
    this.garden.update(t, dt);
    this.giftBox.update(t, dt);
    this.roseBouquet.update(t, dt, this.giftOpened);
    this.snow.update(t);
    this.burst.update();

    this.sceneManager.render();
  }
}
