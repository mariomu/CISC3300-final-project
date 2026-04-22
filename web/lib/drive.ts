export function toDisplayImageUrl(imageUrl: string): string {
  if (!imageUrl.includes('drive.google.com')) {
    return imageUrl;
  }

  const format1 = imageUrl.match(/\/file\/d\/([^/]+)/);
  const format2 = imageUrl.match(/\/d\/([^/]+)/);
  const format3 = imageUrl.match(/id=([^&]+)/);
  const fileId = format1?.[1] ?? format2?.[1] ?? format3?.[1];

  if (fileId) {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
  }

  return imageUrl;
}
