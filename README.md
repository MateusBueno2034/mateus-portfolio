# Portfólio de Mateus Bueno

Portfólio de Mateus Henrique Bueno de Carvalho, estudante de Engenharia de Software. Finora, MesaFlow e SmokeHouse são os projetos web em destaque. A galeria Ferramentas e Engenharia de Software reúne FileOrganizer, StockManager, NetworkMonitor, DatabaseLab, LogAnalyzer e InventoryAPI. O site também inclui formação complementar, canais de contato e um laboratório de experimentos interativos.

**Site oficial** · <https://mateusbueno2034.github.io/mateus-portfolio/>

## Desenvolvimento local

O projeto usa React, TypeScript, Vite, Tailwind CSS, Motion, Three.js com React Three Fiber, Lucide e Web Audio. A versão atual foi validada com Node.js 24 e npm 11. O lockfile acompanha o projeto para instalações reproduzíveis.

```sh
npm ci
npm run dev
```

No GitHub Pages, o build serve o site em `/mateus-portfolio/`. Para conferir o mesmo caminho localmente, execute `npm run build` e `npm run preview`. O terminal informa a porta. Uma hospedagem na raiz pode usar `VITE_BASE=/` ou `npm run build -- --base /`.

## Verificação

```sh
npm run typecheck
npx playwright install chromium
npm test
npm run build
```

Os testes cobrem navegação, conteúdo sem JavaScript, temas, teclado, layouts responsivos, áudio, fallback WebGL e os experimentos do Lab. `npm test` gera o build e inicia os servidores locais que a suíte usa. O Axe faz parte das verificações automatizadas de acessibilidade.

## Arquitetura

- **Conteúdo.** As seções React estão em `src/components`. O catálogo de `src/lib/projects.ts` fornece os cases, links, imagens, âncoras, resultados da busca e dados da galeria 3D. O Vite usa o mesmo catálogo no conteúdo alternativo em `index.html`. Cursos e tecnologias têm seus próprios catálogos em `src/lib`.
- **Cena global.** Um canvas decorativo percorre as seções. A rolagem nativa informa a posição da câmera e os modelos vizinhos à seção ativa. O render sob demanda reduz o trabalho em repouso. O visitante pode escolher a qualidade 3D, ou deixar o modo automático adaptar a resolução e o ritmo de renderização.
- **Abertura e áudio.** Os tempos visuais estão em `src/lib/opening.ts`. A faixa da abertura é carregada quando o som está ativo e tocada em um `AudioContext` compartilhado, com o instante do acionamento como referência. O mixer combina efeitos independentes na interface e no Lab, respeita o volume e libera as fontes após a reprodução.
- **Navegação e acessibilidade.** Abertura e Lab usam diálogos nativos. A abertura aceita ponteiro, toque, teclado, acionamento assistido e botão de pular. Preferência por movimento reduzido e indisponibilidade de WebGL mantêm o conteúdo acessível com fundos estáticos. Os sete jogos do Lab são carregados individualmente ao abrir.

## Organização

| Caminho | Conteúdo |
|---|---|
| `src/app` | Composição da página e dos provedores |
| `src/components` | Seções, controles, cena 3D em `3d/` e experimentos em `lab/` |
| `src/lib` | Catálogos, preferências, sincronização, áudio e utilitários |
| `src/styles` | Tema, layout editorial, abertura, cena e Lab |
| `public/` | Imagens, favicon, modelo GLB e áudio verificado |
| `tests/` | Suíte Playwright, medições de áudio e verificações Axe |
| `scripts/` | Geração do modelo Substrato |

O catálogo de `src/lib/projects.ts` reúne os destaques e os registros da galeria, mantidos em `src/lib/engineeringProjects.ts`. Adicione novos projetos à coleção correspondente e coloque as capturas em `public/images/projects`. O link de currículo é opcional e fica em `src/lib/profile.ts`.

## Licenças e créditos

As gravações de origem CC0 e a integridade da mixagem da abertura estão documentadas na [proveniência de áudio](src/assets/audio/LICENSES.md). O modelo e as imagens são descritos no [inventário de assets](docs/assets.md). O repositório ainda não declara uma licença geral para o código e os demais materiais.
