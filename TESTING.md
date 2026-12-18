# Test and Verification Report

## Actual verification performed during development

All application testing used MongoDB Community Server 7.0.28 in a temporary, isolated local directory. The app used its real Mongoose models, database queries, MongoDB-backed session store, forms, and Express routes. No mock database, localStorage workaround, or fake CRUD was used. MongoDB Atlas is configured for the final application but was **not contacted** because no real credentials were supplied. The user should run the seed and smoke checks against their Atlas database before submission.

| Test | Observed result |
|---|---|
| Unit tests: blank canvas, all seed templates, validation, safe text and redirect handling | 4/4 passed |
| Real MongoDB integration suite | 1/1 comprehensive workflow passed |
| First and repeat seed | 22 added on first seed; 0 duplicates on repeat |
| Homepage and all five top-level routes | Passed |
| Template category, search and sort; preview and creation | Passed |
| Registration; duplicate-email rejection; bcrypt password hash | Passed |
| Successful/failed login, session and logout | Passed |
| Protected editor/dashboard/profile routes | Passed |
| Create blank design; update stored title, background and content | Passed |
| Read saved design, search projects, rename and delete | Passed |
| Cross-user read, update, rename and delete rejection | Passed |
| Missing CSRF token and invalid canvas content | Rejected correctly |
| Profile name and brand kit updates | Passed |
| Automated headless Chromium user workflow | Passed |
| Browser editor: add/edit text, rectangle/circle, drag and resize, remove element | Passed |
| Browser editor: PNG download, save, reload/reopen persisted contents | Passed |
| Browser project rename/delete, brand kit and rule-based idea generator | Passed |
| Mobile width (390 px) on five original pages | No horizontal page overflow observed |
| Atlas connection using your actual credentials | Not tested; requires your URI and Atlas network access |
| AI idea generation | Local rule-based generator only; no external AI model |
| Browser compatibility | Chromium tested; other browsers require local check |

The actual browser screenshots were inspected internally; original home and Projects styling was retained and new editor controls were visible. No real credentials, database dumps or test accounts are included in the ZIP.

## Run unit tests

Open the inner canva folder and execute:

```powershell
npm install
npm test
```

## Run integration tests against MongoDB Atlas

Set TEST_MONGO_URI in the PowerShell environment to the Atlas URI (do this locally; don't share it). The suite creates a randomly named `canva_test_...` database and drops **only** that database on completion. The database user must have permissions for the temporary database and dropDatabase. Never give broad database permissions to an application account solely for an assignment; if your Atlas account is limited, use a separate test cluster or temporarily provision a dedicated test user with appropriate permissions.

```powershell
$env:TEST_MONGO_URI = Read-Host "Enter your test MongoDB URI"
npm run test:integration
Remove-Item Env:TEST_MONGO_URI
```

With no TEST_MONGO_URI the integration file explicitly skips the test. This is **not** an integration pass.

## Optional repeatable Chromium browser check

Use a completely separate test database (not your existing project database). Seed and start the app on it. Browser check creates a unique temporary account and a design; deletion is tested but the test account remains in that test database. The script expects an installed Chrome/Edge/Chromium executable. In another terminal set its actual path, e.g.:

```powershell
$env:TEST_BROWSER = "1"
$env:TEST_BASE_URL = "http://localhost:3000"
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:browser
Remove-Item Env:TEST_BROWSER, Env:TEST_BASE_URL, Env:CHROME_PATH
```

The recorded run used an isolated headless Chromium executable; the distributed script uses an explicit executable path for portability. It does not install a browser. If Chrome is not installed, use your Edge executable path or perform the manual walkthrough.

## Before the viva

1. Configure real Atlas URI in .env, run seed twice and verify 22 templates (or more if reusing existing records), then npm start.
2. Register your own test account and create a design.
3. Open Atlas > Browse Collections. Show canva_users, canva_templates, canva_designs and canva_sessions.
4. Save, reopen, rename and delete. Confirm the database changes.
5. Log out and verify a protected Projects request redirects to Login.
6. Keep .env private. Don't screen-share the connection string.
