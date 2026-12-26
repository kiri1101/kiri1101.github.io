import { type RouteConfig, index, route } from "@react-router/dev/routes";

// One route module per page kind, mounted once per language: the module reads its language from the path
// (i18n/locale.ts). English lives at the root, French under /fr. `fr/404` is the French 404 page, which the build
// writes as `fr/404.html`: Cloudflare Pages serves the nearest 404.html, so `/fr/*` gets it and the rest gets the root one.
export default [
  index("routes/_index.tsx"),
  route("fr", "routes/_index.tsx", { id: "routes/_index.fr" }),
  route("projects/:slug", "routes/case-study.tsx"),
  route("fr/projets/:slug", "routes/case-study.tsx", { id: "routes/case-study.fr" }),
  route("fr/404", "routes/not-found.tsx"),
] satisfies RouteConfig;
