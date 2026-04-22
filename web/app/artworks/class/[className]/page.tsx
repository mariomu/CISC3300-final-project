import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchArtworksByClass } from '@/lib/queries';
import { toDisplayImageUrl } from '@/lib/drive';

type Props = { params: Promise<{ className: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { className } = await params;
  const name = decodeURIComponent(className);
  return { title: `Artworks from ${name}` };
}

export default async function ArtworksByClassPage({ params }: Props) {
  const { className } = await params;
  const decoded = decodeURIComponent(className);
  const artworks = await fetchArtworksByClass(decoded);

  return (
    <div className="container mt-4">
      <h1>Artworks from {decoded}</h1>
      <Link href="/artworks" className="btn btn-secondary mb-4">
        Back to Gallery
      </Link>

      <div className="row g-4">
        {artworks.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info">No artworks found for this class.</div>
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
                    {artwork.etsy_url ? (
                      <a
                        href={artwork.etsy_url}
                        className="btn ms-2"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Buy on Etsy
                      </a>
                    ) : null}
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
