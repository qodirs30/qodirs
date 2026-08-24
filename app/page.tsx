import { TiltCard, LiquidLink } from '@/components/glass';
import { FileText, Palette, MessageCircle, Sparkles } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: FileText,
      title: 'Generate PRD',
      desc: 'Ide lo → PRD lengkap + task breakdown siap dipake Claude Code, Cursor, dll.',
      href: '/hub?mode=prd',
    },
    {
      icon: Palette,
      title: 'Style & Design',
      desc: 'Upload screenshot referensi atau deskripsi → style guide + design spec instan.',
      href: '/hub?mode=style',
    },
    {
      icon: MessageCircle,
      title: 'Mentor AI',
      desc: 'Diskusi arsitektur, debugging, best practice sama mentor AI yang ngerti vibe coding.',
      href: '/hub?mode=mentor',
    },
    {
      icon: Sparkles,
      title: 'Vibe Check',
      desc: 'Fitur signature: cek skor kesiapan proyek lo sebelum mulai di-build.',
      href: '/hub?mode=vibecheck',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4">
      {/* HERO */}
      <section className="text-center pt-20 pb-16">
        <span className="glass inline-block rounded-full px-4 py-1.5 text-sm font-medium text-primary-dark mb-6">
          ⚡ Vibe Coding Hub Indonesia
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight tracking-tight">
          Dari ide jadi{' '}
          <span className="shimmer-text">produk nyata</span>,
          <br className="hidden sm:block" /> ditemani AI.
        </h1>
        <p className="mt-5 text-lg text-ink-soft max-w-2xl mx-auto">
          Generate PRD, style guide, dan design spec siap pakai untuk AI coding agent —
          plus belajar vibe coding dari nol.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <LiquidLink
            href="/hub"
            className="rounded-full bg-primary hover:bg-primary-dark text-white font-semibold px-8 py-3.5 text-center"
          >
            Mulai Generate 🚀
          </LiquidLink>
          <LiquidLink
            href="/belajar"
            className="glass rounded-full px-8 py-3.5 font-semibold text-primary-dark text-center"
          >
            Belajar Vibe Coding
          </LiquidLink>
        </div>
      </section>

      {/* FITUR */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-10">
        {features.map((f) => (
          <TiltCard key={f.title}>
            <a
              href={f.href}
              className="glass rounded-2xl p-6 block h-full hover:shadow-xl transition-shadow"
            >
              <f.icon className="w-9 h-9 text-primary mb-4" />
              <h2 className="font-bold text-lg mb-1">{f.title}</h2>
              <p className="text-sm text-ink-soft leading-relaxed">{f.desc}</p>
            </a>
          </TiltCard>
        ))}
      </section>

      {/* STATS */}
      <section className="glass rounded-3xl p-8 my-10 grid grid-cols-3 gap-4 text-center">
        {[
          ['∞', 'PRD / bulan'],
          ['2', 'Model AI (failover)'],
          ['100%', 'Gratis'],
        ].map(([num, label]) => (
          <div key={label}>
            <div className="text-3xl sm:text-4xl font-extrabold shimmer-text">{num}</div>
            <div className="text-sm text-ink-faint mt-1">{label}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
