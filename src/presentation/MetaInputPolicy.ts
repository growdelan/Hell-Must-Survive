export interface MetaGamepadState {
    readonly up: boolean;
    readonly down: boolean;
    readonly confirm: boolean;
    readonly back: boolean;
}

export type MetaGamepadAction = "back" | "confirm" | "previous" | "next";

export function resolveMetaGamepadAction(
    previous: MetaGamepadState | undefined,
    current: MetaGamepadState,
): MetaGamepadAction | undefined {
    if (previous === undefined) return undefined;
    if (current.back && !previous.back) return "back";
    if (current.up && !previous.up) return "previous";
    if (current.down && !previous.down) return "next";
    if (current.confirm && !previous.confirm) return "confirm";
    return undefined;
}
