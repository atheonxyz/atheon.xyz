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
  await writeFile(
    "dist/index.html",
    shell.replace(marker, () => '<div id="root">' + html + "</div>"),
  );
} finally {
  await vite.close();
}
