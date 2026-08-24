import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/navbar';

export const metadata: Metadata = {
  title: {
    default: 'Qodirs — Vibe Coding Hub Indonesia',
    template: '%s · Qodirs',
  },
  description:
    'Ubah ide jadi PRD, style guide & design spec siap pakai AI coding agent. Belajar vibe coding, chat mentor AI, gratis.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {/* Blob dekoratif di background */}
        <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[10%] w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl animate-blob" />
          <div className="absolute bottom-[-15%] right-[5%] w-[500px] h-[500px] rounded-full bg-primary-light/10 blur-3xl animate-blob [animation-delay:7s]" />
        </div>
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-slate-200/60 mt-20">
          <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-ink-faint">
            <p>© {new Date().getFullYear()} Qodirs · Dibuat dengan vibe coding ⚡</p>
            <a
              href="https://saweria.co/"
              target="_blank"
              rel="noopener"
              className="btn-liquid glass rounded-full px-4 py-1.5 font-medium text-primary-dark"
            >
              ☕ Dukung lewat Saweria
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
