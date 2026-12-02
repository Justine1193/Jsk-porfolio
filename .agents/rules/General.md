# Portfolio AI Agent General Rules

This document serves as the master entry point for permanent operating standards, architectural boundaries, and modular rule sets for AI agents working on the Portfolio project.

---

## 1. Operating Principles

1. **Verify Before Declaring Complete:** Always run `npm run build` inside `Frontend/` before claiming a task is done. See [core.md](./core.md).
2. **Pre-Implementation Alignment:** Present approach and confirm with the user before editing code. See [orchestration.md](./orchestration.md).
3. **Respect Core Boundaries:** Application code resides in `Frontend/src/`; no unrequested dependencies; apply surgical edits. See [core.md](./core.md).
4. **Strict Color Palette:** Exclusively use `#222831`, `#393E46`, `#948979`, and `#DFD0B8`. See [design.md](./design.md).

---

## 2. Modular Rule Architecture

Detailed domain standards are maintained in dedicated sibling files:

- **[Core Architecture & Rules](./core.md)**: Monorepo layout, working directory (`Frontend/`), React 19 / Vite 8 boundaries, and build verification.
- **[Skill Orchestration & Gates](./orchestration.md)**: Pre-implementation gate, dynamic context triggers (`/i-have-adhd`, `/ponytail`, `/impeccable`, `/agency`), and mandatory skill disclosure.
- **[Animation & Motion Engineering](./animation.md)**: GSAP ScrollTrigger conventions, unified Lenis master ticker, Three.js cleanup, and Theatre.js gating.
- **[Quality & Code Standards](./quality.md)**: React 19 hook contracts, Tailwind CSS v4 styling rules, accessibility, responsiveness, and ESLint flat config compliance.
- **[Security & Environment Standards](./security.md)**: Zero hardcoded credentials, Vite `VITE_` client exposure rules, reverse tabnabbing, and destructive command guardrails.
- **[Design & Editorial Aesthetics](./design.md)**: Mandatory 4-color palette (`#222831`, `#393E46`, `#948979`, `#DFD0B8`), monumental typography, and cinematic hero art direction.

---

@[Core Architecture](./core.md)
@[Skill Orchestration](./orchestration.md)
@[Animation & Motion](./animation.md)
@[Quality & React Standards](./quality.md)
@[Security & Environment](./security.md)
@[Design & Editorial Direction](./design.md)
