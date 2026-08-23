import type { CorruptionChoiceOption } from "../gameEvents";

export function getCorruptionChoiceText(index: number, option: CorruptionChoiceOption): string {
    const evolution = option.evolution
        .map((stage) => `${stage.threshold}%  ${stage.description}`)
        .join("\n");
    return `${index + 1}  •  ${option.name}\n${option.description}\n\n${evolution}`;
}
