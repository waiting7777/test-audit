import chalk from "chalk";
import type { AuditReport } from "../types.js";

export function formatReport(report: AuditReport): string {
  const lines: string[] = [];

  // Group functions by filePath
  const grouped = new Map<string, typeof report.files>();
  for (const fn of report.files) {
    const group = grouped.get(fn.filePath) ?? [];
    group.push(fn);
    grouped.set(fn.filePath, group);
  }

  for (const [filePath, functions] of grouped) {
    lines.push(chalk.underline(filePath));

    for (const fn of functions) {
      const ratio = `${fn.coveredBranches}/${fn.totalBranches}`;
      const icon =
        fn.coveredBranches === fn.totalBranches
          ? "✅"
          : fn.coveredBranches === 0
            ? "❌"
            : "⚠️";

      lines.push(`  ${icon} ${fn.name} (${ratio} branches covered)`);

      for (let i = 0; i < fn.branches.length; i++) {
        const b = fn.branches[i];
        const isLast = i === fn.branches.length - 1;
        const prefix = isLast ? "└─" : "├─";
        const status = b.covered ? chalk.green("✓") : chalk.red("✗");
        lines.push(`    ${prefix} ${status} ${b.branch.label}`);
      }
    }

    lines.push("");
  }

  // Summary
  const { summary } = report;
  lines.push(chalk.bold("Summary"));
  lines.push(
    `  Branches: ${summary.coveredBranches}/${summary.totalBranches} (${summary.coveragePercent}%)`
  );
  lines.push(`  Functions needing attention: ${summary.functionsNeedingAttention}`);

  return lines.join("\n");
}
