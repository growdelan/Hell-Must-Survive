export type InputSource = "keyboard" | "gamepad" | "touch";

export interface InputVector {
    readonly x: number;
    readonly y: number;
    readonly source: InputSource;
}

interface SourceState {
    x: number;
    y: number;
    changedAt: number;
}

const inputSources: readonly InputSource[] = ["keyboard", "gamepad", "touch"];
const epsilon = 0.001;

export function normalizeInputVector(x: number, y: number): Readonly<{ x: number; y: number }> {
    const length = Math.hypot(x, y);

    if (length <= 1 || length === 0) {
        return { x, y };
    }

    return { x: x / length, y: y / length };
}

export class InputVectorMixer {
    private readonly states = new Map<InputSource, SourceState>();
    private sequence = 0;
    private lastActiveSource: InputSource = "keyboard";

    public constructor() {
        for (const source of inputSources) {
            this.states.set(source, { x: 0, y: 0, changedAt: 0 });
        }
    }

    public updateSource(source: InputSource, x: number, y: number): void {
        const normalized = normalizeInputVector(x, y);
        const current = this.states.get(source);

        if (
            current !== undefined &&
            Math.abs(current.x - normalized.x) < epsilon &&
            Math.abs(current.y - normalized.y) < epsilon
        ) {
            return;
        }

        this.sequence += 1;
        this.states.set(source, {
            x: normalized.x,
            y: normalized.y,
            changedAt: this.sequence,
        });

        if (Math.hypot(normalized.x, normalized.y) >= epsilon) {
            this.lastActiveSource = source;
        }
    }

    public getVector(): InputVector {
        let selectedSource: InputSource | undefined;
        let selectedState: SourceState | undefined;

        for (const source of inputSources) {
            const state = this.states.get(source);

            if (
                state !== undefined &&
                Math.hypot(state.x, state.y) >= epsilon &&
                (selectedState === undefined || state.changedAt > selectedState.changedAt)
            ) {
                selectedSource = source;
                selectedState = state;
            }
        }

        if (selectedSource === undefined || selectedState === undefined) {
            return { x: 0, y: 0, source: this.lastActiveSource };
        }

        this.lastActiveSource = selectedSource;
        return {
            x: selectedState.x,
            y: selectedState.y,
            source: selectedSource,
        };
    }
}
