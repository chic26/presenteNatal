/**
 * NatalApp.js
 * Classe principal que integra todos os módulos WebGL 3D, interatividade de clique
 * (Raycaster), áudio MP3 e interface da Família Gambarra.
 */
import { SceneManager } from './SceneManager.js?v=20261214-pwa-v7';
import { AudioController } from './AudioController.js?v=20261214-pwa-v7';
import { UIController } from '../ui/UIController.js?v=20261214-pwa-v7';
import { StarOfBethlehem } from '../entities/StarOfBethlehem.js?v=20261214-pwa-v7';
import { NativityScene } from '../entities/NativityScene.js?v=20261214-pwa-v7';
import { ChristmasTree } from '../entities/ChristmasTree.js?v=20261214-pwa-v7';
import { GiftBox } from '../entities/GiftBox.js?v=20261214-pwa-v7';
import { RoseBouquet } from '../entities/RoseBouquet.js?v=20261214-pwa-v7';
import { GardenFlowers } from '../entities/GardenFlowers.js?v=20261214-pwa-v7';
import { SnowSystem } from '../entities/SnowSystem.js?v=20261214-pwa-v7';
import { ParticleBurst } from '../entities/ParticleBurst.js?v=20261214-pwa-v7';

export class NatalApp {
  constructor() {
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.giftOpened = false;
    this.hasOpenedOnce = false;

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

    // Estrela de Belém animada com feixe celestial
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

    // Caixa de presente 3D estilo vídeo (bordô veludo, fitas douradas, corações 3D e base circular)
    this.giftBox = new GiftBox(scene);

    // Buquê de rosas rosas 3D com laço de cetim rosa e etiqueta "Nessinha, eu te amo"
    this.roseBouquet = new RoseBouquet(this.giftBox.group);

    // Neve 3D interativa com shader GLSL
    this.snow = new SnowSystem(scene, camera, isMobile, pixelRatio);

    // Explosão de partículas douradas e rosadas
    this.burst = new ParticleBurst(scene, isMobile, pixelRatio);
  }

  bindInteractions() {
    const dom = this.sceneManager.renderer.domElement;

    dom.addEventListener('pointermove', (e) => {
      this.updateNDC(e);
      this.raycaster.setFromCamera(this.pointerNDC, this.sceneManager.camera);
      const hits = this.raycaster.intersectObjects(this.giftBox.interactiveMeshes, false);
      this.giftBox.isHovered = hits.length > 0;
      dom.style.cursor = (hits.length > 0 || this.giftOpened) ? 'pointer' : 'default';
    }, { passive: true });

    dom.addEventListener('pointerup', (e) => {
      this.updateNDC(e);
      this.raycaster.setFromCamera(this.pointerNDC, this.sceneManager.camera);

      const boxHits = this.raycaster.intersectObjects(this.giftBox.interactiveMeshes, false);

      // Se ainda nunca abriu, clicar na caixa ou na área central abre o presente
      if (!this.hasOpenedOnce) {
        const cx = e.clientX / window.innerWidth;
        const cy = e.clientY / window.innerHeight;
        if (boxHits.length > 0 || (cx > 0.22 && cx < 0.78 && cy > 0.25 && cy < 0.85)) {
          this.triggerOpenGift();
          return;
        }
      } else if (boxHits.length > 0) {
        // Permite abrir/fechar a caixa ao clicar novamente nela, como no vídeo
        if (this.giftOpened) {
          this.giftOpened = false;
          this.giftBox.close();
        } else {
          this.giftOpened = true;
          this.giftBox.open();
          const origin = this.giftBox.group.position.clone();
          origin.y += 28;
          this.burst.spawn(origin);
        }
        return;
      }

      // Após abrir, clicar em qualquer ponto do chão nevado faz uma nova flor 3D desabrochar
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

  enterFullscreen() {
    const root = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    if (typeof root.requestFullscreen === 'function') {
      const promise = root.requestFullscreen({ navigationUI: 'hide' });
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {});
      }
    } else if (typeof root.webkitRequestFullscreen === 'function') {
      try {
        root.webkitRequestFullscreen();
      } catch (_) {}
    }
  }

  triggerOpenGift() {
    if (this.giftOpened) return;
    this.giftOpened = true;
    this.hasOpenedOnce = true;

    this.enterFullscreen();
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
    this.giftBox.update(t, dt, this.roseBouquet.progress);
    this.roseBouquet.update(t, dt, this.giftOpened, this.giftBox.lightPulse);
    this.snow.update(t);
    this.burst.update();

    this.sceneManager.render();
  }
}
