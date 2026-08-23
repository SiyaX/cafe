export type PhotoTag = "boss"|"pupu"|"qiqi";

/**
 * Catalog entry for an album photo. Image URLs live in the renderer
 * (`album-assets.ts`) because Vite asset imports cannot be required by
 * the Electron main process. Files in `assets/album/` are `{id}.jpg`
 * and `{id}_thumb.jpg` (png allowed).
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
    title: "猪蹄老板",
    description: "猪蹄是Mazzo的老板",
    group: "chapter_1",
    tags: ["boss"]
  },
  {
    id: "pupu_1",
    title: "噗噗",
    description: "噗噗",
    group: "chapter_1",
    tags: ["pupu"]
  },
  {
    id: "qiqi_1",
    title: "奇奇",
    description: "奇奇",
    group: "chapter_1",
    tags: ["qiqi"]
  },
  {
    id: "pupu_qiqi_1",
    title: "噗噗与奇奇",
    description: "噗噗与奇奇成为了好朋狗",
    group: "chapter_1",
    tags: ["pupu", "qiqi"]
  },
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
