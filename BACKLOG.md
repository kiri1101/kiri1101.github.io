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

- **B2, medium, broken test checks (found 2026-12-26, fixed in PR #6):** two checks that the project list has closed could
  never fail (`tests/e2e/choreography.spec.ts:427` and `:465`).
  - Cause: the pattern held two literal backspace characters (U+0008) in place of `\b`, so it matched no class name and
    `not.toHaveClass` passed at once, with the list still open.
  - Effect: the test at `:453` then looked at the page while the list still covered it. It needed a retry in 9 of 16
    comparison runs, on every Node version, and failed twice in a row in PR #6's CI.
  - Fix: `\b` restored in both.
- **B3, medium, flaky tests (recorded 2026-12-26, open):** CI's WebKit tests sometimes fail or need a retry, mostly
  `tests/e2e/case-study.spec.ts:123`, `:287`, `:341` and `tests/e2e/choreography.spec.ts:651`.
  - Evidence: run 51941219798, 16 full runs on one build. Runs affected, by server and test runner: Node 24 and 24, 1 of 4;
    24 and 26, 0 of 4; 26 and 24, 3 of 4; 26 and 26, 2 of 4.
  - Not caused by the test runner's Node version. A link with the test server on Node 26 is possible, not proven.
  - Visitors: 26 deployed files were byte-identical between a Node 24 and a Node 26 build.

## Optional, whenever the owner wants

- Answer the remaining items in `content/OPEN-QUESTIONS.md`.
- Review the French UI wording (`app/i18n/strings.ts`) and the Orbit project write-up again.
- Decide whether case studies should also prefetch the 3D chunk (about 135 KB), so the return to the orbit is faster on slow networks. Default: no.

## Maintenance

- GitHub's `ubuntu-latest` runner moves to Ubuntu 26 (actions/runner-images#14748). If a CI run starts failing for environment reasons, pin `ubuntu-24.04` in the workflow.
- When a project cover changes, run `npm run images -- <slug>`, `npm run card-textures` and `npm run og`, then commit the regenerated files. The tests check that they're fresh.
- Run local e2e on a fresh `E2E_PORT` after a fresh build. Locally, Playwright reuses any server already running on port 4173.
