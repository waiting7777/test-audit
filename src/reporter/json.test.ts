import { describe, it, expect } from "vitest";
import { formatJson } from "./json.js";
import type { AuditReport } from "../types.js";

describe("formatJson", () => {
  it("outputs valid JSON with report structure", () => {
    const report: AuditReport = {
      files: [],
      summary: { totalBranches: 0, coveredBranches: 0, coveragePercent: 100, functionsNeedingAttention: 0 },
    };
    const output = formatJson(report);
    const parsed = JSON.parse(output);
    expect(parsed.summary).toBeDefined();
    expect(parsed.files).toEqual([]);
  });
});
