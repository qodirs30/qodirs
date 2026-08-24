'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { marked } from 'marked';
import {
  FileText, Palette, MessageCircle, Sparkles, Send,
  Copy, Download, Paperclip, Loader2,
} from 'lucide-react';

const MODES = [
  { id: 'prd', label: 'PRD', icon: FileText },
  { id: 'style', label: 'Style Guide', icon: Palette },
  { id: 'design', label: 'Design Spec', icon: Palette },
  { id: 'mentor', label: 'Mentor AI', icon: MessageCircle },
  { id: 'vibecheck', label: 'Vibe Check', icon: Sparkles },
] as const;

type ModeId = (typeof MODES)[number]['id'];

interface Msg {
  role: 'user' | 'model';
  text: string;
}

function Markdown({ text }: { text: string }) {
  const html = marked.parse(text, { async: false }) as string;
  return <div className="md-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

function HubInner() {
  const params = useSearchParams();
  const [mode, setMode] = useState<ModeId>('prd');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [modelUsed, setModelUsed] = useState('');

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

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
      setImageData({
        base64: dataUrl.split(',')[1],
        mime: file.type,
      });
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

  const copyResult = useCallback(() => {
    navigator.clipboard.writeText(result);
  }, [result]);

  const downloadMd = useCallback(() => {
    const blob = new Blob([result], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${mode}-${Date.now()}.md`;
    a.click();
  }, [result, mode]);

  async function callApi(extra: object = {}) {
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
      setModelUsed(json.modelUsed);
      return json.text as string;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    if (!input.trim() && !imageData) return;
    const text = await callApi();
    if (text !== null) setResult(text);
  }

  async function handleChat() {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);

    const text = await callApi({ input: userMsg, history });
    setMessages((prev) => [
      ...prev,
      { role: 'model', text: text || `⚠️ ${error}` },
    ]);
  }

  const isChat = mode === 'mentor';
  const placeholder: Record<ModeId, string> = {
    prd: 'Deskripsiin ide lo... contoh: "Aplikasi kasir buat warung kopi dengan laporan harian"',
    style: 'Deskripsi vibe desain yang lo mau, ATAU upload screenshot referensi di bawah...',
    design: 'Style guide / deskripsi yang mau dibikinin design spec...',
    mentor: 'Tanya apa aja ke mentor... contoh: "Buat SaaS pake Next.js atau Laravel?"',
    vibecheck: 'Ceritain proyek yang lagi lo rencanain, se-detail mungkin...',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-10">
      <h1 className="text-3xl font-extrabold mb-2">Vibe Coding Hub</h1>
      <p className="text-ink-soft mb-6">Pilih mode, gasin ide lo.</p>

      {/* Mode selector */}
      <div className="glass rounded-2xl p-1.5 flex flex-wrap gap-1.5 mb-6">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => { setMode(m.id); setResult(''); setError(''); }}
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

      {/* Input area */}
      {!isChat ? (
        <div className="glass-strong rounded-3xl p-5 mb-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder[mode]}
            rows={5}
            className="w-full rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
          />

          {/* Upload row */}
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

          <div className="mt-4 flex items-center justify-between">
            {error && <p className="text-sm text-red-500">{error}</p>}
            {loading && (
              <p className="flex items-center gap-2 text-sm shimmer-text font-semibold">
                <Loader2 className="animate-spin" size={16} /> AI lagi mikir...
              </p>
            )}
            <span className="flex-1" />
            <button
              onClick={handleGenerate}
              disabled={loading || (!input.trim() && !imageData)}
              className="btn-liquid rounded-full bg-primary hover:bg-primary-dark disabled:opacity-40 disabled:pointer-events-none text-white font-semibold px-8 py-2.5"
            >
              Generate ⚡
            </button>
          </div>
        </div>
      ) : (
        /* CHAT MENTOR */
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
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    m.role === 'user'
                      ? 'bg-primary text-white'
                      : 'glass'
                  }`}
                >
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
          <div className="pt-3 border-t border-slate-200/70 mt-3">
            {error && <p className="text-sm text-red-500 mb-2">{error}</p>}
            <div className="flex gap-2">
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
        </div>
      )}

      {/* RESULT */}
      {result && !isChat && (
        <div className="glass-strong rounded-3xl p-6 relative">
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <button
              onClick={copyResult}
              className="glass rounded-full p-2.5 hover:bg-white text-ink-soft"
              title="Copy"
            >
              <Copy size={16} />
            </button>
            <button
              onClick={downloadMd}
              className="glass rounded-full p-2.5 hover:bg-white text-ink-soft"
              title="Download .md"
            >
              <Download size={16} />
            </button>
          </div>
          <Markdown text={result} />
          {modelUsed && (
            <p className="mt-6 text-xs text-ink-faint text-right">
              ✨ Dibuat oleh {modelUsed} · qodirs.my.id
            </p>
          )}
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
