import type { GateBounds } from "../combat/LateEnemyBehaviors";

export function getMoatContour(bounds: GateBounds, radius: number, count: number): readonly { x: number; y: number }[] {
    const left = bounds.x - bounds.width / 2;
    const right = bounds.x + bounds.width / 2;
    const top = bounds.y - bounds.height / 2;
    const bottom = bounds.y + bounds.height / 2;
    const arc = Math.PI * radius / 2;
    const lengths = [bounds.width, arc, bounds.height, arc, bounds.width, arc, bounds.height, arc];
    const perimeter = 2 * (bounds.width + bounds.height) + 4 * arc;
    return Array.from({ length: count }, (_, index) => {
        let distance = index / count * perimeter;
        let section = 0;
        while (section < 7 && distance > lengths[section]!) distance -= lengths[section++]!;
        if (section === 0) return { x: left + distance, y: top - radius };
        if (section === 2) return { x: right + radius, y: top + distance };
        if (section === 4) return { x: right - distance, y: bottom + radius };
        if (section === 6) return { x: left - radius, y: bottom - distance };
        const corner = (section - 1) / 2;
        const angle = -Math.PI / 2 + corner * Math.PI / 2 + distance / radius;
        return {
            x: (corner < 2 ? right : left) + Math.cos(angle) * radius,
            y: (corner === 0 || corner === 3 ? top : bottom) + Math.sin(angle) * radius,
        };
    });
}
