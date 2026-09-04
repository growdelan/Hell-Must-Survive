export type DevelopmentRenderer = "auto" | "canvas";

export function shouldOpenMetaSmoke(isDevelopment: boolean, search: string): boolean {
    return isDevelopment && new URLSearchParams(search).get("metaSmoke") === "1";
}

export function resolveDevelopmentRenderer(isDevelopment: boolean, search: string): DevelopmentRenderer {
    return isDevelopment && new URLSearchParams(search).get("renderer") === "canvas" ? "canvas" : "auto";
}
