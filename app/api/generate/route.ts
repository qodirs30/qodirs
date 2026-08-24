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

export const maxDuration = 60;

const SYSTEMS: Record<string, string> = {
  prd: PRD_SYSTEM,
  style: STYLE_SYSTEM,
  design: DESIGN_SYSTEM,
  mentor: MENTOR_SYSTEM,
  vibecheck: VIBE_CHECK_SYSTEM,
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, input, imageBase64, imageMime, skillMd, history } = body as {
      mode: keyof typeof SYSTEMS;
      input: string;
      imageBase64?: string;
      imageMime?: string;
      skillMd?: string;
      history?: { role: 'user' | 'model'; text: string }[];
    };

    if (!mode || !SYSTEMS[mode]) {
      return NextResponse.json({ error: 'Mode tidak valid' }, { status: 400 });
    }
    if (!input || !input.trim()) {
      return NextResponse.json({ error: 'Input kosong' }, { status: 400 });
    }

    let userContent = input;
    if (skillMd && skillMd.trim()) {
      userContent += `\n\n${SKILL_INJECTION_NOTE}\n\n\`\`\`markdown\n${skillMd.slice(0, 8000)}\n\`\`\``;
    }

    // Untuk chat mentor: sertakan riwayat percakapan
    let fullContent = userContent;
    if (mode === 'mentor' && Array.isArray(history) && history.length > 0) {
      const histText = history
        .slice(-10)
        .map((h) => `${h.role === 'user' ? 'User' : 'Mentor'}: ${h.text}`)
        .join('\n\n');
      fullContent = `Riwayat percakapan:\n${histText}\n\nUser: ${userContent}`;
    }

    const result = await generate({
      systemPrompt: SYSTEMS[mode],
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
