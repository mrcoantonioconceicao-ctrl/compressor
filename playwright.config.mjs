import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const PREINSTALLED_CANDIDATES = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
  '/ms-playwright/chromium-headless-shell-linux64/chrome-headless-shell',
].filter(Boolean);

const detectedExecutable = PREINSTALLED_CANDIDATES.find((candidate) => {
  try {
    return fs.existsSync(candidate);
  } catch {
    return false;
  }
});

export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.e2e\.mjs/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    headless: true,
    launchOptions: detectedExecutable ? { executablePath: detectedExecutable } : {},
  },
});
