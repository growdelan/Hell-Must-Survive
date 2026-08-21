export interface SafeAreaInsets {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
}

export function resolveDevelopmentSafeArea(isDevelopment: boolean, search: string): SafeAreaInsets | undefined {
    if (!isDevelopment) {
        return undefined;
    }
    const raw = new URLSearchParams(search).get("fakeSafeInsets");
    if (raw === null) {
        return undefined;
    }
    const values = raw.split(",").map(Number);
    if (values.length !== 4 || values.some((value) => !Number.isFinite(value) || value < 0 || value > 200)) {
        return undefined;
    }
    return { top: values[0]!, right: values[1]!, bottom: values[2]!, left: values[3]! };
}

export function applySafeAreaVariables(style: CSSStyleDeclaration, insets: SafeAreaInsets): void {
    style.setProperty("--safe-area-top", `${insets.top}px`);
    style.setProperty("--safe-area-right", `${insets.right}px`);
    style.setProperty("--safe-area-bottom", `${insets.bottom}px`);
    style.setProperty("--safe-area-left", `${insets.left}px`);
}
