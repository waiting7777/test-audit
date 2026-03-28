import { describe, it, expect } from "vitest";
import { parseCoverage } from "./coverage.js";

describe("parseCoverage", () => {
  it("parses Istanbul coverage JSON", () => {
    const istanbul = {
      "/src/utils.ts": {
        b: { "0": [5, 0], "1": [3, 3] },
        branchMap: {
          "0": {
            type: "if",
            locations: [
              { start: { line: 10, column: 2 }, end: { line: 10, column: 20 } },
              { start: { line: 12, column: 2 }, end: { line: 12, column: 20 } },
            ],
          },
          "1": {
            type: "cond-expr",
            locations: [
              { start: { line: 20, column: 9 }, end: { line: 20, column: 14 } },
              { start: { line: 20, column: 17 }, end: { line: 20, column: 22 } },
            ],
          },
        },
      },
    };

    const result = parseCoverage(istanbul);
    expect(result).toHaveLength(1);
    expect(result[0].filePath).toBe("/src/utils.ts");
    expect(result[0].branches["0"]).toEqual([5, 0]);
    expect(result[0].branchLocations["0"]).toHaveLength(2);
    expect(result[0].branchLocations["0"][0].start.line).toBe(10);
  });

  it("handles multiple files", () => {
    const istanbul = {
      "/src/a.ts": {
        b: { "0": [1, 0] },
        branchMap: {
          "0": { type: "if", locations: [
            { start: { line: 5, column: 0 }, end: { line: 5, column: 10 } },
            { start: { line: 7, column: 0 }, end: { line: 7, column: 10 } },
          ]},
        },
      },
      "/src/b.ts": {
        b: { "0": [2, 2] },
        branchMap: {
          "0": { type: "cond-expr", locations: [
            { start: { line: 3, column: 0 }, end: { line: 3, column: 5 } },
            { start: { line: 3, column: 8 }, end: { line: 3, column: 13 } },
          ]},
        },
      },
    };
    const result = parseCoverage(istanbul);
    expect(result).toHaveLength(2);
  });

  it("returns empty array for empty coverage", () => {
    expect(parseCoverage({})).toEqual([]);
  });
});
