import { describe, expect, it } from "vitest";
import { getPathProgressText } from "./PathProgress";
import { translateText } from "../i18n/Language";

describe("postęp przemian w Build", () => {
    it.each(["gluttony", "abyss", "hellspawn"] as const)("pokazuje właściwy następny próg %s w EN/PL", path => {
        expect(getPathProgressText(path, 3, false)).toBe("3/4 do AWAKENS");
        expect(translateText(getPathProgressText(path, 3, false), "en")).toBe("3/4 to AWAKENS");
        expect(getPathProgressText(path, 4, true)).toBe("AWAKENS • 4/10 do ASCENDANT");
        expect(translateText(getPathProgressText(path, 4, true), "en")).toBe("AWAKENS • 4/10 to ASCENDANT");
    });
});
