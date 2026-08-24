import { LiquidLink } from '@/components/glass';

const articles = [
  {
    emoji: '🧠',
    title: 'Apa Itu Vibe Coding?',
    excerpt:
      'Vibe coding = ngoding dengan mendeskripsikan apa yang mau dibuat ke AI, bukan ngetik semua kode manual. AI yang nulis, lo yang arahkan. Tapi bukan berarti jadi asal tempel — pemahaman tetap wajib.',
    slug: 'apa-itu-vibe-coding',
  },
  {
    emoji: '📋',
    title: 'Kenapa PRD Itu Senjata Utama',
    excerpt:
      'AI coding agent cuma sebagus brief yang lo kasih. PRD yang jelas = hasil 10x lebih bagus. PRD yang amburadul = loop debugging tanpa ujung.',
    slug: 'kenapa-prd-penting',
  },
  {
    emoji: '🔄',
    title: 'Workflow Vibe Coding yang Bener',
    excerpt:
      'Ide → PRD → Style guide → Design spec → Generate per-task → Review & iterate. Ikutin urutan ini dan lo bakal jarang stuck.',
    slug: 'workflow-vibe-coding',
  },
  {
    emoji: '🎯',
    title: 'Cara Nulis Prompt Efektif',
    excerpt:
      'Spesifik > panjang. Kasih konteks, batasan, contoh. "Bikinin web toko" ❌ vs "Bikinin landing page toko kopi dengan section menu, testimoni, lokasi, warna coklat krem" ✅',
    slug: 'prompt-efektif',
  },
  {
    emoji: '⚠️',
    title: 'Jebakan Umum Pemula',
    excerpt:
      'Nerima semua output AI tanpa baca, gak pakai version control, langsung deploy tanpa test. Kenali jebakannya biar gak jatuh.',
    slug: 'jebakan-pemula',
  },
  {
    emoji: '🚀',
    title: 'Dari Nol ke Deploy: Roadmap',
    excerpt:
      'Belajar HTML/CSS dasar (1 minggu) → paham React konsep (1 minggu) → vibe coding project pertama (2 minggu) → deploy ke Vercel. Realistis dalam sebulan.',
    slug: 'roadmap-nol-deploy',
  },
];

export const metadata = { title: 'Belajar Vibe Coding' };

export default function BelajarPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 pt-12">
      <h1 className="text-3xl font-extrabold mb-2">Belajar Vibe Coding</h1>
      <p className="text-ink-soft mb-8">
        Artikel singkat, padat, langsung praktik. Baca sambil gasin proyek di Vibe Hub.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map((a) => (
          <article key={a.slug} className="glass rounded-2xl p-6 hover:shadow-xl transition-shadow">
            <div className="text-3xl mb-3">{a.emoji}</div>
            <h2 className="font-bold text-lg mb-2">{a.title}</h2>
            <p className="text-sm text-ink-soft leading-relaxed">{a.excerpt}</p>
          </article>
        ))}
      </div>

      <div className="glass-strong rounded-3xl p-8 mt-10 text-center">
        <h2 className="text-xl font-bold mb-2">Mau langsung praktik?</h2>
        <p className="text-ink-soft mb-5 text-sm">
          Buka Vibe Hub, bikin PRD proyek pertama lo sekarang.
        </p>
        <LiquidLink
          href="/hub?mode=prd"
          className="inline-block rounded-full bg-primary text-white font-semibold px-8 py-3"
        >
          Gas ke Vibe Hub 🚀
        </LiquidLink>
      </div>
    </div>
  );
}
