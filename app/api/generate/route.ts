import { NextRequest, NextResponse } from 'next/server';
import { generate } from '@/lib/ai-pool';
import {
  PRD_SYSTEM,
  STYLE_SYSTEM,
  DESIGN_SYSTEM,
  MENTOR_SYSTEM,
  VIBE_CHECK_SYSTEM,
  SKILL_INJECTION_NOTE,
} from '@/lib/prompts';

export const maxDuration = 60; // max utk plan gratis Vercel (Hobby)

const SYSTEMS: Record<string, string> = {
  prd: PRD_SYSTEM,
  style: STYLE_SYSTEM,
  design: DESIGN_SYSTEM,
  mentor: MENTOR_SYSTEM,
  vibecheck: VIBE_CHECK_SYSTEM,
};

/** Satu call untuk satu bagian prompt pack */
async function genOne(
  system: string,
  userContent: string
): Promise<string> {
  const result = await generate({ systemPrompt: system, userContent });
  return result.text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, input, imageBase64, imageMime, skillMd, history } = body as {
      mode: string;
      input: string;
      imageBase64?: string;
      imageMime?: string;
      skillMd?: string;
      history?: { role: 'user' | 'model'; text: string }[];
    };

    if (!input || !input.trim()) {
      return NextResponse.json({ error: 'Input kosong' }, { status: 400 });
    }

    let skillNote = '';
    if (skillMd && skillMd.trim()) {
      skillNote = `\n\n${SKILL_INJECTION_NOTE}\n\n\`\`\`markdown\n${skillMd.slice(0, 8000)}\n\`\`\``;
    }

    // ====== MODE PROMPT PACK: 1 input -> 3 dokumen ======
    if (mode === 'pack') {
      const base = input.trim() + skillNote;
      const [prd, style, design] = await Promise.allSettled([
        genOne(PRD_SYSTEM, base),
        genOne(STYLE_SYSTEM, base),
        genOne(DESIGN_SYSTEM, base),
      ]);

      const value = (r: PromiseSettledResult<string>) =>
        r.status === 'fulfilled' ? r.value : `⚠️ Gagal generate bagian ini. Coba klik regenerate.`;

      return NextResponse.json({
        pack: {
          prd: value(prd),
          style: value(style),
          design: value(design),
        },
      });
    }

    // ====== MODE LAIN (mentor, vibecheck, single prd/style/design) ======
    const system = SYSTEMS[mode];
    if (!system) {
      return NextResponse.json({ error: 'Mode tidak valid' }, { status: 400 });
    }

    let userContent = input;
    if (skillNote) userContent += skillNote;

    let fullContent = userContent;
    if (mode === 'mentor' && Array.isArray(history) && history.length > 0) {
      const histText = history
        .slice(-10)
        .map((h) => `${h.role === 'user' ? 'User' : 'Mentor'}: ${h.text}`)
        .join('\n\n');
      fullContent = `Riwayat percakapan:\n${histText}\n\nUser: ${userContent}`;
    }

    const result = await generate({
      systemPrompt: system,
      userContent: fullContent,
      imageBase64,
      imageMime,
    });

    return NextResponse.json({
      text: result.text,
      modelUsed: result.modelUsed,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Terjadi kesalahan' },
      { status: 500 }
    );
  }
}
