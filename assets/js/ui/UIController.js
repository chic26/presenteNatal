/**
 * UIController.js
 * Controla os indicadores de clique, abertura dos envelopes,
 * exibição das cartas da Família Gambarra, zoom sem corte nas fotos e mensagem final.
 */
import { FAMILY_CARDS } from './CardData.js?v=20261211-realtree';

export class UIController {
  constructor() {
    this.hintEl = document.getElementById('hint');
    this.hintTextEl = document.getElementById('hintText');
    this.envelopesEl = document.getElementById('envelopes');
    this.overlayEl = document.getElementById('overlay');
    this.cardInnerEl = document.getElementById('cardInner');
    this.closeBtnEl = document.getElementById('closeBtn');
    this.finalMsgEl = document.getElementById('finalMsg');

    this.openedCards = new Set();
    this.isGiftOpen = false;

    this.bindEvents();
  }

  bindEvents() {
    this.envelopesEl.addEventListener('click', (e) => {
      const env = e.target.closest('.envelope');
      if (!env || !this.isGiftOpen) return;

      const cardId = env.dataset.card;
      const wrap = env.closest('.envelope-wrap');
      if (wrap) wrap.classList.add('opened');

      this.openCard(cardId);
    });

    // Clique em qualquer uma das 4 fotos para ver ela inteira sem nenhum corte
    this.cardInnerEl.addEventListener('click', (e) => {
      const photoItem = e.target.closest('.photo-item');
      if (photoItem) {
        const img = photoItem.querySelector('img');
        const grid = document.getElementById('photoGrid');
        const zoomBox = document.getElementById('photoZoomBox');
        const zoomImg = document.getElementById('photoZoomImg');
        const zoomLabel = document.getElementById('photoZoomLabel');

        if (img && img.style.display !== 'none' && grid && zoomBox && zoomImg) {
          zoomImg.src = img.currentSrc || img.src;
          if (zoomLabel) zoomLabel.textContent = photoItem.dataset.label || '';
          grid.style.display = 'none';
          zoomBox.classList.add('active');
        }
        return;
      }

      if (e.target.closest('#photoZoomBack')) {
        const grid = document.getElementById('photoGrid');
        const zoomBox = document.getElementById('photoZoomBox');
        if (grid && zoomBox) {
          zoomBox.classList.remove('active');
          grid.style.display = 'grid';
        }
      }
    });

    this.closeBtnEl.addEventListener('click', () => this.closeCard());
    this.overlayEl.addEventListener('click', (e) => {
      if (e.target === this.overlayEl) this.closeCard();
    });
  }

  onGiftOpened() {
    this.isGiftOpen = true;
    this.envelopesEl.classList.add('show');

    if (this.hintTextEl) {
      this.hintTextEl.textContent = 'Toque nos envelopes acima ou na neve para florescer 🌸';
    }
    setTimeout(() => {
      if (this.hintEl) this.hintEl.classList.add('hide');
    }, 5200);
  }

  openCard(cardId) {
    if (!FAMILY_CARDS[cardId]) return;
    this.cardInnerEl.innerHTML = FAMILY_CARDS[cardId];
    this.overlayEl.classList.add('active');
    this.openedCards.add(cardId);

    if (this.openedCards.size >= 2) {
      setTimeout(() => {
        this.finalMsgEl.classList.add('show');
      }, 450);
    }
  }

  closeCard() {
    this.overlayEl.classList.remove('active');
  }
}
