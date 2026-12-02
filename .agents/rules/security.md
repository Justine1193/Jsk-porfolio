# Security, Secrets & Environment Rules

## 1. Zero Hardcoded Secrets & Credential Protection
- **No Secrets in Code:** Never embed private API keys, access tokens, webhook secrets, passwords, or personal credentials into repository source files.
- **Environment Variables:**
  - Store local configuration in `.env` or `.env.local`.
  - Ensure `.env*.local` is present in `Frontend/.gitignore`.
  - Never commit local development environment files containing real secrets.
- **Vite Client Variable Exposure Boundary:**
  - In Vite, only variables prefixed with `VITE_` (e.g. `VITE_ANALYTICS_ID`) are embedded into the client bundle and visible to any website visitor.
  - **NEVER** prefix private backend keys, database URLs, or secret tokens with `VITE_`.
  - Treat all client-side code and `VITE_` variables as entirely public and inspectable.

---

## 2. Dependency & Supply Chain Safety
- **Verified Sources:** Install dependencies only from the official npm registry.
- **No Unvetted Packages:** Do not install obscure, single-maintainer packages for trivial utilities that can be written safely in 5 lines of vanilla JavaScript or CSS.
- **Lockfile Consistency:** Always commit the companion `package-lock.json` when adding or updating packages to guarantee deterministic, tamper-proof builds.

---

## 3. Safe External Content & Link Handling
- **Reverse Tabnabbing Protection:** All external links (`<a href="https://...">`) targeting a new tab MUST include `rel="noreferrer"` or `rel="noopener noreferrer"`:
  ```jsx
  <a href="https://github.com/..." target="_blank" rel="noreferrer">
    GitHub
  </a>
  ```
- **XSS Prevention:**
  - Avoid `dangerouslySetInnerHTML`.
  - If dynamic user or API content must be rendered as HTML, it must be thoroughly sanitized through an approved sanitizer (e.g. DOMPurify) first.

---

## 4. Production Gating & Tool Isolation
- **Developer Tools Exclusion:** Ensure internal development utilities, visual debugging canvases, and editing suites (such as `@theatre/studio`) are completely excluded from production bundles using `import.meta.env.DEV`.
- **Console Hygiene:** Strip debugging logs, verbose frame traces, and experimental logging before shipping production builds.
- **Source Maps:** Do not expose proprietary source maps in production without deliberate user consent.

---

## 5. Destructive Commands & File System Guardrails
- **Destructive Action Protection:** Never run destructive shell commands (`rm -rf`, `git reset --hard`, `git push --force`, or folder deletions) without explicit user authorization.
- **Asset Integrity:** Never delete, overwrite, or rename primary project artwork (including `Frontend/src/assets/hero-scroll.mp4`) unless explicitly instructed by the user.
- **Reporting:** Any change that introduces new network calls, dependencies, environment variables, or security boundaries must be explicitly called out in the agent's summary report.

