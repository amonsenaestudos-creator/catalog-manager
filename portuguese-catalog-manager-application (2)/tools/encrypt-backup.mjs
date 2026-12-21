#!/usr/bin/env node
/**
 * Encrypt a JSON backup for static hosting. The password is read only from the
 * environment and is never embedded in the output or checked into source.
 * Format: CATBKP01 | salt(16) | iterations(u32be) | chunkSize(u32be) |
 *         repeated [IV(12) | ciphertextLength(u32be) | AES-GCM ciphertext].
 */
import { createReadStream, createWriteStream } from 'node:fs';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { once } from 'node:events';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chmod, mkdir } from 'node:fs/promises';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const input = resolve(process.argv[2] || resolve(root, 'catalog-backup-2026-09-23.json'));
const output = resolve(process.argv[3] || resolve(root, 'public/backup-vault.cbk'));
const username = (process.env.CATALOG_BACKUP_USERNAME || 'Amon').trim().toLocaleLowerCase('en-US');
const password = process.env.CATALOG_BACKUP_PASSWORD;
const iterations = 2_000_000;
const chunkSize = 1024 * 1024;
const magic = Buffer.from('CATBKP01');

if (!password || password.length < 4) {
  console.error('Defina CATALOG_BACKUP_PASSWORD no ambiente (não a coloque no código).');
  process.exit(2);
}
await mkdir(dirname(output), { recursive: true });
const salt = randomBytes(16);
const key = pbkdf2Sync(Buffer.from(`${username}\0${password}`, 'utf8'), salt, iterations, 32, 'sha256');
const out = createWriteStream(output, { mode: 0o644 });
const write = async buffer => { if (!out.write(buffer)) await once(out, 'drain'); };
const header = Buffer.alloc(32);
magic.copy(header, 0);
salt.copy(header, 8);
header.writeUInt32BE(iterations, 24);
header.writeUInt32BE(chunkSize, 28);
await write(header);

let index = 0;
for await (const plain of createReadStream(input, { highWaterMark: chunkSize })) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(`catalog-backup-v1:${index}`, 'utf8'));
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
  const record = Buffer.alloc(16);
  iv.copy(record, 0);
  record.writeUInt32BE(encrypted.length, 12);
  await write(record);
  await write(encrypted);
  index += 1;
}
await new Promise((resolvePromise, reject) => { out.end(error => error ? reject(error) : resolvePromise()); });
key.fill(0);
await chmod(output, 0o644);
console.log(`Backup cifrado em ${output} (${index} blocos).`);
