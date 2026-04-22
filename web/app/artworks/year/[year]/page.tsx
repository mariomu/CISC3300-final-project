import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchArtworksByYear } from '@/lib/queries';
import { toDisplayImageUrl } from '@/lib/drive';

type Props = { params: Promise<{ year: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params;
  return { title: `Artworks from ${year}` };
}

export default async function ArtworksByYearPage({ params }: Props) {
  const { year } = await params;
  const y = Number.parseInt(year, 10);

  if (Number.isNaN(y)) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">Invalid year.</div>
        <Link href="/artworks" className="btn btn-secondary">
          Back to Gallery
        </Link>
      </div>
    );
  }

  const artworks = await fetchArtworksByYear(y);

  return (
    <div className="container mt-4">
      <h1>Artworks from {y}</h1>
      <p className="text-muted">
        Based on each piece&apos;s <code>created_at</code> timestamp in the database.
      </p>
      <Link href="/artworks" className="btn btn-secondary mb-4">
        Back to Gallery
      </Link>

      <div className="row g-4">
        {artworks.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info">No artworks found for this year.</div>
          </div>
        ) : (
          artworks.map((artwork) => {
            const thumb = toDisplayImageUrl(artwork.image_url);
            return (
              <div key={artwork.id} className="col-md-6 col-lg-4">
                <div className="card medium-section h-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    className="card-img-top"
                    alt={artwork.title}
                    referrerPolicy="no-referrer"
                  />
                  <div className="card-body">
                    <h5 className="card-title">{artwork.title}</h5>
                  </div>
                  <div className="card-footer">
                    <Link href={`/artworks/${artwork.id}`} className="btn">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
