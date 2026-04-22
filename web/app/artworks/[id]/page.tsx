import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchArtworkById } from '@/lib/queries';
import { toDisplayImageUrl } from '@/lib/drive';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number.parseInt(id, 10);
  if (Number.isNaN(numericId)) {
    return { title: 'Artwork' };
  }
  const artwork = await fetchArtworkById(numericId);
  if (!artwork) {
    return { title: 'Not found' };
  }
  return { title: artwork.title };
}

export default async function ArtworkDetailPage({ params }: Props) {
  const { id } = await params;
  const numericId = Number.parseInt(id, 10);
  if (Number.isNaN(numericId)) {
    notFound();
  }

  const artwork = await fetchArtworkById(numericId);
  if (!artwork) {
    notFound();
  }

  const imageSrc = toDisplayImageUrl(artwork.image_url);
  const price =
    artwork.price !== null ? parseFloat(artwork.price) : Number.NaN;

  return (
    <div className="container mt-4">
      <Link href="/artworks" className="btn btn-secondary mb-4">
        Back to Gallery
      </Link>

      <div className="row">
        <div className="col-md-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={artwork.title}
            className="img-fluid rounded"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="col-md-6">
          <h1>{artwork.title}</h1>
          {artwork.class_name ? <p className="class">Class: {artwork.class_name}</p> : null}
          <p className="medium">Medium: {artwork.medium ?? 'Not specified'}</p>
          {artwork.dimensions ? <p>Dimensions: {artwork.dimensions}</p> : null}
          {!Number.isNaN(price) ? <p>Price: ${price.toFixed(2)}</p> : null}
          {artwork.description ? (
            <div className="description mt-3">
              <h2 className="h5">Description</h2>
              <p>{artwork.description}</p>
            </div>
          ) : null}
          {artwork.etsy_url ? (
            <div className="mt-4">
              <a
                href={artwork.etsy_url}
                className="btn btn-success"
                target="_blank"
                rel="noopener noreferrer"
              >
                View on Etsy
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
