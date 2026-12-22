import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const modulePath = process.env.PLAYWRIGHT_MODULE;
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : "playwright");
let browser;
let bundle;

before(async () => {
  const result = await build({
    entryPoints: [new URL("./custom-input.fixture.tsx", import.meta.url).pathname],
    bundle: true,
    write: false,
  });
  bundle = result.outputFiles[0].text;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); });

async function visit(run) {
  const page = await browser.newPage();
  try {
    await page.route("**/*", (route) => route.abort());
    await page.setContent('<div id="root"></div>');
    await page.addScriptTag({ content: bundle });
    await run(page);
  } finally {
    await page.close();
  }
}

test("parent-held empty value stays empty after an edit reaches the parent", () => visit(async (page) => {
  const field = page.getByRole("textbox", { name: "Controlled caption" });
  await field.fill("accepted change");
  assert.equal(await field.inputValue(), "accepted change");
  await page.getByRole("button", { name: "Hold caption empty" }).click();
  assert.equal(await field.inputValue(), "");
  await field.fill("rejected change");
  assert.equal(await page.getByLabel("Parent received").textContent(), "rejected change");
  assert.equal(await field.inputValue(), "");
}));

test("uncontrolled input keeps local edits and submits them under its name without onChange", () => visit(async (page) => {
  const field = page.getByRole("textbox", { name: "Local note" });
  assert.equal(await field.inputValue(), "");
  await field.fill("local edit");
  await page.getByRole("button", { name: "Read local note" }).click();
  assert.equal(await page.getByLabel("Local form value").textContent(), "local edit");
  assert.equal(await field.inputValue(), "local edit");
}));

test("removing an optional value retains the previous caption and enables local editing", () => visit(async (page) => {
  const field = page.getByRole("textbox", { name: "Controlled caption" });
  await field.fill("last parent value");
  await page.getByRole("button", { name: "Edit caption locally" }).click();
  assert.equal(await field.inputValue(), "last parent value");
  await field.fill("new local caption");
  assert.equal(await page.getByLabel("Parent received").textContent(), "new local caption");
  assert.equal(await field.inputValue(), "new local caption");
}));

test("an onChange observer sees local edits without owning the input value", () => visit(async (page) => {
  const field = page.getByRole("textbox", { name: "Observed local search" });
  await field.fill("handle search");
  assert.equal(await page.getByLabel("Search observed").textContent(), "handle search");
  assert.equal(await field.inputValue(), "handle search");
}));
