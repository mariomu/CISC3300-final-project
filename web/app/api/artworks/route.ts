import { NextResponse } from 'next/server';
import {
  fetchAllArtworks,
  fetchUniqueClasses,
} from '@/lib/queries';

export async function GET() {
  try {
    const [artworks, classes] = await Promise.all([
      fetchAllArtworks(),
      fetchUniqueClasses(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        artworks,
        classes,
      },
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : 'Failed to fetch artworks';
    console.error('[api/artworks]', e);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
