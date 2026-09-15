import type { WorldPoint } from "../combat/Combat";

export interface LungPreparation { readonly direction: WorldPoint; readonly remainingMs: number }
const enterRadius = 56;
const exitRadius = 80;
export class SiegeLung {
    private previous?: WorldPoint;
    private entry?: WorldPoint;
    private preparation?: LungPreparation;

    public get snapshot(): LungPreparation | undefined { return this.preparation; }
    public interrupt(): void { this.previous = undefined; this.entry = undefined; }
    public consume(): void { this.preparation = undefined; }

    public advance(deltaMs: number, player: WorldPoint, organ?: WorldPoint): void {
        const delta = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        if (this.preparation) {
            const remainingMs = Math.max(0, this.preparation.remainingMs - delta);
            this.preparation = remainingMs > 0 ? Object.freeze({ ...this.preparation, remainingMs }) : undefined;
        }
        if (!organ || ![player.x, player.y].every(Number.isFinite)) {
            this.interrupt(); this.consume(); return;
        }
        const previous = this.previous;
        this.previous = { x: player.x, y: player.y };
        if (!previous) return;
        const distance = Math.hypot(player.x - organ.x, player.y - organ.y);
        const dx = player.x - previous.x; const dy = player.y - previous.y;
        const lengthSquared = dx * dx + dy * dy;
        if (!this.entry && Math.hypot(previous.x - organ.x, previous.y - organ.y) > enterRadius && lengthSquared > 0) {
            const px = previous.x - organ.x; const py = previous.y - organ.y;
            const b = 2 * (px * dx + py * dy);
            const discriminant = b * b - 4 * lengthSquared * (px * px + py * py - enterRadius * enterRadius);
            if (discriminant >= 0) {
                const t = (-b - Math.sqrt(discriminant)) / (2 * lengthSquared);
                if (t >= 0 && t <= 1) this.entry = { x: previous.x + dx * t, y: previous.y + dy * t };
            }
        }
        if (this.entry && distance >= exitRadius) {
            const x = player.x - this.entry.x; const y = player.y - this.entry.y;
            const length = Math.hypot(x, y);
            if (length >= 80) this.preparation = Object.freeze({ direction: Object.freeze({ x: x / length, y: y / length }), remainingMs: 6000 });
            this.entry = undefined;
        }
    }
}
