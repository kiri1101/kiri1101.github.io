import { NotFound } from "~/components/NotFound";

/** `/fr/404`: the French 404 page as a prerendered route, which the build writes as `fr/404.html` (react-router.config.ts). */
export default function FrenchNotFound() {
  return <NotFound />;
}
