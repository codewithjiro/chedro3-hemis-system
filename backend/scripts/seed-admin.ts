import { db, pool } from '../src/db/client';
import { users, auditEvents } from '../src/db/schema';
import { sql, eq } from 'drizzle-orm';
import { passwordHash } from '../src/services/password';
async function seed() {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(7832101)`);
    if (await tx.query.users.findFirst({ where: eq(users.role, 'Admin') })) {
      console.log('Admin exists. No changes.');
      return;
    }
    const name = process.env.ADMIN_NAME?.trim(),
      email = process.env.ADMIN_EMAIL?.trim().toLowerCase(),
      password = process.env.ADMIN_PASSWORD;
    if (!name || !email?.includes('@') || !password || password.length < 12)
      throw Error('Missing seed settings');
    const [admin] = await tx
      .insert(users)
      .values({ name, email, password_hash: await passwordHash(password), role: 'Admin', status: 'active' })
      .returning({ id: users.id });
    await tx.insert(auditEvents).values({ actor: admin.id, action: 'Initial Admin created', target: email });
    console.log('Initial Admin created');
  });
}
seed()
  .catch(() => {
    console.error('Seed failed. Check database, email and seed settings.');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
