import { afterEach, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import { languagePreference } from "./Language";
import { addLocalizedText } from "./LocalizedText";

afterEach(() => languagePreference.set("en"));

it("refreshes existing canvas labels, retains dynamic Polish sources and unsubscribes destroyed labels", () => {
    let rendered = "";
    let destroy: (() => void) | undefined;
    const label = {
        setText: vi.fn((value: string) => { rendered = value; return label; }),
        once: (_event: string, listener: () => void) => { destroy = listener; },
    };
    const scene = { add: { text: (_x: number, _y: number, value: string) => { rendered = value; return label; } } };
    const text = addLocalizedText(scene as unknown as Phaser.Scene, 0, 0, "WROTA PIEKŁA");
    expect(rendered).toBe("GATES OF HELL");
    languagePreference.set("pl");
    expect(rendered).toBe("WROTA PIEKŁA");
    text.setText(["POZIOM 12", "HP Wrót: 450/600"]);
    languagePreference.set("en");
    expect(rendered).toBe("LEVEL 12\nGate HP: 450/600");
    destroy?.();
    languagePreference.set("pl");
    expect(rendered).toBe("LEVEL 12\nGate HP: 450/600");
});
