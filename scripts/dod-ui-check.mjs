#!/usr/bin/env node
/**
 * dod:ui — Playwright + axe-core UI Definition-of-Done audit for Blueprint Academy.
 *
 * Audits `/` across compact:320x568, mobile:375x667, and desktop:1280x800 using
 * @digitalcanopy/ui/audit (WCAG 2.0/2.1 A/AA + DOM layout guardrails), plus
 * internal control text overflow (`scrollWidth > clientWidth`) and runtime checks.
 *
 * Env / Flags:
 *   --url <url> / SUNSHADE_AUDIT_URL   Optional pre-running base URL
 *   --port <port>                      Local vite preview port (default: 4173)
 *   --skip-build                       Reuse existing dist/ instead of rebuilding before preview
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import {
  runAudit,
  formatAuditReport,
  parseViewports,
} from '@digitalcanopy/ui/audit';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const DEFAULT_VIEWPORTS = 'compact:320x568,mobile:375x667,desktop:1280x800';
const DEFAULT_ROUTES = ['/'];
const DEFAULT_PORT = 4173;

function parseArgs(argv, env = process.env) {
  let url = env.SUNSHADE_AUDIT_URL || '';
  let port = env.SUNSHADE_AUDIT_PORT ? Number(env.SUNSHADE_AUDIT_PORT) : DEFAULT_PORT;
  let viewportsRaw = env.SUNSHADE_AUDIT_VIEWPORTS || DEFAULT_VIEWPORTS;
  let routesRaw = env.SUNSHADE_AUDIT_ROUTES || DEFAULT_ROUTES.join(',');
  let skipBuild = env.SUNSHADE_AUDIT_SKIP_BUILD === '1';
  let executablePath = env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--skip-build') skipBuild = true;
    else if (arg.startsWith('--url=')) url = arg.slice('--url='.length);
    else if (arg === '--url' && argv[i + 1]) url = argv[++i];
    else if (arg.startsWith('--port=')) port = Number(arg.slice('--port='.length));
    else if (arg === '--port' && argv[i + 1]) port = Number(argv[++i]);
    else if (arg.startsWith('--viewports=')) viewportsRaw = arg.slice('--viewports='.length);
    else if (arg === '--viewports' && argv[i + 1]) viewportsRaw = argv[++i];
    else if (arg.startsWith('--routes=')) routesRaw = arg.slice('--routes='.length);
    else if (arg === '--routes' && argv[i + 1]) routesRaw = argv[++i];
    else if (arg.startsWith('--executable-path=')) executablePath = arg.slice('--executable-path='.length);
    else if (arg === '--executable-path' && argv[i + 1]) executablePath = argv[++i];
  }

  return {
    url: url ? url.replace(/\/+$/, '') : '',
    port: Number.isFinite(port) && port > 0 ? port : DEFAULT_PORT,
    viewports: parseViewports(viewportsRaw),
    routes: routesRaw
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean)
      .map((r) => (r.startsWith('/') || r.startsWith('http') ? r : `/${r}`)),
    skipBuild,
    executablePath,
  };
}

function runCommand(cmd, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command "${cmd} ${args.join(' ')}" exited with code ${code}`));
    });
  });
}

async function waitForPreview(baseUrl, child, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Vite preview exited prematurely with code ${child.exitCode}`);
    }
    try {
      const res = await fetch(baseUrl);
      if (res.status < 500) return;
    } catch {
      // Server booting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for Vite preview server at ${baseUrl}`);
}

async function launchBrowser(executablePath) {
  if (executablePath) {
    return chromium.launch({ headless: true, executablePath });
  }
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ headless: true, channel });
      } catch {
        // try next channel
      }
    }
    throw err;
  }
}

async function runInternalControlOverflowChecks(baseUrl, routes, viewports, executablePath) {
  const browser = await launchBrowser(executablePath);
  const failures = [];

  try {
    for (const vp of viewports) {
      const isMobile = vp.width < 768;
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile,
        hasTouch: isMobile,
      });
      const page = await context.newPage();

      try {
        for (const route of routes) {
          const pageErrors = [];
          const errorListener = (err) => pageErrors.push(err?.message || String(err));
          page.on('pageerror', errorListener);

          const targetUrl = /^https?:\/\//.test(route)
            ? route
            : `${baseUrl}${route.startsWith('/') ? route : `/${route}`}`;
          await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
          await page.waitForSelector('h1', { timeout: 10000 });

          const checkResult = await page.evaluate(() => {
            const overflowControls = [];
            const controls = Array.from(document.querySelectorAll('button, a, [role="button"]'));
            for (const el of controls) {
              const style = window.getComputedStyle(el);
              const rect = el.getBoundingClientRect();
              if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0) {
                continue;
              }
              if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
                const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40);
                overflowControls.push(
                  `${el.tagName.toLowerCase()}[${label}] scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`
                );
              }
            }
            const bodyText = document.body?.innerText || '';
            return {
              overflowControls,
              hasHeadline: bodyText.includes('Keep what you learn.'),
              hasFooter: bodyText.includes('SunShade'),
            };
          });

          page.off('pageerror', errorListener);

          if (pageErrors.length > 0) {
            failures.push(`${route} [${vp.name}:${vp.width}x${vp.height}] pageerror: ${pageErrors.join('; ')}`);
          }
          if (!checkResult.hasHeadline) {
            failures.push(`${route} [${vp.name}:${vp.width}x${vp.height}] missing expected hero headline`);
          }
          if (!checkResult.hasFooter) {
            failures.push(`${route} [${vp.name}:${vp.width}x${vp.height}] missing SiteFooter content`);
          }
          for (const msg of checkResult.overflowControls) {
            failures.push(`${route} [${vp.name}:${vp.width}x${vp.height}] internal control overflow: ${msg}`);
          }
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  return failures;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  let targetUrl = options.url;
  let serverProcess = null;

  try {
    if (!targetUrl) {
      const distIndex = path.join(REPO_ROOT, 'dist', 'index.html');
      if (!options.skipBuild) {
        console.log('[dod:ui] Building bundle for local preview audit...');
        await runCommand('npm', ['run', 'build'], REPO_ROOT);
      } else if (!fs.existsSync(distIndex)) {
        throw new Error('dist/index.html does not exist and --skip-build was set. Run `npm run build` first.');
      }

      const viteBin = path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
      targetUrl = `http://127.0.0.1:${options.port}`;
      console.log(`[dod:ui] Starting Vite preview server at ${targetUrl}...`);
      serverProcess = spawn(
        process.execPath,
        [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(options.port), '--strictPort'],
        { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
      );

      let stderrTail = '';
      serverProcess.stderr?.on('data', (chunk) => {
        stderrTail = (stderrTail + chunk.toString()).slice(-2000);
      });

      try {
        await waitForPreview(targetUrl, serverProcess);
      } catch (err) {
        if (stderrTail) console.error(`[dod:ui] Vite preview stderr:\n${stderrTail}`);
        throw err;
      }
    }

    const report = await runAudit({
      url: targetUrl,
      routes: options.routes,
      viewports: options.viewports,
      timeoutMs: 15000,
      executablePath: options.executablePath,
    });

    console.log(formatAuditReport(report));

    const extraFailures = await runInternalControlOverflowChecks(
      targetUrl,
      options.routes,
      options.viewports,
      options.executablePath
    );

    if (extraFailures.length > 0) {
      console.error('[dod:ui] Control overflow / runtime violations:');
      for (const f of extraFailures) {
        console.error(`  - ${f}`);
      }
    } else {
      console.log('[dod:ui] Internal control overflow and runtime checks passed across all viewports.');
    }

    if (!report.passed || extraFailures.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (serverProcess && serverProcess.exitCode === null) {
      serverProcess.kill('SIGTERM');
    }
  }
}

main().catch((err) => {
  console.error(`[dod:ui] Fatal error: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
