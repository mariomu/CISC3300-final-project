import { NextResponse } from 'next/server';
import { fetchArtworksByClass } from '@/lib/queries';

export async function GET(
  _request: Request,
  context: { params: Promise<{ className: string }> },
) {
  const { className } = await context.params;
  const decoded = decodeURIComponent(className);

  try {
    const artworks = await fetchArtworksByClass(decoded);
    return NextResponse.json(artworks);
  } catch (e) {
    const message =
      e instanceof Error ? e.message : 'Failed to fetch artworks';
    console.error('[api/artworks/class]', e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
