import { evaluateMetaQualification } from "./MetaQualification.ts";
import { controlledMetaQualificationFixture } from "./MetaQualificationFixture.ts";

const report = evaluateMetaQualification(controlledMetaQualificationFixture);
console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exitCode = 1;
