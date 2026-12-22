import type { ObsidianPluginVitestConfigContext } from '@mnaoumov/obsidian-dev-toolkit/test-runners/vitest-config';
import type { TestProjectConfiguration } from 'vitest/config';

import { defineObsidianPluginVitestConfig } from '@mnaoumov/obsidian-dev-toolkit/test-runners/vitest-config';
import { fileURLToPath } from 'node:url';

/**
 * The desktop, Android and performance projects' global setup: the harness's own, plus the integration-test
 * harness plugin.
 */
const GLOBAL_SETUP_FILE = './scripts/vitest-global-setup.ts';

/**
 * Holds each desktop and performance suite until Obsidian's window draws, which it may not for seconds on a fresh machine.
 */
const FIRST_FRAME_SETUP_FILE = './scripts/vitest-wait-for-first-frame.ts';

/**
 * The demo-vault button suite. It drives a real desktop Obsidian like the desktop project, but opens a
 * copy of the in-repo `demo-vault/` rather than an empty vault — hence its own `globalSetup` — and needs
 * its own file suffix so the desktop project does not also collect it and open it against a vault with no
 * notes in it.
 */
const DEMO_VAULT_TEST_FILES = 'src/**/*.demo-vault.integration.test.ts';

/**
 * One `it` per note runs every button in that note, and each button re-opens the note, walks the preview
 * to find itself and then waits for a result. A note with several buttons blows past the desktop
 * project's 30s default — which fails the whole note with a bare vitest timeout instead of naming the
 * button that actually misbehaved.
 */
const DEMO_VAULT_TIMEOUT_IN_MILLISECONDS = 600_000;

/**
 * The screenshot-capture suites that write `images/screenshots/screenshot-*.png`.
 *
 * Named `*.desktop-capture.` / `*.android-capture.` rather than `*.desktop.` / `*.android.` so they match NONE of
 * the standard project globs. That keeps them out of `npm run test:integration` entirely: capturing is an
 * explicit operation (`npm run capture:screenshots`), and folding it into the standard projects would rewrite
 * the PNGs on every run.
 */
const DESKTOP_CAPTURE_TEST_FILES = 'src/screenshots.desktop-capture.integration.test.ts';
const ANDROID_CAPTURE_TEST_FILES = 'src/**/*.android-capture.integration.test.ts';

/**
 * The README's demo films, which write PNG frames into `demo-films/` for `encode-demo-films`
 * (`npm run capture:films`).
 *
 * They share the `*.desktop-capture.` suffix with the desktop listing shots, so each of the two desktop capture
 * projects names its files: refreshing the screenshots must not re-record a film, and the other way round.
 */
const FILMS_CAPTURE_DESKTOP_TEST_FILES = 'src/captures/*.desktop-capture.integration.test.ts';

/**
 * A film is one test of several frames, each behind several round trips and a render settle, which is more than
 * the desktop project's default budget for a single test.
 */
const FILMS_CAPTURE_TIMEOUT_IN_MILLISECONDS = 300_000;

/**
 * The capture projects' global setup, which opens a copy of the demo vault rather than an empty one.
 */
const SCREENSHOTS_GLOBAL_SETUP_FILE = './scripts/screenshots-global-setup.ts';

/**
 * The capture projects' setup files: that vault seeds the integration-test harness plugin, so every closure's `lib`
 * carries the library, as in the desktop project.
 */
const CAPTURE_SETUP_FILES = [
  'obsidian-integration-testing/vitest-setup',
  '@mnaoumov/obsidian-dev-toolkit/integration-test-setup'
];

/**
 * The AVD the mobile shots are taken on: 900x1600 at density 320, exactly the size the community directory asks
 * for, so the capture needs no crop, no rescale and no letterbox. The shared `obsidian_test` AVD cannot produce
 * it, and resizing that one at runtime recreates the activity and with it the WebView the Appium session is
 * attached to.
 */
const SCREENSHOT_AVD_NAME = 'obsidian_screenshots';

const APPIUM_URL = 'http://localhost:4723';

/**
 * This AVD is cold-booted and rarely used, so Obsidian's first layout on it is far slower than on the shared one,
 * and the 90s default expires while it is still starting up.
 */
const LAYOUT_READY_TIMEOUT_IN_MILLISECONDS = 240_000;

/**
 * Where every `.svelte` / `.vue` import in a unit test's module graph is sent. Compiling a single-file
 * component is the bundler's job, and the plugin that does it is a dependency only of the bundler that
 * was chosen — so a unit test that imports the plugin's own code would otherwise fail on a file vitest
 * cannot transform. Absolute, because a vite alias replacement is resolved from the project root rather
 * than from this file.
 */
const FRAMEWORK_COMPONENT_STUB_PATH = fileURLToPath(new URL('framework-component-stub.ts', import.meta.url));

/**
 * Where every `.wasm` import in a unit test's module graph is sent, for the same reason as the component
 * stub above. Vitest resolves a `.wasm` through vite's own WebAssembly helper, which fetches it from a
 * URL that exists only under a dev server — so a unit test that imports the plugin's own code fails on
 * `Failed to parse URL` before it runs a single assertion.
 */
const WASM_MODULE_STUB_PATH = fileURLToPath(new URL('wasm-module-stub.ts', import.meta.url));

/**
 * Where every stylesheet import in a unit test's module graph is sent. `src/main.ts` imports one for its
 * side effect, and on the `tailwind` styling the file it names is generated by the first build — so a
 * unit test run on a fresh clone would otherwise fail to resolve it.
 */
const STYLESHEET_STUB_PATH = fileURLToPath(new URL('stylesheet-stub.ts', import.meta.url));

export const config = defineObsidianPluginVitestConfig({
  customProjects(context: ObsidianPluginVitestConfigContext): TestProjectConfiguration[] {
    return [
      {
        test: {
          ...context.desktop,
          globalSetup: ['./scripts/demo-vault-global-setup.ts'],
          include: [DEMO_VAULT_TEST_FILES],
          name: 'integration-tests:demo-vault',
          // Without the harness endpoint the desktop project carries: this vault does not seed the harness
          // Plugin, and with the endpoint registered every closure's `lib` throws for want of it.
          setupFiles: ['obsidian-integration-testing/vitest-setup'],
          testTimeout: DEMO_VAULT_TIMEOUT_IN_MILLISECONDS
        }
      },
      {
        test: {
          ...context.desktop,
          globalSetup: [SCREENSHOTS_GLOBAL_SETUP_FILE],
          include: [DESKTOP_CAPTURE_TEST_FILES],
          name: 'capture-screenshots:desktop',
          setupFiles: CAPTURE_SETUP_FILES
        }
      },
      {
        test: {
          ...context.desktop,
          globalSetup: [SCREENSHOTS_GLOBAL_SETUP_FILE],
          include: [FILMS_CAPTURE_DESKTOP_TEST_FILES],
          name: 'capture-films:desktop',
          setupFiles: CAPTURE_SETUP_FILES,
          testTimeout: FILMS_CAPTURE_TIMEOUT_IN_MILLISECONDS
        }
      },
      {
        test: {
          ...context.android,
          environmentOptions: {
            obsidianTransport: {
              appiumUrl: APPIUM_URL,
              avdName: SCREENSHOT_AVD_NAME,
              layoutReadyTimeoutInMilliseconds: LAYOUT_READY_TIMEOUT_IN_MILLISECONDS,
              type: 'obsidian-android-appium'
            }
          },
          globalSetup: [SCREENSHOTS_GLOBAL_SETUP_FILE],
          include: [ANDROID_CAPTURE_TEST_FILES],
          name: 'capture-screenshots:android',
          setupFiles: CAPTURE_SETUP_FILES
        }
      }
    ];
  },
  // `^.+` is load-bearing, not decoration: a vite alias built from a RegExp replaces only the part the
  // Pattern MATCHED, so `/\.svelte$/` rewrites the extension and leaves the rest of the specifier glued
  // To the front of the stub path. The pattern has to cover the whole id.
  editContext(context: ObsidianPluginVitestConfigContext): void {
    // Every vault these projects open seeds the integration-test harness plugin, and the per-worker endpoint
    // Is what merges its library into every closure's `lib`.
    for (const project of [context.android, context.desktop, context.desktopPerformance]) {
      project.globalSetup = [GLOBAL_SETUP_FILE];
      project.setupFiles = [
        'obsidian-integration-testing/vitest-setup',
        '@mnaoumov/obsidian-dev-toolkit/integration-test-setup',
        ...(project === context.android ? [] : [FIRST_FRAME_SETUP_FILE])
      ];
    }

    context.unitTests.alias = [
      { find: /^.+\.(?:svelte|vue)$/u, replacement: FRAMEWORK_COMPONENT_STUB_PATH },
      { find: /^.+\.(?:css|scss)$/u, replacement: STYLESHEET_STUB_PATH },
      // Two patterns because two bundlers do not write the import plainly: vite asks for the asset's URL
      // (`./module.wasm?url`) and parcel uses a scheme (`data-url:./module.wasm`).
      { find: /^.+\.wasm(?:\?.*)?$/u, replacement: WASM_MODULE_STUB_PATH },
      { find: /^data-url:.+$/u, replacement: WASM_MODULE_STUB_PATH }
    ];
  }
});
