/**
 * @file
 *
 * Holds each desktop suite until Obsidian's window draws a frame. The first launch on a fresh machine,
 * which every CI run is, can go seconds without one while Chromium's compositor starts, and Obsidian renders Reading
 * view only in `requestAnimationFrame`. A suite that starts in that gap spends its own timeouts on it and fails.
 */

import { evalInObsidian } from 'obsidian-integration-testing';
import { beforeAll } from 'vitest';

/**
 * Below the 30 s one `evalInObsidian` call may take, so a window that never draws is reported by the message below.
 * The longest gap measured on a GitHub runner was 6.8 s.
 */
const FIRST_FRAME_TIMEOUT_IN_MILLISECONDS = 25_000;

beforeAll(async () => {
  await evalInObsidian({
    async callback({ lib: { waitUntil }, timeoutInMilliseconds }) {
      let hasDrawnFrame = false;
      requestAnimationFrame(() => {
        hasDrawnFrame = true;
      });
      await waitUntil({
        message: 'Obsidian\'s window to draw its first frame',
        predicate: () => hasDrawnFrame,
        timeoutInMilliseconds
      });
    },
    input: { timeoutInMilliseconds: FIRST_FRAME_TIMEOUT_IN_MILLISECONDS }
  });
});
