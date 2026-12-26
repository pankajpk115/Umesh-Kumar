// Prints resume/resume.html to the PDF that visitors download, with Chrome.
// Run it with `npm run resume`. Set CHROME if Chrome is installed somewhere else.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((path) => path && existsSync(path));
if (!chrome) throw new Error('Chrome was not found. Set CHROME to its full path.');

const out = process.argv[2] || join(root, 'public/assets/Umesh_Resume.pdf');
const profile = mkdtempSync(join(tmpdir(), 'resume-'));
try {
  execFileSync(chrome, [
    '--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--no-pdf-header-footer',
    '--virtual-time-budget=5000', `--print-to-pdf=${out}`, pathToFileURL(join(root, 'resume/resume.html')).href,
  ], { stdio: 'ignore', timeout: 60000 });
  console.log(`Wrote ${out}`);
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
