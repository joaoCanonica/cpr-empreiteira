"""Gera src/fontes/saira-cpr.woff2: a Saira do @fontsource só com a faixa de eixos que o site usa.
Rode apenas se a faixa mudar:  pip install fonttools brotli && python3 scripts/recortar-saira.py
Imprime também os números do fallback que ficam em src/styles/fontes.css."""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "node_modules/@fontsource-variable/saira/files/saira-latin-wdth-normal.woff2"
DESTINO = RAIZ / "src/fontes/saira-cpr.woff2"
FAIXA = {"wght": 640, "wdth": (70, 80)}

fonte = instancer.instantiateVariableFont(TTFont(ORIGEM), FAIXA)
fonte.flavor = "woff2"
fonte.save(DESTINO)
print(DESTINO.name, DESTINO.stat().st_size, "bytes")

if len(sys.argv) > 1:  # caminho de Arial ou Liberation Sans Bold, que têm as mesmas larguras
    TEXTO = "Era só um desenho. Estrutura de concreto armado, da fundação à última laje. Laje por laje. Desforma"
    def largura(f):
        mapa, h = f.getBestCmap(), f["hmtx"]
        return sum(h[mapa[ord(c)]][0] for c in TEXTO) / f["head"].unitsPerEm
    titulo = instancer.instantiateVariableFont(TTFont(ORIGEM), {"wght": 640, "wdth": 78})
    ajuste = largura(titulo) / largura(TTFont(sys.argv[1]))
    upm, hhea = titulo["head"].unitsPerEm, titulo["hhea"]
    print(f"size-adjust {ajuste:.2%} ascent {hhea.ascent/upm/ajuste:.2%} descent {-hhea.descent/upm/ajuste:.2%} gap {hhea.lineGap/upm/ajuste:.2%}")
