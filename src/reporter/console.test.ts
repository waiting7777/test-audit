import { describe, it, expect } from "vitest";
import { formatReport } from "./console.js";
import type { AuditReport } from "../types.js";

describe("formatReport", () => {
  it("formats a report with mixed coverage", () => {
    const report: AuditReport = {
      files: [{
        name: "validate", filePath: "src/utils.ts", startLine: 2,
        totalBranches: 3, coveredBranches: 1,
        branches: [
          { branch: { type: "if", line: 3, label: "if/else → line 3" }, covered: true },
          { branch: { type: "early-return", line: 5, label: "early return → line 5" }, covered: false },
          { branch: { type: "ternary", line: 7, label: "ternary → line 7" }, covered: false },
        ],
      }],
      summary: { totalBranches: 3, coveredBranches: 1, coveragePercent: 33, functionsNeedingAttention: 1 },
    };
    const output = formatReport(report);
    expect(output).toContain("src/utils.ts");
    expect(output).toContain("validate");
    expect(output).toContain("1/3");
    expect(output).toContain("Summary");
  });

  it("formats fully covered report", () => {
    const report: AuditReport = {
      files: [{
        name: "format", filePath: "src/format.ts", startLine: 1,
        totalBranches: 2, coveredBranches: 2,
        branches: [
          { branch: { type: "if", line: 2, label: "if → line 2" }, covered: true },
          { branch: { type: "ternary", line: 4, label: "ternary → line 4" }, covered: true },
        ],
      }],
      summary: { totalBranches: 2, coveredBranches: 2, coveragePercent: 100, functionsNeedingAttention: 0 },
    };
    const output = formatReport(report);
    expect(output).toContain("2/2");
  });
});
