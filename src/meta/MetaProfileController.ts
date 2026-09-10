import { authorizeTrial, decodeTrial, normalizeTrialBook, type TrialSelection, type TrialId } from "./TrialBook";
import type { SynergyId } from "../progression/SynergyCatalog";
import { areDoctrinesUnlocked, authorizeDoctrine } from "./DoctrineAccess";
import { doctrineRevision, type DoctrineId } from "../crusade/CrusadeDoctrines";
import { freezeMetaProfile, type MetaProfileV1 } from "./MetaProfile";
import { MetaProfileStorage } from "./MetaProfileStorage";
import type { RunMetaSelection } from "./RunMetaConfig";
import type { RunResult } from "../run/RunSession";
import { settleRun, type RunSettlementOutcome } from "./Settlement";
import {
    equipAwakensVariant,
    purchaseAwakensVariant,
    type VariantEquipStatus,
    type VariantPurchaseStatus,
} from "./VariantCatalog";
import type { UpgradePath } from "../progression/Upgrades";
import type { AwakensVariantId, PactId } from "./MetaIdentifiers";
import { defaultDemonId } from "./MetaIdentifiers";
import type { AuraCosmeticId } from "./Mastery";
import type { ContentEntry, ContentRegistry } from "./ContentRegistry";

export interface MetaProfileControllerState {
    readonly profile: MetaProfileV1;
    readonly persistent: boolean;
    readonly warnings: readonly string[];
}

export class MetaProfileController {
    private state: MetaProfileControllerState;
    private readonly contentRegistry: ContentRegistry;

    public constructor(private readonly storage: MetaProfileStorage) {
        this.contentRegistry = storage.getContentRegistry();
        this.state = Object.freeze(storage.load());
    }

    public getState(): MetaProfileControllerState {
        return this.state;
    }

    public getRunSelection(recipes: readonly SynergyId[] = []): RunMetaSelection {
        const profile = this.state.profile;
        return authorizeTrial({ ...authorizeDoctrine(profile.lastRunSelection, profile),
            ...(profile.trialBook?.equippedTitle === undefined ? {} : { equippedTitle: profile.trialBook.equippedTitle }) }, profile, recipes);
    }

    public setDoctrine(id: DoctrineId, recipes: readonly SynergyId[] = []): "selected" | "locked" | "save-failed" {
        if (id !== "baseline" && !areDoctrinesUnlocked(this.state.profile)) return "locked";
        const { doctrineWarning: _warning, ...selection } = this.state.profile.lastRunSelection;
        return this.replaceProfile({ ...this.state.profile, lastRunSelection: authorizeTrial({
            ...selection, doctrine: { id, revision: doctrineRevision },
        }, this.state.profile, recipes) }) ? "selected" : "save-failed";
    }

    public setTrial(trial: TrialSelection | undefined, recipes: readonly SynergyId[] = []): "selected" | "locked" | "save-failed" {
        const { trial: _trial, trialWarning: _warning, ...rest } = this.state.profile.lastRunSelection;
        const selection = authorizeTrial({ ...rest, ...(trial === undefined ? {} : { trial }) }, this.state.profile, recipes);
        if (trial !== undefined && (decodeTrial(trial) === undefined || selection.trial === undefined)) return "locked";
        return this.replaceProfile({ ...this.state.profile, lastRunSelection: selection }) ? "selected" : "save-failed";
    }

    public setTrialTitle(id?: TrialId): "selected" | "locked" | "save-failed" {
        const { equippedTitle: _title, ...book } = normalizeTrialBook(this.state.profile.trialBook);
        if (id !== undefined && !book.completed.includes(id)) return "locked";
        return this.replaceProfile({ ...this.state.profile, trialBook: { ...book,
            ...(id === undefined ? {} : { equippedTitle: id }) } }) ? "selected" : "save-failed";
    }

    public replaceProfile(nextProfile: MetaProfileV1): boolean {
        const snapshot = freezeMetaProfile(nextProfile);
        if (!this.storage.save(snapshot)) {
            this.state = Object.freeze({
                ...this.state,
                persistent: false,
                warnings: Object.freeze([...this.state.warnings, "Nie udało się zapisać profilu meta."]),
            });
            return false;
        }
        this.state = Object.freeze({ profile: snapshot, persistent: true, warnings: Object.freeze([]) });
        return true;
    }

    public settle(result: RunResult): RunSettlementOutcome {
        const settlement = settleRun(this.state.profile, result);
        if (!settlement.receipt.eligible) {
            return Object.freeze({ status: "ineligible", receipt: settlement.receipt });
        }
        if (settlement.receipt.alreadySettled) {
            return Object.freeze({ status: "duplicate", receipt: settlement.receipt });
        }
        if (!this.replaceProfile(settlement.profile)) {
            return Object.freeze({
                status: "save-failed",
                receipt: Object.freeze({ ...settlement.receipt, totalAward: 0, balance: this.state.profile.ember.balance,
                    ...(settlement.receipt.trial === undefined ? {} : { trial: Object.freeze({ ...settlement.receipt.trial,
                        status: "save-failed" as const, paths: normalizeTrialBook(this.state.profile.trialBook).paths }) }),
                }),
            });
        }
        return Object.freeze({ status: "settled", receipt: settlement.receipt });
    }

    public purchaseVariant(id: AwakensVariantId): VariantPurchaseStatus | "save-failed" {
        const result = purchaseAwakensVariant(
            this.state.profile,
            this.state.profile.lastRunSelection.demonId,
            id,
        );
        if (result.status !== "purchased") return result.status;
        return this.replaceProfile(result.profile) ? "purchased" : "save-failed";
    }

    public equipVariant(path: UpgradePath, id: AwakensVariantId): VariantEquipStatus | "save-failed" {
        const result = equipAwakensVariant(
            this.state.profile,
            this.state.profile.lastRunSelection.demonId,
            path,
            id,
        );
        if (result.status !== "equipped") return result.status;
        return this.replaceProfile(result.profile) ? "equipped" : "save-failed";
    }

    public setPactRank(id: PactId, rank: number): "selected" | "locked" | "unsupported" | "invalid" | "save-failed" {
        if (!Number.isInteger(rank) || rank < 0 || rank > 3) return "invalid";
        if (rank > 0 && !this.getSelectedContentEntry()?.supportedPacts.includes(id)) return "unsupported";
        if (rank > this.state.profile.unlockedPactRanks[id]) return "locked";
        const pactRanks = Object.freeze({ ...this.state.profile.lastRunSelection.pactRanks, [id]: rank });
        const next = freezeMetaProfile({
            ...this.state.profile,
            lastRunSelection: { ...this.state.profile.lastRunSelection, pactRanks },
        });
        return this.replaceProfile(next) ? "selected" : "save-failed";
    }

    public setCosmetic(cosmeticId?: AuraCosmeticId): "selected" | "locked" | "save-failed" {
        const demonId = this.state.profile.lastRunSelection.demonId;
        const demon = this.state.profile.demons[demonId] ?? this.state.profile.demons[defaultDemonId]!;
        if (cosmeticId !== undefined && !demon.unlockedCosmetics.includes(cosmeticId)) return "locked";
        const selection = this.state.profile.lastRunSelection;
        const { equippedCosmeticId: _equippedCosmeticId, ...demonWithoutCosmetic } = demon;
        const nextSelection: RunMetaSelection = {
            ...(selection.trial === undefined ? {} : { trial: selection.trial }),
            ...(selection.trialWarning === undefined ? {} : { trialWarning: selection.trialWarning }),
            ...(selection.doctrine === undefined ? {} : { doctrine: selection.doctrine }),
            demonId: selection.demonId,
            circleId: selection.circleId,
            arenaId: selection.arenaId,
            awakensVariants: selection.awakensVariants,
            pactRanks: selection.pactRanks,
            ...(cosmeticId === undefined ? {} : { cosmeticId }),
        };
        const next = freezeMetaProfile({
            ...this.state.profile,
            demons: {
                ...this.state.profile.demons,
                [demonId]: {
                    ...demonWithoutCosmetic,
                    ...(cosmeticId === undefined ? {} : { equippedCosmeticId: cosmeticId }),
                },
            },
            lastRunSelection: nextSelection,
        });
        return this.replaceProfile(next) ? "selected" : "save-failed";
    }

    public reset(): boolean {
        if (!this.storage.reset()) {
            this.state = Object.freeze({
                ...this.state,
                persistent: false,
                warnings: Object.freeze([...this.state.warnings, "Nie udało się zresetować profilu meta."]),
            });
            return false;
        }
        this.state = Object.freeze(this.storage.load());
        return true;
    }

    private getSelectedContentEntry(): ContentEntry | undefined {
        const selection = this.state.profile.lastRunSelection;
        return this.contentRegistry.entries.find((entry) => entry.demonId === selection.demonId
            && entry.circleId === selection.circleId
            && entry.arenaId === selection.arenaId);
    }
}
