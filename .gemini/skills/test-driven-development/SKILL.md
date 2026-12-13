---
name: test-driven-development
description: "Disciplined Test-Driven Development (TDD) lifecycle for AI coding agents: Red-Green-Refactor, atomic assertions, zero mock pollution, and regression immunity."
category: testing
risk: safe
source_repo: mattpocock/skills
tags: [tdd, testing, vitest, jest, pytest, red-green-refactor, quality-gate]
license: MIT
---

# Test-Driven Development (TDD) Protocol

A strict, non-negotiable methodology for engineering software with verifiable correctness before any production code is committed.

---

## 1. The Red-Green-Refactor Triad

```mermaid
flowchart TD
    Red["1. RED: Write Failing Test\n(Verify that it fails for the expected reason)"]
    Green["2. GREEN: Minimal Implementation\n(Write only enough code to pass the test)"]
    Refactor["3. REFACTOR: Clean Architecture\n(Eliminate duplication, improve types & design)"]
    
    Red --> Green
    Green --> Refactor
    Refactor --> Red
```

1. **RED (Failing Test First):**
   - Write a unit or integration test describing the desired behavior.
   - Run the test suite: **It must fail**. If it passes before implementing code, the test is invalid or testing the wrong thing.
2. **GREEN (Minimal Code to Pass):**
   - Write the simplest possible implementation that satisfies the test assertions.
   - Run the test suite: **All tests must pass**.
3. **REFACTOR (Architecture & Craft):**
   - Clean up naming, extract helper functions, optimize types and performance.
   - Rerun tests: Ensure the refactoring introduced zero regressions.

---

## 2. Guardrails Against Mock Pollution

* **Prefer Real Dependencies:** Mocking everything leads to "passing tests with broken software". Use real in-memory databases (e.g. SQLite, PGlite) and ephemeral file systems where possible.
* **Mock Only External Boundaries:** Only mock third-party payment gateways (Stripe), email providers (Resend), or external rate-limited APIs.
* **Contract Testing:** Any mocked external service must have an accompanying schema contract test (e.g., Zod / Pydantic schema validation).

---

## 3. Test Quality Standards

1. **Single Concept Per Test:** Each test block (`it('should...')`) tests exactly one behavior or invariant.
2. **Deterministic & Fast:** Tests must run in milliseconds and never rely on non-deterministic delays (`sleep(500)`). Use fake timers (`vi.useFakeTimers()`).
3. **Descriptive Error Messages:** Assertions should clearly explain what broke when they fail:
```typescript
expect(result.status).toBe('COMPLETED');
expect(result.data.token).toBeDefined();
```
