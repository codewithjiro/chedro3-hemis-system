import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { randomBytes, createHash } from 'crypto';
import { rateLimit } from 'express-rate-limit';
import { and, eq, gt, desc, lt, sql } from 'drizzle-orm';
import { users, sessions, auditEvents } from '../db/schema';
import { db } from '../db/client';
import { passwordHash, matches } from '../services/password';
const handler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
const digest = (s: string) => createHash('sha256').update(s).digest('hex');
const cookie = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/api',
};
const profile = {
  id: users.id,
  email: users.email,
  name: users.name,
  role: users.role,
  status: users.status,
};
const emailOf = (req: Request) =>
  String(req.body.email || '')
    .trim()
    .toLowerCase();
export const auth = Router(),
  admin = Router();
const limit = rateLimit({
  windowMs: 15 * 60000,
  limit: 30,
  message: { error: 'Please try again in 15 minutes.' },
});
auth.post(
  '/register',
  limit,
  handler(async (req, res) => {
    const email = emailOf(req),
      name = String(req.body.name || '').trim(),
      password = req.body.password;
    if (
      typeof req.body.name !== 'string' ||
      typeof req.body.email !== 'string' ||
      !name ||
      name.length > 120 ||
      email.length > 254 ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 128 ||
      req.body.role ||
      req.body.status
    )
      return res.status(400).json({ error: 'Enter your name, email and a 12–128 character password.' });
    const created = await db
      .insert(users)
      .values({ email, name, password_hash: await passwordHash(password) })
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (!created.length) return res.status(409).json({ error: 'This email is already registered.' });
    res.status(201).json({ status: 'pending' });
  }),
);
auth.post(
  '/login',
  limit,
  handler(async (req, res) => {
    const user = await db.query.users.findFirst({ where: eq(users.email, emailOf(req)) });
    if (
      typeof req.body.password !== 'string' ||
      req.body.password.length > 128 ||
      !(await matches(req.body.password, user?.password_hash || 'unknown:')) ||
      !user
    )
      return res.status(401).json({ error: 'Incorrect email or password.' });
    if (user.status !== 'active')
      return res
        .status(403)
        .json({
          error:
            user.status === 'pending'
              ? 'Waiting for Admin approval.'
              : 'Account ' + user.status + '. Contact an Admin.',
        });
    const token = randomBytes(32).toString('hex'),
      maxAge = 8 * 3600000;
    await db.delete(sessions).where(lt(sessions.expires_at, new Date()));
    await db
      .insert(sessions)
      .values({ token_hash: digest(token), user_id: user.id, expires_at: new Date(Date.now() + maxAge) });
    res.cookie('hemis', token, { ...cookie, maxAge }).json({ success: true });
  }),
);
export const authenticate = handler(async (req, res, next) => {
  const token = req.headers.cookie?.match(/(?:^|;\s*)hemis=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (token) {
    res.locals.hash = digest(token);
    const [user] = await db
      .select(profile)
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.user_id))
      .where(
        and(
          eq(sessions.token_hash, res.locals.hash),
          gt(sessions.expires_at, new Date()),
          eq(users.status, 'active'),
        ),
      );
    if (user) {
      res.locals.user = user;
      return next();
    }
  }
  res.status(401).json({ error: 'Please sign in.' });
});
export const onlyAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role === 'Admin') next();
  else res.status(403).json({ error: 'Admin access required.' });
};
auth.get('/me', authenticate, (_req, res) => {
  res.json(res.locals.user);
});
auth.post(
  '/logout',
  authenticate,
  handler(async (_req, res) => {
    await db.delete(sessions).where(eq(sessions.token_hash, res.locals.hash));
    res.clearCookie('hemis', cookie).sendStatus(204);
  }),
);
admin.use(onlyAdmin);
admin.get(
  '/users',
  handler(async (req, res) =>
    res.json(
      await db
        .select({ ...profile, created_at: users.created_at })
        .from(users)
        .where(req.query.status === 'pending' ? eq(users.status, 'pending') : undefined)
        .orderBy(desc(users.created_at)),
    ),
  ),
);
admin.get(
  '/audit',
  handler(async (_req, res) =>
    res.json(
      await db
        .select({
          id: auditEvents.id,
          actor: users.name,
          target: auditEvents.target,
          action: auditEvents.action,
          created_at: auditEvents.created_at,
        })
        .from(auditEvents)
        .leftJoin(users, eq(users.id, auditEvents.actor))
        .orderBy(desc(auditEvents.id))
        .limit(100),
    ),
  ),
);
const review = (action: 'approve' | 'reject' | 'role' | 'deactivate' | 'activate') =>
  handler(async (req, res) => {
    const actor = res.locals.user.id,
      id = Number(req.params.id);
    if (
      !Number.isInteger(id) ||
      actor === id ||
      (action === 'role' && !['Admin', 'Staff'].includes(req.body.role))
    )
      return res.sendStatus(400);
    const pending = action === 'approve' || action === 'reject';
    const status = action === 'reject' ? 'rejected' : action === 'deactivate' ? 'deactivated' : 'active';
    const changed = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(7832101)`);
      if (
        !(await tx.query.users.findFirst({
          where: and(eq(users.id, actor), eq(users.role, 'Admin'), eq(users.status, 'active')),
        }))
      )
        return;
      const [user] = await tx
        .update(users)
        .set({
          role: pending ? 'Staff' : action === 'role' ? req.body.role : undefined,
          status,
          reviewed_by: actor,
          reviewed_at: new Date(),
        })
        .where(
          and(
            eq(users.id, id),
            eq(users.status, pending ? 'pending' : action === 'activate' ? 'deactivated' : 'active'),
          ),
        )
        .returning(profile);
      if (!user) return;
      await tx.delete(sessions).where(eq(sessions.user_id, id));
      await tx
        .insert(auditEvents)
        .values({
          actor,
          target: user.email,
          action: action === 'role' ? 'Role changed to ' + user.role : action,
        });
      return user;
    });
    if (!changed) return res.status(409).json({ error: 'Account state changed. Refresh the list.' });
    res.json(changed);
  });
for (const action of ['approve', 'reject', 'activate', 'deactivate'] as const)
  admin.post('/users/:id/' + action, review(action));
admin.patch('/users/:id/role', review('role'));
