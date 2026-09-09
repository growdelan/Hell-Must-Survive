import { baselineDoctrine, resolveDoctrine } from "../crusade/CrusadeDoctrines";
import type { MetaProfileV1 } from "./MetaProfile";
import type { RunMetaSelection } from "./RunMetaConfig";

export function areDoctrinesUnlocked(profile: MetaProfileV1, selection: RunMetaSelection = profile.lastRunSelection): boolean {
    const key = `${selection.demonId}:${selection.circleId}:${selection.arenaId}`;
    return (profile.circleRecords[key]?.victories ?? 0) > 0 || (key === "leviathan:hell-gate:hell-gate-arena"
        && profile.completedChallenges.includes("first-victory"));
}

export function authorizeDoctrine<T extends RunMetaSelection>(selection: T, profile: MetaProfileV1): T {
    const resolved = resolveDoctrine(selection.doctrine);
    const locked = resolved.config.id !== "baseline" && !areDoctrinesUnlocked(profile, selection);
    const warning = locked ? "Doktryny odblokujesz po pierwszej wygranej. Użyto podstawowej krucjaty." : resolved.warning ?? selection.doctrineWarning;
    return Object.freeze({ ...selection, doctrine: locked ? baselineDoctrine : resolved.config,
        ...(warning === undefined ? {} : { doctrineWarning: warning }) });
}
