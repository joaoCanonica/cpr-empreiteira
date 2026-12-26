"""Gera src/og/letras.json: as frases da imagem de compartilhamento em curvas, na Saira do site.
Assim o build não depende de fonte instalada no servidor. Rode apenas se uma frase mudar:
  pip install fonttools brotli uharfbuzz && python3 scripts/letras-og.py"""
import json
from io import BytesIO
from pathlib import Path
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "node_modules/@fontsource-variable/saira/files/saira-latin-wdth-normal.woff2"
FRASES = {
    "titulo": ["Estrutura de", "concreto armado,", "da fundação à", "última laje."],
    "lugar": ["Porto Belo e Itapema"],
    "aviso": ["Modelo 3D ilustrativo"],
}

fonte = instancer.instantiateVariableFont(TTFont(ORIGEM), {"wght": 640, "wdth": 78})
fonte.flavor = None
buf = BytesIO()
fonte.save(buf)
hbf = hb.Font(hb.Face(buf.getvalue()))
upm, glifos, nomes = fonte["head"].unitsPerEm, fonte.getGlyphSet(), fonte.getGlyphOrder()


def curvas(texto):
    b = hb.Buffer()
    b.add_str(texto)
    b.guess_segment_properties()
    hb.shape(hbf, b)
    pena, x, k = SVGPathPen(glifos, lambda v: f"{v:.1f}".rstrip("0").rstrip(".")), 0, 1000 / upm
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        glifos[nomes[info.codepoint]].draw(TransformPen(pena, (k, 0, 0, -k, (x + pos.x_offset) * k, 0)))
        x += pos.x_advance
    return {"texto": texto, "largura": round(x * k), "d": pena.getCommands()}


saida = {nome: [curvas(t) for t in linhas] for nome, linhas in FRASES.items()}
(RAIZ / "src/og/letras.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1) + "\n")
