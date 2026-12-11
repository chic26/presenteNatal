# Natal WebGL · Família Gambarra (GitHub Pages)

Cena interativa de Natal em **JavaScript Moderno (ES6 Classes) + WebGL (Three.js)** com **Presépio 3D (Nascimento de Jesus Cristo)**, **Estrela de Belém animada**, **Árvores de Natal iluminadas**, **Flores interativas**, **Caixa de Presente 3D com Buquê de Rosas**, **trilha sonora MP3** e os **cartões com as 4 fotos da família**.

## Estrutura de Pastas

```text
Natal_WebGL_Familia_Gambarra/
├── index.html                    # Página principal (carregada pelo GitHub Pages)
├── .nojekyll                     # Garante publicação rápida e direta no GitHub Pages
├── ABRIR_NATAL.bat               # Atalho 1-clique para testar no Windows antes de publicar
├── assets/
│   ├── audio/
│   │   └── Christmas_Is_You_Make_My_Wish_Come_True.mp3
│   ├── css/
│   │   ├── variables.css         # Cores e fontes
│   │   ├── main.css              # Palco WebGL, letreiro e indicadores de clique
│   │   └── cards.css             # Envelopes, cartões e grade das 4 fotos
│   └── js/
│       ├── main.js               # Ponto de entrada ES6
│       ├── core/                 # NatalApp, SceneManager, AudioController
│       ├── entities/             # StarOfBethlehem, NativityScene, ChristmasTree, GiftBox, RoseBouquet, GardenFlowers, SnowSystem, ParticleBurst
│       └── ui/                   # CardData, UIController
├── fotos/                        # Coloque aqui familia1.jpeg, familia2.jpeg, filhos.jpeg, nessa.jpeg
├── pascal/src/                   # Classes Object Pascal (uNatalTypes, uRoseGenerator, uNatalWebHost)
└── python/                       # Servidor local de teste (run_server.py) e gerador geométrico
```

## Como Publicar Gratuitamente pelo Próprio GitHub (GitHub Pages)

1. **Coloque suas 4 fotos na pasta `fotos/`:**
   * Copie as fotos da família para dentro de `fotos/` com os nomes `familia1.jpeg`, `familia2.jpeg`, `filhos.jpeg` e `nessa.jpeg` (aceita `.jpeg` ou `.jpg`).
2. **Envie os arquivos para o repositório no GitHub:**
   * Abra a pasta `Natal_WebGL_Familia_Gambarra` e envie **todos os arquivos e pastas internos** (`index.html`, `.nojekyll`, `assets/`, `fotos/`, etc.) para a **raiz** do seu repositório no GitHub.
3. **Ative o GitHub Pages:**
   * No seu repositório no GitHub, clique na aba **Settings** (Configurações).
   * No menu lateral esquerdo, clique em **Pages**.
   * Em **Build and deployment** -> **Source**, deixe **Deploy from a branch**.
   * Em **Branch**, selecione **`main`** (ou `master`), deixe a pasta como **`/ (root)`** e clique em **Save**.
4. **Pronto!**
   * Aguarde cerca de 1 minuto e atualize a página **Settings -> Pages**: o GitHub mostrará o link público (`https://seu-usuario.github.io/nome-do-repositorio/`) pronto para enviar à família no WhatsApp!
