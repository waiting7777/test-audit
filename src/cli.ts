import { Command } from "commander";
import { existsSync, readdirSync, statSync } from "node:fs";
import { resolve, join, extname } from "node:path";
import { loadCoverageFile, parseCoverage } from "./analyzer/coverage.js";
import { analyzeFile } from "./analyzer/ast.js";
import { matchBranches } from "./matcher/index.js";
import { formatReport } from "./reporter/console.js";
import { formatJson } from "./reporter/json.js";

const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const SKIP_PATTERNS = [
  /\.test\./,
  /\.spec\./,
  /__tests__/,
  /node_modules/,
];

function collectFiles(dir: string): string[] {
  const absDir = resolve(dir);
  if (!existsSync(absDir)) return [];

  const results: string[] = [];

  function walk(current: string) {
    const entries = readdirSync(current);
    for (const entry of entries) {
      const full = join(current, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        if (entry === "node_modules") continue;
        walk(full);
      } else if (EXTENSIONS.has(extname(entry))) {
        const shouldSkip = SKIP_PATTERNS.some((p) => p.test(full));
        if (!shouldSkip) results.push(full);
      }
    }
  }

  walk(absDir);
  return results;
}

const program = new Command();

program
  .name("test-audit")
  .description(
    "Find functions with fake coverage — branches executed but behaviors untested"
  )
  .option(
    "--coverage <path>",
    "path to Istanbul coverage JSON",
    "./coverage/coverage-final.json"
  )
  .option("--include <dirs...>", "directories to analyze", ["src"])
  .option("--format <type>", "output format: console or json", "console")
  .option(
    "--fail-under <percent>",
    "exit code 1 if branch coverage below threshold",
    parseFloat
  )
  .action((opts) => {
    const coveragePath = resolve(opts.coverage);

    // 1. Check coverage file exists
    if (!existsSync(coveragePath)) {
      console.error(
        `Error: Coverage file not found at ${coveragePath}\n` +
          `Run your test suite with coverage enabled first, e.g.:\n` +
          `  npx vitest run --coverage\n` +
          `  npx jest --coverage`
      );
      process.exit(1);
    }

    // 2. Load and parse coverage
    const rawCoverage = loadCoverageFile(coveragePath);
    const coverageResults = parseCoverage(rawCoverage);

    // 3. Collect source files from include dirs
    const files: string[] = [];
    for (const dir of opts.include) {
      files.push(...collectFiles(dir));
    }

    if (files.length === 0) {
      console.error(
        `No source files found in: ${(opts.include as string[]).join(", ")}`
      );
      process.exit(1);
    }

    // 4. AST analyze each file
    const astResults = files.map((f) => analyzeFile(f));

    // 5. Match branches against coverage
    const report = matchBranches(astResults, coverageResults);

    // 6. Output via selected reporter
    const output =
      opts.format === "json" ? formatJson(report) : formatReport(report);
    console.log(output);

    // 7. Check fail-under threshold
    if (
      opts.failUnder !== undefined &&
      report.summary.coveragePercent < opts.failUnder
    ) {
      console.error(
        `\nBranch coverage ${report.summary.coveragePercent.toFixed(1)}% is below threshold ${opts.failUnder}%`
      );
      process.exit(1);
    }
  });

program.parse();
