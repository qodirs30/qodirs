'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/hub', label: 'Vibe Hub' },
  { href: '/belajar', label: 'Belajar' },
  { href: '/roles', label: 'Kamus Role' },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-4 pt-3">
      <nav className="glass-strong max-w-6xl mx-auto rounded-2xl px-4 py-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary-light grid place-items-center text-white">
            <Zap size={18} />
          </span>
          qodirs<span className="text-primary">.my.id</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                pathname === l.href
                  ? 'bg-primary/10 text-primary-dark'
                  : 'text-ink-soft hover:text-ink hover:bg-slate-100'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg hover:bg-slate-100"
          aria-label="Menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="glass-strong md:hidden max-w-6xl mx-auto mt-2 rounded-2xl p-2 flex flex-col">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`px-4 py-3 rounded-xl text-sm font-medium ${
                pathname === l.href ? 'bg-primary/10 text-primary-dark' : 'text-ink-soft'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
