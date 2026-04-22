import { and, asc, desc, eq, isNotNull, ne, sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { artworks } from '@/db/schema';
import type { ArtworkRow } from '@/db/schema';

export type ArtworkJson = {
  id: number;
  title: string;
  class_name: string | null;
  image_url: string;
  description: string | null;
  medium: string | null;
  dimensions: string | null;
  price: string | null;
  etsy_url: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

function formatTs(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return null;
}

function serializeArtwork(row: ArtworkRow): ArtworkJson {
  return {
    id: row.id,
    title: row.title,
    class_name: row.class_name,
    image_url: row.image_url,
    description: row.description,
    medium: row.medium,
    dimensions: row.dimensions,
    price: row.price !== null ? String(row.price) : null,
    etsy_url: row.etsy_url,
    created_at: formatTs(row.created_at as unknown),
    updated_at: formatTs(row.updated_at as unknown),
  };
}

export async function fetchAllArtworks(): Promise<ArtworkJson[]> {
  const db = getDb();
  const rows = await db.select().from(artworks).orderBy(desc(artworks.id));
  return rows.map(serializeArtwork);
}

export async function fetchUniqueClasses(): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .selectDistinct({ class_name: artworks.class_name })
    .from(artworks)
    .where(and(isNotNull(artworks.class_name), ne(artworks.class_name, '')))
    .orderBy(asc(artworks.class_name));

  return rows
    .map((r) => r.class_name)
    .filter((c): c is string => Boolean(c));
}

export async function fetchArtworkById(id: number): Promise<ArtworkJson | null> {
  const db = getDb();
  const rows = await db.select().from(artworks).where(eq(artworks.id, id)).limit(1);
  const row = rows[0];
  return row ? serializeArtwork(row) : null;
}

export async function fetchArtworksByClass(className: string): Promise<ArtworkJson[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(artworks)
    .where(eq(artworks.class_name, className))
    .orderBy(desc(artworks.id));
  return rows.map(serializeArtwork);
}

export async function fetchArtworksByYear(year: number): Promise<ArtworkJson[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(artworks)
    .where(sql`YEAR(${artworks.created_at}) = ${year}`)
    .orderBy(desc(artworks.id));
  return rows.map(serializeArtwork);
}
