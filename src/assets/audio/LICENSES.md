# Proveniência dos samples Web Audio

## Mixagem da abertura

O arquivo entregue pelo proprietário como `B_industrial.mp3` está em `public/audio/opening-industrial.mp3`. A integração só mudou o nome e a localização. O MP3 de **239.660 B** decodifica em **9,917 s**, com dois canais. A aplicação sincroniza a reprodução com o acionamento da abertura e aplica o volume do visitante e fades de cancelamento em tempo real.

SHA-256 antes e depois da mudança de local: `ddd268f1769e12de9ba46c8332f19925601c3e8547c96ddb87666664240350e3`.

| Gravação original e autoria | Licença na fonte oficial | Tamanho original exibido | Uso e processamento |
|---|---|---:|---|
| [Trailer SFX element PS002 — AudioPapkin](https://freesound.org/people/AudioPapkin/sounds/709611/) | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) · 05/12/2026 | 5,9 MB | Uma das três fontes da mixagem fornecida para a carga e a sequência cinematográfica. |
| [Stinger 1.wav — AudioPapkin](https://freesound.org/people/AudioPapkin/sounds/441344/) | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) · 05/12/2026 | 1,3 MB | Uma das três fontes da mixagem fornecida. |
| [DSGNStngr_basic trailer boom impact — harrisonlace](https://freesound.org/people/harrisonlace/sounds/816376/) | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) · 05/12/2026 | 1,7 MB | Uma das três fontes da mixagem fornecida. |

Os WAVs individuais não são distribuídos. Os ajustes de edição de cada gravação antes da entrega do MP3 não foram informados.

## Efeitos de interface, transições e Lab

Licenças verificadas individualmente em **02/12/2026** e reconfirmadas em **05/12/2026** no campo de licença da página oficial de cada gravação do Freesound. Todos os arquivos das duas colunas locais são derivados **CC0 1.0 Universal**. O tamanho original é o exibido pelo Freesound para o arquivo integral. As versões locais derivam das prévias oficiais já presentes no projeto. O projeto distribui apenas as versões web editadas.

| Arquivos locais em `public/audio/samples` | Nome original e autor | Licença e verificação | Tamanho original | Tamanho web Opus / MP3 | Processamento e uso |
|---|---|---|---:|---:|---|
| `air.ogg`, `air.mp3` | [Whoosh - Weighted string - Airy whistle, Sadiquecat](https://freesound.org/people/Sadiquecat/sounds/855733/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 131,4 KB | 3.000 / 6.000 B | Recorte para 0,44 s, passa-alta 100 Hz e passa-baixa 8,3 kHz. Movimento, navegação e feedback do Lab. |
| `bed.ogg`, `bed.mp3` | [Drone_BowedCybmal.wav, ceich93](https://freesound.org/people/ceich93/sounds/266414/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 12,5 MB | 34.010 / 72.769 B | Trecho a partir de 4,1 s. MP3 de 6 s, Opus de 5,65 s, filtros 43 Hz e 3,6 kHz. Ressonância da conquista. |
| `click.ogg`, `click.mp3` | [Switch/Click noise, Nickisawsome74](https://freesound.org/people/Nickisawsome74/sounds/667083/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 581,1 KB | 1.594 / 6.000 B | Recorte de 0,42 s a partir de 1,15 s, filtros 160 Hz e 8,5 kHz, ganho ×4,5. Clique principal, hover e digitação. |
| `impact.ogg`, `impact.mp3` | [Light metal hitting ground.mp3, Rvgerxini](https://freesound.org/people/Rvgerxini/sounds/511817/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 26,9 KB | 8.970 / 13.524 B | Recorte para 1,065 s, filtros 40 Hz e 8 kHz. Mudança de seção, peso de projeto e contato no Lab. |
| `latch.ogg`, `latch.mp3` | [Mechanical2.wav, BMacZero](https://freesound.org/people/BMacZero/sounds/94121/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 52,0 KB | 2.291 / 7.881 B | Recorte para 0,59 s, filtros 100 Hz e 8,2 kHz. Trava, transiente metálico e microfeedback do Lab. |
| `scrape.ogg`, `scrape.mp3` | [Metal Scrape, magnuswaker](https://freesound.org/people/magnuswaker/sounds/530075/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 691,9 KB | 8.927 / 15.091 B | Recorte para 1,20 s, filtros 100 Hz e 6,8 kHz. Fricção de bloco no Lab. |
| `slide.ogg`, `slide.mp3` | [Metal Slide 9, LordForklift](https://freesound.org/people/LordForklift/sounds/448408/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 02/12/2026 | 25,7 KB | 6.959 / 29.197 B | Trecho a partir de 0,04 s, filtros 75 Hz e 6,3 kHz. MP3 de 2,36 s e Opus de 1,94 s. Movimento de chapa, fragmentos, câmera, seção e trava de projeto. |

As versões web tiveram os metadados removidos. Os Opus usam fades de 4 ms na entrada e 25 ms na saída, com codificação nominal de 28 kbps em clique, trava e chapa e 48 kbps nas outras fontes. O fallback MP3 foi produzido a 96 kbps. O player tenta Opus e recorre ao MP3 quando necessário.

Todos os sete Opus somam **65.751 B**. O conjunto crítico tem **56.824 B** em Opus e é solicitado após interação legítima com o áudio. A raspagem tem **8.927 B** e é solicitada sob demanda pelo efeito de bloco. Os MP3 somam **150.462 B**. As duas codificações são servidas como assets independentes do JavaScript.

