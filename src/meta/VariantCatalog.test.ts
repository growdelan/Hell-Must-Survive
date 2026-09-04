import { describe, expect, it } from "vitest";

import { createDefaultMetaProfile, freezeMetaProfile } from "./MetaProfile";
import { equipAwakensVariant, purchaseAwakensVariant } from "./VariantCatalog";

function eligibleProfile(balance = 1_000) {
    const profile = createDefaultMetaProfile();
    const demon = profile.demons.leviathan!;
    return freezeMetaProfile({
        ...profile,
        ember: { balance, totalEarned: balance, totalSpent: 0 },
        demons: {
            ...profile.demons,
            leviathan: {
                ...demon,
                paths: {
                    gluttony: { awakened: true, ascendant: true },
                    abyss: { awakened: true, ascendant: true },
                    hellspawn: { awakened: true, ascendant: true },
                },
            },
        },
    });
}

describe("zakupy wariantów Awakens", () => {
    it("pobiera właściwą cenę atomowo i nie wyposaża zakupu", () => {
        const initial = eligibleProfile();
        const result = purchaseAwakensVariant(initial, "second-heart");

        expect(result.status).toBe("purchased");
        expect(result.profile.ember).toEqual({ balance: 820, totalEarned: 1_000, totalSpent: 180 });
        expect(result.profile.demons.leviathan?.purchasedVariants).toContain("second-heart");
        expect(result.profile.lastRunSelection.awakensVariants.gluttony).toBe("infernal-rebirth");
    });

    it("nie obciąża ponownie, nie schodzi poniżej zera i respektuje wymagania", () => {
        const first = purchaseAwakensVariant(eligibleProfile(), "feeding-frenzy");
        expect(purchaseAwakensVariant(first.profile, "feeding-frenzy")).toMatchObject({
            status: "already-owned",
            profile: first.profile,
        });
        expect(purchaseAwakensVariant(eligibleProfile(499), "feeding-frenzy")).toMatchObject({
            status: "insufficient-ember",
        });
        expect(purchaseAwakensVariant(createDefaultMetaProfile(), "second-heart")).toMatchObject({ status: "locked" });
    });
});

describe("loadout wariantów Awakens", () => {
    it("przechowuje najwyżej jeden wariant ścieżki i pozwala wrócić do bazowego", () => {
        const purchased = purchaseAwakensVariant(eligibleProfile(), "second-heart").profile;
        const equipped = equipAwakensVariant(purchased, "gluttony", "second-heart");

        expect(equipped.status).toBe("equipped");
        expect(equipped.profile.demons.leviathan?.loadout.gluttony).toBe("second-heart");
        expect(equipped.profile.lastRunSelection.awakensVariants.gluttony).toBe("second-heart");
        expect(equipAwakensVariant(equipped.profile, "gluttony", "infernal-rebirth").profile
            .lastRunSelection.awakensVariants.gluttony).toBe("infernal-rebirth");
    });

    it("odrzuca wariant innej ścieżki i wariant niekupiony", () => {
        const profile = eligibleProfile();
        expect(equipAwakensVariant(profile, "abyss", "second-heart").status).toBe("wrong-path");
        expect(equipAwakensVariant(profile, "gluttony", "second-heart").status).toBe("not-owned");
    });
});
