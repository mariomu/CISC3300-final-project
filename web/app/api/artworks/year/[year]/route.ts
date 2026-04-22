import { NextResponse } from 'next/server';
import { fetchArtworksByYear } from '@/lib/queries';

export async function GET(
  _request: Request,
  context: { params: Promise<{ year: string }> },
) {
  const { year } = await context.params;
  const y = Number.parseInt(year, 10);

  if (Number.isNaN(y)) {
    return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
  }

  try {
    const artworks = await fetchArtworksByYear(y);
    return NextResponse.json({
      success: true,
      data: artworks,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : 'Failed to fetch artworks';
    console.error('[api/artworks/year]', e);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
