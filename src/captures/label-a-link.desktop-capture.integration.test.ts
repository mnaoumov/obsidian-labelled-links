/**
 * @file
 *
 * Records the README's hero film: a `child` label typed onto a link in Alice's note, picked from the label
 * suggest, the badge and the relations pane picking it up, and the link read from Erin's end as `parent`.
 *
 * It writes PNG frames and a manifest into `demo-films/label-a-link/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step puts
 * Alice's text back, opens her in a fresh tab and closes the others, since a tab that showed Erin keeps a lit
 * back arrow. `encode-demo-films --loop=fail` refuses the film otherwise.
 *
 * **The label is typed with trusted keys**, which is what makes this suite desktop-only: the film shows the
 * label suggest reacting to typing. The link itself is inserted at the caret, as a paste would.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by folder to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

const PLUGIN_ID = 'labelled-links';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'label-a-link';

const ALICE_PATH = 'Materials/01 Relations/Alice.md';
const ERIN_PATH = 'Materials/01 Relations/Erin.md';

const TYPED_KEY = 'chi::';

const LINK_TEXT = '[Erin](<Erin.md>)';

/**
 * The part of Electron's `BrowserWindow` the capture sizes the window with.
 */
interface ElectronBrowserWindow {
  readonly setContentSize: (width: number, height: number) => void;
}

/**
 * Electron's remote module, which reaches the main-process window from the renderer.
 */
interface ElectronRemote {
  readonly getCurrentWindow: () => ElectronBrowserWindow;
}

/**
 * The desktop renderer's window, which can load Electron's remote module.
 */
interface ElectronWindow extends Window {
  readonly require: (id: '@electron/remote') => ElectronRemote;
}

/**
 * Alice's note as the film starts and ends: her demo-vault text, with an empty last line for the caret.
 */
let aliceContent = '';

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });
  aliceContent = await evalInObsidian({
    async callback({ alicePath, app, heightInPixels, lib, widthInPixels }): Promise<string> {
      const { waitUntil } = lib;

      /*
       * The capture pins its viewport only for the length of the frame, so a window of any other size lays the note
       * out twice: once when it is staged and again when it is shot, and the suggest would float away from its caret.
       */
      const RESIZE_SETTLE_DELAY_IN_MILLISECONDS = 500;
      const browserWindow = (activeWindow as ElectronWindow).require('@electron/remote').getCurrentWindow();

      // The window's viewport and its content size differ by a border, which the second call takes off.
      browserWindow.setContentSize(widthInPixels, heightInPixels);
      await sleep(RESIZE_SETTLE_DELAY_IN_MILLISECONDS);
      browserWindow.setContentSize(
        2 * widthInPixels - activeWindow.innerWidth,
        2 * heightInPixels - activeWindow.innerHeight
      );
      await waitUntil({
        message: 'the window to take the frame size',
        predicate: () => activeWindow.innerWidth === widthInPixels && activeWindow.innerHeight === heightInPixels
      });

      /*
       * Each note opens with its own `# H1`, so the inline title would print every name twice. Set through the harness
       * rather than `vault.setConfig`, so a late `vault.reloadConfig` cannot undo it before the shots.
       */
      await lib.useVaultConfig({ values: { showInlineTitle: false } });
      app.updateInlineTitleDisplay();
      // The note and the pane are the subject, so the file explorer gives the frame to them.
      app.workspace.leftSplit.collapse();

      const alice = app.vault.getFileByPath(alicePath);
      if (!alice) {
        throw new Error(`${alicePath} is not in the vault`);
      }

      const text = await app.vault.read(alice);
      return `${text.trimEnd()}\n\n`;
    },
    input: { alicePath: ALICE_PATH, heightInPixels: HEIGHT_IN_PIXELS, widthInPixels: WIDTH_IN_PIXELS },
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('label-a-link - a labelled link read from both ends', async () => {
    await resetAlice();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'Alice\'s note, with her relations beside it', hold: 1.5 });

    expect(await typeKey()).toStrictEqual(['child']);
    await film.shot(await shoot(), { caption: 'Type a field key: the registry offers child', hold: 1.5 });

    await pickLabel();
    await film.shot(await shoot(), { caption: 'Enter writes the label', hold: 1 });

    await insertLink();
    await film.shot(await shoot(), { caption: 'Link a note: the badge and the pane show the label', hold: 2 });

    expect(await openErin()).toMatch(/parent.*Alice/su);
    await film.shot(await shoot(), { caption: 'From Erin\'s end, Alice is listed as her parent', hold: 2.5 });

    await resetAlice();
    await film.shot(await shoot(), { caption: 'Alice\'s note, with her relations beside it', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(6);
  });
});

/**
 * Inserts the link to Erin after the label, as a paste would, moves the caret to a fresh line so Live Preview
 * renders the link, and waits for its badge and for the pane to list Erin.
 */
async function insertLink(): Promise<void> {
  await evalInObsidian({
    async callback({ app, lib, linkText }): Promise<void> {
      const { waitUntil } = lib;
      const SETTLE_DELAY_IN_MILLISECONDS = 900;
      // The metadata cache reads an edit only after the editor saves it.
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
      const editor = app.workspace.activeEditor?.editor;
      if (!editor) {
        throw new Error('Alice has no editor.');
      }

      editor.replaceSelection(`${linkText}\n`);

      await waitUntil({
        message: 'the child badge and Erin in the pane',
        predicate: () => {
          const badges = [...activeDocument.querySelectorAll(':scope .workspace-leaf.mod-active .cm-content .labelled-links-badge')]
            .map((el) => el.textContent);
          return badges.includes('child') && [...activeDocument.querySelectorAll(':scope .labelled-links-relations-view .labelled-links-relation-link')].map((el) => el.textContent).includes('Erin');
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
    },
    input: { linkText: LINK_TEXT },
    vaultPath: vaultPath()
  });
}

/**
 * Opens Erin in the same tab and waits for the pane to follow her.
 *
 * @returns The pane's text.
 */
async function openErin(): Promise<string> {
  return await evalInObsidian({
    async callback({ app, erinPath, lib }): Promise<string> {
      const { waitUntil } = lib;
      const SETTLE_DELAY_IN_MILLISECONDS = 1000;
      // The metadata cache reads an edit only after the editor saves it.
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
      const erin = app.vault.getFileByPath(erinPath);
      if (!erin) {
        throw new Error(`${erinPath} is not in the vault`);
      }

      await app.workspace.getLeaf(false).openFile(erin, { active: true, state: { mode: 'source' } });

      function readPane(): string {
        return activeDocument.querySelector(':scope .labelled-links-relations-view')?.textContent ?? '';
      }

      function readTitle(): string {
        return activeDocument.querySelector(':scope .labelled-links-relations-view .labelled-links-relations-title')?.textContent ?? '';
      }

      await waitUntil({
        message: 'the pane to show Erin\'s relations',
        predicate: () => readTitle() === 'Erin' && readPane().includes('Alice'),
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
      return readPane();
    },
    input: { erinPath: ERIN_PATH },
    vaultPath: vaultPath()
  });
}

/**
 * Picks the highlighted label with a trusted `Enter`, and waits until the field key is written.
 */
async function pickLabel(): Promise<void> {
  await evalInObsidian({
    async callback({ app, lib }): Promise<void> {
      const { pressKey, waitUntil } = lib;
      const SETTLE_DELAY_IN_MILLISECONDS = 900;
      await pressKey({ key: 'Enter' });
      await waitUntil({
        message: 'the picked label in the note',
        predicate: () =>
          (app.workspace.activeEditor?.editor?.getValue() ?? '').endsWith('child:: ')
          && activeDocument.querySelector('.suggestion-container') === null
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
    },
    vaultPath: vaultPath()
  });
}

/**
 * Puts Alice's text back, opens her in a fresh tab with the relations pane, closes every other tab, and parks
 * the caret on her empty last line.
 */
async function resetAlice(): Promise<void> {
  await evalInObsidian({
    async callback({ alicePath, aliceText, app, lib, pluginId }): Promise<void> {
      const { waitUntil } = lib;
      const SETTLE_DELAY_IN_MILLISECONDS = 1200;
      // The metadata cache reads an edit only after the editor saves it.
      const WAIT_TIMEOUT_IN_MILLISECONDS = 20_000;
      const alice = app.vault.getFileByPath(alicePath);
      if (!alice) {
        throw new Error(`${alicePath} is not in the vault`);
      }

      for (const containerEl of activeDocument.querySelectorAll('.suggestion-container')) {
        containerEl.detach();
      }

      if (await app.vault.read(alice) !== aliceText) {
        await app.vault.modify(alice, aliceText);
      }

      const oldLeaves = app.workspace.getLeavesOfType('markdown');
      const leaf = app.workspace.getLeaf('tab');
      await leaf.openFile(alice, { active: true, state: { mode: 'source', source: false } });
      for (const oldLeaf of oldLeaves) {
        oldLeaf.detach();
      }

      app.commands.executeCommandById(`${pluginId}:open-relations-pane`);
      // The command reveals the pane, which makes it the active leaf. The note stays the one the pane follows.
      app.workspace.setActiveLeaf(leaf, { focus: true });

      const editor = app.workspace.activeEditor?.editor;
      if (!editor) {
        throw new Error('Alice has no editor.');
      }

      editor.setCursor({ ch: 0, line: editor.lastLine() });
      editor.focus();

      await waitUntil({
        message: 'Alice\'s relations in the pane, without Erin',
        predicate: () => {
          const snippetEls = [...activeDocument.querySelectorAll(':scope .labelled-links-relations-view .labelled-links-relation-snippet')];
          const paneTitle = activeDocument.querySelector(':scope .labelled-links-relations-view .labelled-links-relations-title')?.textContent ?? '';
          return paneTitle === 'Alice' && ![...activeDocument.querySelectorAll(':scope .labelled-links-relations-view .labelled-links-relation-link')].map((el) => el.textContent).includes('Erin')
            && snippetEls.every((snippetEl) => snippetEl.textContent !== '')
            && activeDocument.querySelector(':scope .workspace-leaf.mod-active .cm-content .labelled-links-badge') !== null;
        },
        timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
    },
    input: { alicePath: ALICE_PATH, aliceText: aliceContent, pluginId: PLUGIN_ID },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

/**
 * Types the field key with trusted keys, and waits for the label suggest.
 *
 * @returns The labels the suggest offers.
 */
async function typeKey(): Promise<string[]> {
  return await evalInObsidian({
    async callback({ app, lib, typedKey }): Promise<string[]> {
      const { typeIntoEditor, waitUntil } = lib;
      const SETTLE_DELAY_IN_MILLISECONDS = 900;
      const editor = app.workspace.activeEditor?.editor;
      if (!editor) {
        throw new Error('Alice has no editor.');
      }

      await typeIntoEditor({ editor, text: typedKey });
      let offered: string[] = [];
      await waitUntil({
        message: 'the label suggest',
        predicate: () => {
          offered = [...activeDocument.querySelectorAll(':scope .suggestion-container .suggestion-title')].map((el) => el.textContent);
          return offered.length > 0;
        }
      });
      await sleep(SETTLE_DELAY_IN_MILLISECONDS);
      return offered;
    },
    input: { typedKey: TYPED_KEY },
    vaultPath: vaultPath()
  });
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
