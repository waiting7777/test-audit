[![npm version](https://img.shields.io/npm/v/test-audit.svg)](https://www.npmjs.com/package/test-audit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

# test-audit

Find functions with fake coverage — branches executed but behaviors untested.

## The Problem

Coverage percentage only tells you that lines were executed, not that behaviors were actually tested. A function can show 100% line coverage while only exercising the happy path. AI-generated tests are especially prone to this — they produce high coverage numbers but skip edge cases, error handling, and fallback branches.

`test-audit` cross-references AST branch analysis with Istanbul coverage data to show you exactly which branches lack real test coverage.

## Quick Start

```bash
# Run your tests with coverage first
npx vitest run --coverage
# or: npx jest --coverage

# Then audit
npx test-audit
```

## Output Example

```
test-audit report

src/utils/parseConfig.ts
  parseConfig()        3/5 branches covered
    |-- valid config object
    |-- empty config
    |-- config is null -> line 12 (early return)
    |-- nested key missing -> line 18 (optional chain fallback)
    |-- malformed string input

src/hooks/useAuth.ts
  useAuth()            1/4 branches covered
    |-- successful login
    |-- token expired -> line 24
    |-- network error -> line 31 (catch block)
    |-- refresh token flow -> line 38

src/utils/formatDate.ts
  formatDate()         4/4 branches covered

Summary: 8/13 branches covered (61%)
         2 functions need attention
```

## CLI Options

| Option | Description | Default |
|---|---|---|
| `--coverage <path>` | Path to Istanbul coverage JSON | `./coverage/coverage-final.json` |
| `--include <dirs...>` | Directories to analyze | `src` |
| `--format <type>` | Output format: `console` or `json` | `console` |
| `--fail-under <percent>` | Exit code 1 if below threshold | - |

## How It Works

1. **AST static analysis** — Uses the TypeScript Compiler API to extract branch structures (if/else, try/catch, switch/case, early return, ternary) from exported functions.
2. **Coverage parsing** — Reads Istanbul coverage JSON (`coverage-final.json`) produced by Vitest, Jest, or any Istanbul-compatible runner.
3. **Branch matching** — Cross-references AST branches with coverage data. A branch is marked "covered" only when all its paths have been executed.

## CI Integration

Add a coverage audit step to your GitHub Actions workflow:

```yaml
- name: Run tests with coverage
  run: npx vitest run --coverage

- name: Audit branch coverage
  run: npx test-audit --fail-under 80
```

The `--fail-under` flag causes `test-audit` to exit with code 1 when branch coverage falls below the threshold, failing the CI check.

## Programmatic API

You can import functions directly for custom integrations:

```typescript
import { analyzeFile, parseCoverage, matchBranches } from "test-audit";
```

## License

[MIT](LICENSE) -- Waiting7777
