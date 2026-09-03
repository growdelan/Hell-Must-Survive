/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
declare const __SOURCE_REVISION__: string;
declare const __SOURCE_DIRTY__: boolean;
declare const __SOURCE_FINGERPRINT__: string;

declare module "node:fs" {
    export function readFileSync(path: URL, encoding: "utf8" | "base64"): string;
}
