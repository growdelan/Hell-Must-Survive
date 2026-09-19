import type { WorldPoint } from "../combat/Combat";
import { getMawBeneathGateProfile } from "../combat/MawBeneathGate";
import { HellRootsPlacement, type HellRootsPlacementInput, type HellRootsPlacementResult } from "./HellRootsPlacement";
import type { HellRootsConnection } from "./HellRootsConnectivity";
import { bileMaxRadius } from "./BileBladder";
import type { GateUpgradeId } from "../progression/GateUpgrades";

export const newHellOrganTypes = ["sinew", "vessel", "nerve", "eye", "tongue"] as const;
export type NewHellOrganType = typeof newHellOrganTypes[number];
export const hellOrganTypes = ["artillery", "maw", "bile", ...newHellOrganTypes] as const;
export type HellOrganType = typeof hellOrganTypes[number];
export const hellOrganUpgradeIds: Readonly<Record<HellOrganType, GateUpgradeId>> = {
    artillery: "infernal_artillery", maw: "maw_beneath_gate", bile: "hellfire_moat",
    sinew: "chains_of_damnation", vessel: "soul_furnace", nerve: "flames_of_retaliation",
    eye: "demonic_battlements", tongue: "brand_of_ruin",
};
const organRadius = (type: HellOrganType): number => type === "artillery" ? 80
    : type === "maw" ? getMawBeneathGateProfile(3, true, true).biteRadius : type === "bile" ? bileMaxRadius : 88;
export interface HellOrganSnapshot {
    readonly type: HellOrganType;
    readonly position?: WorldPoint;
    readonly connection?: HellRootsConnection;
    readonly available: boolean;
}

export class HellOrgans {
    private readonly placements: Record<HellOrganType, HellRootsPlacement>;
    private readonly reservation: HellRootsPlacement;
    private readonly results: Partial<Record<HellOrganType, HellRootsPlacementResult>> = {};
    private readonly snapshots: Partial<Record<HellOrganType, HellOrganSnapshot>> = {};

    public constructor(seed: number) {
        this.reservation = new HellRootsPlacement(seed);
        this.placements = Object.fromEntries(hellOrganTypes.map(type =>
            [type, new HellRootsPlacement(seed, `hell-organs-${type}`)])) as Record<HellOrganType, HellRootsPlacement>;
    }

    public place(input: HellRootsPlacementInput, owns: Partial<Record<HellOrganType, boolean>>, pulse?: WorldPoint): void {
        if (!input.active) return;
        const reserved = this.reservation.resolve({ ...input, ownsPulse: true });
        const pulsePosition = pulse ?? (reserved.state === "placed" ? reserved.organ : undefined);
        for (const type of hellOrganTypes) {
            if (!owns[type]) continue;
            const radius = organRadius(type);
            const markers = [...input.markers,
                ...(pulsePosition ? [{ ...pulsePosition, radius: 96 + 48 }] : [])];
            for (const other of hellOrganTypes) {
                const placed = this.results[other];
                if (other !== type && placed?.state === "placed") markers.push({ ...placed.organ,
                    radius: organRadius(other) + 48 });
            }
            this.results[type] = this.placements[type].resolve({ ...input, ownsPulse: true, markers, clearance: radius,
                ...(radius === 88 ? { distanceRange: [300, 650] as const } : {}) });
        }
    }

    public position(type: HellOrganType): WorldPoint | undefined {
        const result = this.results[type];
        return result?.state === "placed" ? result.organ : undefined;
    }

    public pulseExclusions(): Array<WorldPoint & { radius: number }> {
        return hellOrganTypes.flatMap(type => {
            const position = this.position(type);
            return position ? [{ ...position, radius: organRadius(type) + 48 }] : [];
        });
    }

    public connect(type: HellOrganType, connection: HellRootsConnection): void {
        const position = this.position(type);
        this.snapshots[type] = Object.freeze({ type, ...(position ? { position } : {}), connection,
            available: position !== undefined && connection.operationalConnected });
    }

    public snapshot(type: HellOrganType): HellOrganSnapshot {
        return this.snapshots[type] ?? Object.freeze({ type, available: false });
    }
}
