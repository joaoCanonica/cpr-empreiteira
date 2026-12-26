# CPR EMPREITEIRA · PACOTE DE PROMPTS PARA O CLAUDE CODE (SUPER PREMIUM)

> WAXLO · 25/12/2026 · **uma sessão = um prompt = um commit**
> Antes: extraia o zip na raiz do repo e rode `bash cpr-repo-kit/organizar-repo.sh`.
> Prompts 2 e 5 (3D e interativo): use o melhor modelo e o esforço máximo. Os outros, padrão.

---

## BLOCO DE CONTEXTO (o Prompt 0 salva em CLAUDE.md e AGENTS.md)

```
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
```

---

## PROMPT 0 — Fundação

```
Leia docs/CPR_INVESTIGACAO_CLIENTE.md e docs/CPR_MAPA_MIDIA.md. Salve o BLOCO DE CONTEXTO em CLAUDE.md e AGENTS.md.
1. Crie o projeto Astro na raiz sem apagar brand/, public/, docs/, prototipo/ e _brutos/. Exclua _brutos/ e
   prototipo/ do deploy (.vercelignore).
2. src/config/empresa.ts com Campo<T> = { v: T|null; s: 'confirmado'|'aviso'|'bloqueante' }:
   razão social, CNPJ, endereço, e-mail e Instagram = confirmado. whatsapp = aviso. responsavelTecnico = aviso.
   autorizacaoMSantos = bloqueante. historiaAprovada = bloqueante. socia = aviso.
3. Content collection "obras" (Zod) com vega e square:
   vega: M. Santos; Rua José Roberto Otto, Perequê, Porto Belo; pavimentos 26; altura 91 m.
     marcos: 2026-09-29 "Preparação da estrutura, cerca de 50 toneladas de aço na etapa" ·
     2026-10-27 "1º pavimento de garagem concretado: mais de 400 m³ de concreto e 70 toneladas de aço" ·
     2026-12-01 "Indo para o 3º pavimento de garagem".
   square: M. Santos; Rua Dorvalino Voltolini, Perequê, Porto Belo; pavimentos null (aviso).
     marcos: 2026-09-29 "Desforma" · 2026-10-27 "Pronto para concretar o 1º pavimento de garagem" ·
     2026-12-01 "Laje do 2º pavimento de garagem: 15 toneladas de aço, 160 m³ de concreto a receber".
4. src/lib/contato.ts: única função que gera mailto e, quando existir, wa.me. O botão usa WhatsApp se confirmado,
   senão e-mail. Trocar o status no config muda o site inteiro.
5. media.manifest.json gerado por script: arquivo, origem, qualidade, pessoaIdentificavel, autorizacao, alt.
6. Layout base, metadados, favicon, skip-link, faixa de pendências só em localhost.
ACEITE: build de dev passa; build de produção falha listando os bloqueantes. Commit "chore: fundação".
```

## PROMPT 1 — Sistema visual

```
Fontes self-hosted (@fontsource-variable/saira, eixo wdth, e instrument-sans), subset latin, preload só da Saira,
fallback com size-adjust. tokens.css com cores, escala fluida (h1 até 7.6rem), grid de 12 colunas, raio máximo 2px.
Componentes: <Logo variante>, <Botao>, <Contato contexto>, <Foto> (lê o manifest e BLOQUEIA imagem sem autorização),
<Cota> (linha de cota com medida real), <Ilustrativo>.
Botão: grafite; hover verde uniforme. Foco sempre visível.
Página /_estilo (noindex) com tudo, e razão de contraste escrita ao lado de cada par.
ACEITE: AA em todos os pares; CLS de fonte ≈ 0; capturas 390 e 1440. Commit "feat: sistema visual".
```

## PROMPT 2 — A PRANCHA (abertura 3D) · esforço máximo

```
Abra prototipo/cpr-abertura-prototipo.html no navegador e role até o fim. Leia abertura-fonte-legivel.html.
Esse é o comportamento aprovado: porte para o Astro e SUPERE em acabamento, sem mudar a ideia.

1. PRIMEIRA PINTURA SEM JS: a planta vista de cima é um SVG inline idêntico ao primeiro quadro do 3D (mesma posição
   e escala). O h1 "Era só um desenho." é o LCP. O Three.js entra com import() depois do load; quando o canvas
   estiver pronto, troca o SVG sem salto visível.
2. SEQUÊNCIA (progresso 0 a 1 da trilha): planta → câmera inclina → Pré-montagem (ferros de espera) → Montagem
   (escoras, fôrma, malha) → Concretagem (o concreto avança sobre a malha) → Desforma (fôrma desce) →
   "Laje por laje." com contador até 26 → frase final com o contato.
3. MELHORAR em relação ao protótipo: borda das lajes com fio fino de desenho; ferros nascendo em ordem de eixo;
   concreto fresco mais escuro que clareia ao curar; sombra de contato; ao final, luz de fim de tarde do litoral.
   Nada de textura pesada, nada de modelo baixado: tudo procedural e instanciado.
4. Renderizar SÓ quando o progresso mudar. DPR máximo 2 (1,5 no celular). Parar fora da tela. Liberar memória ao sair.
5. Celular: prédio em cima, texto embaixo, contador à esquerda. Nada coberto pelo botão do topo.
6. Movimento reduzido: estado final parado, trilha com altura de uma tela e as quatro etapas em lista logo abaixo.
   Sem WebGL: SVG da planta e o mesmo texto.
7. Botão "Pular abertura" visível ao foco do teclado e link discreto na nota inferior.
ACEITE: LCP < 2 s; 3D < 150 KB gz; 60 fps no desktop e ≥ 40 em celular médio; rolar para trás funciona; capturas em
0, 18, 33, 43, 53, 74 e 100% nos dois tamanhos. Commit "feat: abertura A Prancha".
```

## PROMPT 3 — Home

```
Depois da abertura, nesta ordem. Cada seção com composição própria.
1. O QUE FAZEMOS / O QUE NÃO FAZEMOS: duas colunas francas. Fazemos: fundação e locação de estacas, fôrma, armação,
   concretagem, desforma, até a última laje. Não fazemos: incorporação e acabamento. Fecho: "Estrutura é a base de
   tudo. Por isso é só isso que a gente faz." É o maior diferencial: tratar como manifesto, não como lista de serviços.
2. OBRAS HOJE: Vega e Square lado a lado, cada uma com o corte do prédio em SVG (executado cheio, futuro tracejado),
   último marco com data e um dado forte (Vega: mais de 400 m³ e 70 toneladas em um pavimento). Vídeo canteiro-loop
   só toca visível, com poster. Se autorizacaoMSantos não estiver confirmado, a seção não é gerada.
3. O ERRO QUE SOBE (placeholder; vem no Prompt 5).
4. A HISTÓRIA (teaser): três frases e link.
5. FICHA DA OBRA (placeholder; vem no Prompt 7).
Rodapé: logo negativo grande, contato, CNPJ, endereço, Instagram.
ACEITE: nenhuma palavra da lista proibida (script no CI); capturas 390/1440. Commit "feat: home".
```

## PROMPT 4 — /obras

```
Página com as duas obras. Para cada uma: foto aérea em largura total (vega-aerea-grua.jpg, square-esquina.jpg), ficha
(local, construtora, pavimentos, etapa), CORTE POR LAJE: elevação em SVG gerada a partir do config, uma linha por
pavimento; tocar em um pavimento executado mostra data, dado e foto. Futuro tracejado, sem prever prazo.
Galeria com as fotos B em tamanho médio (elas têm 720 px: nunca em tela cheia).
Atualizar obra = acrescentar um marco no arquivo. Explicar em docs/COMO_ATUALIZAR_OBRA.md em linguagem de leigo.
ACEITE: corte navegável por teclado; tabela equivalente para leitor de tela; capturas. Commit "feat: obras".
```

## PROMPT 5 — O ERRO QUE SOBE · esforço máximo

```
Módulo interativo da home e de /metodo. Baseado na fala do mestre de obras: uma viga fora de medida, se concretada,
atrapalha os próximos passos.
SVG em elevação com 8 pavimentos no prumo. Um controle (input range real, com rótulo "Desvio no pilar do térreo")
desloca o pilar de 0 a 30 mm. O desvio segue pelos andares: eixo original em linha fina, estrutura real por cima, e a
diferença cotada em cada nível. Texto muda por faixa, sem alarme e sem prometer cálculo:
  0: "No prumo. Pode seguir."  ·  baixo: "Parece pouco. O andar de cima já herda."  ·
  alto: "Agora todos os passos seguintes precisam corrigir este."
Botão "Conferir antes de concretar" devolve ao prumo e mostra a sequência de conferência: medida, fôrma limpa,
segurança, liberação.
Escala do desvio exagerada: escrever "Escala ampliada para visualização. Ilustração, não é cálculo estrutural."
Mesma linguagem gráfica da Prancha. Funciona por toque, mouse e teclado; aria-valuetext em pt-BR.
ACEITE: < 8 KB gz; sem dependência; o próprio visitante entende em 5 segundos sem ler o parágrafo. Commit "feat: erro que sobe".
```

## PROMPT 6 — /metodo e /a-cpr

```
/metodo: o ciclo do pavimento em quatro etapas com fotos reais; "Conferir também é executar" com o módulo do Prompt 5;
gestão (a obra começa no escritório; quando surge imprevisto, equipes e frentes são realocadas); FAQ com as quatro
perguntas do vídeo de 18/11: O que a CPR faz exatamente? Por que só focar na estrutura?
Qual é o maior desafio na execução da estrutura? Como vocês garantem a qualidade?
Respostas reescritas a partir das falas, sem inventar.
/a-cpr: a história em tela de leitura, larga e silenciosa. A menina que pedia para ir à obra com o pai; o projeto
aberto no meio da laje; "para mim, era só um desenho". A planta da abertura volta aqui, parada, ao lado do texto.
Reservar espaço para o vídeo da entrevista (14/12) quando vier o original. Texto com status aviso até a cliente
aprovar; sem nome, idade ou foto enquanto não houver autorização. Depois: dados da empresa em tabela simples.
ACEITE: capturas; nenhuma informação fora do config ou da investigação. Commit "feat: método e história".
```

## PROMPT 7 — Ficha da Obra, contato e trabalhe

```
FICHA DA OBRA (/contato e fim da home): cidade (Porto Belo, Itapema, outra), pavimentos (número), etapa (projeto,
fundação, estrutura iniciada), início previsto (mês/ano), link do projeto (opcional, URL), nome, empresa, contato.
Uma pergunta por vez no celular; tudo visível no desktop. Ao lado, a planta ganha pavimentos conforme o número digitado.
Envio: função serverless com serviço de e-mail (variável de ambiente; sem chave no repo), honeypot e limite por IP.
Se falhar, abre o e-mail já preenchido. Nunca perder o que foi digitado. Sem preço e sem prazo automático.
Mensagem de sucesso sem prometer tempo de resposta (PENDENTE com a cliente).
/trabalhe: função (carpinteiro, armador, pedreiro, servente, outra), cidade, telefone, experiência em uma linha.
Caminho separado da construtora desde o menu. NADA de pop-up. Só abrir se a CPR confirmar que quer receber.
/privacidade: LGPD, finalidade de cada formulário, prazo de guarda (PENDENTE), canal de exclusão.
ACEITE: erros claros ao lado do campo, teclado e leitor de tela ok; teste de falha de envio. Commit "feat: contato".
```

## PROMPT 8 — SEO e GEO

```
Títulos: home "Empreiteira de estrutura de concreto armado em Porto Belo e Itapema | CPR".
JSON-LD: GeneralContractor (endereço, areaServed Porto Belo e Itapema, taxID, sameAs Instagram), FAQPage, BreadcrumbList.
Sem AggregateRating e sem numberOfEmployees.
llms.txt e /cpr.md: quem é, o que faz, o que não faz, onde atua, obras com etapa e data, contato.
Cada obra com data de atualização visível e dateModified.
sitemap, robots, canonical, OG 1200×630 com o prédio 3D pronto + logo (gerar imagem no build).
docs/GOOGLE_BUSINESS_PROFILE.md: textos e categorias para a ficha (endereço de Nova Trento, área de atendimento litoral).
docs/TESTE_IA.md: as 5 perguntas para refazer 30 e 60 dias após o lançamento. Primeira:
"empreiteira estrutura de concreto armado Itapema Porto Belo" (em 25/12/2026 a CPR não aparecia).
ACEITE: validador de schema sem erro. Commit "feat: seo e geo".
```

## PROMPT 9 — QA final

```
1. Lighthouse mobile e desktop ≥ 95 em todas as páginas; registrar em docs/QA.md com data.
2. axe, teclado, zoom 200%, movimento reduzido, sem WebGL, sem JS.
3. scripts/verdade.mjs falha o build se achar: termos proibidos do contexto, imagem de referencia/, foto com pessoa sem
   autorização, 3D sem "ilustrativo", wa.me ou mailto fora de contato.ts.
4. Revisão "cara de IA": abrir cada página em 1440 e perguntar se ela serviria para outra empreiteira trocando o logo.
   Se servir, refazer a seção.
5. Vídeo de 20 s da abertura (desktop e celular) para a apresentação à cliente.
ACEITE: build de produção só passa com M. Santos e história aprovadas. Commit "chore: qa".
```
