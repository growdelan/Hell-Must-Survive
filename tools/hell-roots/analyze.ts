import { readFileSync, writeFileSync } from "node:fs";
import { analyzeHellRoots, hellRootsMarkdown } from "./AnalyzeHellRoots";
const path = process.argv[2];
if (!path) throw new Error("Użycie: npx tsx tools/hell-roots/analyze.ts eksport.json [raport.md]");
const report = analyzeHellRoots(JSON.parse(readFileSync(path, "utf8")));
if (process.argv[3]) writeFileSync(process.argv[3], hellRootsMarkdown(report));
else process.stdout.write(hellRootsMarkdown(report));
if (!report.valid) process.exitCode = 1;
