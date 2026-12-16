#!/usr/bin/env node
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { evaluationKeyFiles } from './evaluation-key.mjs';

const bucket = process.env.OBJECT_STORAGE_BUCKET ?? 'ensemus';
if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) {
  console.error('Invalid OBJECT_STORAGE_BUCKET. Use a 3–63 character lowercase bucket name.');
  process.exit(1);
}
const dir = fileURLToPath(new URL('../../.local/secrets', import.meta.url));

// Protect the host directory. Compose bind mounts keep the file mode, so nonroot
// services need to read the files mounted in their own containers.
function writeSecrets(files, folder = dir) {
  for (const [name, value] of Object.entries(files)) {
    const path = join(folder, name);
    writeFileSync(path, value, { mode: 0o600, flag: 'wx' });
    chmodSync(path, 0o644);
  }
}

// For an installation made before the agent worker signed its own checks. It adds that one key pair and
// touches nothing else.
if (process.argv.includes('--add-evaluation-key')) {
  // A site that keeps its secrets elsewhere, as a bundle install does, names that folder as it does for Compose.
  const folder = process.env.ENSEMUS_SECRETS_DIR ? resolve(process.env.ENSEMUS_SECRETS_DIR) : dir;
  if (!existsSync(folder)) {
    console.error('There is no secrets directory here, so nothing was changed.');
    process.exit(1);
  }
  const files = evaluationKeyFiles();
  const present = Object.keys(files).filter((name) => existsSync(join(folder, name)));
  if (present.length === Object.keys(files).length) {
    console.log('The key for checking assistants is already there. Nothing was changed.');
    process.exit(0);
  }
  // One half is no use without the other, so a half-made pair is made again.
  for (const name of present) rmSync(join(folder, name));
  writeSecrets(files, folder);
  console.log('The key for checking assistants was added. Nothing else was changed.');
  process.exit(0);
}

mkdirSync(dirname(dir), { recursive: true, mode: 0o700 });
try {
  mkdirSync(dir, { mode: 0o700 });
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.error('Secrets directory already exists. Keep its keys and use the rotation guide.');
  process.exit(1);
}
chmodSync(dir, 0o700);

const hex = (bytes) => randomBytes(bytes).toString('hex');
const files = {
  db_superuser_password: hex(24),
  db_temporal_password: hex(24),
};
for (const role of [
  'migrator',
  'app',
  'agent',
  'worker',
  'connector',
  'knowledge',
  'auth',
  'dispatcher',
  'secrets',
  'mailer',
  'federation',
]) {
  const password = hex(24);
  files[`db_${role}_password`] = password;
  files[`db_${role}_url`] = `postgres://ensemus_${role}:${password}@postgres:5432/ensemus`;
}

function objectIdentity(name, prefix, actions) {
  const accessKey = hex(12);
  const secretKey = hex(24);
  files[`${prefix}_access_key`] = accessKey;
  files[`${prefix}_secret_key`] = secretKey;
  return { name, credentials: [{ accessKey, secretKey }], actions };
}
files['objects_identity.json'] = JSON.stringify({
  identities: [
    objectIdentity('ensemus', 'objects', ['Admin', 'Read', 'Write', 'List', 'Tagging']),
    objectIdentity('ensemus-ledger', 'objects_ledger', [
      `Read:${bucket}/tombstone-ledger/*`,
      `Write:${bucket}/tombstone-ledger/*`,
    ]),
    objectIdentity('ensemus-backup', 'objects_backup', [
      'Read:ensemus-backups',
      'Write:ensemus-backups',
      'List:ensemus-backups',
    ]),
  ],
});

for (const key of ['auth_secret', 'next_server_actions_key', 'temporal_codec_key']) {
  files[key] = randomBytes(32).toString('base64');
}
const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
files['sealing_public_key.pem'] = publicKey;
files['sealing_private_key.pem'] = privateKey;
Object.assign(files, evaluationKeyFiles());

writeSecrets(files);
console.log('Install secrets created in .local/secrets.');
