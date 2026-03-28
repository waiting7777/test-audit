/** A branch point found by AST analysis */
export interface BranchPoint {
  /** e.g. "if", "ternary", "switch-case", "try-catch", "early-return", "optional-chain" */
  type: string;
  /** 1-based line number in source file */
  line: number;
  /** Human-readable label, e.g. "config is null → early return" */
  label: string;
}

/** A function and its branch points from AST analysis */
export interface FunctionBranches {
  name: string;
  /** 1-based start line */
  startLine: number;
  /** 1-based end line */
  endLine: number;
  exported: boolean;
  branches: BranchPoint[];
}

/** AST analysis result for a single file */
export interface FileAnalysis {
  filePath: string;
  functions: FunctionBranches[];
}

/** Istanbul coverage branch data for a single file */
export interface FileCoverage {
  filePath: string;
  /** Map of branch ID → array of execution counts per branch path */
  branches: Record<string, number[]>;
  /** Map of branch ID → { start: {line, column}, end: {line, column} } per path */
  branchLocations: Record<string, BranchLocation[]>;
}

export interface BranchLocation {
  start: { line: number; column: number };
  end: { line: number; column: number };
}

/** Result of matching AST branches against coverage */
export interface BranchAuditResult {
  branch: BranchPoint;
  covered: boolean;
}

export interface FunctionAuditResult {
  name: string;
  filePath: string;
  startLine: number;
  totalBranches: number;
  coveredBranches: number;
  branches: BranchAuditResult[];
}

export interface AuditReport {
  files: FunctionAuditResult[];
  summary: {
    totalBranches: number;
    coveredBranches: number;
    coveragePercent: number;
    functionsNeedingAttention: number;
  };
}
