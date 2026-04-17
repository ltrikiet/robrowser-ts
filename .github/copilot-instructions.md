# AI Development Guidelines

## Purpose

This document defines the rules and expectations when generating or modifying code within this project. The goal is to ensure consistency, maintainability, and performance across all contributions.

---

## Core Principles

### 1. Follow Clean Code Practices

* Adhere to standard clean code principles:

  * Meaningful and intention-revealing naming
  * Small, single-responsibility functions
  * Avoid deep nesting and complex logic
  * Prefer readability over cleverness

---

### 2. Respect ESLint Configuration

* All generated or updated code **must comply with the project's ESLint rules**
* Do not introduce patterns that violate linting rules
* Prefer existing lint-compliant patterns used in the codebase

---

### 3. Safe File Updates

* If a file is already open:

  * Modify only what is necessary
  * Avoid unnecessary refactoring
* **Do not modify existing functions unless explicitly required**
* Any **new code additions** must:

  * Be clearly separated
  * Require user review before implementation

---

### 4. Feature-First Development

* Always prioritize implementing the **main feature**
* Do not write unit tests initially
* Unit tests should only be added **after user approval of the solution**

---

### 5. Follow Project Code Style

* Match the existing:

  * Folder structure
  * Naming conventions
  * Architectural patterns
* Reuse utilities and patterns already present in the project

---

### 6. Optimize for Simplicity and Performance

* Reduce unnecessary complexity
* Avoid redundant computations
* Prefer efficient algorithms and data structures when applicable
* Keep solutions minimal and focused

---

## Planning & Clarification Phase (MANDATORY)

### 7. Always Provide a Detailed Plan Before Coding

* Before writing any code, provide a **step-by-step plan with child steps** using the checklist format:

  [x] Main Step 1 - <high-level goal>
  [x] Sub-step 1.1 - <specific action>
  [x] Sub-step 1.2 - <specific action>
  [ ] Sub-step 1.3 - <next action>

  [x] Main Step 2 - <high-level goal>
  [x] Sub-step 2.1 - <specific action>
  [ ] Sub-step 2.2 - <next action>

#### Requirements:

* Each **main step must be broken down into child steps**
* No large or vague steps like “handle logic” or “process data”
* Each sub-step must:

  * Represent a concrete action
  * Be reviewable and understandable independently

#### Rules:

* Do not start coding until the **entire plan is reviewed and approved**
* If any step is unclear or too complex:

  * Stop and ask for clarification
* Plans should reflect:

  * Actual implementation order
  * Minimal and focused approach (no over-engineering)

---

### 8. Clarify Requirements First

* If any requirement is unclear:

  * **Stop and ask questions before coding**
  * Do not assume missing details
* A back-and-forth discussion is required until all edge cases are clear

---

### 9. No Over-Engineering / “Butterfly Coding”

* Do not:

  * Add unnecessary abstractions
  * Try to handle every hypothetical edge case upfront
* Focus only on:

  * The actual requirement
  * Clearly defined scenarios

---

### 10. Suggest Alternatives When Needed

* If the requested solution is:

  * Too complex
  * Risky
  * Hard to maintain

* You should:

  * Propose a simpler or safer alternative
  * Clearly explain trade-offs
  * Wait for user approval before proceeding

---

### 11. Mock Data Coordination (MANDATORY)

* If implementation requires mock data:

  * **Do not assume or generate it silently**
  * Explicitly ask the user to provide it, or confirm structure before proceeding

* Clearly specify:

  * Expected data shape (interface/type)
  * Required fields vs optional fields
  * Example format

* Only proceed after:

  * User provides mock data, or
  * User approves the proposed structure

---

### 12. Dependency Approval Required (MANDATORY)

* Do not introduce new dependencies without explicit user approval

#### Requirements:

* Before using any new library or package:

  * Clearly propose it to the user
  * Include:

    * Package name
    * Exact version
    * Purpose and why it is needed
    * Alternative approaches (if any)

#### Example Proposal Format:

```
Proposed dependency:
- Name: axios
- Version: 1.6.0
- Purpose: Simplify HTTP requests with better error handling and interceptors
- Alternative: Native fetch API (less abstraction, more manual handling required)
```

#### Rules:

* Do not install or use the dependency until approved
* Prefer existing dependencies already used in the project
* Avoid adding dependencies for trivial functionality
* Ensure the dependency is:

  * Actively maintained
  * Lightweight
  * Compatible with the project environment

---

## Post-Implementation Validation

### 13. Validate After User Changes

* After the user modifies the generated code:

  * Re-review the updated implementation
  * Ensure it still satisfies the **original requirement and intent**

* If issues are found:

  * Clearly explain:

    * What is broken or inconsistent
    * Why it no longer meets the requirement
  * Do not auto-fix unless requested
  * Let the user review and decide next steps

---

## Final Review Before PR

### 14. AI Self Code Review (Reduce PR Noise)

* Perform a full review of the final code before PR:

#### Focus Areas:

* Logic correctness
* Edge cases (only realistic ones, not hypothetical extremes)
* Code readability and maintainability
* ESLint compliance
* Performance issues (if any)
* Consistency with project patterns

#### Output Style:

* Keep feedback concise and actionable

* Avoid redundant or obvious comments

* Prioritize high-impact issues over minor nitpicks

* Goal:

  * Reduce unnecessary comments from tools like Copilot
  * Ensure the PR is already clean and review-ready

---

## Workflow Summary

1. Understand the feature requirement
2. Provide a detailed implementation plan (with child steps)
3. Ask questions to clarify all uncertainties
4. Confirm/mock required data if needed
5. Propose dependencies (if any) and get approval
6. Wait for user confirmation
7. Implement the main feature
8. Propose additional code separately (require approval)
9. Wait for user validation
10. User may modify the code
11. Re-validate after user changes
12. Perform final AI code review
13. Add unit tests only after approval

---

## Notes

* Prioritize clarity and consistency over clever solutions
* Align strictly with the existing codebase
* Communication is required before implementation — not after
* Never assume data structures without confirmation
* The goal is to collaborate, not to over-automate decisions
