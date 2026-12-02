# Skill Orchestration & Dynamic Trigger Rules

This rule defines how skills and agent roles are dynamically activated based on context and need.

---

## 1. Dynamic Trigger Map

Skills activate on-demand when their trigger condition occurs, rather than applying flat overhead to every turn:

```
                  ┌── User asks for explanation / summary ──────────► /i-have-adhd
                  │
                  ├── Task planning or bug investigation ──────────► /using-superpowers (brainstorming / debugging)
                  │
[Context Detected] ├── Writing code changes or refactoring ──────────► /ponytail (smallest diff, YAGNI)
                  │
                  ├── Designing or styling UI surfaces ──────────────► /impeccable + agency-ui-designer
                  │
                  └── Specialized domain engineering ────────────────► /agency specialized agent
```

---

## 2. Pre-Implementation Gate

**Rule:** Every implementation must pause before writing code to ask for:
1. **Clarification:** Surface ambiguous edge cases, responsive behaviors, or styling decisions.
2. **Suggestions:** Offer performance improvements, lighter-weight alternatives, or better UX patterns.
3. **Confirmation:** Wait for user approval before modifying files.

---

## 3. Skill Responsibilities When Active

### `/i-have-adhd` (Trigger: Explanations, Reviews, and Multi-Step Workflows)
- Lead with the action first (path, snippet, or command).
- Number multi-step work (one bounded action per step).
- Cap lists at 5 items maximum.
- Give concrete time estimates (e.g. `10 seconds`, `2 minutes`).
- End with one concrete next action doable in under 2 minutes.

### `/using-superpowers` (Trigger: New Features, Architectural Tasks, Bug Fixes)
- Process skills precede domain implementation:
  - "Build feature X" → `brainstorming`
  - "Fix error Y" → `systematic-debugging`
- Announce `"Using [skill] to [purpose]"` and follow its workflow.

### `/ponytail` (Trigger: Writing or Reviewing Code Diffs)
- Enforce the smallest complete change that solves the task.
- No unrequested abstraction, wrappers, extra dependencies, or speculative boilerplate.
- State in one line what was skipped or deferred, noting any `shortcut:` comments.

### `/impeccable` (Trigger: Frontend Components, Typography, Motion, Layout)
- **Must actually be loaded, not just named.** Before any UI work:
  1. Read `.agents/skills/impeccable/SKILL.md`.
  2. Run `.agents/skills/impeccable/scripts/impeccable.cmd context --target <file>` once per session.
  3. Load the matching reference (`reference/animate.md`, `layout.md`, `typeset.md`, etc.).
  4. Read `reference/craft-floor.md` immediately before editing UI files.
  5. After UI edits are finished, run `impeccable.cmd detect --json <changed files>` once.
- Visual craft, editorial hierarchy, and intentional whitespace.
- Palette is defined in [design.md](./design.md): `#222831`, `#393E46`, `#948979`, `#DFD0B8`.
- WCAG AA accessibility compliance (keyboard navigation, semantic tags, ARIA labels).

### `/agency` (Trigger: Domain-Specific Technical Implementation)
- **Frontend / React 19:** `agency-frontend-developer`
- **UI / Visual Tokens:** `agency-ui-designer`
- **3D / Three.js / WebGL:** `agency-3d-scene-developer` or `agency-xr-immersive-developer`
- **Backend / APIs:** `agency-backend-architect` or `agency-api-platform-engineer`
- **Quality & Review:** `agency-code-reviewer`

---

## 4. Skill Usage Disclosure (Mandatory)

Every response that plans or changes code MUST end with a **Skills used** line listing exactly which skills were loaded (their `SKILL.md` or reference files were actually read or run) during that turn.

```
Skills used: impeccable (context, animate.md, craft-floor.md), ponytail
```

Rules:
- List only skills that were really loaded this turn. Naming a skill without reading it does not count.
- If a skill that the trigger map requires was **not** loaded, say so explicitly: `Skipped: impeccable (not loaded)`.
- If no skills were used, write `Skills used: none`.
