#!/usr/bin/env bash
# WAXLO · organiza o repo cpr-empreiteira. Rode na raiz do repo:  bash cpr-repo-kit/organizar-repo.sh
set -euo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"
[ -d .git ] && ls SaveClip.App_* >/dev/null 2>&1 || { echo "Rode na raiz do repo cpr-empreiteira (com os arquivos SaveClip)"; exit 1; }
mkdir -p _brutos/imagens _brutos/videos _brutos/logo
m(){ for f in $1; do [ -e "$f" ] && { git mv "$f" "$2" 2>/dev/null || mv "$f" "$2"; }; done; true; }
m 'SaveClip.App_828776555*' _brutos/imagens/porto-belo-crescimento-exige-estrutura.jpg
m 'SaveClip.App_870426416*' _brutos/imagens/uniforme-cpr-pb.jpg
m 'SaveClip.App_884669513*' _brutos/imagens/litoral.jpg
m 'SaveClip.App_948592896*' _brutos/imagens/capa-gestao-e-planejamento.jpg
m 'SaveClip.App_958142363*' _brutos/imagens/vega-aerea.jpg
m 'SaveClip.App_958219969*' _brutos/imagens/square-esquina.jpg
m 'SaveClip.App_AQMKAiQe*' _brutos/videos/v1-planejamento-e-execucao.mp4
m 'SaveClip.App_AQMPf66f*' _brutos/videos/v2-perguntas-e-respostas.mp4
m 'SaveClip.App_AQMd_MI0*' _brutos/videos/v3-vega-26-pavimentos.mp4
m 'SaveClip.App_AQMg2pY_*' _brutos/videos/v4-gestao-de-projetos.mp4
m 'SaveClip.App_AQMhZZvZ*' _brutos/videos/v5-fim-de-ano.mp4
m 'SaveClip.App_AQMkR96S*' _brutos/videos/v6-trabalho-em-um-pavimento.mp4
m 'SaveClip.App_AQPBcqQ5*' _brutos/videos/v7-atualizacao-vega-square.mp4
m 'logo.jpg' _brutos/logo/logo-150px.jpg
mkdir -p brand public docs prototipo
cp -R "$KIT/brand/." brand/; cp -R "$KIT/public/." public/; cp -R "$KIT/docs/." docs/; cp -R "$KIT/prototipo/." prototipo/
echo "Pronto. Abra o Claude Code aqui e cole o PROMPT 0 de docs/CPR_PACOTE_PROMPTS_CODE.md"
