import boss1 from "@assets/album/boss_1.jpg";

export type PhotoDef = {
    id: string;
    title: string;
    src: string;
    description: string;
    unlocked: boolean;
    unlockedAt?: Date;
    seen: boolean;
    group: string;
    tags: PhotoTag[];
}

export type PhotoTag = 'boss';

export const PHOTO_DEFS: PhotoDef[] = [
    {
        id: 'boss_1',
        title: 'Boss',
        src: boss1,
        description: 'Boss',
        unlocked: false,
        seen: false,
        group: 'chapter_1',
        tags: ['boss'],
    },
];

export function getPhotoDefByTag(...tags: PhotoTag[]): PhotoDef | undefined {
    tags = tags.sort();
    const key = tags.join("_");
    return PHOTO_DEFS.find(photo => photo.tags.sort().join("_") === key);
}