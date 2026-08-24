/**
 * Gemini Key Pool + Failover
 * - Dua model wajib: gemini-3.7-flash (utama), gemini-3.6-flash (cadangan)
 * - Banyak API key per model via env var, dipisah koma:
 *     GEMINI_37_KEYS=key1,key2,key3
 *     GEMINI_36_KEYS=key1,key2
 * - Round-robin per key; kena 429/5xx -> auto pindah key/model berikutnya.
 */

export const MODEL_PRIMARY = 'gemini-3.7-flash';
export const MODEL_FALLBACK = 'gemini-3.6-flash';

interface PoolKey {
  key: string;
  lastUsed: number;
  failCount: number;
  cooldownUntil: number;
}

const pools: Record<string, PoolKey[]> = {};

function cleanKey(raw: string): string {
  // buang semua whitespace termasuk non-breaking space & zero-width chars
  return raw
    .replace(/[\s\u00A0\u200B-\u200D\uFEFF]/g, '')
    .replace(/^["']|["']$/g, '');
}

function loadPool(envName: string): PoolKey[] {
  if (!pools[envName]) {
    const raw = process.env[envName] || '';
    pools[envName] = raw
      .split(/[,\n;]/)
      .map(cleanKey)
      .filter(Boolean)
      .map((key) => ({ key, lastUsed: 0, failCount: 0, cooldownUntil: 0 }));
  }
  return pools[envName];
}

/** Ambil key yang paling lama nganggur & tidak cooldown */
function pickKey(pool: PoolKey[]): PoolKey | null {
  const now = Date.now();
  const ready = pool.filter((k) => k.cooldownUntil < now);
  if (ready.length === 0) return null;
  ready.sort((a, b) => a.lastUsed - b.lastUsed);
  return ready[0];
}

function reportFail(key: PoolKey, status: number) {
  key.failCount += 1;
  // 429 = rate limit -> cooldown 60 dtk; 5xx -> cooldown singkat
  key.cooldownUntil = Date.now() + (status === 429 ? 60_000 : 10_000);
}

export interface GenOptions {
  systemPrompt: string;
  userContent: string; // teks
  imageBase64?: string; // opsional: data URL screenshot
  imageMime?: string;
}

export interface GenResult {
  text: string;
  modelUsed: string;
}

async function callGemini(
  apiKey: string,
  model: string,
  opts: GenOptions
): Promise<{ ok: true; text: string } | { ok: false; status: number }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const parts: any[] = [{ text: opts.userContent }];
  if (opts.imageBase64 && opts.imageMime) {
    parts.push({
      inline_data: { mime_type: opts.imageMime, data: opts.imageBase64 },
    });
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: opts.systemPrompt }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      }),
    });

    if (!res.ok) return { ok: false, status: res.status };

    const json: any = await res.json();
    const text =
      json?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p.text || '')
        .join('') || '';
    if (!text) return { ok: false, status: 500 };
    return { ok: true, text };
  } catch {
    return { ok: false, status: 599 };
  }
}

/**
 * Generate dengan failover berlapis:
 * primary keys -> fallback keys -> (ulangi sekali kalau semua cooldown)
 */
export async function generate(opts: GenOptions): Promise<GenResult> {
  const attempts: Array<{ poolName: string; model: string }> = [
    { poolName: 'GEMINI_37_KEYS', model: MODEL_PRIMARY },
    { poolName: 'GEMINI_36_KEYS', model: MODEL_FALLBACK },
  ];

  for (let round = 0; round < 2; round++) {
    for (const { poolName, model } of attempts) {
      const pool = loadPool(poolName);
      let guard = 0;
      while (guard++ < pool.length + 1) {
        const key = pickKey(pool);
        if (!key) break; // semua cooldown di ronde ini
        key.lastUsed = Date.now();

        const result = await callGemini(key.key, model, opts);
        if (result.ok) return { text: result.text, modelUsed: model };

        reportFail(key, result.status);
      }
    }
    if (round === 0) {
      // tunggu sebentar sebelum ronde kedua biar ada key yang keluar cooldown
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  throw new Error('Semua API key sedang limit/gagal. Coba lagi beberapa saat.');
}
