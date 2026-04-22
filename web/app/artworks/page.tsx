import type { Metadata } from 'next';
import { GalleryClient } from '@/components/GalleryClient';

export const metadata: Metadata = {
  title: 'Art Gallery',
};

export default function GalleryPage() {
  return (
    <div className="container mt-4">
      <h1 className="mb-4">Art Gallery</h1>
      <GalleryClient />
    </div>
  );
}
