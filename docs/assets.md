# Inventário de assets

| Recurso | Origem e uso |
|---|---|
| `public/world/substrato.glb` | Modelo original do portfólio. O script `node scripts/build-substrate.mjs` gera o GLB a partir das geometrias definidas no repositório. O build do site usa o modelo já gerado. |
| `public/world/still-{desktop,mobile}.webp` | Renders do Substrato em Chromium para apresentação estática da abertura. |
| `public/images/profile/mateus{,-640}.webp` | Retrato do titular em duas resoluções para visualização responsiva. |
| `public/images/projects/*.webp` | Capturas dos projetos Finora, MesaFlow e SmokeHouse, compartilhadas entre a apresentação textual e a cena 3D. |
| `public/images/social.jpg` | Imagem de compartilhamento de 1.200 × 630 px. |
| `public/favicon.svg` | Favicon do portfólio. |
| `public/audio/` | Mixagem da abertura e efeitos em Opus, com fallback MP3. [Fontes, licenças e processamento](../src/assets/audio/LICENSES.md). |

O modelo utiliza geometrias e materiais definidos no projeto. O shader do Substrato e a iluminação das seções geram seus próprios reflexos e microtexturas.
