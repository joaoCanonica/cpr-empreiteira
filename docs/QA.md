# QA final

**Data:** 26/12/2026. **O que foi testado:** build de produção com domínio, autorização da M. Santos, história e /trabalhe
simulados, para todas as páginas existirem. Chromium em contêiner, sem placa de vídeo.

## Lighthouse

Meta: 95 ou mais em tudo. Celular com 4G simulado.

| Página | Aparelho | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| / | mobile | 100 | 100 | 100 | 100 | 0,9 s | 0,000 | 5 ms |
| /obras/ | mobile | 100 | 100 | 100 | 100 | 1,7 s | 0,000 | 0 ms |
| /metodo/ | mobile | 100 | 100 | 100 | 100 | 0,9 s | 0,000 | 0 ms |
| /a-cpr/ | mobile | 100 | 100 | 100 | 100 | 0,6 s | 0,000 | 0 ms |
| /contato/ | mobile | 100 | 100 | 100 | 100 | 0,6 s | 0,000 | 6 ms |
| /trabalhe/ | mobile | 100 | 100 | 100 | 100 | 0,6 s | 0,001 | 0 ms |
| /privacidade/ | mobile | 100 | 100 | 100 | 100 | 0,6 s | 0,006 | 0 ms |
| / | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,000 | 0 ms |
| /obras/ | desktop | 100 | 100 | 100 | 100 | 0,5 s | 0,000 | 0 ms |
| /metodo/ | desktop | 100 | 100 | 100 | 100 | 0,2 s | 0,000 | 0 ms |
| /a-cpr/ | desktop | 100 | 100 | 100 | 100 | 0,2 s | 0,000 | 0 ms |
| /contato/ | desktop | 100 | 100 | 100 | 100 | 0,2 s | 0,000 | 0 ms |
| /trabalhe/ | desktop | 100 | 100 | 100 | 100 | 0,3 s | 0,000 | 0 ms |
| /privacidade/ | desktop | 100 | 100 | 100 | 100 | 0,2 s | 0,000 | 0 ms |

O Lighthouse não rola a página, então não mede a montagem do 3D.

## Condições de uso

As 7 páginas, em cada condição: axe, erro de script, arquivo que não carrega e rolagem lateral.

| Condição | Resultado |
|---|---|
| 1440, 390 e 360 px | sem problema |
| Zoom de 200% e 400% (janela de 1280 px) | sem rolagem lateral, sem violação |
| Movimento reduzido | página completa, abertura parada com as etapas em lista |
| Sem WebGL | igual, com a planta no lugar do 3D |
| Sem JS, 1440 e 390 px | página completa, formulário envia (axe não roda sem JS) |
| Só teclado, 1440 px | todas as paradas visíveis e com foco à vista |

Durante a transição de texto da abertura, o axe acusa contraste baixo por uma fração de segundo. Parado, passa.

## Regras do projeto

`scripts/verdade.mjs` roda no fim de todo build e derruba se achar: termo proibido, imagem de `referencia/`, foto com pessoa
sem autorização, 3D sem "Modelo 3D ilustrativo", `wa.me` ou `mailto` fora de `src/lib/contato.ts`. Cada regra tem um teste
com o erro plantado em `tests/verdade.test.ts`.

| Confirmado em `src/config/empresa.ts` | `astro build` de produção |
|---|---|
| nada | falha |
| M. Santos e história, sem domínio | falha |
| só domínio | falha |
| M. Santos, história e domínio | passa |

## Serviria para outra empreiteira trocando o logo?

| Página | Resposta | Por quê |
|---|---|---|
| Home | não | a história da abertura, o escopo com o que ela não faz, as duas obras por laje |
| /obras | não | duas obras reais, com data em cada laje |
| /metodo | **servia em uma seção** | "A obra começa no escritório" era só texto. Agora mostra a equipe trocando de frente no imprevisto |
| /a-cpr | não | a história é dela |
| /contato | não | o prédio cresce com o número de pavimentos |
| /trabalhe | não | a camiseta da equipe na foto e funções de estrutura |
| /privacidade | sim, e tudo bem | página legal |

Sem a autorização da M. Santos a home perde "Obras hoje", que é a parte mais difícil de copiar.

## Não testado

- Quadros por segundo da abertura em celular médio e em computador com placa de vídeo.
- Safari, Firefox e aparelho real.
- Leitor de tela de verdade.
- Envio de e-mail de verdade: faltam as chaves.
- Validador online do schema.org: rodar com o site no ar.
- "O erro que sobe" com duas pessoas de fora da obra, sem explicar.
