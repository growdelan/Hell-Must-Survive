import type { GameArtAsset } from "./GameArt";
export const hellRootsOrganTexture = "art-hell-roots-organ-v1";
export const siegeLungTexture = "art-siege-lung-v1";
export const forefieldMawTexture = "art-forefield-maw-v1";
export const bileBladderTexture = "art-bile-bladder-v1";
export const organAnatomyTextures = { sinew: "art-shackling-sinew-v1", vessel: "art-soul-vessel-v1", nerve: "art-revenge-nerve-v1",
    eye: "art-watchful-eye-v1", tongue: "art-branding-tongue-v1" } as const;
export const hellRootsArtAssets: readonly GameArtAsset[] = [
    { key: hellRootsOrganTexture, path: "assets/hell-roots/organ-v1.png" },
    { key: siegeLungTexture, path: "assets/hell-roots/siege-lung-v1.png" },
    { key: forefieldMawTexture, path: "assets/hell-roots/forefield-maw-v1.png" },
    { key: bileBladderTexture, path: "assets/hell-roots/bile-bladder-v1.png" },
    { key: organAnatomyTextures.sinew, path: "assets/hell-roots/shackling-sinew-v1.png" },
    { key: organAnatomyTextures.vessel, path: "assets/hell-roots/soul-vessel-v1.png" },
    { key: organAnatomyTextures.nerve, path: "assets/hell-roots/revenge-nerve-v1.png" },
    { key: organAnatomyTextures.eye, path: "assets/hell-roots/watchful-eye-v1.png" },
    { key: organAnatomyTextures.tongue, path: "assets/hell-roots/branding-tongue-v1.png" },
];
