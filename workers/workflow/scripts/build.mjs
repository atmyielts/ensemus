// Bundles worker entry points with esbuild, and prebuilds the workflow code, so production never
// runs a bundler. Temporal packages stay external because they load a native module. pdf.js stays external
// too: it loads its own worker module and reads its character maps from its package directory.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleWorkflowCode } from '@temporalio/worker';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const failureConverter = path.resolve(root, '../../packages/workflows/src/failure-converter.ts');
mkdirSync(dist, { recursive: true });

await build({
  entryPoints: [
    'src/main.ts',
    'src/dispatcher.ts',
    'src/migrate.ts',
    'src/healthcheck.ts',
    'src/redrive.ts',
    'src/setup-token.ts',
    'src/identity-operator.ts',
    'src/auth-restore.ts',
    'src/ledger-backlog.ts',
    'src/reapply-ledger.ts',
    'src/connector-worker.ts',
    'src/egress-gateway.ts',
    // Platform email (0571): queues only in the web tier, sent from here alone.
    'src/mail-worker.ts',
    // Telegram and phone alerts (0862, ADR-044): channels are saved in the web tier, sent from here alone.
    'src/alert-worker.ts',
    'src/agent-main.ts',
    'src/halt-global.ts',
    'src/knowledge-worker.ts',
    // Spawned by URL from the bundled knowledge entry point; it must exist as its own file.
    'src/parse-thread.ts',
    'src/sovereign-license.ts',
    'src/organization-import.ts',
    'src/restore-reconcile.ts',
    'src/diagnostics-export.ts',
    'src/ops.ts',
    // The operator's live suite check, run by hand against a test tenant. Its own entry, imported by none.
    'src/live-suite-check.ts',
    'src/sandbox-worker.ts',
    'src/sandbox-runner.ts',
    'src/marketplace-operator.ts',
    'src/federation-worker.ts',
    'src/apply-deployment-profile.ts',
    'src/isolation-report.ts',
  ].map((e) => path.join(root, e)),
  outdir: dist,
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'esm',
  external: ['@temporalio/*', 'pg-native', 'pdfjs-dist', 'pdfjs-dist/*'],
  banner: {
    js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
  },
  logLevel: 'warning',
});

// Temporal loads this by path with require(), so it must be CommonJS.
await build({
  entryPoints: [failureConverter],
  outfile: path.join(dist, 'failure-converter.cjs'),
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'cjs',
  external: ['@temporalio/*'],
  logLevel: 'warning',
});

const { code } = await bundleWorkflowCode({
  workflowsPath: path.resolve(root, '../../packages/workflows/src/workflows.ts'),
  failureConverterPath: failureConverter,
});
writeFileSync(path.join(dist, 'workflow-bundle.cjs'), code);

cpSync(path.resolve(root, '../../packages/database/migrations'), path.join(root, 'migrations'), {
  recursive: true,
});
