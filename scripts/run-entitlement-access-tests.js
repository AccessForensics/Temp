import fs from 'node:fs';
import path from 'node:path';
import {
  spawnSync
} from 'node:child_process';
import {
  buildSync
} from 'esbuild';

const root =
  process.cwd();

const tempDir =
  path.join(
    root,
    'temp_entitlement_access_test'
  );

const outfile =
  path.join(
    tempDir,
    'entitlementAccess.spec.mjs'
  );

fs.rmSync(
  tempDir,
  {
    recursive: true,
    force: true
  }
);

fs.mkdirSync(
  tempDir,
  {
    recursive: true
  }
);

try {
  buildSync({
    entryPoints: [
      path.join(
        root,
        'src/domain/entitlementAccess.spec.ts'
      )
    ],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    define: {
      'import.meta.env': JSON.stringify({ DEV: false, VITE_DEV_OVERRIDE_DEVELOPER: "false" })
    }
  });

  const result =
    spawnSync(
      process.execPath,
      [
        '--test',
        outfile
      ],
      {
        stdio: 'inherit'
      }
    );

  process.exitCode =
    result.status ?? 1;
} finally {
  fs.rmSync(
    tempDir,
    {
      recursive: true,
      force: true
    }
  );
}
