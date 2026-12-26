import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const basePath = "/handles-shared-components/";
const buildDir = resolve("storybook-static");
const mimeTypes = new Map([
  [".css", "text/css"],
  [".html", "text/html"],
  [".js", "text/javascript"],
  [".json", "application/json"],
  [".mjs", "text/javascript"],
  [".svg", "image/svg+xml"],
  [".woff2", "font/woff2"],
]);

async function serveBuild(t) {
  await readFile(resolve(buildDir, "index.html")); // Require a build, not a dev server or fallback page.
  const server = createServer(async (request, response) => {
    try {
      const path = new URL(request.url, "http://127.0.0.1").pathname;
      if (path.startsWith(basePath)) {
        const file = resolve(buildDir, decodeURIComponent(path.slice(basePath.length)) || "index.html");
        if (file.startsWith(buildDir + sep)) {
          const body = await readFile(file);
          response.writeHead(200, { "Content-Type": mimeTypes.get(extname(file)) ?? "application/octet-stream" });
          response.end(body);
          return;
        }
      }
    } catch (error) {
      if (!["ENOENT", "EISDIR"].includes(error.code) && !(error instanceof URIError)) {
        response.writeHead(500).end();
        return;
      }
    }
    response.writeHead(404).end();
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((done) => server.close(done)));
  return `http://127.0.0.1:${server.address().port}`;
}

// Covers the shared manager URL and its canvas, not the component in isolation.
// An absent story or ignored URL args leave the initial “Test 2” button unreachable.
test("a shared FilterDropdown preset reopens the interactive story after reload", { timeout: 30_000 }, async (t) => {
  const origin = await serveBuild(t);
  const modulePath = process.env.PLAYWRIGHT_MODULE;
  const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : "playwright");
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ serviceWorkers: "block" });
    await context.route("**/*", (route) => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.setDefaultTimeout(5_000);
    const link = `${origin}${basePath}?path=/story/example-filterdropdown--primary&args=value:test2`;
    const canvas = page.frameLocator("#storybook-preview-iframe");
    const defaultOption = canvas.getByRole("button", { name: "Test", exact: true });
    const sharedOption = canvas.getByRole("button", { name: "Test 2", exact: true });

    await page.goto(link);
    assert.equal(page.url(), link);
    await sharedOption.waitFor({ state: "visible" });
    await defaultOption.waitFor({ state: "hidden" });

    await sharedOption.click();
    await defaultOption.waitFor({ state: "visible" });
    await defaultOption.click();
    await sharedOption.waitFor({ state: "hidden" });
    await defaultOption.waitFor({ state: "visible" });

    // A canvas edit is temporary; reloading the shared URL restores the preset, not the story default or the edit.
    await page.reload();
    assert.equal(page.url(), link);
    await sharedOption.waitFor({ state: "visible" });
    await defaultOption.waitFor({ state: "hidden" });
    await sharedOption.click();
    await defaultOption.waitFor({ state: "visible" });
  } finally {
    await browser.close();
  }
});
