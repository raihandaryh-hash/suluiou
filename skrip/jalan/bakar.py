"""Bangun ulang gambar jalan kampung: npx vite build --config skrip/jalan/vite.config.ts, lalu python3 skrip/jalan/bakar.py"""
import asyncio, base64, io, json, subprocess, time
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
AKAR = Path(__file__).resolve().parents[2]
PALET = ["1e1a29","3a2433","5b2a2f","8f2f2c","c8402f","e8693a","f29a4a","ffc22e","ffe08a","fff6de","f0dcb4","d9b77e","b98654","8f633c","62432f","173a5e","24588a","3f86b3","7fbfd6","cfeef5","1d4d44","2f7a55","5aa552","9bc95a","d3df7a","6d4a7c","a9669a","e3a0b8","8d8f98","c9c4b6"]
async def ambil():
    s = subprocess.Popen(["python3", "-m", "http.server", "8677", "-d", "/tmp/bakar"], stderr=-3, stdout=-3); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]); c = await b.new_page(); c.on("pageerror", lambda e: print(e)); await c.goto("http://localhost:8677/"); await c.wait_for_function("document.title==='siap'", timeout=90000); return await c.evaluate("window.SEMUA")
    finally: s.terminate()
def lab(x):
    x = x / 255; x = np.where(x > .04045, ((x + .055) / 1.055) ** 2.4, x / 12.92) @ np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]]) / np.array([.9505,1,1.089]); f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def susun(S, nama, W):
    P = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in PALET]); LP = lab(P.astype(float)); G = []
    for g in S:
        a = np.array(Image.open(io.BytesIO(base64.b64decode(g["url"].split(",")[1]))).convert("RGBA")); d = ((lab(a[..., :3].astype(float))[..., None, :] - LP) ** 2 @ np.array([.7, 1, 1])).argmin(-1).astype(np.uint8); d[a[..., 3] < 128] = 255
        ys, xs = np.where(d != 255); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; G.append((g["nama"], d[y0:y1, x0:x1], int(g["ox"] - x0), int(g["oy"] - y0)))
    G.sort(key=lambda x: -x[1].shape[0]); x = y = t = 0; L = {}
    for n, d, ox, oy in G:
        h, w = d.shape
        if x + w > W: x = 0; y += t + 1; t = 0
        L[n] = [x, y, w, h, ox, oy]; x += w + 1; t = max(t, h)
    A = np.full((y + t, W), 255, np.uint8)
    for n, d, *_ in G: a = L[n]; A[a[1]:a[1] + a[3], a[0]:a[0] + a[2]] = d
    A[A == 255] = len(PALET); im = Image.fromarray(A, "P"); im.putpalette([v for c in P for v in c] + [0, 0, 0]); out = AKAR / "src"; (out / nama).parent.mkdir(exist_ok=True); im.save(out / f"{nama}.png", optimize=True, transparency=len(PALET), bits=5)
    (out / f"{nama}.json").write_text(json.dumps(L, separators=(",", ":"))); print(im.size, len(L), (out / f"{nama}.png").stat().st_size, (out / f"{nama}.json").stat().st_size)
A, B, C = asyncio.run(ambil()); susun(A, "jalan/gambar", 1024); susun(B, "dunia/dunia", 1024); susun(C, "jendela/kisah", 512)
