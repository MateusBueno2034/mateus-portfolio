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

## Capturas da galeria de engenharia

As capturas e o diagrama são de Mateus Henrique Bueno de Carvalho. Vêm do material publicado na tag `v0.1.0` de cada projeto. Os arquivos convertidos para WebP preservam o enquadramento e a proporção da captura oficial. O diagrama do DatabaseLab permanece vetorial.

| Arquivos em `public/images/projects/` | Origem |
|---|---|
| `fileorganizer.webp` | [Prévia do FileOrganizer](https://github.com/MateusBueno2034/FileOrganizer/blob/v0.1.0/docs/screenshot.webp) |
| `stockmanager.png` | [Painel Win32 do StockManager](https://github.com/MateusBueno2034/StockManager/blob/v0.1.0/docs/stockmanager-dashboard.png) |
| `networkmonitor.webp` | [Painel fictício do NetworkMonitor](https://github.com/MateusBueno2034/NetworkMonitor/blob/v0.1.0/docs/painel.png) |
| `databaselab-modelo.svg`, `databaselab-benchmark.png`, `databaselab-testes.png` | [Diagrama relacional](https://github.com/MateusBueno2034/DatabaseLab/blob/v0.1.0/docs/modelo.svg) e [capturas de planos e testes](https://github.com/MateusBueno2034/DatabaseLab/tree/v0.1.0/docs/capturas) |
| `loganalyzer.webp`, `loganalyzer-explorador.webp` | [Dashboard](https://github.com/MateusBueno2034/LogAnalyzer/blob/v0.1.0/docs/dashboard.png) e [Explorador](https://github.com/MateusBueno2034/LogAnalyzer/blob/v0.1.0/docs/explorador.png) |
| `inventoryapi.png`, `inventoryapi-movimentacao.png` | [Swagger UI de estoque baixo](https://github.com/MateusBueno2034/InventoryAPI/blob/v0.1.0/docs/swagger-estoque-baixo.png) e [de movimentações](https://github.com/MateusBueno2034/InventoryAPI/blob/v0.1.0/docs/swagger-movimentacao.png) |

O aviso MIT comum aos seis repositórios acompanha estas mídias em [PROJECTS-LICENSE.txt](../public/images/projects/PROJECTS-LICENSE.txt).
