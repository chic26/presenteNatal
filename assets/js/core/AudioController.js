/**
 * AudioController.js
 * Gerencia a reprodução do arquivo MP3 anexado (Christmas_Is_You_Make_My_Wish_Come_True.mp3)
 * com fade-in suave, botão de controle e fallback caso o navegador bloqueie autoplay.
 */
export class AudioController {
  constructor(mp3Path) {
    this.mp3Path = mp3Path;
    this.audio = new Audio(this.mp3Path);
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.volume = 0;

    this.isPlaying = false;
    this.targetVolume = 0.75;
    this.fadeTimer = null;

    this.btnEl = document.getElementById('audioBtn');
    this.iconEl = document.getElementById('audioIcon');
    this.labelEl = document.getElementById('audioLabel');

    this.bindUI();
  }

  bindUI() {
    if (!this.btnEl) return;
    this.btnEl.addEventListener('click', () => this.toggle());
  }

  async playWithFadeIn() {
    if (this.isPlaying) return;
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.updateButtonState(true);
      this.fadeTo(this.targetVolume, 2200);
    } catch (err) {
      console.warn('Áudio aguardando interação direta do usuário:', err);
    }
  }

  pause() {
    if (!this.isPlaying) return;
    this.audio.pause();
    this.isPlaying = false;
    this.updateButtonState(false);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.playWithFadeIn();
    }
  }

  fadeTo(targetVol, durationMs) {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    const steps = 30;
    const stepTime = durationMs / steps;
    const startVol = this.audio.volume;
    const delta = (targetVol - startVol) / steps;
    let currentStep = 0;

    this.fadeTimer = setInterval(() => {
      currentStep++;
      const nextVol = Math.min(1, Math.max(0, startVol + delta * currentStep));
      this.audio.volume = nextVol;
      if (currentStep >= steps) {
        clearInterval(this.fadeTimer);
      }
    }, stepTime);
  }

  updateButtonState(playing) {
    if (!this.btnEl) return;
    this.btnEl.classList.toggle('playing', playing);
    if (this.iconEl) this.iconEl.textContent = playing ? '🎶' : '🔇';
    if (this.labelEl) this.labelEl.textContent = playing ? 'Tocando' : 'Música';
  }
}
