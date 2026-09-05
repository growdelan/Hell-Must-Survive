import { isAuraCosmeticId, type AuraCosmeticId } from "../meta/Mastery";
import { createTrophyCanvas, getTrophyPose, leviathanTrophies, trophyAssetPath, trophyHeight, trophyOriginY, trophyWidth } from "./LeviathanTrophy";

function loadImage(path: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = path;
    });
}

let assets: Promise<{ body: HTMLImageElement; crowns: Record<AuraCosmeticId, HTMLCanvasElement> }> | undefined;

function loadAssets(): NonNullable<typeof assets> {
    return assets ??= Promise.all([
        loadImage("/assets/characters/animated/leviathan-sheet-v1.png"), loadImage(trophyAssetPath),
    ]).then(([body, crown]) => {
        const crowns = {} as Record<AuraCosmeticId, HTMLCanvasElement>;
        for (const id of Object.keys(leviathanTrophies) as AuraCosmeticId[]) {
            crowns[id] = createTrophyCanvas(crown, leviathanTrophies[id].tint);
        }
        return { body, crowns };
    });
}

export function animateTrophyPreviews(root: HTMLElement): () => void {
    let stopped = false;
    let request = 0;
    const drawnStates = new WeakMap<HTMLCanvasElement, string>();
    const canvases = [...root.querySelectorAll<HTMLCanvasElement>("canvas[data-trophy]")];
    void loadAssets().then(({ body, crowns }) => {
        if (stopped) return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const draw = (time: number): void => {
            const frame = reducedMotion.matches ? 0 : Math.floor(time / (1000 / 3)) % 2;
            for (const canvas of canvases) {
                const signature = `${frame}:${canvas.dataset.trophy}:${canvas.dataset.compare}`;
                if (drawnStates.get(canvas) === signature || canvas.getClientRects().length === 0) continue;
                drawnStates.set(canvas, signature);
                const context = canvas.getContext("2d")!;
                context.clearRect(0, 0, 320, 440);
                context.imageSmoothingEnabled = false;
                context.drawImage(body, frame * 256, 0, 256, 320, 32, 110, 256, 320);
                const id = canvas.dataset.trophy;
                if (isAuraCosmeticId(id) && canvas.dataset.compare !== "before") {
                    const pose = getTrophyPose(frame);
                    context.save();
                    context.translate(160 + pose.x, 270 + pose.y);
                    context.rotate(pose.angle);
                    context.drawImage(crowns[id], -trophyWidth / 2, -trophyHeight * trophyOriginY, trophyWidth, trophyHeight);
                    context.restore();
                }
            }
            request = requestAnimationFrame(draw);
        };
        draw(0);
    }).catch(() => {
        if (!stopped) root.querySelectorAll(".meta-trophy__preview-status").forEach((label) => {
            label.textContent = "Nie udało się wczytać podglądu. Odśwież stronę.";
        });
    });
    return () => { stopped = true; cancelAnimationFrame(request); };
}
