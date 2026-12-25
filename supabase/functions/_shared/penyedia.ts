// Tonggak 1 · penyedia AI Sulu (KEPUTUSAN Raihan 11 Nov 2026 10.21, butir 2: keputusan "Anthropic dipercaya
// penuh" 10 Nov 22.21 berlaku juga untuk Sulu).
// - Bawaan: Anthropic Messages API. Kunci: ANTHROPIC_API_KEY. Model: AI_MODEL_ANTHROPIC (bawaan claude-haiku-5-5).
// - Saklar balik: AI_PROVIDER = "gemini" memakai jalur lama (AI_API_KEY atau GEMINI_API_KEY, AI_BASE_URL, AI_MODEL).
// - Penyedia lain apa pun yang memakai bentuk "chat/completions" (Raihan 25 Des 2026: "agnostik"): AI_PROVIDER = "openai",
//   AI_BASE_URL (mis. https://…/v1), AI_API_KEY, AI_MODEL, dan bila perlu AI_TAMBAHAN (JSON untuk badan permintaan,
//   mis. mematikan mode berpikir). Bentuk ini dipakai DeepSeek, Qwen, OpenRouter, Mistral, dan server vLLM sendiri.
// - Tanpa kunci Anthropic dan tanpa saklar balik: galat konfigurasi (tidak diam-diam kembali ke Gemini).
// - Keluaran selalu dibentuk seperti Gemini (candidates[0].content.parts[0].text, finishReason "SAFETY" untuk
//   penolakan), supaya klien, pemeriksa blokir keamanan, dan pengklasifikasi lama tidak perlu diubah.
// - Bila diberi Samaran: semua teks yang dikirim disamarkan, semua teks jawaban dibuka kembali.

import type { Samaran } from "./samaran.ts";

export type KonfigAI = {
  penyedia: "anthropic" | "gemini" | "openai";
  apiKey: string;
  model: string;
  baseUrl: string;
  /** Anthropic output_config.effort: low (bawaan), medium, high. */
  effort?: string;
  /** Hemat AI (29 Nov 2026): prompt caching Anthropic pada arahan sistem. Bawaan hidup; SULU_AI_CACHE = "0" mematikan. */
  cache?: boolean;
  /** Hanya "openai": isian tambahan di akar badan permintaan (AI_TAMBAHAN). */
  tambahan?: Record<string, unknown>;
  /** Hemat AI: penerima catatan pemakaian token per panggilan (meter). Tidak memuat isi atau identitas. */
  catatPakai?: (p: PakaiAI) => void;
};

/** Pemakaian token satu panggilan, dari usage Anthropic atau usageMetadata Gemini. */
export type PakaiAI = { masuk: number; keluar: number; cacheBaca: number; cacheTulis: number; bagian?: string };

/** Penanda awal bagian sistem yang berbeda per pengguna (career-chat). Titik cache diletakkan sebelum penanda ini. */
const PENANDA_BAGIAN_PRIBADI = "<konteks_siswa>";

/**
 * Arahan sistem Anthropic sebagai blok teks dengan cache_control (platform.claude.com/docs/en/build-with-claude/
 * prompt-caching, dibaca 29 Nov 2026). Bagian tetap (sebelum <konteks_siswa>) diberi titik cache sendiri supaya
 * dipakai ulang lintas pengguna; seluruh sistem diberi titik kedua supaya giliran berikutnya dalam satu percakapan
 * ikut terbaca dari cache. Prefiks di bawah batas minimum model tidak disimpan dan tidak dikenai biaya tulis.
 */
export function sistemAnthropic(system: string, cache: boolean): string | Array<Record<string, unknown>> {
  if (!cache || !system) return system;
  const tanda = { type: "ephemeral" };
  const i = system.indexOf(PENANDA_BAGIAN_PRIBADI);
  if (i > 0) {
    return [
      { type: "text", text: system.slice(0, i), cache_control: tanda },
      { type: "text", text: system.slice(i), cache_control: tanda },
    ];
  }
  return [{ type: "text", text: system, cache_control: tanda }];
}

/** Teks sistem dari badan Anthropic, berbentuk string atau larik blok. */
export function teksSistem(sys: unknown): string {
  if (typeof sys === "string") return sys;
  if (Array.isArray(sys)) return sys.map((b) => (b as { text?: string })?.text ?? "").join("");
  return "";
}

function angka(x: unknown): number {
  return typeof x === "number" && Number.isFinite(x) ? x : 0;
}

/** Pemakaian dari objek usage Anthropic (jawaban penuh, message_start, atau message_delta). */
export function pakaiDariAnthropic(u: unknown): PakaiAI {
  const x = (u ?? {}) as Record<string, unknown>;
  return { masuk: angka(x.input_tokens), keluar: angka(x.output_tokens), cacheBaca: angka(x.cache_read_input_tokens), cacheTulis: angka(x.cache_creation_input_tokens) };
}

/** Pemakaian dari usageMetadata Gemini. */
export function pakaiDariGemini(u: unknown): PakaiAI {
  const x = (u ?? {}) as Record<string, unknown>;
  const cache = angka(x.cachedContentTokenCount);
  return { masuk: Math.max(0, angka(x.promptTokenCount) - cache), keluar: angka(x.candidatesTokenCount), cacheBaca: cache, cacheTulis: 0 };
}

/** Pemakaian dari usage bergaya chat/completions. */
export function pakaiDariOpenAI(u: unknown): PakaiAI {
  const x = (u ?? {}) as Record<string, unknown>;
  const cache = angka((x.prompt_tokens_details as Record<string, unknown> | undefined)?.cached_tokens);
  return { masuk: Math.max(0, angka(x.prompt_tokens) - cache), keluar: angka(x.completion_tokens), cacheBaca: cache, cacheTulis: 0 };
}

function catat(cfg: KonfigAI, p: PakaiAI) {
  if (!cfg.catatPakai) return;
  try { cfg.catatPakai(p); } catch { /* meter tidak boleh mengganggu jawaban */ }
}

export type Pesan = { role: "user" | "assistant"; content: string };

export type PermintaanAI = {
  system: string;
  pesan: Pesan[];
  maxTokens: number;
  temperature: number;
  /** Hanya Gemini: tambahan generationConfig (mis. responseMimeType); diabaikan untuk Anthropic. */
  geminiTambahan?: Record<string, unknown>;
  /** Hanya Gemini: tambahan di akar badan permintaan (mis. safetySettings); diabaikan untuk Anthropic. */
  geminiAkar?: Record<string, unknown>;
};

export class GalatKonfigAI extends Error {}

export function konfigDariEnv(get: (k: string) => string | undefined): KonfigAI {
  if ((get("AI_PROVIDER") || "").toLowerCase() === "gemini") {
    const apiKey = get("AI_API_KEY") || get("GEMINI_API_KEY");
    if (!apiKey) throw new GalatKonfigAI("AI_API_KEY is not configured");
    return {
      penyedia: "gemini",
      apiKey,
      model: get("AI_MODEL") || "gemini-2.5-flash",
      baseUrl: get("AI_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta",
    };
  }
  if ((get("AI_PROVIDER") || "").toLowerCase() === "openai") {
    const apiKey = get("AI_API_KEY"), model = get("AI_MODEL"), baseUrl = get("AI_BASE_URL");
    if (!apiKey || !model || !baseUrl) throw new GalatKonfigAI("AI_API_KEY, AI_MODEL, and AI_BASE_URL are required");
    let tambahan: Record<string, unknown> = {};
    try { tambahan = JSON.parse(get("AI_TAMBAHAN") || "{}"); } catch { throw new GalatKonfigAI("AI_TAMBAHAN is not valid JSON"); }
    return { penyedia: "openai", apiKey, model, baseUrl: baseUrl.replace(/\/+$/, ""), tambahan };
  }
  const apiKey = get("ANTHROPIC_API_KEY");
  if (!apiKey) throw new GalatKonfigAI("ANTHROPIC_API_KEY is not configured");
  return {
    penyedia: "anthropic",
    apiKey,
    model: get("AI_MODEL_ANTHROPIC") || "claude-haiku-5-5",
    baseUrl: get("ANTHROPIC_BASE_URL") || "https://api.anthropic.com/v1",
    effort: get("AI_EFFORT") || "low",
    cache: (get("SULU_AI_CACHE") || "").trim() !== "0",
  };
}

/** Bentuk satu peristiwa SSE bergaya Gemini dari teks. */
export function sseGemini(teks: string, finishReason?: string): string {
  const kandidat: Record<string, unknown> = { content: { role: "model", parts: [{ text: teks }] } };
  if (finishReason) kandidat.finishReason = finishReason;
  return `data: ${JSON.stringify({ candidates: [kandidat] })}\n\n`;
}

/** Terjemahkan satu peristiwa SSE Anthropic menjadi teks (delta) atau tanda penolakan. */
export function bacaPeristiwaAnthropic(ev: unknown): { teks?: string; tolak?: boolean; galat?: boolean; pakai?: PakaiAI } {
  const e = ev as { type?: string; delta?: { type?: string; text?: string; stop_reason?: string }; usage?: unknown; message?: { usage?: unknown } } | null;
  if (!e) return {};
  if (e.type === "error") return { galat: true };
  if (e.type === "content_block_delta" && e.delta?.type === "text_delta") return { teks: e.delta.text ?? "" };
  if (e.type === "message_start" && e.message?.usage) return { pakai: pakaiDariAnthropic(e.message.usage) };
  if (e.type === "message_delta") {
    const pakai = e.usage ? pakaiDariAnthropic(e.usage) : undefined;
    if (e.delta?.stop_reason === "refusal") return pakai ? { tolak: true, pakai } : { tolak: true };
    return pakai ? { pakai } : {};
  }
  return {};
}

/** Gabungkan pemakaian aliran: masuk dan cache dari message_start, keluar kumulatif dari message_delta. */
function gabungPakai(a: PakaiAI, b: PakaiAI): PakaiAI {
  return {
    masuk: Math.max(a.masuk, b.masuk),
    keluar: Math.max(a.keluar, b.keluar),
    cacheBaca: Math.max(a.cacheBaca, b.cacheBaca),
    cacheTulis: Math.max(a.cacheTulis, b.cacheTulis),
  };
}

function badanOpenAI(cfg: KonfigAI, p: PermintaanAI, stream: boolean): string {
  return JSON.stringify({
    model: cfg.model,
    max_tokens: p.maxTokens,
    temperature: p.temperature,
    messages: [...(p.system ? [{ role: "system", content: p.system }] : []), ...p.pesan],
    ...(stream ? { stream: true } : {}),
    ...(cfg.tambahan ?? {}),
  });
}

const kepalaOpenAI = (cfg: KonfigAI) => ({ "content-type": "application/json", authorization: `Bearer ${cfg.apiKey}` });

/** Buang bagian berpikir yang ditulis sebagian model terbuka di awal jawabannya. */
const tanpaPikiran = (t: string) => t.replace(/^\s*<think>[\s\S]*?<\/think>\s*/i, "");

function badanAnthropic(cfg: KonfigAI, p: PermintaanAI, stream: boolean): string {
  // Claude Haiku 5.5: temperature tidak dikirim; thinking dimatikan (boleh pada effort high ke bawah) supaya
  // token jawaban tidak habis untuk berpikir, terutama pengklasifikasi 32 token. Sumber:
  // platform.claude.com/docs/en/models/haiku-5-5/overview dan /build-with-claude/effort (dibaca 11 Nov 2026).
  const haiku = cfg.model.includes("haiku");
  // effort hanya low/medium/high (xhigh/max ditolak bersama thinking disabled), dan hanya untuk keluarga model 5.x.
  const effort = ["low", "medium", "high"].includes(cfg.effort ?? "low") ? (cfg.effort ?? "low") : "low";
  const dukungEffort = /^claude-(haiku|sonnet|opus|fable)-5/.test(cfg.model);
  return JSON.stringify({
    model: cfg.model,
    max_tokens: p.maxTokens,
    ...(haiku && dukungEffort ? { thinking: { type: "disabled" } } : {}),
    ...(dukungEffort ? { output_config: { effort } } : {}),
    ...(p.system ? { system: sistemAnthropic(p.system, cfg.cache === true) } : {}),
    messages: p.pesan.map((m) => ({ role: m.role, content: m.content || "." })),
    stream,
  });
}

function badanGemini(p: PermintaanAI): string {
  return JSON.stringify({
    systemInstruction: { parts: [{ text: p.system }] },
    contents: p.pesan.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { maxOutputTokens: p.maxTokens, temperature: p.temperature, thinkingConfig: { thinkingBudget: 0 }, ...(p.geminiTambahan ?? {}) },
    ...(p.geminiAkar ?? {}),
  });
}

function samarkanPermintaan(p: PermintaanAI, s?: Samaran): PermintaanAI {
  if (!s) return p;
  return { ...p, system: s.samarkan(p.system), pesan: p.pesan.map((m) => ({ role: m.role, content: s.samarkan(m.content) })) };
}

/**
 * Satu panggilan tanpa aliran. Mengembalikan objek bergaya Gemini generateContent
 * (teks sudah dibuka kembali bila ada Samaran). Melempar galat dengan .status bila HTTP gagal.
 */
export async function panggilAI(
  cfg: KonfigAI,
  permintaan: PermintaanAI,
  opsi: { samaran?: Samaran; signal?: AbortSignal; fetchFn?: typeof fetch } = {},
): Promise<{ candidates: Array<{ content: { parts: Array<{ text: string }> }; finishReason?: string }> }> {
  const f = opsi.fetchFn ?? fetch;
  const p = samarkanPermintaan(permintaan, opsi.samaran);
  let teks = "";
  let tolak = false;
  if (cfg.penyedia === "anthropic") {
    const r = await f(`${cfg.baseUrl}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01" },
      body: badanAnthropic(cfg, p, false),
      signal: opsi.signal,
    });
    if (!r.ok) throw Object.assign(new Error(`status ${r.status}`), { status: r.status });
    const d = await r.json();
    teks = (d?.content ?? []).filter((b: { type?: string }) => b?.type === "text").map((b: { text?: string }) => b.text ?? "").join("");
    tolak = d?.stop_reason === "refusal";
    catat(cfg, pakaiDariAnthropic(d?.usage));
  } else if (cfg.penyedia === "openai") {
    const r = await f(`${cfg.baseUrl}/chat/completions`, { method: "POST", headers: kepalaOpenAI(cfg), body: badanOpenAI(cfg, p, false), signal: opsi.signal });
    if (!r.ok) throw Object.assign(new Error(`status ${r.status}`), { status: r.status });
    const d = await r.json();
    const c = d?.choices?.[0];
    teks = tanpaPikiran(typeof c?.message?.content === "string" ? c.message.content : "");
    tolak = c?.finish_reason === "content_filter" || Boolean(c?.message?.refusal);
    catat(cfg, pakaiDariOpenAI(d?.usage));
  } else {
    const r = await f(`${cfg.baseUrl}/models/${cfg.model}:generateContent?key=${cfg.apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: badanGemini(p),
      signal: opsi.signal,
    });
    if (!r.ok) throw Object.assign(new Error(`status ${r.status}`), { status: r.status });
    const d = await r.json();
    if (d?.promptFeedback?.blockReason || d?.candidates?.[0]?.finishReason === "SAFETY") tolak = true;
    teks = d?.candidates?.[0]?.content?.parts?.map((x: { text?: string }) => x?.text ?? "").join("") ?? "";
    catat(cfg, pakaiDariGemini(d?.usageMetadata));
  }
  if (opsi.samaran) teks = opsi.samaran.buka(teks);
  return { candidates: [{ content: { parts: [{ text: teks }] }, ...(tolak ? { finishReason: "SAFETY" } : {}) }] };
}

/**
 * Panggilan beraliran. Mengembalikan aliran SSE bergaya Gemini (teks sudah dibuka kembali bila ada Samaran)
 * dan peristiwa pertama yang sudah diurai (untuk pemeriksa blokir keamanan sebelum header dikirim).
 */
export async function aliranAI(
  cfg: KonfigAI,
  permintaan: PermintaanAI,
  opsi: { samaran?: Samaran; signal?: AbortSignal; fetchFn?: typeof fetch } = {},
): Promise<{ pertama: unknown; aliran: ReadableStream<Uint8Array> }> {
  const f = opsi.fetchFn ?? fetch;
  const p = samarkanPermintaan(permintaan, opsi.samaran);
  const url = cfg.penyedia === "anthropic"
    ? `${cfg.baseUrl}/messages`
    : cfg.penyedia === "openai"
    ? `${cfg.baseUrl}/chat/completions`
    : `${cfg.baseUrl}/models/${cfg.model}:streamGenerateContent?key=${cfg.apiKey}&alt=sse`;
  const r = await f(url, {
    method: "POST",
    headers: cfg.penyedia === "anthropic"
      ? { "content-type": "application/json", "x-api-key": cfg.apiKey, "anthropic-version": "2023-06-01" }
      : cfg.penyedia === "openai"
      ? kepalaOpenAI(cfg)
      : { "Content-Type": "application/json" },
    body: cfg.penyedia === "anthropic" ? badanAnthropic(cfg, p, true) : cfg.penyedia === "openai" ? badanOpenAI(cfg, p, true) : badanGemini(p),
    signal: opsi.signal,
  });
  if (!r.ok || !r.body) throw Object.assign(new Error(`status ${r.status}`), { status: r.status });

  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const reader = r.body.getReader();
  const buka = opsi.samaran?.pembukaAliran();
  let buf = "";
  let pakai: PakaiAI = { masuk: 0, keluar: 0, cacheBaca: 0, cacheTulis: 0 };
  let sudahDicatat = false;
  const catatSekali = () => { if (!sudahDicatat) { sudahDicatat = true; catat(cfg, pakai); } };

  // Urai aliran penyedia menjadi daftar peristiwa {teks, tolak}.
  const ambilPeristiwa = async (): Promise<Array<{ teks?: string; tolak?: boolean; galat?: boolean }> | null> => {
    while (true) {
      const batas = buf.indexOf("\n\n");
      if (batas >= 0) {
        const blok = buf.slice(0, batas);
        buf = buf.slice(batas + 2);
        const data = blok.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
        if (!data || data === "[DONE]") continue;
        let ev: unknown;
        try { ev = JSON.parse(data); } catch { continue; }
        if (cfg.penyedia === "anthropic") {
          const pa = bacaPeristiwaAnthropic(ev);
          if (pa.pakai) pakai = gabungPakai(pakai, pa.pakai);
          return [pa];
        }
        if (cfg.penyedia === "openai") {
          const o = ev as { error?: unknown; usage?: unknown; choices?: Array<{ delta?: { content?: string | null }; finish_reason?: string }> };
          if (o?.usage) pakai = pakaiDariOpenAI(o.usage);
          return [{ teks: o?.choices?.[0]?.delta?.content ?? "", tolak: o?.choices?.[0]?.finish_reason === "content_filter", galat: Boolean(o?.error) }];
        }
        const g = ev as { usageMetadata?: unknown; promptFeedback?: { blockReason?: unknown }; candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string }> } }> };
        if (g?.usageMetadata) pakai = pakaiDariGemini(g.usageMetadata);
        const tolak = Boolean(g?.promptFeedback?.blockReason) || g?.candidates?.[0]?.finishReason === "SAFETY";
        const teks = g?.candidates?.[0]?.content?.parts?.map((x) => x?.text ?? "").join("") ?? "";
        return [{ teks, tolak }];
      }
      const { done, value } = await reader.read();
      if (done) { catatSekali(); return null; }
      buf += dec.decode(value, { stream: true });
    }
  };

  // Peristiwa pertama yang bermakna (teks tidak kosong atau penolakan), untuk pemeriksa blokir.
  const tertunda: Array<{ teks?: string; tolak?: boolean }> = [];
  let pertama: unknown = null;
  while (pertama === null) {
    const evs = await ambilPeristiwa();
    // Aliran kosong atau galat sebelum teks pertama: gagal dengan status, bukan jawaban kosong 200.
    if (evs === null) { catatSekali(); reader.cancel().catch(() => {}); throw Object.assign(new Error("aliran kosong"), { status: 502 }); }
    for (const e of evs) {
      if ((e as { galat?: boolean }).galat) { catatSekali(); reader.cancel().catch(() => {}); throw Object.assign(new Error("galat penyedia"), { status: 503 }); }
      tertunda.push(e);
      if (e.tolak) pertama = { candidates: [{ finishReason: "SAFETY" }] };
      else if (e.teks) pertama = { candidates: [{ content: { parts: [{ text: e.teks }] } }] };
    }
  }

  const keluarkan = (c: ReadableStreamDefaultController<Uint8Array>, e: { teks?: string; tolak?: boolean }): boolean => {
    if (e.tolak) { c.enqueue(enc.encode(sseGemini("", "SAFETY"))); return true; }
    if (!e.teks) return false;
    const t = buka ? buka.dorong(e.teks) : e.teks;
    if (t) { c.enqueue(enc.encode(sseGemini(t))); return true; }
    return false;
  };

  const aliran = new ReadableStream<Uint8Array>({
    start(c) { tertunda.forEach((e) => keluarkan(c, e)); },
    async pull(c) {
      // Baca terus sampai ada yang dikirim atau aliran habis; pull yang selesai tanpa enqueue membuat aliran macet.
      while (true) {
        const evs = await ambilPeristiwa();
        if (evs === null) {
          const sisa = buka?.tutup();
          if (sisa) c.enqueue(enc.encode(sseGemini(sisa)));
          c.close();
          return;
        }
        let ada = false;
        for (const e of evs) ada = keluarkan(c, e) || ada;
        if (ada) return;
      }
    },
    // Pembaca menutup aliran lebih awal (klien putus, atau penolakan di peristiwa pertama): token masuk sudah ditagih, tetap dicatat.
    cancel() { catatSekali(); return reader.cancel(); },
  });
  return { pertama, aliran };
}

/** Ambil objek atau larik JSON pertama dari teks (buang pagar ``` dan teks pengantar). */
export function ekstrakJSON(teks: string): string {
  const t = teks.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const awal = t.search(/[{[]/);
  if (awal < 0) return t;
  const buka = t[awal];
  const tutup = buka === "{" ? "}" : "]";
  let kedalaman = 0, dalamString = false, lolos = false;
  for (let i = awal; i < t.length; i++) {
    const c = t[i];
    if (dalamString) {
      if (lolos) lolos = false; else if (c === "\\") lolos = true; else if (c === '"') dalamString = false;
      continue;
    }
    if (c === '"') dalamString = true;
    else if (c === buka) kedalaman++;
    else if (c === tutup && --kedalaman === 0) return t.slice(awal, i + 1);
  }
  return t.slice(awal);
}

type BadanGemini = {
  systemInstruction?: { parts?: Array<{ text?: string }> };
  contents?: Array<{ role?: string; parts?: Array<{ text?: string }> }>;
  generationConfig?: { maxOutputTokens?: number; temperature?: number; responseSchema?: unknown; responseMimeType?: string; [k: string]: unknown };
  [k: string]: unknown;
};

/** Ubah badan permintaan Gemini lama menjadi PermintaanAI. */
export function dariBadanGemini(badan: BadanGemini): PermintaanAI {
  const system = (badan.systemInstruction?.parts ?? []).map((p) => p?.text ?? "").join("");
  const pesan: Pesan[] = (badan.contents ?? []).map((c) => ({
    role: c.role === "model" ? "assistant" : "user",
    content: (c.parts ?? []).map((p) => p?.text ?? "").join(""),
  }));
  const g = badan.generationConfig ?? {};
  const { maxOutputTokens, temperature, ...tambahan } = g;
  const { systemInstruction: _s, contents: _c, generationConfig: _g, ...akar } = badan;
  return {
    system,
    pesan: pesan.length ? pesan : [{ role: "user", content: "" }],
    maxTokens: maxOutputTokens ?? 1024,
    temperature: temperature ?? 0.7,
    geminiTambahan: tambahan,
    geminiAkar: akar,
  };
}

/** Penyedia tanpa skema terpaksa: minta JSON lewat instruksi bila permintaan lama memakai responseSchema. */
function arahanJSON(p: PermintaanAI): PermintaanAI {
  const skema = p.geminiTambahan?.responseSchema;
  if (!skema) return p;
  const arahan = `\n\nBalas HANYA dengan satu objek JSON yang valid, tanpa teks lain dan tanpa pagar kode, mengikuti skema ini: ${JSON.stringify(skema)}`;
  return { ...p, system: (p.system || "") + arahan };
}

/**
 * Pengganti fetch untuk panggilan Gemini lama di edge function. Fungsi tetap menyusun URL dan badan gaya Gemini;
 * pengganti ini mengirimnya ke penyedia yang disetel (Anthropic bawaan), menyamarkan isi bila ada Samaran,
 * dan mengembalikan Response bergaya Gemini (JSON generateContent, atau SSE untuk streamGenerateContent).
 */
export function buatFetchAI(cfg: KonfigAI, samaran?: Samaran, fetchFn: typeof fetch = fetch): typeof fetch {
  return (async (masukan: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(masukan);
    const badan = JSON.parse(String(init?.body ?? "{}")) as BadanGemini;
    let p = dariBadanGemini(badan);
    if (cfg.penyedia !== "gemini") p = arahanJSON(p);
    const opsi = { samaran, signal: init?.signal ?? undefined, fetchFn };
    try {
      if (url.includes(":streamGenerateContent")) {
        const { aliran } = await aliranAI(cfg, p, opsi);
        return new Response(aliran, { status: 200, headers: { "Content-Type": "text/event-stream" } });
      }
      const d = await panggilAI(cfg, p, opsi);
      if (cfg.penyedia !== "gemini" && p.geminiTambahan?.responseSchema) {
        const c = d.candidates[0];
        if (c?.content?.parts?.[0]) c.content.parts[0].text = ekstrakJSON(c.content.parts[0].text);
      }
      return new Response(JSON.stringify(d), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (e) {
      const status = (e as { status?: number }).status;
      if (typeof status === "number") return new Response(JSON.stringify({ error: "ai" }), { status });
      throw e;
    }
  }) as typeof fetch;
}
