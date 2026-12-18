"""Makes public/img/linen.png: a faint, seamless linen-paper weave for the RSVP card.

Only white and black at low opacity, balanced so the paper keeps the color under it. 400px,
drawn at 200px for sharp screens. Run from the repo root: python3 scripts/make-linen.py
"""
import math
import random
import struct
import zlib

N = 400
PEAK = 0.034  # the strongest thread's opacity
random.seed(7)


def threads():
    """N parallel threads, each fading in and out along its length; wraps at both ends."""
    rows = []
    for _ in range(N):
        base = random.gauss(0, 1)
        waves = [(random.randint(1, 7), random.uniform(0, 2 * math.pi), random.gauss(0, 0.55)) for _ in range(4)]
        rows.append([base * 0.6 + sum(a * math.sin(2 * math.pi * f * i / N + p) for f, p, a in waves) for i in range(N)])
    # Soften across neighbors, so a thread is about one CSS pixel thick.
    return [
        [(rows[y - 1][x] + 2 * rows[y][x] + rows[(y + 1) % N][x]) / 4 for x in range(N)]
        for y in range(N)
    ]


weft, warp = threads(), threads()
cloth = [[weft[y][x] + warp[x][y] + random.gauss(0, 0.25) for x in range(N)] for y in range(N)]
mean = sum(map(sum, cloth)) / N**2
sd = math.sqrt(sum((v - mean) ** 2 for row in cloth for v in row) / N**2)

# 15 levels: 0-6 black, 7 clear, 8-14 white. White barely shows on cream, so it runs stronger.
palette = b''.join(bytes([0 if i < 7 else 255] * 3) for i in range(16))
alpha = bytes(min(255, round(255 * PEAK * abs(i - 7) / 7 * (1 if i < 7 else 5))) for i in range(15)) + b'\0'
raw = bytearray()
for row in cloth:
    raw.append(0)
    q = [max(0, min(14, round(7 + 7 * (v - mean) / (2.4 * sd)))) for v in row]
    raw.extend(q[i] << 4 | q[i + 1] for i in range(0, N, 2))


def chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))


with open('public/img/linen.png', 'wb') as f:
    f.write(
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', N, N, 4, 3, 0, 0, 0))
        + chunk(b'PLTE', palette)
        + chunk(b'tRNS', alpha)
        + chunk(b'IDAT', zlib.compress(bytes(raw), 9))
        + chunk(b'IEND', b'')
    )
