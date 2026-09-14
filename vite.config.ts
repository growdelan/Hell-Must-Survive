import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { defineConfig } from "vite";
import { balanceCollectorPlugin } from "./tools/balance/BalanceCollectorPlugin.ts";
import packageJson from "./package.json" with { type: "json" };

function git(...args: string[]): string {
    try {
        return execFileSync("git", args, { encoding: "utf8" }).trim();
    } catch {
        return "unknown";
    }
}

const revision = git("rev-parse", "--short=12", "HEAD");
const status = git("status", "--porcelain", "--untracked-files=all");
const sourceHash = createHash("sha256");
for (const path of git("ls-files", "--cached", "--others", "--exclude-standard").split("\n").sort()) {
    if (!path.startsWith("src/") && !path.startsWith("public/") && !["package.json", "package-lock.json", "vite.config.ts"].includes(path)) continue;
    sourceHash.update(path);
    try { sourceHash.update(readFileSync(path)); } catch { sourceHash.update("deleted"); }
}
const fingerprint = sourceHash
    .update(revision)
    .digest("hex")
    .slice(0, 16);

export default defineConfig({
    define: {
        __APP_VERSION__: JSON.stringify(packageJson.version),
        __SOURCE_REVISION__: JSON.stringify(revision),
        __SOURCE_DIRTY__: JSON.stringify(status.length > 0),
        __SOURCE_FINGERPRINT__: JSON.stringify(fingerprint),
    },
    plugins: [balanceCollectorPlugin()],
});
