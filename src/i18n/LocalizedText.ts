import type Phaser from "phaser";
import { languagePreference, translateText } from "./Language";

export function addLocalizedText(
    scene: Phaser.Scene, x: number, y: number, text: string | string[], style?: Phaser.Types.GameObjects.Text.TextStyle,
): Phaser.GameObjects.Text {
    let source = Array.isArray(text) ? text.join("\n") : text;
    const label = scene.add.text(x, y, translateText(source), style);
    const setText = label.setText.bind(label);
    label.setText = (value: string | string[]): Phaser.GameObjects.Text => {
        source = Array.isArray(value) ? value.join("\n") : String(value ?? "");
        return setText(translateText(source));
    };
    const unsubscribe = languagePreference.subscribe(() => setText(translateText(source)));
    label.once("destroy", unsubscribe);
    return label;
}
