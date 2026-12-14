# Natal WebGL — Família Gambarra (PWA instalável)

Presente de Natal interativo em **WebGL + Three.js**: Estrela de Belém, Presépio, Árvore de Natal 3D, Caixa de Presente com Buquê de Rosas, neve, trilha sonora MP3 e cartões com fotos da família.

Este pacote já está convertido em **PWA instalável** (Progressive Web App):

- `manifest.json` — nome, ícones, `theme_color`/`background_color` `#040b16` (alinhado ao fundo da cena WebGL), `fullscreen` (com `Fullscreen API` acionada no primeiro toque)
- `sw.js` — Service Worker v4 enxuto com cache offline dos assets principais, Three.js embutido e suporte a `Range` (206) para o MP3
- `assets/js/vendor/three.min.js` — Three.js r160 offline (sem CDN)
- Ícones gerados em `assets/icons/` (192, 512, maskable, Apple Touch, favicons)

## Estrutura

```text
Natal_WebGL_Familia_Gambarra/
├── index.html
├── manifest.json
├── sw.js
├── .nojekyll
├── app.py                    # Flask (Render.com / servidor local)
├── requirements.txt
├── render.yaml
├── assets/
│   ├── audio/                # MP3
│   ├── css/
│   ├── icons/                # Ícones PWA
│   └── js/
│       ├── vendor/three.min.js
│       ├── core/
│       ├── entities/
│       └── ui/
├── fotos/                    # familia1.jpeg, familia2.jpeg, filhos.jpeg, nessa.jpeg
├── pascal/
└── python/
```

## Como usar / publicar

### 1. Fotos da família
Coloque em `fotos/`:
- `familia1.jpeg`
- `familia2.jpeg`
- `filhos.jpeg`
- `nessa.jpeg`

### 2. GitHub Pages (estático + PWA)
1. Envie o conteúdo da pasta para a **raiz** do repositório.
2. Settings → Pages → Deploy from branch `main` / root.
3. Abra o link no celular → “Adicionar à tela de início” (instalação PWA).

### 3. Servidor Flask (Render / local)
```bash
pip install -r requirements.txt
python app.py
# ou: gunicorn app:app
```

### 4. Teste local rápido
Qualquer servidor estático na pasta (ou o `python/run_server.py` / `app.py`).  
No Chrome/Edge: DevTools → Application → Manifest / Service Workers.

## Direitos autorais
Todo o conteúdo criativo, mensagens e fotos permanecem sob controle do autor/família.  
Three.js é licença MIT.
