import type { WorldPoint } from "../combat/Combat";
import { recordSynergyCondition, type SynergyCounter, type SynergyTarget } from "./Synergies";

export class HungerOfRuinRuntime {
    public readonly marks = new Map<number, number>();
    private lastBatchId = -1;
    public has(id: number, now: number): boolean { return (this.marks.get(id) ?? -Infinity) > now; }
    public prune(now: number, targets: readonly SynergyTarget[]): void {
        const alive = new Set(targets.filter(target => target.hp > 0).map(target => target.id));
        for (const [id, expires] of this.marks) if (expires <= now || !alive.has(id)) this.marks.delete(id);
    }
    public transfer(batchId: number, victims: readonly WorldPoint[], areas: readonly (WorldPoint & { radius: number })[],
        now: number, targets: readonly SynergyTarget[], counter: SynergyCounter,
    ): SynergyTarget[] {
        if (batchId <= this.lastBatchId) return [];
        this.lastBatchId = batchId;
        this.prune(now, targets);
        if (victims.length === 0) return [];
        recordSynergyCondition(counter, now);
        const distance = (target: WorldPoint): number => Math.min(...victims.map(v => Math.hypot(v.x-target.x,v.y-target.y)));
        const candidates = targets.filter(t => t.hp > 0 && areas.some(area => Math.hypot(area.x-t.x,area.y-t.y)<=area.radius))
            .sort((a,b) => distance(a)-distance(b)||a.id-b.id).slice(0,6);
        const marked: SynergyTarget[] = [];
        for (const target of candidates) {
            if (!this.marks.has(target.id) && this.marks.size >= 16) { counter.rejected++; continue; }
            this.marks.set(target.id,now+3000); marked.push(target);
        }
        if (marked.length > 0) {
            counter.firstTriggerAtMs ??= now;
            counter.triggers++;
            counter.marked = (counter.marked ?? 0) + marked.length;
        }
        return marked;
    }
}
