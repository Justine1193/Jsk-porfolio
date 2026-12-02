# Core Architecture & Agent Operating Rules

## 1. Project Purpose & Structure
This repository hosts a high-performance, cinematic developer portfolio showcasing creative technology, 3D interaction, and editorial digital architecture.

- **Repository Root:** `Portfolio/` (`E:\PROJECT\Portfolio`) — Contains workspace configuration, shared scripts, and documentation.
- **Application Root:** `Portfolio/Frontend/` (`E:\PROJECT\Portfolio\Frontend`) — Contains the executable React 19 application.
- **Mandatory Working Directory:** All build, lint, dev, and test commands MUST execute inside `Frontend/`:
  ```bash
  cd Frontend
  npm run dev
  npm run build
  npm run lint
  ```
- **Source Edits:** All application code, styling, components, and assets reside exclusively inside `Frontend/src/`. Never create duplicate application roots.

---

## 2. Technology Stack Roles & Boundaries

| Technology | Version | Architectural Role | Boundary & Rules |
| :--- | :--- | :--- | :--- |
| **React** | `^19.3.1` | UI component tree, reactivity, and lifecycle | Use functional components and strict hooks. Never update state on frame tickers. |
| **Vite** | `^8.3.5` | ES module bundler, dev server, and asset pipeline | Manages client assets; imports must use relative asset paths (`import x from './assets/...'`). |
| **Tailwind CSS** | `^4.3.3` | Styling engine | Uses `@tailwindcss/vite` and `@import "tailwindcss";` in `src/index.css`. No legacy config files. |
| **GSAP + ScrollTrigger** | `^3.15.0` | Master animation ticker and scroll choreography | Single master ticker for all frame loops. Clean up triggers with `gsap.context()`. |
| **Lenis** | `^1.3.27` | Inertial smooth scrolling | Managed as a singleton via `src/lib/smoothScroll.js`. Driven by GSAP's ticker. |
| **Three.js** | `^0.186.1` | WebGL 3D scenes and camera rigs (when active) | Coordinate render loop with GSAP ticker. Dispose WebGL geometries/materials on unmount. |
| **Theatre.js** | `^0.7.2` | Parametric motion timelines (when active) | Gate `@theatre/studio` strictly to development (`import.meta.env.DEV`). |

---

## 3. Pre-Flight Inspection Protocol
Before writing, modifying, or proposing code:
1. **Inspect First:** Read target files in full. Never assume an asset, route, or export exists without verification.
2. **Preserve Existing Architecture:** Do not overwrite existing application structure with boilerplate templates. Maintain working components, styling conventions, and user branding.
3. **Check Dependencies:** Verify `Frontend/package.json` before importing packages. Never assume an unlisted package is available.
4. **Identify Blast Radius:** Verify which files import the component or module you intend to modify.

---

## 4. Dependency & Lockfile Management
- **Target the Frontend:** When dependencies are needed, install them inside `Frontend/`:
  ```bash
  cd Frontend && npm install <package>
  ```
- **No Silent Additions:** Do not introduce unrequested external dependencies if native browser APIs or already installed libraries can achieve the goal.
- **Lockfile Integrity:** Never manually edit `package-lock.json`. Let npm manage lockfile changes.

---

## 5. Modularity & Code Protection
- **Directory Layout:**
  - `Frontend/src/components/`: Modular React components.
  - `Frontend/src/lib/`: Shared utilities, singletons, and controller libraries (e.g. `smoothScroll.js`).
  - `Frontend/src/assets/`: Embedded local media (e.g. `hero-scroll.mp4`).
  - `Frontend/src/hooks/`: Reusable custom React hooks.
- **Protection Against Accidental Overwrites:** Never replace an entire multi-section file when editing a single component. Apply surgical edits to preserve unrelated features.

---

## 6. Verification & Output Integrity
- **Mandatory Verification Checks:** Before declaring any task complete, run:
  ```bash
  cd Frontend
  npm run lint
  npm run build
  ```
- **No False Completion Claims:**
  - Never claim a build or test passed without executing the command and inspecting the output.
  - Never claim an animation works smoothly without verifying lifecycle cleanup and frame binding.
- **Required Report Summary:**
  - Files inspected.
  - Exact files created or modified.
  - Verification commands executed with output status.
  - Next concrete step.

