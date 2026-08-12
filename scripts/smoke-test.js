import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const target = process.argv[2];

if (!['prototype', 'production'].includes(target)) {
  throw new Error('Expected smoke target: prototype or production');
}

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      ...env
    }
  });

  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed`);
  }
}

function contentType(filePath) {
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filePath.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.svg')) return 'image/svg+xml';
  if (filePath.endsWith('.png')) return 'image/png';
  return 'application/octet-stream';
}

function startStaticServer(directory, port) {
  const server = http.createServer((req, res) => {
    const requested = req.url === '/' ? '/index.html' : req.url;
    const cleanPath = requested.split('?')[0];
    const candidate = path.resolve(directory, `.${cleanPath}`);

    if (!candidate.startsWith(path.resolve(directory))) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(candidate, (error, data) => {
      if (error) {
        fs.readFile(path.join(directory, 'index.html'), (fallbackError, fallback) => {
          if (fallbackError) {
            res.writeHead(404);
            res.end('Not found');
            return;
          }

          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(fallback);
        });
        return;
      }

      res.writeHead(200, { 'Content-Type': contentType(candidate) });
      res.end(data);
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(body));
}

function startMockApiServer(port) {
  const category = {
    id: 'cat-smoke-opaque-A1',
    name: 'Personal',
    createdAt: '2026-07-20T12:00:00.000Z',
    updatedAt: '2026-07-20T12:00:00.000Z'
  };

  const box = {
    id: 'box-smoke-1',
    name: 'Smoke Test Box',
    categoryId: category.id,
    type: 'person',
    displayStyle: 'name',
    isSample: false,
    archivedAt: null,
    deletedAt: null,
    createdAt: '2026-07-20T12:00:00.000Z',
    updatedAt: '2026-07-20T12:00:00.000Z'
  };

  const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
      json(res, 204, {});
      return;
    }

    const url = new URL(req.url, `http://127.0.0.1:${port}`);

    if (url.pathname === '/v1/auth/eligibility') {
      json(res, 200, {
        userId: 'user-123',
        termsAccepted: true,
        ageConfirmed: true,
        complianceUpdatedAt: '2026-07-20T12:00:00.000Z',
        privacyLockRequired: false
      });
      return;
    }

    if (url.pathname === '/v1/entitlements/me') {
      json(res, 200, {
        entitlement: {
          tier: 'paid',
          isPremium: true
        }
      });
      return;
    }

    if (url.pathname === '/v1/areas') {
      json(res, 200, [category]);
      return;
    }

    if (url.pathname === '/v1/boxes') {
      json(res, 200, { boxes: [] });
      return;
    }

    if (url.pathname === '/v1/notes') {
      json(res, 200, { notes: [] });
      return;
    }

    if (url.pathname === '/v1/people') {
      json(res, 200, { people: [] });
      return;
    }

    if (url.pathname === '/v1/receipts') {
      json(res, 200, []);
      return;
    }

    if (url.pathname === '/v1/add-mores') {
      json(res, 200, { addMores: [] });
      return;
    }

    json(res, 404, {
      error: {
        code: 'NOT_FOUND',
        message: `Unhandled smoke route: ${url.pathname}`
      }
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function main() {
  const appPort = target === 'prototype' ? 43120 : 43121;
  const apiPort = 43111;

  run('npm', ['run', target === 'prototype' ? 'build:prototype' : 'build:production']);

  let staticServer;
  let apiServer;
  let browser;

  try {
    if (target === 'production') {
      apiServer = await startMockApiServer(apiPort);
    }

    staticServer = await startStaticServer(path.resolve('dist'), appPort);
    browser = await chromium.launch({
      headless: true
    });

    const context =
      await browser.newContext();

    await context.addInitScript(() => {
      localStorage.setItem(
        'nb_onboarding_intro_completed',
        'true'
      );

      localStorage.setItem(
        'nb_access_token',
        'smoke-access-token'
      );

      localStorage.setItem(
        'nb_refresh_token',
        'smoke-refresh-token'
      );

      localStorage.setItem(
        'nb_selected_setup_path',
        'real'
      );
    });

    const page = await context.newPage();
    const failures = [];
    let expectedBootstrapFailure = false;

    page.on('pageerror', error => {
      failures.push(
        `pageerror: ${error.message}`
      );
    });

    page.on('console', message => {
      if (message.type() !== 'error') {
        return;
      }

      const text = message.text();

      if (
        expectedBootstrapFailure &&
        (
          text.includes('Bootstrap sequence failed') ||
          text.includes('Failed to load resource') ||
          text.includes('ERR_CONNECTION_REFUSED') ||
          text.includes('fetch')
        )
      ) {
        return;
      }

      failures.push(
        `console.error: ${text}`
      );
    });

    await page.goto(`http://127.0.0.1:${appPort}`, {
      waitUntil: 'networkidle'
    });

    await page.waitForFunction(() => {
      const root = document.getElementById('root');
      return Boolean(root && root.childElementCount > 0);
    });

    if (target === 'prototype') {
      await page.locator('[data-testid="notebox-app-shell"]').waitFor({
        state: 'visible'
      });
    } else {
      await page.getByText(
        'Name your first Box',
        { exact: true }
      ).waitFor({
        state: 'visible'
      });

      expectedBootstrapFailure = true;

      await new Promise(resolve =>
        apiServer.close(resolve)
      );

      apiServer = undefined;

      await page.reload({
        waitUntil: 'networkidle'
      });

      await page.locator(
        '#backend-unavailable-screen'
      ).waitFor({
        state: 'visible'
      });

      expectedBootstrapFailure = false;

      const preservedTokens =
        await page.evaluate(() => ({
          access:
            localStorage.getItem(
              'nb_access_token'
            ),
          refresh:
            localStorage.getItem(
              'nb_refresh_token'
            )
        }));

      if (
        preservedTokens.access !==
          'smoke-access-token' ||
        preservedTokens.refresh !==
          'smoke-refresh-token'
      ) {
        throw new Error(
          'Temporary backend outage cleared valid session tokens.'
        );
      }

      apiServer =
        await startMockApiServer(
          apiPort
        );

      await page.locator(
        '#retry-unavailable-btn'
      ).click();

      await page.getByText(
        'Name your first Box',
        { exact: true }
      ).waitFor({
        state: 'visible'
      });

      await page.evaluate(() => {
        window.dispatchEvent(
          new Event(
            'nb_session_expired'
          )
        );
      });

      await page.locator(
        '#btn-apple-signin'
      ).waitFor({
        state: 'visible'
      });

      const clearedTokens =
        await page.evaluate(() => ({
          access:
            localStorage.getItem(
              'nb_access_token'
            ),
          refresh:
            localStorage.getItem(
              'nb_refresh_token'
            )
        }));

      if (
        clearedTokens.access !== null ||
        clearedTokens.refresh !== null
      ) {
        throw new Error(
          'Session-expired event did not clear local authentication secrets.'
        );
      }
    }

    if (failures.length > 0) {
      throw new Error(failures.join('\n'));
    }

    console.log(`[PASS] ${target} browser smoke test`);
  } finally {
    if (browser) await browser.close();
    if (staticServer) await new Promise(resolve => staticServer.close(resolve));
    if (apiServer) await new Promise(resolve => apiServer.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
