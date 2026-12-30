"""Bangun ulang gambar kisah: npx vite build --config skrip/jendela/vite.config.ts, lalu python3 skrip/jendela/bakar.py
Satu gambar RGBA: kotak kiri-atas warnanya, di bawahnya arah permukaan dengan susunan yang sama persis."""
import asyncio, base64, io, json, subprocess, time
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
AKAR = Path(__file__).resolve().parents[2]; W = 1024
async def ambil():
    s = subprocess.Popen(["python3", "-m", "http.server", "8678", "-d", "/tmp/bakar-jendela"], stderr=-3, stdout=-3); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]); c = await b.new_page(); c.on("pageerror", lambda e: print(e)); await c.goto("http://localhost:8678/"); await c.wait_for_function("document.title==='siap'", timeout=170000); return await c.evaluate("window.SEMUA")
    finally: s.terminate()
buka = lambda u: np.array(Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA"))
G = []
for g in asyncio.run(ambil()):
    a, n = buka(g["url"]), buka(g["arah"]); d = a[..., 3] > 127; ys, xs = np.where(d); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    G.append((g["nama"], a[y0:y1, x0:x1], n[y0:y1, x0:x1], int(g["ox"] - x0), int(g["oy"] - y0)))
G.sort(key=lambda x: (-x[1].shape[0], x[0])); L = {}; rak = []; H = 0
for n, a, _, ox, oy in G:
    h, w = a.shape[:2]
    for r in rak:
        if r[1] + w < W and h <= r[2]: break
    else: r = [H, 0, h]; rak.append(r); H += h + 1
    L[n] = [r[1], r[0], w, h, ox, oy]; r[1] += w + 1
T = 256
while T < H: T += 256
A, N = np.zeros((T, W, 4), np.uint8), np.zeros((T, W, 4), np.uint8)
for n, a, m, *_ in G:
    x, y, w, h = L[n][:4]; d = a[..., 3] > 127; A[y:y+h, x:x+w][d] = a[d]; q = (m // 32) * 32 + 16; N[y:y+h, x:x+w][d] = q[d]
for M, f in ((A, "kisah"), (N, "arah")):
    im = Image.fromarray(M, "RGBA"); im = Image.fromarray(np.array(im)); p = im.convert("RGB").quantize(127, dither=Image.Dither.NONE, method=Image.Quantize.MEDIANCUT); i = np.array(p) + 1; i[M[..., 3] == 0] = 0; o = Image.fromarray(i.astype(np.uint8), "P"); o.putpalette([0, 0, 0] + p.getpalette()[:381]); o.save(AKAR / f"src/jendela/{f}.png", optimize=True, transparency=0, bits=8)
(AKAR / "src/jendela/kisah.json").write_text(json.dumps(L, separators=(",", ":")))
print(T, H, len(L), [(AKAR / f"src/jendela/{f}").stat().st_size for f in ("kisah.png", "arah.png", "kisah.json")])
