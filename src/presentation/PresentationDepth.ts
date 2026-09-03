export const groundAuraDepth = 1.85;

export function getLeviathanBehindGateDepth(frontDepth: number): number {
    // Zachowuje kolejność warstw ciała między terenem (0.5) a Wrotami (1).
    return 0.6 + (frontDepth - 2.6) * 0.3;
}
