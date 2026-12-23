# HEMIS Data Management System

Higher Education Management Information System for **CHED Regional Office III**.

This system stores data submitted by Higher Education Institutions (HEIs). Users upload official HEMIS Excel files, the system reads the sheets, saves the records in PostgreSQL on Neon, and shows the data in dashboards, lists, and consolidated reports.

Follow this README to set up and run the system on a local computer. Complete the steps in order.

---

## 1. What the system does

| Module | What you can do |
|--------|-----------------|
| Dashboard | See totals for institutions, programs, faculty, and enrollment |
| Upload Data | Upload Form A1, Form B/C, Form E5, PRC lists, and consolidated Excel files |
| Institutions | View and manage HEI profiles |
| Programs | View programs and enrollment |
| Faculty | View faculty records |
| PRC Graduates | View PRC graduate lists |
| Consolidated Data | Filter, pivot, and export reports |

### HEMIS form types

| Form | Description | Needs institution selected? |
|------|-------------|-----------------------------|
| A1 | Institutional Profile (school info, deans, former names) | No. Uploading A1 creates the institution. |
| B/C | Programs and enrollment by year and gender, plus graduates | Yes |
| E5 | Faculty profile | Yes |
| PRC | PRC licensure graduate list | Yes |
| Consolidated | Region-level consolidated enrollment / graduates / faculty | No |

**Upload order**

1. Create an academic year (example: `2026-2027`).
2. Upload **Form A1** first so the institution exists.
3. Then upload Form B/C, Form E5, and PRC for that institution.

If B/C, E5, or PRC is uploaded before A1, the institution will not appear in the dropdown.

---

## 2. Development setup

Use Node.js 22.18 or later in the Node 22 line, npm and Git. Run React and Express locally. The team shares PostgreSQL on the Neon project **chedro3-hemis-dev** in Singapore. Use synthetic records for development. Keep production separate.

### Connect a new device

1. Ask the project owner for access to the same Neon development project, branch and database. Use a dedicated PostgreSQL login for each developer with only the permissions they need. Direct database access bypasses HEMIS roles.
2. In the backend folder, copy `.env.example` to `.env` only if it does not exist. Set `DATABASE_URL` to the Neon connection string with TLS enabled. Never share the seed password, commit secrets or expose the database URL through a Vite variable.
3. Start the backend in one terminal.

```powershell
cd backend
npm ci
npm run dev
```

4. Start the frontend in another terminal.

```powershell
cd frontend
npm ci
npm run dev
```

Open [HEMIS](http://localhost:3050). Vite proxies /api to localhost on port 5050. If you change the frontend port, update FRONTEND_ORIGIN in backend/.env. For production, use HTTPS, NODE_ENV=production and route /api to Express under the same site.

### Set up an empty database once

The shared development database is already initialized. For a new environment, run `npm run db:migrate` from backend before the first start. Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the operator's private environment, then run `npm run seed:admin`. Use a unique password of at least 12 characters. Store it in a password manager and remove the seed settings after setup. Repeating the seed leaves existing Admin accounts unchanged.

### Change the database schema

Edit backend/src/db/schema/index.ts. Run `npm run db:generate` and review the SQL under backend/drizzle. Commit the migration, metadata and source together. One designated operator runs `npm run db:migrate` for the shared database after review. Server startup does not change tables. Run `npm run db:studio` for local inspection. Never run destructive tests on the shared database.

## 3. Sign in and manage access

Use **Create account** to request access. In **User management**, an Admin approves or rejects requests. Approval gives Staff access to every regional institution. An Admin can separately promote, deactivate or reactivate an account. Role and status changes invalidate that user's sessions. Sign in again after eight hours.

Both roles can view regional statistics, edit HEI data, upload institutional forms and export reports. Admins also manage academic years, review audit events, delete records and replace consolidated data for a selected year. Deleting an institution or academic year also deletes its linked records.

## 4. Verify the installation

- Check [API health](http://localhost:5050/api/health). A protected endpoint without a session should return HTTP 401.
- Run `npm run build` in both folders. Run the backend integration suite with `TEST_DATABASE_URL` set to a disposable PostgreSQL instance on 127.0.0.1 and then `npm test`. The test creates and drops its own temporary database. It skips when the variable is absent.
- On device A, create a test academic year and upload a synthetic A1. On device B, refresh Institutions for the same year. Verify the same record appears and both dashboards agree.
- The submission checklist covers known institutions only. Missing A1 submissions require a separate HEI roster. Excel uploads store parsed records in PostgreSQL. Original workbooks are not stored.

## 5. How to use the system after setup

### 5.1 Add an academic year

1. As Admin, go to **Upload Data**.
2. Click **Add New** beside Academic Year.
3. Type a label such as `2026-2027`.
4. Click **Add**.

### 5.2 Upload Form A1

1. Form Type: **Form A1 - Institutional Profile**
2. Select the academic year.
3. Choose the Excel file (`.xlsx` or `.xls`).
4. Click **Upload File**.

This creates the institution record.

### 5.3 Upload the other forms

1. Select Form B/C, E5, or PRC.
2. Select the academic year.
3. Select the institution. This list comes from Form A1 uploads.
4. Upload the Excel file.

For Form B/C, all program tabs are read automatically (Doctoral, Masters, Baccalaureate, and so on).

### 5.4 View reports

Go to **Consolidated Data** to filter, use the pivot view, and export to Excel.

---

## 6. API endpoints

Use /api as the base path. Send the session cookie and an X-HEMIS header with value 1 for writes. The HEMIS frontend sets these automatically.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Request an account |
| POST | /auth/login | Start a session |
| GET | /auth/me | Read the signed-in profile |
| POST | /auth/logout | End a session |
| GET | /admin/users | List accounts, optionally filtered by ?status=pending |
| POST | /admin/users/:id/approve or /reject | Review a pending request |
| POST | /admin/users/:id/activate or /deactivate | Manage access |
| PATCH | /admin/users/:id/role | Assign Admin or Staff |
| GET | /admin/audit | Review the last 100 events |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check if the API is running |

### Upload

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload/form-a1` | Upload Form A1 |
| POST | `/upload/form-bc` | Upload Form B/C |
| POST | `/upload/form-e5` | Upload Form E5 |
| POST | `/upload/form-prc` | Upload PRC list |
| POST | `/upload/consolidated` | Upload consolidated Excel |
| DELETE | `/upload/consolidated/:academic_year_id` | Delete consolidated data for one academic year |
| GET | `/upload/history` | Upload history |

Upload requests use `multipart/form-data` with:

- `file` — the Excel file
- `academic_year_id` — required
- `institution_id` — required for B/C, E5, and PRC

### Academic years

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/academic-years` | List academic years |
| GET | `/academic-years/active` | Get the active academic year |
| POST | `/academic-years` | Create an academic year |
| PUT | `/academic-years/:id` | Update an academic year |
| PATCH | `/academic-years/:id/set-active` | Set active academic year |
| DELETE | `/academic-years/:id` | Delete an academic year |

### Institutions, programs, faculty

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/institutions` | List institutions |
| GET | `/institutions/names` | Institution names for dropdowns |
| GET | `/institutions/:id` | Institution details |
| POST | `/institutions` | Create institution |
| PUT | `/institutions/:id` | Update institution |
| DELETE | `/institutions/:id` | Delete institution |
| GET | `/programs` | List programs |
| GET | `/programs/:id` | Program details |
| POST | `/programs` | Create program |
| PUT | `/programs/:id` | Update program |
| DELETE | `/programs/:id` | Delete program |
| GET | `/faculty` | List faculty |
| GET | `/faculty/:id` | Faculty details |
| POST | `/faculty` | Create faculty |
| PUT | `/faculty/:id` | Update faculty |
| DELETE | `/faculty/:id` | Delete faculty |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports/dashboard-stats` | Dashboard totals |
| GET | `/reports/filter-options` | Filter dropdown values |
| GET | `/reports/consolidated` | Consolidated report rows |
| GET | `/reports/export` | Export consolidated report to Excel |
| GET | `/reports/prc-graduates` | PRC graduate list |

---

## 7. Database tables

Drizzle manages these tables through versioned migrations.

- `users`
- `sessions`
- `audit_events`
- `academic_years`
- `institutions`
- `institution_former_names`
- `deans`
- `programs`
- `enrollments`
- `graduates`
- `faculty`
- `prc_graduates`
- `upload_logs`
- `consolidated_data`
