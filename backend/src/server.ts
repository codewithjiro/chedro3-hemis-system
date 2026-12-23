import express from 'express';
import cors from 'cors';

import { authenticate, auth, admin, onlyAdmin } from './routes/accounts';
import { pool, db } from './db/client';
import { auditEvents } from './db/schema';
import { errorHandler } from './middleware/errorHandler';

import uploadRoutes from './routes/upload.routes';
import institutionRoutes from './routes/institution.routes';
import programRoutes from './routes/program.routes';
import facultyRoutes from './routes/faculty.routes';
import academicYearRoutes from './routes/academicYear.routes';
import reportRoutes from './routes/report.routes';

export const app = express();
const PORT = process.env.PORT || 5050;

const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:3050';
app.use(cors({ origin, credentials: true }));
app.use((req, res, next) => {
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    ((req.headers.origin && req.headers.origin !== origin) || req.get('X-HEMIS') !== '1')
  ) {
    res.sendStatus(403);
    return;
  }
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/api/auth', auth);
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  authenticate(req, res, next);
});
app.use('/api/admin', admin);
app.use('/api/upload/consolidated', onlyAdmin);
app.use('/api/academic-years', (req, res, next) =>
  req.method === 'GET' ? next() : onlyAdmin(req, res, next),
);
app.use('/api', (req, res, next) => {
  if (req.method !== 'GET')
    res.on('finish', () => {
      if (res.statusCode < 300 && res.locals.user)
        db.insert(auditEvents)
          .values({ actor: res.locals.user.id, action: req.method, target: req.originalUrl.split('?')[0] })
          .execute()
          .catch(() => console.error('Audit write failed'));
    });
  if (req.method === 'DELETE') return onlyAdmin(req, res, next);
  next();
});

app.use('/api/upload', uploadRoutes);
app.use('/api/institutions', institutionRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/academic-years', academicYearRoutes);
app.use('/api/reports', reportRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', message: 'HEMIS API is running' });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await pool.query('SELECT id FROM users LIMIT 0');
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Check DATABASE_URL and apply migrations before starting the server.');
    process.exit(1);
  }
};

if (require.main === module) startServer();
