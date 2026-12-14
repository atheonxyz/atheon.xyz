import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

// Render the same React tree that the browser hydrates, including CSS module names.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
try {
  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const shell = await readFile("dist/index.html", "utf8");
  const marker = '<div id="root"></div>';
  if (!shell.includes(marker))
    throw new Error("Missing root in the built HTML");
  const html = renderToString(createElement(App));
  const home = shell.replace(marker, () => '<div id="root">' + html + "</div>");
  await writeFile("dist/index.html", home);

  // LinkedIn Featured cards resolve to the canonical page and discard fragments.
  // Share the same interactive page with its own social URL, outside the search index.
  const casePage = home
    .replace('<link rel="canonical" href="https://atheon.xyz/"', '<meta name="robots" content="noindex, follow" />\n    <link rel="canonical" href="https://atheon.xyz/case"')
    .replace('property="og:url" content="https://atheon.xyz/"', 'property="og:url" content="https://atheon.xyz/case"')
    .replaceAll("Atheon — Test medical AI as cases unfold", "Atheon — When can a model compare two MRI scans?");
  await writeFile("dist/case.html", casePage);
} finally {
  await vite.close();
}
