# Backlog

Jordan Tukum's portfolio, built on Orbit. Live at https://jordan-tukum.pages.dev, deployed from `main`. Last updated: 2026-11-02.

**Status:** live. What remains is optional content work and maintenance.

## Done

- **J1–J4:** Orbit rebuilt with Jordan's profile and nine projects, in French and English, using the same URLs as the old site.
  - Contact form on a Cloudflare Pages Function: Turnstile, delivery through Resend.
  - Project imagery, with illustrative mock-ups labelled.
  - Open Graph images and bilingual alt text.
- **Final review and fix round:**
  - The bid client's name is guarded by hash.
  - Deploy config lives in `wrangler.jsonc`.
  - e2e counts are derived from the content.
  - README and the fonts' OFL licence.
- **J5, deploy (2026-11-02):**
  - Turnstile widget and Pages secrets set for production and preview. The site key is committed in `app/lib/turnstile-key.ts`.
  - Pages build: `npm run build`, output `build/client`, Node from `.node-version`.
  - Preview checked by the owner on PC and iPhone:
    - PageSpeed mobile: Performance 100 on the home page and on a case study;
    - a real contact message was delivered;
    - content approved.
  - Production checked:
    - both languages and every old sitemap URL return 200;
    - each locale's 404 page answers with status 404;
    - security headers are sent, and there is no `noindex`;
    - sitemap and robots;
    - canonical and Open Graph tags on every page.
- **Contact fix:** Cloudflare's own Turnstile widget is always shown. The look-alike checkbox, which did nothing on iPhone, is gone.
- **CI fix (PR #1):**
  - The contact tests now assert the real flow.
  - The worker and no-WebGL tests skip, with a reason, where Linux WebKit lacks the capability.
  - The main-thread 3D context is released when the page settles on the still poster. This fixes a stale orb frame in WebKit.
  - CI on `main` is green: 1107 passed, 103 skipped.
- **Hero sub-line:** now "Full Stack Developer. Based in Douala, Cameroon." / « Développeur Full Stack. Basé à Douala, Cameroun. ». It names no employer, so it needn't change with a new job. The About section keeps the current role and employer.

## Bugs

- **B1, medium, accessibility (found 2026-12-26, fixed in PR #4):** the project list's container could take keyboard focus.
  - Where: `app/components/ProjectList.tsx:32`, with `.list { overflow-y: auto }` in `app/styles/home.css:373`.
  - Cause: browsers make an overflowing scroll container a tab stop. Chrome does it when nothing inside is focusable (the
    closed list, whose links are `tabindex="-1"`); Firefox does it even when the links are focusable (the open list).
  - Evidence: with 13 projects, the 7th Tab press in Chromium focused the invisible closed list, and in Firefox the first
    Tab in the open list landed on the container instead of the first title (5 runs of 5).
  - Production, with 11 projects, was checked in Chromium only, at 1366x640 and 1440x900: no overflow, no focus in the list.
  - Fix: `tabIndex={-1}` on the container, open or closed. Tests: `tests/e2e/list.spec.ts`, "on a short viewport, where it
    overflows", and `tests/e2e/choreography.spec.ts`, "keyboard only".

- **B2, low, flaky test (recorded 2026-12-26, open):** in Firefox, "a list opened by hand closes once the page scrolls on
  past the gallery" (`tests/e2e/choreography.spec.ts:453`) sometimes needs a retry in CI.
  - Evidence: flaky in runs 42336896275 and 42366191241 (2026-11-07), 51921874716 and 51926513234 (2026-12-26). Each time
    an `expect(received).toBe(expected)` failed first and the retry passed. The cause is not known yet.

- **B3, medium, flaky tests (recorded 2026-12-26, open):** on Node 26, CI's WebKit tests fail or need a retry, mostly a
  different test each time (`tests/e2e/case-study.spec.ts:123`, `:287`, `:341`, and the credit tests in
  `tests/e2e/choreography.spec.ts:629`, `:644`, `:651`).
  - Evidence: 3 of 3 Node 26 runs (51922557514 attempts 1 and 2, 51935903995), and none of the Node 24 runs compared.
  - Visitors: 26 deployed files were byte-identical between a Node 24 and a Node 26 build.
  - Suspect, not confirmed: the test server, `scripts/serve-compressed.mjs`, which runs on Node in CI.

## Optional, whenever the owner wants

- Answer the remaining items in `content/OPEN-QUESTIONS.md`.
- Review the French UI wording (`app/i18n/strings.ts`) and the Orbit project write-up again.
- Decide whether case studies should also prefetch the 3D chunk (about 135 KB), so the return to the orbit is faster on slow networks. Default: no.

## Maintenance

- GitHub's `ubuntu-latest` runner moves to Ubuntu 26 (actions/runner-images#14748). If a CI run starts failing for environment reasons, pin `ubuntu-24.04` in the workflow.
- When a project cover changes, run `npm run images -- <slug>`, `npm run card-textures` and `npm run og`, then commit the regenerated files. The tests check that they're fresh.
- Run local e2e on a fresh `E2E_PORT` after a fresh build. Locally, Playwright reuses any server already running on port 4173.
