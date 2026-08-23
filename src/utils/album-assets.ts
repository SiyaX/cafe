/**
 * Vite-resolved URLs for files in `assets/album/`.
 * Keys are the filename stem: `boss_1`, `boss_1_thumb`, `locked`, …
 */

const albumUrlByPath = import.meta.glob<string>("../../assets/album/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
  query: "?url"
});

function buildAlbumRegistry(): Record<string, string> {
  const registry: Record<string, string> = {};
  for (const [path, url] of Object.entries(albumUrlByPath)) {
    const match = path.match(/([^/]+)\.\w+$/);
    if (match) {
      registry[match[1]] = url;
    }
  }
  return registry;
}

const albumRegistry = buildAlbumRegistry();

function albumUrl(stem: string): string {
  const url = albumRegistry[stem];
  if (!url) {
    throw new Error(`Album asset not found: ${stem}`);
  }
  return url;
}

/** Full-size photo for polaroid / reveal. Files are `{id}.jpg` (or .png). */
export function albumPhotoUrl(photoId: string): string {
  return albumUrl(photoId);
}

/** Gallery thumbnail. Files are `{id}_thumb.jpg` (or .png). */
export function albumThumbUrl(photoId: string): string {
  return albumUrl(`${photoId}_thumb`);
}
