# HEMIS Data Management System

Higher Education Management Information System for **CHED Regional Office III**.

This system stores data submitted by Higher Education Institutions (HEIs). Staff upload official HEMIS Excel files, the system reads the sheets, saves the records in MySQL, and shows the data in dashboards, lists, and consolidated reports.

This README is written for OJT / new developers. Follow the steps in order. Do not skip a step.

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

**Important upload order**

1. Create an academic year (example: `2026-2027`).
2. Upload **Form A1** first so the institution exists.
3. Then upload Form B/C, Form E5, and PRC for that institution.

If you upload B/C, E5, or PRC before A1, the institution will not appear in the dropdown.

---

## 2. Tech stack

| Part | Technology |
|------|------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, TanStack Table, React Router |
| Backend | Node.js, Express, TypeScript, Sequelize |
| Database | MySQL (XAMPP) |
| Excel | SheetJS (`xlsx`), Multer |

Default local URLs:

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3050 |
| Backend API | http://localhost:5050 |
| Health check | http://localhost:5050/api/health |
| phpMyAdmin | http://localhost/phpmyadmin |

---

## 3. Project folder structure

```text
chedro3-hemis-system/
├── README.md                 ← you are here
├── .gitignore
├── backend/                  ← API server
│   ├── .env.example          ← copy this to .env
│   ├── .env                  ← local secrets. Do NOT share or commit this file
│   ├── package.json
│   ├── tsconfig.json
│   ├── uploads/              ← upload folder (keep .gitkeep)
│   ├── scripts/              ← one-off maintenance scripts
│   └── src/
│       ├── server.ts         ← start file
│       ├── config/           ← database connection
│       ├── models/           ← Sequelize tables
│       ├── routes/           ← API routes
│       ├── controllers/      ← request handlers
│       ├── services/         ← Excel parsers and business logic
│       ├── middleware/
│       └── types/
└── frontend/                 ← web app
    ├── package.json
    ├── vite.config.ts        ← frontend port 3050, API proxy to 5050
    ├── index.html
    ├── public/logo/
    └── src/
        ├── pages/            ← Dashboard, Upload, Institutions, etc.
        ├── components/
        ├── hooks/
        └── lib/api.ts        ← Axios client
```

---

## 4. Software you must install first

Install these **before** running the project.

### 4.1 Node.js (includes npm)

1. Download the LTS version from https://nodejs.org  
   Use **Node.js 18 or newer**. Node 20 LTS is recommended.
2. Run the installer. Keep the default options. Make sure **npm** is included.
3. Close and reopen Command Prompt / PowerShell / VS Code terminal.
4. Check that install worked:

```powershell
node -v
npm -v
```

You should see version numbers, for example `v20.x.x` and `10.x.x`.

If you see `'node' is not recognized`, Node.js is not installed or the terminal was not restarted.

### 4.2 XAMPP (MySQL)

1. Download XAMPP from https://www.apachefriends.org
2. Install it. The usual path is `C:\xampp`.
3. Open **XAMPP Control Panel**.
4. Click **Start** on **Apache** and **MySQL**.
5. Both should turn green.

You need MySQL running every time you use this system.

### 4.3 Code editor (recommended)

- Visual Studio Code: https://code.visualstudio.com
- Open the project folder: `File > Open Folder > chedro3-hemis-system`

### 4.4 Git (optional, only if you clone from GitHub)

- https://git-scm.com/download/win

---

## 5. First-time setup (do this once)

Use **two terminals**. One for the backend, one for the frontend. Keep both open while using the system.

### Step 1 — Start MySQL

1. Open XAMPP Control Panel.
2. Start **MySQL**.
3. Optional: start **Apache** if you want phpMyAdmin.

### Step 2 — Create the database

1. Open http://localhost/phpmyadmin
2. Click **New** on the left sidebar.
3. Database name: `hemis_db`
4. Collation: `utf8mb4_general_ci` (or leave default)
5. Click **Create**.

You do **not** need to create tables by hand. The backend creates and updates tables automatically when it starts.

Default XAMPP MySQL login:

| Setting | Default value |
|---------|----------------|
| Host | `localhost` |
| Port | `3306` |
| User | `root` |
| Password | *(empty)* |

If your MySQL `root` user has a password, you will put it in `.env` in the next step.

### Step 3 — Configure the backend `.env` file

Open a terminal in the project folder.

**PowerShell:**

```powershell
cd backend
copy .env.example .env
```

**Command Prompt:**

```bat
cd backend
copy .env.example .env
```

Then open `backend/.env` and check the values:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=hemis_db
DB_USER=root
DB_PASSWORD=

# Server
PORT=5050
NODE_ENV=development

# Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

Rules:

- If MySQL has **no password**, leave `DB_PASSWORD=` empty.
- If MySQL **has a password**, set `DB_PASSWORD=yourpassword` with no extra spaces.
- Keep `PORT=5050`. The frontend is already configured to call this port.
- Never upload or commit `.env` to GitHub. It is already listed in `.gitignore`.

### Step 4 — Install backend packages and start the API

Stay in the `backend` folder:

```powershell
npm install
npm run dev
```

Wait until you see messages similar to:

```text
Database connection established successfully.
Database models synchronized.
Server is running on http://localhost:5050
```

Leave this terminal open.

To confirm the API is alive, open:

http://localhost:5050/api/health

You should see:

```json
{ "status": "OK", "message": "HEMIS API is running" }
```

### Step 5 — Install frontend packages and start the web app

Open a **second** terminal in the project folder:

```powershell
cd frontend
npm install
npm run dev
```

Wait until Vite says the app is ready, then open:

http://localhost:3050

You should see the HEMIS dashboard.

---

## 6. How to run the system every day

You do **not** need to run `npm install` every day. Only run it again if `package.json` changed or `node_modules` is missing.

1. Start **MySQL** in XAMPP.
2. Terminal 1:

```powershell
cd backend
npm run dev
```

3. Terminal 2:

```powershell
cd frontend
npm run dev
```

4. Open http://localhost:3050

To stop a server, click its terminal and press `Ctrl + C`.

---

## 7. How to use the system after setup

### 7.1 Add an academic year

1. Go to **Upload Data**.
2. Click **Add New** beside Academic Year.
3. Type a label such as `2026-2027`.
4. Click **Add**.

### 7.2 Upload Form A1

1. Form Type: **Form A1 - Institutional Profile**
2. Select the academic year.
3. Choose the Excel file (`.xlsx` or `.xls`).
4. Click **Upload File**.

This creates the institution record.

### 7.3 Upload the other forms

1. Select Form B/C, E5, or PRC.
2. Select academic year.
3. Select the institution (this list comes from Form A1 uploads).
4. Upload the Excel file.

For Form B/C, all program tabs are read automatically (Doctoral, Masters, Baccalaureate, and so on).

### 7.4 View reports

Go to **Consolidated Data** to filter, use the pivot view, and export to Excel.

---

## 8. Available npm scripts

### Backend (`cd backend`)

| Command | Purpose |
|---------|---------|
| `npm install` | Install packages |
| `npm run dev` | Start the API with auto-reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server (`node dist/server.js`) |

### Frontend (`cd frontend`)

| Command | Purpose |
|---------|---------|
| `npm install` | Install packages |
| `npm run dev` | Start the Vite development server on port 3050 |
| `npm run build` | Create a production build in `frontend/dist` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## 9. API endpoints

Base URL: `http://localhost:5050/api`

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

## 10. Database tables created by the system

When the backend starts, Sequelize creates these tables if they do not exist:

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

You can view them in phpMyAdmin under the `hemis_db` database.

---

## 11. Troubleshooting

### MySQL is not running / `Unable to connect to the database`

- Open XAMPP and start **MySQL**.
- Confirm `hemis_db` exists in phpMyAdmin.
- Confirm `backend/.env` matches your MySQL host, user, and password.
- Default XAMPP port is `3306`. If another program uses 3306, MySQL will fail to start.

### `'node' is not recognized` or `'npm' is not recognized`

- Install Node.js LTS.
- Close and reopen the terminal.
- Run `node -v` again.

### Port 5050 or 3050 is already in use

Another program is using that port. Close the other HEMIS terminals first.

To find what is using a port on Windows:

```powershell
netstat -ano | findstr :5050
netstat -ano | findstr :3050
```

Then stop that process, or change the port only if you also update the frontend API URL / Vite proxy.

### Frontend opens but data does not load

- Backend must be running on http://localhost:5050
- Open http://localhost:5050/api/health
- Check the backend terminal for errors
- Hard-refresh the browser (`Ctrl + F5`)

### `copy .env.example .env` failed

Make sure the terminal is inside the `backend` folder, not the project root.

```powershell
cd D:\xampp\htdocs\chedro3-hemis-system\backend
copy .env.example .env
```

Change the path if your project is in a different folder.

### Upload failed / institution dropdown is empty

- Create an academic year first.
- Upload **Form A1** before B/C, E5, or PRC.
- Use official HEMIS Excel files (`.xlsx` or `.xls` only).
- For Form B/C, keep the original sheet tab names.

### `npm install` is very slow or fails

- Check internet connection.
- Delete `node_modules` and `package-lock.json` only if a teammate asks you to, then run `npm install` again.
- Do not copy `node_modules` from another computer. Always run `npm install` on your own machine.

### Tables look outdated after a code change

Stop the backend (`Ctrl + C`) and start it again with `npm run dev`. The server syncs models on startup.

---

## 12. Rules for OJT developers

1. Always start MySQL before the backend.
2. Keep **two terminals** open: backend and frontend.
3. Do not commit `backend/.env`, `node_modules`, or log files.
4. Copy `.env.example` to `.env`. Do not invent a different database name unless the team agrees.
5. Do not edit files inside `node_modules`.
6. After changing backend code, watch the backend terminal for errors.
7. After changing frontend code, the browser usually reloads by itself. If not, refresh.
8. Test upload with a sample Excel file after parser or upload changes.
9. Ask before deleting database records. Upload and delete actions can remove real HEMIS data.
10. Write clear commit messages if the team uses Git.

---

## 13. Suggested first tasks for new OJT members

1. Finish the setup in this README until http://localhost:3050 opens.
2. Open http://localhost:5050/api/health and confirm the API is running.
3. Create academic year `2026-2027`.
4. Upload a sample Form A1, then Form B/C.
5. Open Dashboard, Institutions, Programs, and Consolidated Data.
6. Read these files next:
   - `backend/src/server.ts`
   - `backend/src/routes/upload.routes.ts`
   - `backend/src/services/excelParser/`
   - `frontend/src/App.tsx`
   - `frontend/src/pages/Upload.tsx`

If a step fails, copy the **exact error message** from the terminal and send it to your supervisor. Do not skip the error.
