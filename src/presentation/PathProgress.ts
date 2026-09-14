import { gluttonyAwakeningThreshold, gluttonyAscendantThreshold } from "../progression/Gluttony";
import { abyssAwakeningThreshold, abyssAscendantThreshold } from "../progression/Abyss";
import { hellspawnAwakeningThreshold, hellspawnAscendantThreshold } from "../progression/Hellspawn";
import type { UpgradePath } from "../progression/Upgrades";

const thresholds = {
    gluttony: { awakens: gluttonyAwakeningThreshold, ascendant: gluttonyAscendantThreshold },
    abyss: { awakens: abyssAwakeningThreshold, ascendant: abyssAscendantThreshold },
    hellspawn: { awakens: hellspawnAwakeningThreshold, ascendant: hellspawnAscendantThreshold },
};

export function getPathProgressText(path: UpgradePath, points: number, awakened: boolean): string {
    return awakened ? `AWAKENS • ${points}/${thresholds[path].ascendant} do ASCENDANT`
        : `${points}/${thresholds[path].awakens} do AWAKENS`;
}
