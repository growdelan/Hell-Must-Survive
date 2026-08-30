import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { analyzeBalanceRun } from "../../src/telemetry/BalanceRunAnalyzer";

const runDirectoryArgument = process.argv[2];
if (runDirectoryArgument === undefined) {
    console.error("Użycie: npm run balance:analyze -- <katalog-runu>");
    process.exitCode = 2;
} else {
    try {
        const runDirectory = resolve(runDirectoryArgument);
        const [metadataText, eventsJsonl] = await Promise.all([
            readFile(join(runDirectory, "metadata.json"), "utf8"),
            readFile(join(runDirectory, "events.jsonl"), "utf8"),
        ]);
        const summary = analyzeBalanceRun({ metadata: JSON.parse(metadataText), eventsJsonl });
        await writeFile(join(runDirectory, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
        console.log(JSON.stringify(summary, null, 2));
        if (summary.validation.errors.length > 0) {
            process.exitCode = 1;
        }
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    }
}
