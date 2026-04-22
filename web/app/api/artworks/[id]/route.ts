import { NextResponse } from 'next/server';
import { fetchArtworkById } from '@/lib/queries';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const numericId = Number.parseInt(id, 10);

  if (Number.isNaN(numericId)) {
    return NextResponse.json(
      { success: false, error: 'Invalid artwork id' },
      { status: 400 },
    );
  }

  try {
    const artwork = await fetchArtworkById(numericId);
    if (!artwork) {
      return NextResponse.json(
        { success: false, error: 'Artwork not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: artwork,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : 'Failed to fetch artwork';
    console.error('[api/artworks/[id]]', e);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
