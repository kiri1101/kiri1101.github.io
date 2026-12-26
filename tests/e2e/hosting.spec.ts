import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// What Cloudflare Pages does with a page request (verified against `npx wrangler pages dev build/client`): the build
// emits flat `<path>.html` pages, so the slashless URL answers 200 and the slash form redirects to it; unknown paths get
// the 404 page with a 404 status; public/_headers applies once. scripts/serve-compressed.mjs applies the same rules locally.
const asset = readdirSync("build/client/assets").find((f) => f.endsWith(".js"))!;

test.describe("hosting", () => {
  for (const [page, lang] of [["/fr/projets/services-publics", "fr"], ["/projects/services-publics", "en"], ["/fr", "fr"]] as const) {
    test(`${page} answers at its slashless path with a 200 and no redirect; the slash and .html forms redirect to it (I1)`, async ({ request }) => {
      const ok = await request.get(page, { maxRedirects: 0 });
      expect(ok.status()).toBe(200);
      const html = await ok.text();
      expect(html).toContain('<link rel="canonical" href="https://');
      expect(html).toContain(`<html lang="${lang}"`);
      for (const form of [`${page}/`, `${page}.html`]) {
        const res = await request.get(form, { maxRedirects: 0 });
        expect([301, 302, 307, 308], form).toContain(res.status());
        expect(new URL(res.headers().location, "http://x").pathname, form).toBe(page);
      }
    });
  }

  test("an unknown path gets its language's 404 page with a 404 status: the nearest 404.html", async ({ request }) => {
    for (const path of ["/fr/nope", "/fr/projets/no-such-project", "/fr/projets/services-publics/nope"]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(404);
      const html = await res.text();
      expect(html, path).toContain("Page introuvable");
      expect(html, path).toContain('<html lang="fr"');
    }
    for (const path of ["/no-such-page", "/work/services-publics", "/projects/no-such-project", "/projects/services-publics/nope"]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status(), path).toBe(404);
      const html = await res.text();
      expect(html, path).toContain("Page not found");
      expect(html, path).toContain('<html lang="en"');
    }
  });

  for (const path of ["/", "/fr", "/fr/projets/services-publics", "/projects/services-publics", "/no-such-page", "/fr/nope"]) {
    test(`security headers on ${path} (I4)`, async ({ request }) => {
      const h = (await request.get(path, { maxRedirects: 0 })).headers();
      expect(h["x-content-type-options"]).toBe("nosniff");
      expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(h["x-frame-options"]).toBe("DENY");
      expect(h["content-security-policy"]).toBe("frame-ancestors 'none'");
      expect(h["permissions-policy"]).toContain("camera=()");
    });
  }

  test("fingerprinted assets are cached as immutable, and carry the security headers too", async ({ request }) => {
    const h = (await request.get(`/assets/${asset}`, { maxRedirects: 0 })).headers();
    expect(h["cache-control"]).toBe("public, max-age=31536000, immutable");
    expect(h["x-content-type-options"]).toBe("nosniff");
  });

  for (const [from, to] of [
    ["/en", "/"],
    ["/en/", "/"],
    ["/en/projects/services-publics", "/projects/services-publics"],
    ["/en/projects/services-publics/", "/projects/services-publics"],
    ["/projets/services-publics", "/fr/projets/services-publics"],
    ["/projets/services-publics/", "/fr/projets/services-publics"],
  ]) {
    test(`the old address ${from} moves for good to ${to}, which answers 200`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status()).toBe(301);
      expect(new URL(res.headers().location, "http://x").pathname).toBe(to);
      expect((await request.get(to, { maxRedirects: 0 })).status()).toBe(200);
    });
  }

  test("an old link that names a project keeps it: /en#slug opens the galaxy on it", async ({ page }) => {
    await page.goto("/en#conformite-bancaire");
    await expect(page).toHaveURL(/\/#conformite-bancaire$/);
    await expect(page.locator("#title")).toHaveText("Banking compliance");
  });

  test("the host's own files are not served", async ({ request }) => {
    for (const file of ["/_headers", "/_redirects"]) {
      expect((await request.get(file, { maxRedirects: 0 })).status(), file).toBe(404);
    }
  });
});
