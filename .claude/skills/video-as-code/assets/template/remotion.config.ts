import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

// Reuse a browser that is already on the machine when there is one, so the
// first render does not need to download Chrome Headless Shell (which fails
// behind restrictive networks). Override with REMOTION_BROWSER=/path/to/chrome.
const candidates = [
  process.env.REMOTION_BROWSER,
  ...globShells('/opt/pw-browsers'),
  ...globShells(`${process.env.HOME}/.cache/ms-playwright`),
].filter(Boolean) as string[];

function globShells(root: string): string[] {
  try {
    return fs
      .readdirSync(root)
      .filter((d) => d.startsWith('chromium_headless_shell-'))
      .sort()
      .reverse()
      .flatMap((d) =>
        fs
          .readdirSync(`${root}/${d}`)
          .map((sub) => `${root}/${d}/${sub}/chrome-headless-shell`),
      );
  } catch {
    return [];
  }
}

const browser = candidates.find((p) => fs.existsSync(p));
if (browser) {
  Config.setBrowserExecutable(browser);
}

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
