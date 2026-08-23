export type PhotoTag = "boss";

/**
 * Catalog entry for an album photo. Image URLs live in the renderer
 * (`album-assets.ts`) because Vite asset imports cannot be required by
 * the Electron main process.
 */
export type PhotoDef = {
  id: string;
  title: string;
  description: string;
  group: string;
  tags: PhotoTag[];
};

export const PHOTO_DEFS: PhotoDef[] = [
  {
    id: "boss_1",
    title: "Boss",
    description: "Boss",
    group: "chapter_1",
    tags: ["boss"]
  }
];

export const LOCKED_PHOTO_DEF: PhotoDef = {
  id: "locked",
  title: "Locked",
  description: "Locked",
  group: "locked",
  tags: []
};

export function getPhotoDefByTag(...tags: PhotoTag[]): PhotoDef | undefined {
  const key = [...tags].sort().join("_");
  return PHOTO_DEFS.find((photo) => [...photo.tags].sort().join("_") === key);
}
