import Phaser from "phaser";

import { gameArtAssets, shouldUseProceduralArt } from "../presentation/GameArt";

export class BootScene extends Phaser.Scene {
    public constructor() {
        super("BootScene");
    }

    public preload(): void {
        if (shouldUseProceduralArt(import.meta.env.DEV, window.location.search)) {
            return;
        }
        for (const asset of gameArtAssets) {
            this.load.image(asset.key, asset.path);
        }
        this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) => {
            throw new Error(`Nie udało się wczytać rasterowego assetu: ${file.key}`);
        });
    }

    public create(): void {
        if (!shouldUseProceduralArt(import.meta.env.DEV, window.location.search)) {
            const missing = gameArtAssets.filter((asset) => !this.textures.exists(asset.key));
            if (missing.length > 0) {
                throw new Error(`Brak wymaganych rasterowych assetów: ${missing.map((asset) => asset.key).join(", ")}`);
            }
        }
        this.scene.start("RunScene");
        this.scene.launch("HudScene");
    }
}
