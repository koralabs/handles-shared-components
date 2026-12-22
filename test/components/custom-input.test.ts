import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CustomInputModule from "../../src/components/CustomInput/index.tsx";

const CustomInput = typeof CustomInputModule === "function" ? CustomInputModule :
  (CustomInputModule as unknown as { default: typeof CustomInputModule }).default;

const render = (props: React.ComponentProps<typeof CustomInput>): string =>
  renderToStaticMarkup(React.createElement(CustomInput, props));

test("a standalone field renders its native form name before any edits", () => {
  const html = render({ name: "caption" });
  assert.match(html, /name="caption"/);
  assert.match(html, /value=""/);
});

test("a controlled field can render an explicitly empty value", () => {
  const html = render({ name: "caption", value: "", readOnly: true });
  assert.match(html, /name="caption"/);
  assert.match(html, /value=""/);
});

test("registration owns the input name and initial value when provided", () => {
  const html = render({
    name: "caption",
    value: "not registered",
    registerOptions: { required: true },
    register: (name: string, options: unknown) => {
      assert.equal(name, "caption");
      assert.deepEqual(options, { required: true });
      return { name: `registered-${name}`, defaultValue: "from form" };
    },
  });
  assert.match(html, /name="registered-caption"/);
  assert.match(html, /value="from form"/);
  assert.doesNotMatch(html, /not registered/);
});
