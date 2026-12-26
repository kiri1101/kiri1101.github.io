import { describe, expect, test } from "vitest";
import { localeOfPath, pathInLocale, projectPath, resolve } from "./locale";
import { ui } from "./strings";

describe("paths", () => {
  test("the locale comes from the path", () => {
    for (const p of ["/", "/projects/x", "/zzz", "/en"]) expect(localeOfPath(p)).toBe("en");
    for (const p of ["/fr", "/fr/", "/fr/projets/x", "/fr/nope"]) expect(localeOfPath(p)).toBe("fr");
    expect(localeOfPath("/fr.data")).toBe("fr"); // the French home's loader data
    expect(localeOfPath("/_.data")).toBe("en");
    expect(localeOfPath("/france")).toBe("en"); // not a prefix match
  });
  test("the switch maps a page to the same page in the other language", () => {
    expect(pathInLocale("/", "fr")).toBe("/fr");
    expect(pathInLocale("/fr", "en")).toBe("/");
    expect(pathInLocale("/projects/a-b", "fr")).toBe("/fr/projets/a-b");
    expect(pathInLocale("/fr/projets/a-b/", "en")).toBe("/projects/a-b");
    expect(pathInLocale("/fr/nope", "en")).toBe("/");
    expect(projectPath("fr", "a")).toBe("/fr/projets/a");
  });
  test("resolve picks a side of every pair, deeply", () => {
    const v = { a: { fr: "x", en: "y" }, b: [{ fr: 1, en: 2 }], c: "same", f: () => 1 };
    expect(resolve(v, "fr")).toMatchObject({ a: "x", b: [1], c: "same" });
    expect(resolve(v, "en")).toMatchObject({ a: "y", b: [2] });
  });
});

/** Dictionary keys (dot paths), to check both languages define the same ones. */
function keys(o: object, prefix = ""): string[] {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
}
test("both dictionaries have exactly the same keys", () => {
  expect(keys(ui.en).sort()).toEqual(keys(ui.fr).sort());
});
