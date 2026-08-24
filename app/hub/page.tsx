'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { marked } from 'marked';
import {
  FileText, Palette, LayoutTemplate, MessageCircle, Sparkles, Send,
  Copy, Download, Paperclip, Loader2, Package,
} from 'lucide-react';

const MODES = [
  { id: 'pack', label: '⚡ Prompt Pack', icon: Package },
  { id: 'prd', label: 'PRD', icon: FileText },
  { id: 'style', label: 'Style Guide', icon: Palette },
  { id: 'design', label: 'Design Spec', icon: LayoutTemplate },
  { id: 'mentor', label: 'Mentor AI', icon: MessageCircle },
  { id: 'vibecheck', label: 'Vibe Check', icon: Sparkles },
] as const;

type ModeId = (typeof MODES)[number]['id'];

interface PackDocs {
  prd: string;
  style: string;
  design: string;
}

interface Msg {
  role: 'user' | 'model';
  text: string;
}

const PACK_TABS = [
  { id: 'prd' as const, label: '📄 PRD', file: 'prd' },
  { id: 'style' as const, label: '🎨 Style Guide', file: 'style-guide' },
  { id: 'design' as const, label: '📐 Design Spec', file: 'design-spec' },
];

function Markdown({ text }: { text: string }) {
  const html = marked.parse(text, { async: false }) as string;
  return <div className="md-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

function CopyBtn({ getText }: { getText: () => string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(getText());
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
      className="glass rounded-full px-3 py-1.5 text-xs font-medium hover:bg-white flex items-center gap-1"
    >
      <Copy size={13} /> {ok ? 'Tersalin!' : 'Copy'}
    </button>
  );
}

function DownloadBtn({ text, filename }: { text: string; filename: string }) {
  return (
    <button
      onClick={() => {
        const blob = new Blob([text], { type: 'text/markdown' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${filename}.md`;
        a.click();
      }}
      className="glass rounded-full px-3 py-1.5 text-xs font-medium hover:bg-white flex items-center gap-1"
    >
      <Download size={13} /> .md
    </button>
  );
}

function HubInner() {
  const params = useSearchParams();
  const [mode, setMode] = useState<ModeId>('pack');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pack, setPack] = useState<PackDocs | null>(null);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'prd' | 'style' | 'design'>('prd');

  // Chat mentor state
  const [messages, setMessages] = useState<Msg[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Upload states
  const [imageData, setImageData] = useState<{ base64: string; mime: string } | null>(null);
  const [skillMd, setSkillMd] = useState('');
  const fileImgRef = useRef<HTMLInputElement>(null);
  const fileSkillRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const m = params.get('mode') as ModeId | null;
    if (m && MODES.some((x) => x.id === m)) setMode(m);
  }, [params]);

  const onImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('Max ukuran gambar 4MB ya');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImageData({ base64: dataUrl.split(',')[1], mime: file.type });
    };
    reader.readAsDataURL(file);
  };

  const onSkillPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSkillMd(reader.result as string);
    reader.readAsText(file);
  };

  async function callApi(extra: object = {}): Promise<any> {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode, input, imageBase64: imageData?.base64, imageMime: imageData?.mime,
          skillMd, ...extra,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal generate');
      return json;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    if (!input.trim()) return;
    setPack(null);
    setResult('');
    const json = await callApi();
    if (!json) return;

    if (mode === 'pack' && json.pack) {
      setPack(json.pack);
      setActiveTab('prd');
    } else if (json.text) {
      setResult(json.text);
    }
  }

  async function handleChat() {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);

    const json = await callApi({ input: userMsg, history });
    setMessages((prev) => [
      ...prev,
      { role: 'model', text: json?.text || `⚠️ ${error}` },
    ]);
  }

  const isChat = mode === 'mentor';
  const placeholder: Record<ModeId, string> = {
    pack: 'Deskripsi produk lo sekali jalan... contoh: "Aplikasi kasir warung kopi dengan laporan harian dan manajemen stok"',
    prd: 'Ide produk yang mau dibikinin PRD...',
    style: 'Deskripsi vibe desain / produk...',
    design: 'Produk/fitur yang mau dibikinin design spec...',
    mentor: 'Tanya apa aja ke mentor... contoh: "Buat SaaS pake Next.js atau Laravel?"',
    vibecheck: 'Ceritain proyek yang lagi lo rencanain, se-detail mungkin...',
  };

  const activeDoc = pack ? pack[activeTab] : '';

  // Loading overlay full-screen biar jelas prosesnya jalan
  const loadingOverlay = loading ? (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-strong rounded-3xl p-8 max-w-sm w-full text-center">
        <Loader2 className="animate-spin text-primary mx-auto mb-4" size={44} />
        <p className="font-bold text-lg mb-1">
          {mode === 'pack' ? 'Nge-generate 3 dokumen...' : 'AI lagi mikir...'}
        </p>
        <p className="text-sm text-ink-soft">
          {mode === 'pack'
            ? 'PRD + Style Guide + Design Spec dibikinin paralel. Biasanya 20–50 detik, jangan tutup halaman ya.'
            : 'Biasanya 10–30 detik.'}
        </p>
      </div>
    </div>
  ) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 pt-10">
      {loadingOverlay}
      <h1 className="text-3xl font-extrabold mb-2">Vibe Coding Hub</h1>
      <p className="text-ink-soft mb-6">
        {mode === 'pack'
          ? 'Satu deskripsi → langsung 3 dokumen: PRD + Style Guide + Design Spec.'
          : 'Pilih mode, gasin ide lo.'}
      </p>

      {/* Mode selector */}
      <div className="glass rounded-2xl p-1.5 flex flex-wrap gap-1.5 mb-6">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id); setResult(''); setPack(null); setError(''); }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              mode === m.id
                ? 'bg-primary text-white shadow-lg shadow-primary/25'
                : 'text-ink-soft hover:bg-white/60'
            }`}
          >
            <m.icon size={16} />
            {m.label}
          </button>
        ))}
      </div>

      {/* Input area — hidden untuk chat */}
      {!isChat && (
        <div className="glass-strong rounded-3xl p-5 mb-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder[mode]}
            rows={4}
            className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
          />

          <div className="flex flex-wrap items-center gap-2 mt-3">
            {(mode === 'style' || mode === 'design') && (
              <>
                <input ref={fileImgRef} type="file" accept="image/*" hidden onChange={onImagePick} />
                <button
                  onClick={() => fileImgRef.current?.click()}
                  className="flex items-center gap-1.5 glass rounded-full px-4 py-2 text-sm font-medium hover:bg-white"
                >
                  <Paperclip size={15} />
                  {imageData ? '✅ Screenshot terpasang' : 'Upload screenshot referensi'}
                </button>
                {imageData && (
                  <button onClick={() => setImageData(null)} className="text-xs text-red-500 underline">
                    hapus
                  </button>
                )}
              </>
            )}

            <input ref={fileSkillRef} type="file" accept=".md" hidden onChange={onSkillPick} />
            <button
              onClick={() => fileSkillRef.current?.click()}
              className="flex items-center gap-1.5 glass rounded-full px-4 py-2 text-sm font-medium hover:bg-white"
            >
              🧩 {skillMd ? '✅ Skill .md terpasang' : 'Masukin skill .md'}
            </button>
            {skillMd && (
              <button onClick={() => setSkillMd('')} className="text-xs text-red-500 underline">
                hapus
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            {error && <p className="text-sm text-red-500">{error}</p>}
            <span className="flex-1" />
            <button
              onClick={handleGenerate}
              disabled={loading || !input.trim()}
              className="btn-liquid rounded-full bg-primary hover:bg-primary-dark disabled:opacity-60 disabled:pointer-events-none text-white font-semibold px-8 py-2.5 whitespace-nowrap"
            >
              {loading
                ? '⏳ Loading...'
                : mode === 'pack'
                  ? 'Generate 3 Dokumen ⚡'
                  : 'Generate ⚡'}
            </button>
          </div>
        </div>
      )}

      {/* CHAT MENTOR */}
      {isChat && (
        <div className="glass-strong rounded-3xl p-5 mb-6 flex flex-col h-[65vh]">
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {messages.length === 0 && (
              <div className="text-center text-ink-faint mt-16">
                <MessageCircle className="mx-auto mb-3 text-primary" size={40} />
                <p className="font-semibold">Mulai diskusi sama Mentor AI</p>
                <p className="text-sm">Arsitektur, debugging, tool, karir — bebas.</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-primary text-white' : 'glass'}`}>
                  {m.role === 'user' ? m.text : <Markdown text={m.text} />}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm shimmer-text font-semibold">
                <Loader2 className="animate-spin" size={16} /> Mentor lagi mikir...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="pt-3 border-t border-slate-200/70 mt-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleChat()}
              placeholder={placeholder[mode]}
              className="flex-1 rounded-full border border-slate-200 bg-white/70 px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              onClick={handleChat}
              disabled={loading || !input.trim()}
              className="btn-liquid rounded-full bg-primary text-white p-3.5 disabled:opacity-40"
              aria-label="Kirim"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ====== PROMPT PACK RESULT: 3 tab dokumen ====== */}
      {pack && mode === 'pack' && (
        <div className="glass-strong rounded-3xl p-5 sm:p-6">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {PACK_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === t.id
                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                    : 'glass text-ink-soft hover:bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
            <span className="flex-1" />
            <CopyBtn getText={() => activeDoc} />
            <DownloadBtn
              text={activeDoc}
              filename={`${PACK_TABS.find((t) => t.id === activeTab)?.file}-${Date.now()}`}
            />
          </div>

          {/* Download semua */}
          <div className="mb-4 -mt-2">
            <button
              onClick={() => {
                PACK_TABS.forEach((t, i) => {
                  setTimeout(() => {
                    const blob = new Blob([pack[t.id]], { type: 'text/markdown' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = `${t.file}-${Date.now()}.md`;
                    a.click();
                  }, i * 300);
                });
              }}
              className="text-xs text-primary-dark underline font-medium"
            >
              ⬇️ Download semua (3 file)
            </button>
          </div>

          <Markdown text={activeDoc} />
          <p className="mt-6 text-xs text-ink-faint text-right">
            ✨ Dibuat oleh Gemini · qodirs.my.id
          </p>
        </div>
      )}

      {/* Single result (mode lain) */}
      {result && mode !== 'pack' && !isChat && (
        <div className="glass-strong rounded-3xl p-5 sm:p-6 relative">
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <CopyBtn getText={() => result} />
            <DownloadBtn text={result} filename={`${mode}-${Date.now()}`} />
          </div>
          <Markdown text={result} />
        </div>
      )}
    </div>
  );
}

export default function HubPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 pt-20 text-center text-ink-faint">Loading...</div>}>
      <HubInner />
    </Suspense>
  );
}
