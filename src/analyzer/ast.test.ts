import { describe, it, expect } from "vitest";
import { analyzeFile } from "./ast.js";

const analyzeCode = (code: string) => analyzeFile("test.ts", code);

describe("analyzeFile", () => {
  it("extracts exported function with if/else branches", () => {
    const result = analyzeCode(`
export function validate(x: number) {
  if (x > 0) {
    return "positive";
  } else {
    return "non-positive";
  }
}
`);
    expect(result.functions).toHaveLength(1);
    expect(result.functions[0].name).toBe("validate");
    expect(result.functions[0].exported).toBe(true);
    expect(result.functions[0].branches.length).toBeGreaterThanOrEqual(1);
    expect(result.functions[0].branches.some((b) => b.type === "if")).toBe(true);
  });

  it("extracts early return", () => {
    const result = analyzeCode(`
export function parse(input: string | null) {
  if (!input) return null;
  return JSON.parse(input);
}
`);
    const branches = result.functions[0].branches;
    expect(branches.some((b) => b.type === "early-return")).toBe(true);
  });

  it("extracts try/catch", () => {
    const result = analyzeCode(`
export function safeParse(json: string) {
  try {
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}
`);
    const branches = result.functions[0].branches;
    expect(branches.some((b) => b.type === "try-catch")).toBe(true);
  });

  it("extracts switch/case", () => {
    const result = analyzeCode(`
export function getLabel(status: string) {
  switch (status) {
    case "active": return "Active";
    case "inactive": return "Inactive";
    default: return "Unknown";
  }
}
`);
    const branches = result.functions[0].branches;
    expect(branches.some((b) => b.type === "switch-case")).toBe(true);
  });

  it("extracts ternary", () => {
    const result = analyzeCode(`
export function format(val: number) {
  return val > 0 ? "pos" : "neg";
}
`);
    const branches = result.functions[0].branches;
    expect(branches.some((b) => b.type === "ternary")).toBe(true);
  });

  it("skips non-exported functions", () => {
    const result = analyzeCode(`
function internal(x: number) {
  if (x > 0) return x;
  return 0;
}
`);
    expect(result.functions).toHaveLength(0);
  });

  it("handles arrow function exports", () => {
    const result = analyzeCode(`
export const double = (x: number) => {
  if (x < 0) return 0;
  return x * 2;
};
`);
    expect(result.functions).toHaveLength(1);
    expect(result.functions[0].name).toBe("double");
    expect(result.functions[0].exported).toBe(true);
  });
});
