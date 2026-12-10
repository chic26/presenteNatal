<<<<<<< HEAD
# 🎄 Surpresa de Natal — Para você

Presente interativo em **um único HTML**, otimizado para celular e WhatsApp.

## O que tem

1. **Presente 3D real** (Three.js) — caixa, tampa articulada, fita e laço
2. **Neve em camadas** (shader) — partículas próximas, médias e distantes que “abraçam” a cena; reagem ao toque
3. **Burst dourado** ao abrir
4. **Áudio de Natal** (Web Audio API, sem arquivo externo) com fade-in no toque
5. **Dois envelopes** → cartas em português

## Como funciona (um toque)

1. Abre a página
2. **Toque no presente** (ou no centro da tela)
3. Tampa abre + neve interativa + música + envelopes
4. Toque nos envelopes para ler as cartas

## Melhor forma de enviar no WhatsApp

**Não use SVG/XML como “app”.** O WhatsApp não executa HTML/SVG interativo dentro da conversa.

### Estratégia recomendada
1. Hospede o `index.html` (GitHub Pages, Netlify, Vercel…)
2. Envie o **link** no WhatsApp
3. (Opcional) Anexe uma **figurinha ou foto bonita** do presente como prévia visual
4. A pessoa toca no link → abre no navegador → um toque inicia tudo

### Alternativa
Envie o arquivo `index.html` como documento. A pessoa baixa e abre no Chrome/Safari (precisa de internet na 1ª vez para o Three.js via CDN).

## Arquivos

- `index.html` — experiência completa
- `README.md` — este guia

## Personalizar textos

No `index.html`, procure o objeto `cards` e edite as strings das cartas 1 e 2.

Feito com Three.js + Web Audio API · textos em português.
=======
# presenteNatal
Feito em 2026 para presentear a minha família.
c3a35da5e691c213b0bfd4c1c450daab9ee4bbe7
>>>>>>> origin/main
