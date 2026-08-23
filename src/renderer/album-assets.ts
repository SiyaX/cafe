import boss1 from "@assets/album/boss_1.jpg";
import boss1Thumbnail from "@assets/album/boss_1_thumb.jpg";
import locked from "@assets/album/locked.png";
import lockedThumbnail from "@assets/album/locked_thumb.png";

export interface AlbumAsset {
  src: string;
  thumb: string;
}

const ALBUM_ASSETS: Record<string, AlbumAsset> = {
  boss_1: { src: boss1, thumb: boss1Thumbnail },
  locked: { src: locked, thumb: lockedThumbnail }
};

export function albumAsset(photoId: string): AlbumAsset {
  return ALBUM_ASSETS[photoId] ?? ALBUM_ASSETS.locked;
}
