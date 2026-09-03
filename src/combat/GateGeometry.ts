import type { WorldPoint } from "./Combat";
import type { GateBounds } from "./LateEnemyBehaviors";

export const gateDisplaySize = 300;

// Obrys głównej bryły rastra 256×256, bez płomieni nad filarami i zewnętrznych marginesów.
export const gateBodyContract = Object.freeze({ width: 246, height: 228, offsetY: 12, isCircle: false });
export const playerGateBodyContract = Object.freeze({ width: 246, height: 80, offsetY: 86, isCircle: false });

export function getPlayerGateBounds(position: WorldPoint): GateBounds {
    return {
        x: position.x,
        y: position.y + playerGateBodyContract.offsetY,
        width: playerGateBodyContract.width,
        height: playerGateBodyContract.height,
    };
}

export function getGateBounds(position: WorldPoint): GateBounds {
    return {
        x: position.x,
        y: position.y + gateBodyContract.offsetY,
        width: gateBodyContract.width,
        height: gateBodyContract.height,
    };
}
