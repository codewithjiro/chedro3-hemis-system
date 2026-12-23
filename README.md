# HEMIS Data Management System

Higher Education Management Information System for **CHED Regional Office III**.

This system stores data submitted by Higher Education Institutions (HEIs). Users upload official HEMIS Excel files, the system reads the sheets, saves the records in MySQL, and shows the data in dashboards, lists, and consolidated reports.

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
├── README.md
├── .gitignore
├── backend/                  ← API server
│   ├── .env.example          ← copy this to .env
│   ├── .env                  ← local database settings. Do not share or commit this file
│   ├── package.json
│   ├── tsconfig.json
│   ├── uploads/
│   ├── scripts/
│   └── src/
│       ├── server.ts
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── middleware/
│       └── types/
└── frontend/                 ← web app
    ├── package.json
    ├── vite.config.ts        ← frontend port 3050, API proxy to 5050
    ├── index.html
    ├── public/logo/
    └── src/
        ├── pages/
        ├── components/
        ├── hooks/
        └── lib/api.ts
```

---

## 4. Software required

Install these before running the project.

### 4.1 Node.js (includes npm)

1. Download the LTS version from https://nodejs.org  
   Use **Node.js 18 or newer**. Node 20 LTS is recommended.
2. Run the installer and keep the default options. Make sure **npm** is included.
3. Close and reopen Command Prompt, PowerShell, or the VS Code terminal.
4. Check that the install worked:

```powershell
node -v
npm -v
```

Version numbers should appear, for example `v20.x.x` and `10.x.x`.

If `'node' is not recognized` appears, Node.js is not installed or the terminal was not restarted.

### 4.2 XAMPP (MySQL)

1. Download XAMPP from https://www.apachefriends.org
2. Install it. The usual path is `C:\xampp`.
3. Open **XAMPP Control Panel**.
4. Click **Start** on **Apache** and **MySQL**.
5. Both should turn green.

MySQL must be running every time the system is used.

### 4.3 Git

Git is needed to clone the repository.

- Download: https://git-scm.com/download/win

### 4.4 Code editor (recommended)

- Visual Studio Code: https://code.visualstudio.com

---

## 5. Get the project files

### Option A — Clone from GitHub

The repository is private. The GitHub account must have access before cloning.

```powershell
git clone https://github.com/ClarenceEstacio/chedro3-hemis-system.git
cd chedro3-hemis-system
```

### Option B — Use an existing project folder

If the files are already on the computer, open that folder in the terminal. Example:

```powershell
cd D:\xampp\htdocs\chedro3-hemis-system
```

Use the actual folder path on that computer.

---

## 6. First-time setup

Use **two terminals**. One for the backend, one for the frontend. Keep both open while using the system.

### Step 1 — Start MySQL

1. Open XAMPP Control Panel.
2. Start **MySQL**.
3. Start **Apache** if phpMyAdmin is needed.

### Step 2 — Create the database

1. Open http://localhost/phpmyadmin
2. Click **New** on the left sidebar.
3. Database name: `hemis_db`
4. Collation: `utf8mb4_general_ci`, or leave the default.
5. Click **Create**.

Tables do not need to be created by hand. The backend creates and updates tables automatically when it starts.

Default XAMPP MySQL login:

| Setting | Default value |
|---------|----------------|
| Host | `localhost` |
| Port | `3306` |
| User | `root` |
| Password | *(empty)* |

If the MySQL `root` user has a password, put it in `.env` in the next step.

### Step 3 — Create the backend `.env` file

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

Open `backend/.env` and check the values:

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

Notes:

- If MySQL has **no password**, leave `DB_PASSWORD=` empty.
- If MySQL **has a password**, set `DB_PASSWORD=yourpassword` with no extra spaces.
- Keep `PORT=5050`. The frontend is already configured to call this port.
- Do not upload or commit `.env`. It is already listed in `.gitignore`.

### Step 4 — Install backend packages and start the API

Stay in the `backend` folder:

```powershell
npm install
npm run dev
```

Wait until messages similar to these appear:

```text
Database connection established successfully.
Database models synchronized.
Server is running on http://localhost:5050
```

Leave this terminal open.

To confirm the API is running, open:

http://localhost:5050/api/health

Expected response:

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

The HEMIS dashboard should appear.

---

## 7. How to run the system after the first setup

`npm install` is not needed every day. Run it again only if `package.json` changed or `node_modules` is missing.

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

## 8. How to use the system after setup

### 8.1 Add an academic year

1. Go to **Upload Data**.
2. Click **Add New** beside Academic Year.
3. Type a label such as `2026-2027`.
4. Click **Add**.

### 8.2 Upload Form A1

1. Form Type: **Form A1 - Institutional Profile**
2. Select the academic year.
3. Choose the Excel file (`.xlsx` or `.xls`).
4. Click **Upload File**.

This creates the institution record.

### 8.3 Upload the other forms

1. Select Form B/C, E5, or PRC.
2. Select the academic year.
3. Select the institution. This list comes from Form A1 uploads.
4. Upload the Excel file.

For Form B/C, all program tabs are read automatically (Doctoral, Masters, Baccalaureate, and so on).

### 8.4 View reports

Go to **Consolidated Data** to filter, use the pivot view, and export to Excel.

---

## 9. Available npm scripts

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

## 10. API endpoints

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

## 11. Database tables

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

These tables can be viewed in phpMyAdmin under the `hemis_db` database.

---

## 12. Troubleshooting

### MySQL is not running / `Unable to connect to the database`

- Open XAMPP and start **MySQL**.
- Confirm `hemis_db` exists in phpMyAdmin.
- Confirm `backend/.env` matches the MySQL host, user, and password.
- The default XAMPP port is `3306`. If another program uses 3306, MySQL will fail to start.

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

Stop that process, or change the port only if the frontend API URL and Vite proxy are also updated.

### Frontend opens but data does not load

- The backend must be running on http://localhost:5050
- Open http://localhost:5050/api/health
- Check the backend terminal for errors
- Hard-refresh the browser (`Ctrl + F5`)

### `copy .env.example .env` failed

Make sure the terminal is inside the `backend` folder, not the project root.

```powershell
cd D:\xampp\htdocs\chedro3-hemis-system\backend
copy .env.example .env
```

Change the path if the project is in a different folder.

### Upload failed / institution dropdown is empty

- Create an academic year first.
- Upload **Form A1** before B/C, E5, or PRC.
- Use official HEMIS Excel files (`.xlsx` or `.xls` only).
- For Form B/C, keep the original sheet tab names.

### `npm install` is very slow or fails

- Check the internet connection.
- Do not copy `node_modules` from another computer. Run `npm install` on the computer being used.

### Tables look outdated after a code change

Stop the backend (`Ctrl + C`) and start it again with `npm run dev`. The server syncs models on startup.

### Git clone failed / repository not found

- Confirm the GitHub account is logged in and has access to the private repository.
- Confirm the clone URL: `https://github.com/ClarenceEstacio/chedro3-hemis-system.git`
