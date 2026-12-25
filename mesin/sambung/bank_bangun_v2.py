#!/usr/bin/env python3
"""Rakit dan periksa bank "mau bangun apa" v2 (masalah -> bangunan -> profesi KBJI 2026).
Masukan bank_bangun_v2.txt; keluaran keluaran/bank_bangun_v2.json. Judul, uraian, dan golongan diambil dari KBJI, tidak diketik.
Gagal bila: kode tak ada di KBJI, judul kena pola penolak, sub-tantangan kurang, atau profesi ganda dalam satu sub-tantangan."""
import csv, json, os, re, subprocess, sys, collections
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = {r["kode"]: r for r in csv.DictReader(open(A + "/sumber/kbji/kbji2026_jabatan.csv", encoding="utf-8"))}
pola = subprocess.run(["node", "-e", "import('./alat/pola_penolak_peran.mjs').then(m=>console.log(m.PERAN_DITOLAK.source))"], cwd=A, capture_output=True, text=True, check=True).stdout.strip()
TOLAK = re.compile(pola, re.I)
TAMPIL = {"1120.01": "Direktur usaha", "2352.03": "Guru bagi murid tunanetra", "3221.05": "Asisten psikiater", "3132.07": "Operator mesin pres daur ulang", "1342.05": "Administrator kesehatan", "1343.02": "Koordinator perawatan lansia",
 "2114.01": "Ahli geologi", "2145.01": "Ahli teknik kimia", "2151.02": "Ahli teknik pembangkit listrik", "2151.03": "Ahli teknik jaringan listrik", "2162.00": "Arsitek lanskap", "2163.04": "Desainer produk",
 "2212.08": "Psikiater", "2264.03": "Terapis lansia", "2269.03": "Terapis okupasi", "2511.01": "Analis bisnis teknologi", "2511.03": "Perancang sistem",
 "2514.00": "Pengembang aplikasi", "2120.07": "Ahli statistik terapan", "2643.04": "Juru bahasa isyarat", "2619.03": "Spesialis kekayaan intelektual", "3331.02": "Agen pengiriman ekspor", "2165.10": "Ahli pemetaan digital (SIG)", "1330.06": "Manajer sistem informasi",
 "1346.03": "Manajer koperasi", "2131.14": "Ahli epidemiologi", "3142.09": "Teknisi pertanian presisi", "1311.14": "Manajer konservasi air"}
out, st, galat = collections.OrderedDict(), None, []
for n, b in enumerate(open(A + "/sambung/bank_bangun_v2.txt", encoding="utf-8"), 1):
    b = b.strip()
    if not b or b[0] == "#": continue
    if b[0] == "@": st = b[2:]; out[st] = []
    elif b[0] == "=": out[st].append({"bangun": b[2:], "peran": []})
    else:
        k, andil = [x.strip() for x in b[2:].split("|")]
        if k not in K: galat.append(f"baris {n}: {k} tidak ada di KBJI"); continue
        r = K[k]; judul = " ".join(r["judul"].split())
        if TOLAK.search(judul) or TOLAK.search(TAMPIL.get(k, "")): galat.append(f"baris {n}: {judul} kena penolak")
        if any(p["kode_kbji"] == k for x in out[st] for p in x["peran"]): galat.append(f"baris {n}: {k} ganda di {st}")
        out[st][-1]["peran"].append({"kode_kbji": k, "judul_kbji": judul, "nama_tampil": TAMPIL.get(k, judul), "golongan": r["golongan_pokok"], "andil": andil, "pintu_nonsarjana": r["kode"][0] in "345678"})
W = [f"k{i}{c}" for i, cs in zip(range(1, 8), ["abc", "abc", "abc", "abc", "abcd", "abcd", "abc"]) for c in cs]
if list(out) != W: galat.append(f"sub-tantangan beda: {set(W) ^ set(out)}")
for s, v in out.items():
    if len(v) != 4 or any(len(x["peran"]) not in (2, 3) for x in v): galat.append(f"{s}: bentuk bukan 4x2 atau 4x3")
for s, v in out.items():
    if not any(p["pintu_nonsarjana"] for x in v for p in x["peran"]): galat.append(f"{s}: tanpa pintu nonsarjana")
if galat: print("\n".join(galat)); sys.exit(1)
json.dump({"versi": 2, "tanggal": "2026-12-25", "label": "SINTESIS mesin; contoh pembuka cakrawala, bukan daftar tertutup", "asal_judul": "KBJI 2026 BPS, mesin/sumber/kbji/kbji2026_jabatan.csv", "sub_tantangan": out},
  open(A + "/sambung/keluaran/bank_bangun_v2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
P = [p for v in out.values() for x in v for p in x["peran"]]
print(len(out), "sub;", sum(map(len, out.values())), "bangunan;", len(P), "peran;", len({p["kode_kbji"] for p in P}), "profesi unik;", dict(collections.Counter(p["golongan"] for p in P)))
print(collections.Counter(p["nama_tampil"] for p in P).most_common(8))
