// Scores each assistant prompt version against the test cases in evals/assistant/cases.json.
//
// Run all versions:  npm run eval:assistant
// Run one version:   npm run eval:assistant -- v1
//
// Every case uses a fixed "today" (Monday 11 January 2027),
// so the expected dates never change.
// All client names in the cases are made up.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { interpretRequest } from "../../lib/assistant";
import { promptVersions, type PromptVersion } from "../../core/assistant/prompts";
import { scoreCase, type Expected } from "../../core/assistant/score";

// This folder, relative to the project root. npm scripts run from the project root.
const EVAL_DIR = "evals/assistant";
const EVAL_TODAY = "2027-01-11";
const EVAL_TIMEZONE = "Europe/London";
// Free model plans allow only a few requests per minute, so wait between calls.
const DELAY_MS = Number(process.env.EVAL_DELAY_MS ?? 4500);

type TestCase = { id: string; message: string; expected: Expected };

type CaseRow = {
  id: string;
  passed: boolean;
  problems: string[];
  model: string | null;
  action: unknown;
};

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

async function runVersion(version: PromptVersion, cases: TestCase[]) {
  const rows: CaseRow[] = [];
  const models = new Set<string>();
  let failedCalls = 0;

  console.log(`\n=== Prompt ${version} ===`);

  for (const testCase of cases) {
    const result = await interpretRequest(testCase.message, {
      today: EVAL_TODAY,
      timezone: EVAL_TIMEZONE,
      promptVersion: version,
    });

    let problems: string[];
    if (result.ok) {
      models.add(result.model);
      problems = scoreCase(testCase.expected, result.action);
    } else {
      failedCalls++;
      problems = [`${result.reason}: ${result.error}`];
    }

    const passed = problems.length === 0;
    console.log(`${passed ? "PASS" : "FAIL"}  ${testCase.id}  "${testCase.message}"`);
    for (const problem of problems) {
      console.log(`        ${problem}`);
    }

    rows.push({
      id: testCase.id,
      passed,
      problems,
      model: result.ok ? result.model : null,
      action: result.ok ? result.action : null,
    });

    await sleep(DELAY_MS);
  }

  const passedCount = rows.filter((row) => row.passed).length;
  const percent = Math.round((passedCount / rows.length) * 100);
  console.log(`\n${version}: ${passedCount}/${rows.length} passed (${percent}%)`);
  if (failedCalls > 0) {
    console.log(`${failedCalls} call(s) failed or gave bad output. Failed calls count as misses.`);
  }

  mkdirSync(resolve(process.cwd(), EVAL_DIR, "results"), { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const file = resolve(process.cwd(), EVAL_DIR, "results", `${version}-${stamp}.json`);
  writeFileSync(
    file,
    JSON.stringify(
      {
        version,
        models: [...models],
        ranAt: new Date().toISOString(),
        today: EVAL_TODAY,
        passed: passedCount,
        total: rows.length,
        failedCalls,
        cases: rows,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`Saved ${file}`);
}

async function main() {
  const cases = JSON.parse(
    readFileSync(resolve(process.cwd(), EVAL_DIR, "cases.json"), "utf8"),
  ) as TestCase[];

  const wanted = process.argv.slice(2);
  const versions = (wanted.length > 0 ? wanted : Object.keys(promptVersions)) as PromptVersion[];
  for (const version of versions) {
    if (!(version in promptVersions)) {
      console.error(`Unknown prompt version "${version}". Choose from: ${Object.keys(promptVersions).join(", ")}`);
      process.exit(1);
    }
  }

  for (const version of versions) {
    await runVersion(version, cases);
  }
}

main();
