import type { AwakensVariantId } from "../meta/MetaIdentifiers";
import type { UpgradePath } from "./Upgrades";
import { transformationRecoveryProfiles, type TransformationRecoveryProfile } from "./TransformationRecovery";

export interface AwakensVariantPlan {
    readonly variantId: AwakensVariantId;
    readonly recovery: TransformationRecoveryProfile;
    readonly effect?: "feeding-frenzy" | "brood-bloom" | "molting-brood";
}

const noDisplacement = Object.freeze({ radius: 0, regularDisplacement: 0, eliteDisplacement: 0 });

export function resolveAwakensVariantPlan(path: UpgradePath, variantId: AwakensVariantId): AwakensVariantPlan {
    if (path === "gluttony" && variantId === "second-heart") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({ healingFraction: 0.24, protectionMs: 250, ...noDisplacement }),
        });
    }
    if (path === "gluttony" && variantId === "feeding-frenzy") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({ healingFraction: 0.05, protectionMs: 450, ...noDisplacement }),
            effect: "feeding-frenzy",
        });
    }
    if (path === "abyss" && variantId === "void-shelter") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({ healingFraction: 0, protectionMs: 1_800, ...noDisplacement }),
        });
    }
    if (path === "abyss" && variantId === "event-horizon") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({
                healingFraction: 0.05,
                protectionMs: 600,
                radius: 240,
                regularDisplacement: -90,
                eliteDisplacement: -25,
            }),
        });
    }
    if (path === "hellspawn" && variantId === "brood-bloom") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({ healingFraction: 0.05, protectionMs: 500, ...noDisplacement }),
            effect: "brood-bloom",
        });
    }
    if (path === "hellspawn" && variantId === "molting-brood") {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({ healingFraction: 0, protectionMs: 500, ...noDisplacement }),
            effect: "molting-brood",
        });
    }
    return Object.freeze({ variantId: "infernal-rebirth", recovery: transformationRecoveryProfiles.awakens });
}

export class FeedingFrenzyWindow {
    private expiresAtMs = 0;
    private remainingProcs = 0;

    public activate(activeTimeMs: number): void {
        this.expiresAtMs = Math.max(0, activeTimeMs) + 8_000;
        this.remainingProcs = 2;
    }

    public applySuccessfulDevour(activeTimeMs: number, cooldownMs: number): number {
        if (this.remainingProcs <= 0 || activeTimeMs >= this.expiresAtMs) {
            this.clear();
            return cooldownMs;
        }
        this.remainingProcs -= 1;
        if (this.remainingProcs === 0) this.expiresAtMs = 0;
        return cooldownMs * 0.6;
    }

    public clearExpired(activeTimeMs: number): void {
        if (this.remainingProcs > 0 && activeTimeMs >= this.expiresAtMs) this.clear();
    }

    public clear(): void {
        this.expiresAtMs = 0;
        this.remainingProcs = 0;
    }

    public getSnapshot(): Readonly<{ expiresAtMs: number; remainingProcs: number }> {
        return Object.freeze({ expiresAtMs: this.expiresAtMs, remainingProcs: this.remainingProcs });
    }
}
