# CPR Empreiteira · site

Contexto e regras: `CLAUDE.md`. Etapas: `docs/CPR_PACOTE_PROMPTS_CODE.md`.

```bash
pnpm install
pnpm dev
```

- **Confirmar um dado:** edite `src/config/empresa.ts`, preencha `v` e troque `s` para `'confirmado'`.
- **Liberar uma foto com pessoa:** com a autorização por escrito em mãos, marque `"autorizacao": true` em `media.manifest.json`.
- **Foto nova:** coloque em `public/media`, rode `pnpm midia` e preencha a entrada. Ela entra bloqueada.
- **Prévia:** `pnpm build:dev` (sai com `noindex`). **Produção:** `pnpm build` (falha enquanto faltar domínio, autorização da M. Santos ou aprovação da história).
- **Vercel:** toda branch gera uma prévia e a `main` é a produção (`vercel.json`). Enquanto houver bloqueante, a produção publica a versão de prévia: com `noindex` e sem nada pendente de autorização. Confirmados os três, o próximo envio publica a versão completa.
- **Conferir as regras:** todo build termina em `scripts/verdade.mjs` e falha com texto proibido, foto sem autorização, 3D sem aviso ou contato fora do lugar. Último QA em `docs/QA.md`.
