---
name: fix-and-verify
description: Diagnose and fix failing tests with minimal changes. Use when Codex is asked to investigate a failing test, identify the root cause in source code, make the smallest appropriate fix, run the test suite to verify, and show the resulting diff.
---

# Fix And Verify

Use this workflow for test-driven bug fixes.

## Workflow

1. Run the failing test command first, unless the user already provided fresh failure output.
2. Identify the failing test name, assertion failure, expected behavior, and actual behavior.
3. Trace from the failing assertion into the relevant source code. Prefer source files over test changes.
4. Identify the root cause before editing. Do not patch symptoms in tests.
5. Make the smallest source-code change that restores the expected behavior.
6. Rerun the relevant test command. If practical, run the full suite.
7. Show the diff of what changed.

## Guardrails

- Do not modify test files unless the user explicitly asks to change expected behavior.
- Do not broaden the fix into unrelated cleanup or refactoring.
- Preserve existing style, module format, naming, and error response conventions.
- If multiple tests fail, fix only the failure scope requested by the user unless they ask for all failures.
- If the test command fails because the sandbox cannot bind a local listener or access a required resource, rerun with the required permission and explain that the rerun is for verification.
- If verification still fails, report the remaining failing tests separately from the fixed issue.

## Response Format

After completing the fix, report:

- The failing test that was addressed.
- The root cause in the source code.
- The source file changed.
- The verification command and result.
- The exact diff, or the command used to produce it if the user asked for command output.

Keep the final response concise. Put remaining failures or test gaps after the verification result.
