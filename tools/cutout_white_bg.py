"""흰 배경 제품 이미지를 누끼(투명 배경) PNG로 변환.
가장자리에서 시작해 '순백에 가까운' 연결 영역만 투명 처리(flood fill)하므로, 제품 내부의 흰색(라벨 등)은 보존된다.
경계 1~2px은 밝기에 따라 반투명 처리해 계단 현상을 줄인다.  usage: cutout_white_bg.py in.png out.png [tol]"""
import sys, zlib, struct
from collections import deque

def read_png(p):
    d = open(p, 'rb').read(); assert d[:8] == b'\x89PNG\r\n\x1a\n'
    i, idat = 8, b''
    while i < len(d):
        ln = struct.unpack('>I', d[i:i+4])[0]; t = d[i+4:i+8]; c = d[i+8:i+8+ln]; i += 12 + ln
        if t == b'IHDR': w, h, bd, ct = struct.unpack('>IIBB', c[:10])
        elif t == b'IDAT': idat += c
    assert bd == 8 and ct in (2, 6), (bd, ct)
    bpp = 3 if ct == 2 else 4; raw = zlib.decompress(idat); stride = w * bpp
    out = bytearray(h * stride); prev = bytearray(stride); pos = 0
    for y in range(h):
        f = raw[pos]; line = bytearray(raw[pos+1:pos+1+stride]); pos += 1 + stride
        for x in range(stride):
            a = line[x-bpp] if x >= bpp else 0; b = prev[x]; c = prev[x-bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + ((a + b) >> 1)) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2*c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out[y*stride:(y+1)*stride] = line; prev = line
    return w, h, bpp, out

def write_png(p, w, h, rgba):
    raw = b''.join(b'\x00' + bytes(rgba[y*w*4:(y+1)*w*4]) for y in range(h))
    def chunk(t, c): return struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c) & 0xffffffff)
    open(p, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))

src, dst = sys.argv[1], sys.argv[2]; tol = int(sys.argv[3]) if len(sys.argv) > 3 else 6
w, h, bpp, px = read_png(src)
def rgb(i): o = i * bpp; return px[o], px[o+1], px[o+2]
def is_bg(i): r, g, b = rgb(i); return min(r, g, b) >= 255 - tol
bg = bytearray(w * h); q = deque()
for x in range(w):
    for y in (0, h - 1):
        i = y*w + x
        if not bg[i] and is_bg(i): bg[i] = 1; q.append(i)
for y in range(h):
    for x in (0, w - 1):
        i = y*w + x
        if not bg[i] and is_bg(i): bg[i] = 1; q.append(i)
while q:
    i = q.popleft(); x, y = i % w, i // w
    for nx, ny in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
        if 0 <= nx < w and 0 <= ny < h:
            j = ny*w + nx
            if not bg[j] and is_bg(j): bg[j] = 1; q.append(j)
rgba = bytearray(w * h * 4)
for i in range(w * h):
    r, g, b = rgb(i); o = i * 4
    if bg[i]: rgba[o:o+4] = bytes((255, 255, 255, 0)); continue
    x, y = i % w, i // w
    edge = any(0 <= nx < w and 0 <= ny < h and bg[ny*w+nx] for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)))
    a = 255
    if edge:  # 경계: 흰색에 가까울수록 투명 (안티앨리어싱 보존)
        m = min(r, g, b); a = max(0, min(255, int((255 - m) * 255 / 40)))
        if a > 0:  # 흰색 번짐 제거(언프리멀티플라이)
            k = a / 255; r, g, b = [max(0, min(255, int(round((c - 255 * (1 - k)) / k)))) for c in (r, g, b)]
    rgba[o:o+4] = bytes((r, g, b, a))
write_png(dst, w, h, rgba)
print('done', w, h, 'bg pixels', sum(bg))
