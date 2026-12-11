/**
 * CardData.js
 * Centraliza os textos da Família Gambarra e as 4 fotos da família,
 * com proteção contra corte de cabeças, tentativa automática de extensões
 * (.jpeg, .jpg, .JPEG, .JPG, .png) e ampliação sem corte ao tocar na foto.
 */
function buildPhotoItem(baseName, altText, labelText) {
  return `
    <div class="photo-item" data-label="${labelText}" title="Toque para ampliar sem cortes">
      <img
        src="fotos/${baseName}.jpeg"
        alt="${altText}"
        data-base="fotos/${baseName}"
        data-try="0"
        onerror="
          const exts = ['.jpg', '.JPEG', '.JPG', '.png'];
          const idx = parseInt(this.dataset.try || '0', 10);
          if (idx < exts.length) {
            this.dataset.try = idx + 1;
            this.src = this.dataset.base + exts[idx];
          } else {
            this.style.display = 'none';
            this.nextElementSibling.style.display = 'flex';
          }
        "
      >
      <div class="photo-fallback" style="display:none">Coloque<br>${baseName}.jpeg</div>
      <div class="photo-label">${labelText}</div>
    </div>
  `;
}

export const FAMILY_CARDS = {
  1: `
    <div class="card-seal">❤️</div>
    <div class="card-title">"O melhor presente<br>de Natal é<br><em>o Nascimento de Jesus Cristo.</em>"</div>
    <div class="card-body">Família Gambarra, obrigado por encher a minha<br>vida de luz e magia.</div>
    <div class="card-footer">Feliz Natal!</div>
    <div style="font-size:20px;margin-top:8px">🍬</div>
  `,
  2: `
    <div class="card-seal">💌</div>
    <div class="card-subtitle">Nosso Natal juntos</div>
    <div class="card-title" style="font-size:17px;margin-bottom:8px">Momentos que guardo<br>no coração</div>
    <div class="photo-grid" id="photoGrid">
      ${buildPhotoItem('familia1', 'Nossa família', 'Família')}
      ${buildPhotoItem('familia2', 'Nossa família reunida', 'Família')}
      ${buildPhotoItem('filhos', 'Nossos filhos', 'Filhos')}
      ${buildPhotoItem('nessa', 'Momento especial', 'Nessa')}
    </div>
    <div class="photo-zoom-box" id="photoZoomBox">
      <img id="photoZoomImg" src="" alt="Foto ampliada">
      <div class="photo-label" id="photoZoomLabel" style="font-size:12px;font-weight:600;color:var(--red);"></div>
      <button type="button" class="photo-zoom-back" id="photoZoomBack">← Voltar às 4 fotos</button>
    </div>
    <div class="card-body" style="margin-top:8px;font-size:13px">Cada instante com vocês é<br>o melhor presente.</div>
    <div class="card-footer" style="font-size:21px;line-height:1.25;margin-top:4px">Família Gambarra, eu te amo 💕</div>
  `
};
