# CPR · MAPA DE MÍDIA — repo `joaoCanonica/cpr-empreiteira`

> WAXLO · 25/12/2026 · repo recebido com 14 arquivos soltos (6 imagens, 7 vídeos, logo de 150 px)
> **A** = serve em tela cheia · **B** = blocos médios e celular · **C** = só referência

## 1. O que precisa saber
1. **Todos os vídeos têm legenda no meio e logo embaixo.** Recortei a parte limpa (720 × 745). Serve, mas não enche uma tela de desktop. **Pedir os originais.**
2. **Faltam 4 reels no repositório:** 06/10, 27/10, 01/12 e **14/12 (a entrevista)**. O de 14/12 foi publicado em 1080p na horizontal: é o melhor material de história que eles têm.
3. **O vídeo do Vega (V3) mostra o prédio crescendo** do ponto real até a fachada pronta. É ótimo, mas a fachada é da M. Santos e tem texto queimado. Só usar com autorização e sem o texto.
4. As duas fotos aéreas (Vega e Square) são as únicas em qualidade A.

## 2. De onde veio cada arquivo
| Bruto | Post | Conteúdo | Uso |
|---|---|---|---|
| V1 `AQMKAiQe` (116 s) | 19/10 | planejamento e execução; fala do mestre Jean | história e método, com autorização |
| V2 `AQMPf66f` (86 s) | 18/11 | quatro perguntas e respostas | texto do FAQ |
| V3 `AQMd_MI0` (45 s) | 03/12 | Vega: 26 pavimentos, 91 m | dado; imagem só com autorização |
| V4 `AQMg2pY_` (56 s) | 08/12 | gestão, realocação de equipes | texto do método |
| V5 `AQMhZZvZ` (40 s) | 24/12 | fim de ano, duas obras | não usar no site |
| V6 `AQMkR96S` (51 s) | 04/11 | trabalho em um pavimento | ciclo do pavimento, stills |
| V7 `AQPBcqQ5` (69 s) | 29/09 | Vega e Square, aéreas e armação | loop do canteiro, stills |

## 3. Kit pronto em `public/media/`
| Arquivo | Q | Onde usar |
|---|---|---|
| `obras/vega-aerea-grua.jpg` | A | /obras, abertura do Vega |
| `obras/square-esquina.jpg` | A | /obras, abertura do Square |
| `equipe/uniforme-cpr-pb.jpg` | A | seção da história ou /trabalhe (de costas, sem rosto) |
| `obras/vega-skyline`, `vega-grua-frente`, `vega-forma-aerea`, `vega-entorno-porto-belo` | B | galeria do Vega |
| `obras/square-desforma-aerea`, `square-vista-de-cima` | B | galeria do Square |
| `equipe/armador-uniforme-cpr` | B | método · tem nome no capacete: desfocar ou autorizar |
| `equipe/detalhe-armadura-espacador`, `detalhe-mao-armacao` | B | O Erro que Sobe, conferência |
| `equipe/armacao-no-canteiro`, `carpinteiros-forma` | B | ciclo do pavimento |
| `equipe/carpinteiro-uniforme`, `serra-carpintaria`, `capacete-mestre-de-obras` | B | **rosto ou nome visível: só com autorização** |
| `video/canteiro-loop.mp4` (9 s, 1,9 MB) + poster | B | seção "obras hoje" |
| `referencia/*` | C | têm texto queimado. **Não usar no site** |

`brand/`: `cpr-logo`, `cpr-horizontal`, `cpr-palavra`, `cpr-simbolo` (cada um com `-negativo`) e `favicon.svg`.

## 4. Logo: como foi refeito
- Fonte: vinheta de encerramento dos vídeos (189 px de largura), melhor que o `logo.jpg` (150 px).
- Símbolo e letras "CPR" redesenhados em geometria, com as medidas da vinheta. Sobreposição de 94% com o original.
- "EMPREITEIRA DE MÃO DE OBRA" usa Montserrat 600 em curvas, a fonte mais próxima que encontrei. É a parte menos exata: se existir vetor original, trocar.
- O favicon é uma simplificação do símbolo (4 barras), porque o desenho completo some em 16 px.
- O degradê cinza do avatar ficou de fora. Grafite `#17191A` é escolha nossa; confirmar com a cliente.
