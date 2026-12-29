import { NextResponse } from 'next/server';
import { parseLLMOutput } from '@/lib/regexParser';

export async function POST(request: Request) {
  try {
    const { text } = await request.json();
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Teks draf wajib diisi' }, { status: 400 });
    }

    const result = parseLLMOutput(text);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Gagal memproses teks' }, { status: 500 });
  }
}