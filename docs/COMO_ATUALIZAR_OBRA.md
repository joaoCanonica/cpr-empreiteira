# Como atualizar uma obra no site

Cada obra tem um arquivo. Para atualizar, você acrescenta um bloco no fim dele. O site refaz sozinho o desenho,
a tabela, a data de atualização e a parte de obras da página inicial.

| Obra | Arquivo |
|---|---|
| Vega | `src/content/obras/vega.yaml` |
| Square | `src/content/obras/square.yaml` |

## Passo a passo

1. Abra o arquivo da obra no GitHub e clique no lápis (editar).
2. Vá até o fim e cole este bloco. Os espaços no começo de cada linha importam: copie como está.

```yaml
  - data: 2027-01-20
    texto: "3º pavimento de garagem concretado"
    executados: 3
```

3. Troque os valores:
   - **data**: ano-mês-dia do registro.
   - **texto**: o que aconteceu, em uma frase, sem ponto no fim. Só escreva o que você viu ou tem anotado.
   - **executados**: quantas lajes já estão concretadas no total, contando de baixo. Nenhuma laje nova? Apague a linha.
4. Clique em **Commit changes**.

## Com foto

A foto aparece quando a pessoa toca na laje.

1. Coloque o arquivo `.jpg` em `public/media/obras/`.
2. Peça para rodar `pnpm midia` e preencher a foto em `media.manifest.json`: de onde veio, o que mostra (`alt`) e se
   dá para reconhecer alguém. **Foto nova entra bloqueada.** Com rosto ou nome no capacete, só vai ao ar com
   autorização por escrito.
3. Acrescente a linha no bloco, com o dia da foto:

```yaml
    foto: { arquivo: obras/nome-da-foto.jpg, data: 2027-01-20 }
```

## O que não fazer

- Não prometa prazo. O que falta aparece tracejado, sem data.
- Não apague os blocos antigos: eles são o histórico da obra.
- Não diminua o número de `executados`. O site não publica e avisa o erro.

## Se der erro

O site antigo continua no ar. Veja se as datas estão em ordem, da mais antiga para a mais nova, se o texto está entre
aspas e se os espaços do começo das linhas estão iguais aos do bloco de cima.
