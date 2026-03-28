import { readFileSync } from "node:fs";
import type { FileCoverage, BranchLocation } from "../types.js";

interface IstanbulBranchMap {
  [branchId: string]: {
    type: string;
    locations: BranchLocation[];
  };
}

interface IstanbulFileCoverage {
  b: Record<string, number[]>;
  branchMap: IstanbulBranchMap;
}

type IstanbulCoverageData = Record<string, IstanbulFileCoverage>;

/** Parse an Istanbul coverage JSON object into FileCoverage[] */
export function parseCoverage(data: IstanbulCoverageData): FileCoverage[] {
  return Object.entries(data).map(([filePath, fileCov]) => ({
    filePath,
    branches: fileCov.b,
    branchLocations: Object.fromEntries(
      Object.entries(fileCov.branchMap).map(([id, branch]) => [
        id,
        branch.locations,
      ])
    ),
  }));
}

/** Read and parse an Istanbul coverage JSON file from disk */
export function loadCoverageFile(filePath: string): IstanbulCoverageData {
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as IstanbulCoverageData;
}
