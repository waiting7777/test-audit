import type {
  FileAnalysis,
  FileCoverage,
  AuditReport,
  FunctionAuditResult,
  BranchAuditResult,
  BranchPoint,
} from "../types.js";

export function matchBranches(
  astResults: FileAnalysis[],
  coverageResults: FileCoverage[]
): AuditReport {
  const coverageMap = new Map<string, FileCoverage>();
  for (const cov of coverageResults) {
    coverageMap.set(cov.filePath, cov);
  }

  const files: FunctionAuditResult[] = [];

  for (const file of astResults) {
    const cov = coverageMap.get(file.filePath);

    for (const fn of file.functions) {
      const branchResults: BranchAuditResult[] = fn.branches.map((branch) => ({
        branch,
        covered: cov ? isBranchCovered(branch, cov) : false,
      }));

      const coveredCount = branchResults.filter((b) => b.covered).length;

      files.push({
        name: fn.name,
        filePath: file.filePath,
        startLine: fn.startLine,
        totalBranches: fn.branches.length,
        coveredBranches: coveredCount,
        branches: branchResults,
      });
    }
  }

  const totalBranches = files.reduce((sum, f) => sum + f.totalBranches, 0);
  const coveredBranches = files.reduce((sum, f) => sum + f.coveredBranches, 0);

  return {
    files,
    summary: {
      totalBranches,
      coveredBranches,
      coveragePercent:
        totalBranches === 0 ? 100 : (coveredBranches / totalBranches) * 100,
      functionsNeedingAttention: files.filter(
        (f) => f.coveredBranches < f.totalBranches
      ).length,
    },
  };
}

function isBranchCovered(branch: BranchPoint, cov: FileCoverage): boolean {
  // Find all coverage branch entries where any location's start.line matches the branch line
  let foundMatch = false;

  for (const [branchId, locations] of Object.entries(cov.branchLocations)) {
    const hasMatchingLine = locations.some(
      (loc) => loc.start.line === branch.line
    );
    if (!hasMatchingLine) continue;

    foundMatch = true;

    // If ANY matching coverage branch has a path with zero executions, mark uncovered
    const counts = cov.branches[branchId];
    if (!counts || counts.some((count) => count === 0)) {
      return false;
    }
  }

  return foundMatch;
}
