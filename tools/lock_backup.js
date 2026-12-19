// Locks a KaalChakra backup with a passphrase so it can sit on a public site:
//   node tools/lock_backup.js <backup.txt> <passphrase> [out=kaalchakra-backup.lock]
// AES-256-GCM, key from PBKDF2-SHA256 (600,000 rounds). The r1 app unlocks it with the same passphrase.
const fs = require('fs'), { webcrypto: c } = require('crypto');
(async () => {
  const [src, pass, out = 'kaalchakra-backup.lock'] = process.argv.slice(2);
  if (!src || !pass) { console.error('usage: node tools/lock_backup.js <backup.txt> <passphrase> [out]'); process.exit(1); }
  const data = new TextEncoder().encode(fs.readFileSync(src, 'utf8'));
  const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12)), iter = 600000;
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(pass.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
  const key = await c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
  const b64 = u => Buffer.from(u).toString('base64');
  fs.writeFileSync(out, JSON.stringify({ app: 'KaalChakra', v: 1, kdf: 'PBKDF2-SHA256', iter, salt: b64(salt), iv: b64(iv), data: b64(ct) }));
  console.log('locked', data.length, 'bytes →', out);
})();
