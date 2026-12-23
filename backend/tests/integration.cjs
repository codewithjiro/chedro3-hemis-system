const test = require('node:test'),
  assert = require('node:assert/strict');
const { Pool } = require('pg'),
  xlsx = require('xlsx');
const { migrate } = require('drizzle-orm/node-postgres/migrator');
const { promisify } = require('node:util'),
  exec = promisify(require('node:child_process').execFile);
test(
  'PostgreSQL account lifecycle and Excel workflows',
  { skip: !process.env.TEST_DATABASE_URL },
  async (t) => {
    const url = new URL(process.env.TEST_DATABASE_URL);
    assert.equal(url.hostname, '127.0.0.1');
    const setup = new Pool({ connectionString: url.toString() });
    const name = 'hemis_test_' + Date.now();
    await setup.query('create database ' + name);
    url.pathname = '/' + name;
    Object.assign(process.env, {
      DATABASE_URL: url.toString(),
      ADMIN_EMAIL: 'admin@example.test',
      ADMIN_NAME: 'Test Admin',
      ADMIN_PASSWORD: require('crypto').randomUUID(),
      NODE_ENV: 'test',
    });
    const { db, pool } = require('../dist/db/client');
    const { app } = require('../dist/server');
    const server = app.listen(0, '127.0.0.1');
    t.after(async () => {
      server.close();
      await pool.end();
      await setup.query('drop database ' + name);
      await setup.end();
    });
    await migrate(db, { migrationsFolder: 'drizzle' });
    const seed = () =>
      exec(process.execPath, ['-r', 'ts-node/register/transpile-only', 'scripts/seed-admin.ts']);
    await Promise.all([seed(), seed()]);
    assert.equal((await pool.query('select * from users')).rowCount, 1);
    function client() {
      let cookie = '';
      return async (path, body, status = 200, method = body ? 'POST' : 'GET') => {
        const upload = body instanceof FormData;
        const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
          method,
          headers: { cookie, 'X-HEMIS': '1', ...(upload ? {} : { 'Content-Type': 'application/json' }) },
          body: upload ? body : JSON.stringify(body),
        });
        if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
        assert.equal(r.status, status, path + ' got ' + r.status);
        if (status === 204) return;
        if (path.startsWith('reports/export')) return Buffer.from(await r.arrayBuffer());
        return r.json();
      };
    }
    const admin = client(),
      staff = client(),
      account = { email: 'user@example.test', name: 'Example', password: 'example passphrase' };
    await staff('institutions', undefined, 401);
    await staff('auth/register', { ...account, role: 'Admin' }, 400);
    await staff('auth/register', { ...account, email: 'declined@example.test' }, 201);
    await staff('auth/register', account, 201);
    await staff('auth/register', account, 409);
    await staff('auth/login', account, 403);
    await admin('auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    const list = await admin('admin/users?status=pending');
    const pending = list.find((x) => x.email === account.email);
    await admin('admin/users/' + list.find((x) => x.email !== account.email).id + '/reject', {});
    await staff('auth/login', { ...account, email: 'declined@example.test' }, 403);
    const review = 'admin/users/' + pending.id;
    await admin(review + '/approve', {});
    await admin(review + '/approve', {}, 409);
    await staff('auth/login', account);
    assert.equal((await staff('auth/me')).role, 'Staff');
    await staff('admin/users', undefined, 403);
    await staff('academic-years', {}, 403);
    await staff('upload/consolidated', {}, 403);
    await staff('institutions/1', undefined, 403, 'DELETE');
    await admin('academic-years', { year_label: '2026-2027', is_active: true }, 201);
    const year = (await staff('academic-years/active')).data.id;
    let id;
    async function upload(route, rows, title = 'Sheet1', who = staff, status = 200) {
      const book = xlsx.utils.book_new();
      if (!Buffer.isBuffer(rows)) xlsx.utils.book_append_sheet(book, xlsx.utils.aoa_to_sheet(rows), title);
      const form = new FormData();
      form.append('academic_year_id', year);
      if (id) form.append('institution_id', id);
      form.append(
        'file',
        new Blob([Buffer.isBuffer(rows) ? rows : xlsx.write(book, { type: 'buffer', bookType: 'xlsx' })]),
        'test.xlsx',
      );
      return who('upload/' + route, form, status);
    }
    const invalidYear = await upload(
      'form-a1',
      [['Institution Name', 'Regional Test College'], ['Year Converted to University Status', ':', 'invalid']],
      'A Inst Profile',
      staff,
      400,
    );
    assert.match(invalidYear.error, /Year Converted to University Status.*C2/);
    id = (await upload('form-a1', [
      ['Institution Name', 'Regional Test College'],
      ['Year Established', ':', '2024'],
      ['Year Converted to University Status', ':', 'N/A'],
      ['X-Coordinate', ':', '120.7596'],
    ], 'A Inst Profile')).data.institution_id;
    const institution = (await staff('institutions/' + id)).data;
    assert.equal(institution.year_established, 2024);
    assert.equal(institution.year_university_status, null);
    assert.equal(institution.x_coordinate, 120.7596);
    const program = ['BSIT'];
    program[35] = 24;
    program[38] = 8;
    await upload('form-bc', [['Start below'], program], 'Baccalaureate');
    await upload('form-e5', [[], [], [], [], [], ['Sample Faculty']]);
    const invalidPrcDate = await upload(
      'form-prc',
      [['Start below'], ['', '02/30/2000', 'Last', 'First']],
      'List of Graduates',
      staff,
      400,
    );
    assert.match(invalidPrcDate.error, /Date of Birth in cell B2/);
    const prc = await upload('form-prc', [
      ['Start below'],
      ['', '25/01/2000', 'Last', 'First', '', '', '06/10/2026'],
    ]);
    assert.equal(prc.data.records_processed, 1);
    const { rows: [graduate] } = await pool.query(
      'select date_of_birth::text, date_graduated::text from prc_graduates',
    );
    assert.equal(graduate.date_of_birth, '2000-01-25');
    assert.equal(graduate.date_graduated, '2026-06-10');
    const filter = '?academic_year_id=' + year;
    for (const route of ['programs', 'institutions', 'faculty', 'reports/prc-graduates'])
      assert.equal((await staff(route + filter)).total, 1, route);
    await staff(
      'institutions/' + id,
      {
        ...(await staff('institutions/' + id)).data,
        institution_name: 'Sample College',
        year_established: '',
      },
      200,
      'PUT',
    );
    assert.equal((await admin('institutions/' + id)).data.institution_name, 'Sample College');
    const stats = (await staff('reports/dashboard-stats' + filter)).data;
    assert.equal(stats.total_enrollment, 24);
    assert.equal(stats.total_graduates, 8);
    assert.equal(stats.receipts[0].forms.length, 4);
    assert.equal((await admin('reports/dashboard-stats' + filter)).data.total_enrollment, 24);
    await staff('reports/filter-options' + filter);
    await staff('reports/consolidated' + filter);
    const file = await staff('reports/export' + filter);
    assert.ok(file.length > 100);
    await upload('consolidated', file, 'Sheet1', admin);
    await pool.query('alter table consolidated_data add constraint simulated_failure check (id<0) not valid');
    await upload('consolidated', file, 'Sheet1', admin, 400);
    assert.equal((await pool.query('select * from consolidated_data')).rowCount, 1);
    await admin(review + '/deactivate', {});
    await staff('auth/me', undefined, 401);
    await staff('auth/login', account, 403);
    await admin(review + '/activate', {});
    await staff('auth/login', account);
    await admin(review + '/role', { role: 'Admin' }, 200, 'PATCH');
    await staff('auth/me', undefined, 401);
    await staff('auth/login', account);
    assert.equal((await staff('auth/me')).role, 'Admin');
    await staff('auth/logout', {}, 204);
    await staff('auth/me', undefined, 401);
  },
);
