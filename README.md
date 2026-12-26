# Shared Component Library for Handles

## Storybook integration.
 [Visit Storybook](https://koralabs.github.io/handles-shared-components/)

From the repo root after `npm ci`, run `npm run build-storybook -- --disable-telemetry` and then `node --test test/browser/storybook.e2e.mjs`. Use Playwright 1.58.2 with its matching Chromium installed locally; if Playwright is installed outside this project, set `PLAYWRIGHT_MODULE` to the absolute path to its `playwright/index.mjs`. The journey serves the static build under `/handles-shared-components/` on loopback, blocks external requests, and checks that a shared FilterDropdown preset opens the right story and stays interactive after reload. Run it locally, not in CI.

## Components
### CustomInput
Pass `value` for a controlled input, including `value=""` when the parent wants it to stay empty. Omit `value` for local editing, with or without an `onChange` observer. A `name` participates in native form submission; when `register` is supplied, the registered field props take precedence.

Run the local Chromium journeys with `node --test test/browser/custom-input.e2e.mjs`. Use an existing Playwright installation with Chromium, and set `PLAYWRIGHT_MODULE` to its absolute `playwright/index.mjs` path if it is installed outside this project. These journeys use a local fixture and no external requests.

### SvgHandle
Usage:
```
import { Loader } from "@koralabs/handles-shared-components"

const Component = () => {
    return <Loader />
}
```
