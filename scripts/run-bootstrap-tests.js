import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildSync } from 'esbuild';

const root = process.cwd();
const tempDir = path.join(root, 'temp_bootstrap_test');
const outfile = path.join(tempDir, 'runAuthenticatedBootstrap.spec.mjs');

fs.rmSync(tempDir, { recursive: true, force: true });
fs.mkdirSync(tempDir, { recursive: true });

try {
  buildSync({
    entryPoints: [
      path.join(root, 'src/bootstrap/runAuthenticatedBootstrap.spec.ts')
    ],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    sourcemap: 'inline',
    define: {
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'false',
      'import.meta.env.MODE': '"test"',
      'import.meta.env.VITE_NOTEBOX_APP_ENV': '"test"',
      'import.meta.env.VITE_NOTEBOX_PROTOTYPE_MODE': '"false"',
      'import.meta.env.VITE_NOTEBOX_API_BASE_URL': '"https://test.notebox.invalid"',
      'import.meta.env.VITE_DEV_OVERRIDE_DEVELOPER': '"false"'
    }
  });

  const result = spawnSync(
    process.execPath,
    ['--test', outfile],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        VITE_NOTEBOX_APP_ENV: 'test',
        VITE_NOTEBOX_PROTOTYPE_MODE: 'false',
        VITE_NOTEBOX_API_BASE_URL: 'https://test.notebox.invalid',
        VITE_DEV_OVERRIDE_DEVELOPER: 'false'
      }
    }
  );

  process.exitCode = result.status ?? 1;
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
