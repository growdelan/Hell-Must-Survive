export type HellRootsMode = "off" | "control" | "projection" | "network";
export interface HellRootsContext {
    readonly mode: HellRootsMode;
    readonly experiment: boolean;
    readonly seed?: 41001 | 41002;
}
export const hellRootsOff: HellRootsContext = Object.freeze({ mode: "off", experiment: false });

export function resolveHellRootsContext(allowed: boolean, search: string): HellRootsContext {
    if (!allowed) return hellRootsOff;
    const params = new URLSearchParams(search);
    const mode = params.get("hellRoots");
    if (mode !== "control" && mode !== "projection" && mode !== "network") return hellRootsOff;
    if (params.get("hellRootsExperiment") !== "1") {
        return mode === "network" ? Object.freeze({ mode, experiment: false }) : hellRootsOff;
    }
    const seed = Number(params.get("hellRootsSeed"));
    if (seed !== 41001 && seed !== 41002) return hellRootsOff;
    return Object.freeze({ mode, experiment: true, seed });
}
