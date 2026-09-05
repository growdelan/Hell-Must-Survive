import type { AuraCosmeticId } from "../meta/Mastery";

export const trophyTextureKey = "leviathan-conqueror-crown-v1";
export const trophyAssetPath = "/assets/characters/trophies/conqueror-crown-v1.png";

// Identyfikatory zapisu pozostają zgodne z profilami, które odblokowały dawne aury.
export const leviathanTrophies = {
    "aura-gluttony": { name: "Korona Zdobywcy · Kość", tint: 0xffffff, path: "Obżarstwo" },
    "aura-abyss": { name: "Korona Zdobywcy · Ametyst", tint: 0xc6b7ff, path: "Otchłań" },
    "aura-hellspawn": { name: "Korona Zdobywcy · Żar", tint: 0xffc58f, path: "Piekielny Pomiot" },
} as const satisfies Record<AuraCosmeticId, { name: string; tint: number; path: string }>;

// Punkty mocowania w lokalnych współrzędnych klatki 256 × 320, względem jej środka.
const trophyPoses = [
    { x: 12, y: -82, angle: 0 }, { x: 10, y: -70, angle: 0 },
    { x: 2, y: -48, angle: -0.08 }, { x: 8, y: -70, angle: 0.08 },
    { x: 6, y: -66, angle: 0 }, { x: 8, y: -65, angle: 0 },
    { x: 18, y: -22, angle: 0.4 }, { x: 0, y: 0, angle: 0 },
] as const;

export function getTrophyPose(frame: number): { x: number; y: number; angle: number; visible: boolean } {
    return { ...(trophyPoses[frame] ?? trophyPoses[0]), visible: frame !== 7 };
}

export const trophyWidth = 280;
export const trophyHeight = trophyWidth * 2 / 3;
export const trophyOriginY = 0.82;

export function createTrophyCanvas(source: HTMLImageElement, tint: number): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(source, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i] = pixels.data[i]! * ((tint >> 16) & 255) / 255;
        pixels.data[i + 1] = pixels.data[i + 1]! * ((tint >> 8) & 255) / 255;
        pixels.data[i + 2] = pixels.data[i + 2]! * (tint & 255) / 255;
    }
    context.putImageData(pixels, 0, 0);
    return canvas;
}
