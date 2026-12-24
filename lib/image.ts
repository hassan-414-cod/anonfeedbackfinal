/** Browser-side image helpers. */

export const MAX_COVER_MB = 5;

/** Checks a picture someone chose for a cover and makes it small enough to upload. */
export async function prepareCover(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("The cover has to be an image (JPG, PNG, WEBP).");
  if (file.size > MAX_COVER_MB * 1024 * 1024) throw new Error(`The cover image must be under ${MAX_COVER_MB}MB.`);
  return resizeToJpeg(file);
}

/** Shrinks an image to at most `maxWidth` px wide and re-encodes it as JPEG. */
async function resizeToJpeg(file: File, maxWidth = 1200, quality = 0.82): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("That file isn't an image we can read."));
      i.src = url;
    });
    const scale = Math.min(1, maxWidth / img.naturalWidth);
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Couldn't process the image.");
    ctx.fillStyle = "#fff"; // transparent PNGs get a white background
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't process the image."))), "image/jpeg", quality),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type LinkPreview = { url: string; title: string; description: string; image: string; site_name: string; icon?: string };

/** Reads a website's preview card through our own server route (app/api/link-preview). */
export async function fetchLinkPreview(url: string, signal?: AbortSignal): Promise<LinkPreview> {
  // Always the Next.js route, also in sample-data mode: it's a real fetch of the website.
  const res = await fetch(`/api/link-preview?url=${encodeURIComponent(url)}`, { signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || "Couldn't read that site.");
  return data;
}
