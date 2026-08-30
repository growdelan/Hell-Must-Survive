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
const status = git("status", "--porcelain", "--untracked-files=no");
const fingerprint = createHash("sha256")
    .update(`${revision}\n${status}\n${git("diff", "--no-ext-diff")}\n${git("diff", "--cached", "--no-ext-diff")}`)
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
