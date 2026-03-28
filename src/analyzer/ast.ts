import ts from "typescript";
import type { FileAnalysis, FunctionBranches, BranchPoint } from "../types.js";

export function analyzeFile(
  filePath: string,
  sourceText?: string
): FileAnalysis {
  const code =
    sourceText ?? ts.sys.readFile(filePath) ?? "";

  const sourceFile = ts.createSourceFile(
    filePath,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );

  const functions: FunctionBranches[] = [];

  ts.forEachChild(sourceFile, (node) => {
    // Exported function declaration
    if (ts.isFunctionDeclaration(node) && node.name && isExported(node)) {
      const branches = extractBranches(node, sourceFile);
      functions.push({
        name: node.name.text,
        startLine: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        endLine: sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line + 1,
        exported: true,
        branches,
      });
    }

    // Exported const arrow function: export const foo = (...) => { ... }
    if (
      ts.isVariableStatement(node) &&
      isExported(node)
    ) {
      for (const decl of node.declarationList.declarations) {
        if (
          ts.isIdentifier(decl.name) &&
          decl.initializer &&
          ts.isArrowFunction(decl.initializer)
        ) {
          const branches = extractBranches(decl.initializer, sourceFile);
          functions.push({
            name: decl.name.text,
            startLine: sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            endLine: sourceFile.getLineAndCharacterOfPosition(node.getEnd()).line + 1,
            exported: true,
            branches,
          });
        }
      }
    }
  });

  return { filePath, functions };
}

function isExported(node: ts.Node): boolean {
  if (ts.canHaveModifiers(node)) {
    const modifiers = ts.getModifiers(node);
    return modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
  }
  return false;
}

function extractBranches(
  node: ts.Node,
  sourceFile: ts.SourceFile
): BranchPoint[] {
  const branches: BranchPoint[] = [];

  function visit(n: ts.Node) {
    if (ts.isIfStatement(n)) {
      const line = sourceFile.getLineAndCharacterOfPosition(n.getStart()).line + 1;
      const condText = n.expression.getText(sourceFile);

      if (!n.elseStatement && thenBlockHasOnlyReturn(n.thenStatement)) {
        branches.push({
          type: "early-return",
          line,
          label: `if (${condText}) → early return`,
        });
      } else {
        branches.push({
          type: "if",
          line,
          label: `if (${condText})`,
        });
      }
    }

    if (ts.isTryStatement(n)) {
      const line = sourceFile.getLineAndCharacterOfPosition(n.getStart()).line + 1;
      branches.push({
        type: "try-catch",
        line,
        label: "try/catch",
      });
    }

    if (ts.isSwitchStatement(n)) {
      const line = sourceFile.getLineAndCharacterOfPosition(n.getStart()).line + 1;
      const exprText = n.expression.getText(sourceFile);
      branches.push({
        type: "switch-case",
        line,
        label: `switch (${exprText})`,
      });
    }

    if (ts.isConditionalExpression(n)) {
      const line = sourceFile.getLineAndCharacterOfPosition(n.getStart()).line + 1;
      const condText = n.condition.getText(sourceFile);
      branches.push({
        type: "ternary",
        line,
        label: `${condText} ? ... : ...`,
      });
    }

    ts.forEachChild(n, visit);
  }

  visit(node);
  return branches;
}

function thenBlockHasOnlyReturn(thenStatement: ts.Statement): boolean {
  // Direct return statement (no braces): if (x) return y;
  if (ts.isReturnStatement(thenStatement)) {
    return true;
  }
  // Block with single return statement
  if (ts.isBlock(thenStatement)) {
    const stmts = thenStatement.statements;
    return stmts.length === 1 && ts.isReturnStatement(stmts[0]);
  }
  return false;
}
