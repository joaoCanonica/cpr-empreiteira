PROJETO: site super premium da CPR Empreiteira (Empreiteira de Mão de Obra CPR LTDA, CNPJ 52.296.602/0001-31,
Rua dos Imigrantes, 191, Centro, Nova Trento/SC, 88270-000). Executa SOMENTE a estrutura de concreto armado de
edifícios, da fundação à última laje. Atende Porto Belo e Itapema. Agência: WAXLO. Idioma: pt-BR.

QUEM LÊ: diretor, engenheiro e suprimentos de construtora. Depois, profissional de obra que procura trabalho.
TOM: direto, técnico sem jargão, frase curta. Falar do que acontece na obra, não de adjetivo.

VERDADE
1. Dado só aparece se estiver em src/config como "confirmado". Status: confirmado | aviso | bloqueante.
   Produção falha com bloqueante; dev mostra a lista de pendências.
2. A CPR tem DUAS obras públicas: Vega e Square, ambas em Porto Belo, da M. Santos Empreendimentos.
   Dizer que ATENDE Itapema. Nunca dizer que executou obra em Itapema.
3. Experiência: "A CPR nasce de mais de 20 anos de canteiro." Nunca "há 20 anos no mercado". CNPJ é de 2023.
4. PROIBIDO citar: Vitreo 271, ABC Empreendimentos, ZIG, Jotal, "25 anos". São de outras empresas.
5. PROIBIDO: contador de números, selo ou certificação sem documento, m² executados, número de funcionários,
   depoimento inventado, AggregateRating, "excelência", "referência", "melhor", "sonho".
6. Pessoa identificável só com autorizacao:true no media.manifest.json. Vale para nome em capacete.
7. Todo 3D leva "Modelo 3D ilustrativo". Não é o projeto do Vega.

VISUAL — assinatura "A PRANCHA": o projeto no chão que se levanta e vira prédio.
Cores: --prancha #E4E6E4 (fundo) · --papel #F7F8F6 · --grafite #17191A · --cinza #565C5D · --uniforme #0F7A4B
(destaque único, verde da camiseta da equipe). Madeira #C99C5E e aço #9A4A2C só dentro de desenho e 3D.
Fontes: Saira variável (títulos, peso 640, font-stretch 78%) e Instrument Sans (texto). Self-hosted.
Linguagem gráfica: a do desenho técnico (eixos, cotas, linhas finas), usada quando informa algo.
NÃO FAZER: preto com laranja, faixa zebrada, foto de capacete genérica, cards iguais em grade, rótulo pequeno em
caixa alta acima de título, número decorativo 01/02/03, fade-up em tudo, gradiente, ícone sem função.

STACK: Astro estático, TypeScript strict, pnpm. Three.js só na abertura e carregado depois do LCP. Sem GSAP/Lenis.
METAS: LCP < 2 s no 4G, CLS < 0,05, INP < 200 ms, Lighthouse ≥ 95, JS inicial < 35 KB gz (fora o 3D), AA.
prefers-reduced-motion e ausência de WebGL têm versão completa e bonita, não uma tela vazia.

CONTATO HOJE: cpr.empconstrucao@gmail.com e instagram.com/cpr.emp. WhatsApp PENDENTE.
REFERÊNCIA VIVA: prototipo/cpr-abertura-prototipo.html (rodar) e prototipo/abertura-fonte-legivel.html (ler).

COMO TRABALHAR: docs/CPR_PACOTE_PROMPTS_CODE.md. Uma sessão = um prompt = um commit.
COMANDOS: pnpm dev · pnpm test · pnpm midia (atualiza media.manifest.json) · pnpm build:dev (prévia, noindex) ·
pnpm build (produção: falha enquanto houver bloqueante em src/config/empresa.ts).
O build tira de dist/media tudo que o manifest não libera (src/lib/midia.ts).
