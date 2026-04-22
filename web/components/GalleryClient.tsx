'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { ArtworkJson } from '@/lib/queries';
import { toDisplayImageUrl } from '@/lib/drive';

type ApiSuccess = {
  success: true;
  data: { artworks: ArtworkJson[]; classes: string[] };
};

type ApiError = { success: false; error: string };

function ImageBlock({ title, src }: { title: string; src: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="p-4 text-center" style={{ background: '#f8d7da', color: '#721c24' }}>
        <p>
          <strong>Error loading image for &quot;{title}&quot;</strong>
        </p>
        <p>Please check the image URL or try again later.</p>
        <small style={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
          URL: {src}
        </small>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      referrerPolicy="no-referrer"
      style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
      onError={() => setFailed(true)}
    />
  );
}

export function GalleryClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ artworks: ArtworkJson[]; classes: string[] } | null>(
    null,
  );
  const [filterClass, setFilterClass] = useState<string>('All');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/artworks');
      const json = (await res.json()) as ApiSuccess | ApiError;

      if (!res.ok || !('success' in json) || !json.success) {
        const msg =
          'error' in json && typeof json.error === 'string'
            ? json.error
            : 'Failed to load artworks';
        throw new Error(msg);
      }

      setData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error loading artworks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = data?.artworks.filter((a) => {
    if (filterClass === 'All') return true;
    return (a.class_name ?? '') === filterClass;
  });

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}{' '}
        <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={() => void load()}>
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const classButtons = ['All', ...data.classes.filter(Boolean)];

  return (
    <>
      <div className="filter-section mb-4 medium-section">
        <div className="class-buttons mt-3">
          <h4>Filter by Class</h4>
          <div id="class-buttons-container">
            {classButtons.map((name) => (
              <button
                key={name}
                type="button"
                className={`btn btn-outline-secondary me-2 mb-2${filterClass === name ? ' active' : ''}`}
                onClick={() => setFilterClass(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="artworks-grid" id="artworks-container">
        {visible?.length === 0 && (
          <div className="alert alert-info text-center mt-4">
            No artworks found matching the selected filter.
          </div>
        )}
        {(visible ?? []).map((artwork) => {
          const thumb = toDisplayImageUrl(artwork.image_url);
          const price =
            artwork.price !== null ? parseFloat(artwork.price) : NaN;

          return (
            <div
              key={artwork.id}
              className="artwork-card"
              data-class={artwork.class_name ?? ''}
            >
              <div className="artwork-image">
                <ImageBlock title={artwork.title} src={thumb} />
              </div>
              <div className="artwork-info">
                <h3>{artwork.title}</h3>
                {artwork.class_name ? (
                  <p className="class-tag">{artwork.class_name}</p>
                ) : null}
                <p>{artwork.description ?? ''}</p>
                <p>
                  <small>
                    Medium: {artwork.medium ?? 'Not specified'}
                    <br />
                    Dimensions: {artwork.dimensions ?? 'Not specified'}
                  </small>
                </p>
                {!Number.isNaN(price) ? (
                  <p>
                    <strong>Price: ${price.toFixed(2)}</strong>
                  </p>
                ) : null}
                <div className="artwork-actions">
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
        })}
      </div>
    </>
  );
}
