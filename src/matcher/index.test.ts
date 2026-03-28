import { describe, it, expect } from "vitest";
import { matchBranches } from "./index.js";
import type { FileAnalysis, FileCoverage } from "../types.js";

describe("matchBranches", () => {
  it("marks branch as covered when coverage data shows execution", () => {
    const ast: FileAnalysis[] = [{
      filePath: "/src/utils.ts",
      functions: [{
        name: "validate", startLine: 2, endLine: 8, exported: true,
        branches: [{ type: "if", line: 3, label: "if/else → line 3" }],
      }],
    }];
    const coverage: FileCoverage[] = [{
      filePath: "/src/utils.ts",
      branches: { "0": [5, 3] },
      branchLocations: {
        "0": [
          { start: { line: 3, column: 2 }, end: { line: 3, column: 20 } },
          { start: { line: 5, column: 2 }, end: { line: 5, column: 20 } },
        ],
      },
    }];
    const result = matchBranches(ast, coverage);
    expect(result.files).toHaveLength(1);
    expect(result.files[0].coveredBranches).toBe(1);
    expect(result.files[0].totalBranches).toBe(1);
    expect(result.files[0].branches[0].covered).toBe(true);
  });

  it("marks branch as uncovered when a path has zero executions", () => {
    const ast: FileAnalysis[] = [{
      filePath: "/src/utils.ts",
      functions: [{
        name: "validate", startLine: 2, endLine: 8, exported: true,
        branches: [{ type: "if", line: 3, label: "if/else → line 3" }],
      }],
    }];
    const coverage: FileCoverage[] = [{
      filePath: "/src/utils.ts",
      branches: { "0": [5, 0] },
      branchLocations: {
        "0": [
          { start: { line: 3, column: 2 }, end: { line: 3, column: 20 } },
          { start: { line: 5, column: 2 }, end: { line: 5, column: 20 } },
        ],
      },
    }];
    const result = matchBranches(ast, coverage);
    expect(result.files[0].coveredBranches).toBe(0);
    expect(result.files[0].branches[0].covered).toBe(false);
  });

  it("computes summary correctly", () => {
    const ast: FileAnalysis[] = [{
      filePath: "/src/a.ts",
      functions: [
        { name: "fn1", startLine: 1, endLine: 10, exported: true, branches: [
          { type: "if", line: 3, label: "if → line 3" },
          { type: "ternary", line: 5, label: "ternary → line 5" },
        ]},
        { name: "fn2", startLine: 12, endLine: 20, exported: true, branches: [
          { type: "try-catch", line: 14, label: "try/catch → line 14" },
        ]},
      ],
    }];
    const coverage: FileCoverage[] = [{
      filePath: "/src/a.ts",
      branches: { "0": [1, 1], "1": [3, 0], "2": [2, 0] },
      branchLocations: {
        "0": [
          { start: { line: 3, column: 0 }, end: { line: 3, column: 10 } },
          { start: { line: 5, column: 0 }, end: { line: 5, column: 10 } },
        ],
        "1": [
          { start: { line: 5, column: 0 }, end: { line: 5, column: 5 } },
          { start: { line: 5, column: 8 }, end: { line: 5, column: 13 } },
        ],
        "2": [
          { start: { line: 14, column: 0 }, end: { line: 14, column: 10 } },
          { start: { line: 16, column: 0 }, end: { line: 16, column: 10 } },
        ],
      },
    }];
    const result = matchBranches(ast, coverage);
    expect(result.summary.totalBranches).toBe(3);
    expect(result.summary.coveredBranches).toBe(1);
    expect(result.summary.functionsNeedingAttention).toBe(2);
  });
});
