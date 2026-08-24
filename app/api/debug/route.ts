import { NextResponse } from 'next/server';

export async function GET() {
  const p37 = (process.env.GEMINI_37_KEYS || '').split(/[,\n;]/).map((k) => k.replace(/[\s\u00A0\u200B-\u200D\uFEFF]/g, '')).filter((k) => k);
  const p36 = (process.env.GEMINI_36_KEYS || '').split(/[,\n;]/).map((k) => k.replace(/[\s\u00A0\u200B-\u200D\uFEFF]/g, '')).filter((k) => k);

  // Jangan bocorkan key-nya, cuma jumlah & panjang awal
  const mask = (k: string) => (k ? `${k.slice(0, 6)}...${k.slice(-4)} (${k.length} char)` : '(kosong)');

  // Cek apakah model 3.7 dikenal API: list models pakai key pertama
  let modelCheck: any = 'tidak dicek (tidak ada key)';
  const firstKey = p37[0]?.trim();
  if (firstKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${firstKey}&pageSize=100`
      );
      const json: any = await res.json();
      const names: string[] = (json?.models || []).map((m: any) =>
        (m.name || '').replace('models/', '')
      );
      const flash = names.filter((n) => n.includes('flash'));
      modelCheck = {
        totalModels: names.length,
        flashModels: flash.slice(0, 25),
        hasGemini37: names.some((n) => n.includes('3.7') || n.includes('3-7')),
        hasGemini36: names.some((n) => n.includes('3.6') || n.includes('3-6')),
      };
    } catch (e: any) {
      modelCheck = `error: ${e.message}`;
    }
  }

  return NextResponse.json({
    pool37: { count: p37.length, keys: p37.map(mask) },
    pool36: { count: p36.length, keys: p36.map(mask) },
    modelCheck,
  });
}
