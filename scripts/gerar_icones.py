"""Gera os ícones do app (PNG) em public/, só com a biblioteca padrão.

Desenho: quadrado em degradê roxo → azul com cantos arredondados e as letras "cf" em
branco, desenhadas como formas geométricas (sem fonte). Rodar na raiz:
    python3 scripts/gerar_icones.py
"""

import math
import struct
import zlib
from pathlib import Path

ROXO = (128, 98, 194)  # --grad-1 do globals.css (#8062c2)
AZUL = (47, 107, 208)  # --accent do globals.css (#2f6bd0)
BRANCO = (255, 255, 255)


def _dentro_de_arco(x: float, y: float, cx: float, cy: float, r_ext: float, r_int: float, abertura_graus: float) -> bool:
    """Anel (como um "c") com uma abertura à direita."""
    d = math.hypot(x - cx, y - cy)
    if not (r_int <= d <= r_ext):
        return False
    angulo = math.degrees(math.atan2(y - cy, x - cx))  # 0 = direita
    return abs(angulo) > abertura_graus / 2


def _cor(x: float, y: float, completo: bool) -> tuple[int, int, int, int]:
    """Cor do pixel em coordenadas de 0 a 1. completo=False: ícone 'maskable' sem cantos."""
    if completo:
        raio = 0.22
        cx = min(max(x, raio), 1 - raio)
        cy = min(max(y, raio), 1 - raio)
        if math.hypot(x - cx, y - cy) > raio:
            return (0, 0, 0, 0)
    # Letras dentro da área segura (80% central), para o Android poder recortar em círculo.
    # "c": anel com abertura à direita.
    if _dentro_de_arco(x, y, 0.36, 0.56, 0.17, 0.105, 80):
        return (*BRANCO, 255)
    # "f": haste vertical, curva no topo e travessão.
    haste = 0.60 <= x <= 0.665 and 0.33 <= y <= 0.73
    travessao = 0.53 <= x <= 0.76 and 0.45 <= y <= 0.505
    curva = _dentro_de_arco(x, y, 0.71, 0.36, 0.11, 0.045, 0) and y <= 0.36 and x >= 0.60
    if haste or travessao or curva:
        return (*BRANCO, 255)
    t = (x + y) / 2  # do canto de cima à esquerda ao de baixo à direita
    r, g, b = (round(de + (ate - de) * t) for de, ate in zip(ROXO, AZUL))
    return (r, g, b, 255)


def _png(tamanho: int, completo: bool) -> bytes:
    amostras = 3  # suavização: 3x3 amostras por pixel
    linhas = bytearray()
    for py in range(tamanho):
        linhas.append(0)  # filtro "nenhum" da linha
        for px in range(tamanho):
            soma = [0, 0, 0, 0]
            for sy in range(amostras):
                for sx in range(amostras):
                    x = (px + (sx + 0.5) / amostras) / tamanho
                    y = (py + (sy + 0.5) / amostras) / tamanho
                    r, g, b, a = _cor(x, y, completo)
                    soma[0] += r * a
                    soma[1] += g * a
                    soma[2] += b * a
                    soma[3] += a
            alfa = soma[3] / (amostras * amostras)
            if soma[3] == 0:
                linhas += bytes((0, 0, 0, 0))
            else:
                linhas += bytes((round(soma[0] / soma[3]), round(soma[1] / soma[3]), round(soma[2] / soma[3]), round(alfa)))

    def bloco(tipo: bytes, dados: bytes) -> bytes:
        return struct.pack(">I", len(dados)) + tipo + dados + struct.pack(">I", zlib.crc32(tipo + dados) & 0xFFFFFFFF)

    cabecalho = struct.pack(">IIBBBBB", tamanho, tamanho, 8, 6, 0, 0, 0)  # RGBA 8 bits
    return b"\x89PNG\r\n\x1a\n" + bloco(b"IHDR", cabecalho) + bloco(b"IDAT", zlib.compress(bytes(linhas), 9)) + bloco(b"IEND", b"")


def main() -> None:
    pasta = Path(__file__).resolve().parent.parent / "public"
    pasta.mkdir(exist_ok=True)
    arquivos = {
        "icon-192.png": (192, True),
        "icon-512.png": (512, True),
        "icon-maskable-512.png": (512, False),  # Android recorta no formato que quiser
        "apple-touch-icon.png": (180, False),  # iPhone arredonda sozinho
    }
    for nome, (tamanho, completo) in arquivos.items():
        (pasta / nome).write_bytes(_png(tamanho, completo))
        print(f"public/{nome} ({tamanho}x{tamanho})")


if __name__ == "__main__":
    main()
