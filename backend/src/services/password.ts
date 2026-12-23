import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
export function passwordHash(password: string, salt = randomBytes(16).toString('hex')): Promise<string> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(salt + ':' + key.toString('hex')),
    ),
  );
}
export async function matches(password: string, stored: string) {
  const result = await passwordHash(password, stored.split(':')[0]);
  return result.length === stored.length && timingSafeEqual(Buffer.from(result), Buffer.from(stored));
}
