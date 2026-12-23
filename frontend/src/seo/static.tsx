import { renderToString } from "react-dom/server";
import { PublicShell } from "./Guide";
import type { Page } from "./pages";
export { guides, href, routes, site, route, page, code } from "./pages";
export { updateHead } from "./head";
export function render(p: Page) {
  return renderToString(<PublicShell p={p} />);
}
