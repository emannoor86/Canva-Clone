# Canva — University Semester Project

An independent, Canva-inspired graphic design workspace, built by extending the five-page HTML/Tailwind frontend supplied with the assignment. **Not affiliated with Canva Pty Ltd.** The name is used for educational identification only.

## 1. What's included

The five top-level navigation pages remain Home, Templates, Projects, Brands and AI Tools. Their original sidebars, headers, colors, card structures, typography, sections and photo references have been retained wherever possible. Dynamic forms, search results, saved design cards, and account controls have been added. Account, category, detail, create and editor pages support these five navigation levels; they are not extra top-level sections.

- Home: categories, template search and featured MongoDB templates.
- Templates: gallery, category pages, search and sort, actual editable preview.
- Projects: protected dashboard displaying the authenticated user's own designs.
- Brands: original inspiration page, plus a personal MongoDB-backed brand kit (name, color, font).
- AI Tools: original inspiration page, plus a local rule-based brief/idea generator. No paid or external AI API, and no claim of generative AI.
- Editor: single-page canvas; text/rectangle/ellipse, font/size/color, background, drag, resize, delete, ordering, save and PNG download. No multi-page slide decks, video rendering, real spreadsheets or deployed websites; those categories provide single graphic compositions/covers.

The supplied archive contained only the five original frontend pages, Tailwind CSS and dependencies, not the stated classCode.zip or previous database/backend. We followed the MVC/MVCDB architecture described in the brief rather than inventing a student-management feature.

## 2. Run on Windows with VS Code

### Step A — extract and open folder

1. Download and extract the ZIP using File Explorer (right-click > Extract All).
2. Open VS Code. Choose **File > Open Folder** and select the extracted **canva** folder.
3. Open **Terminal > New Terminal** (PowerShell). Verify you are in the folder containing package.json, app.js, and .env.example:

```powershell
Get-Location
Get-ChildItem -Force
Test-Path .\package.json
node --version
npm --version
```

The Test-Path command must return True. Install Node.js 22 LTS or newer if missing. If you see an outer folder, enter the inner canva folder first using `cd .\canva`.

### Step B — install the packages

```powershell
npm install
```

Do not use Live Server or open the HTML files directly. Express serves every page and must be running. No EJS or other template framework is used. Tailwind generates the CSS using HTML/JS utility classes. Font Awesome is a locally installed icon font, not a second UI styling framework.

### Step C — configure MongoDB Atlas

You can reuse your **existing Atlas cluster and database user**. You do **not** need to share credentials with anyone, including ChatGPT.

1. Sign in to MongoDB Atlas and open your project and cluster.
2. Under Database Access, create or reuse a database user with read/write permission for the intended database. This is different from your Atlas account login.
3. In Network Access, allow your current IP address. Avoid opening access to all addresses unless temporarily required and approved by your project policy.
4. In the cluster's Connect > Drivers (Node.js), copy the connection URI. Replace the username, password, and cluster placeholders. URL-encode any special characters in the password (for example, @ becomes %40).
5. For a fresh logical database use `canva_semester` before the question mark in the URI. You may instead reuse your previous database name. Collections are named `canva_users`, `canva_templates`, `canva_designs`, and `canva_sessions` to avoid common older names such as users/templates/designs. If those prefixed collections already exist, they will be reused; back them up first. There is no automatic migration of records from a different older schema.

In PowerShell:

```powershell
Copy-Item .env.example .env
code .env
```

Set the values in .env (illustrative placeholders only):

```dotenv
PORT=3000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/canva_semester?retryWrites=true&w=majority
SESSION_SECRET=YOUR_PRIVATE_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
NODE_ENV=development
```

Generate a random session secret locally and paste its output into .env:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Save .env. Do not paste your real URI into GitHub, WhatsApp, screenshots, or chat. The ZIP contains only .env.example. No credentials or MongoDB data dump are included.

### Step D — seed and run

```powershell
npm run seed
npm start
```

Wait until the terminal prints MongoDB connected and Canva is running. Open **http://localhost:3000**. Keep the terminal running. Press Ctrl+C to stop it.

For development (restart automatically when backend files change):

```powershell
npm run dev
```

If you add Tailwind classes while editing, run `npm run build:css` again. `npm start` and `npm run dev` rebuild CSS initially. The compiled Tailwind output is included so the project is also easy to inspect. There is no handwritten CSS; src/input.css contains only the Tailwind import.

The seed is idempotent: 22 template records are inserted on the first run, and repeating the command adds only missing slugs. It does not delete or overwrite existing templates.

## 3. Demo walkthrough

1. Open Home and search "cafe". Open the result, or browse Templates > Presentations.
2. View an editable template preview. Log in or register if prompted and press Use This Template.
3. In Editor, add text/rectangle/circle. Select an element using the canvas or list.
4. Edit text, font, position, size or color. Drag the element to move and the purple corner to resize. Change background and try Download PNG. The PNG does not include selection handles.
5. Click Save design to persist changes to MongoDB. Downloading is separate from saving.
6. Open Projects, search your title, reopen/edit it, rename it, then delete using the confirmation form.
7. Visit Profile to change your display name. Visit Brands to choose and save your brand name/color/font; use those settings from the editor. Visit AI Tools to enter a topic, generate a local brief, copy it or start a titled design.
8. Log out, then try Projects (you should be redirected to Login).
9. Register a second user; their dashboard is independent. Editing another user's design URL is rejected.

Saving is explicit, not automatic; the editor warns before leaving unsaved changes. Video, website and spreadsheet template categories create static graphics, not actual video/web/spreadsheet files.

## 4. Folder and file responsibilities

```text
canva/
  app.js                    Express app, session middleware, routes, startup
  config/db.js              Single Mongoose connection
  routes/                   URL mappings only
    pageRoutes.js           Home, Brands, AI tools
    authRoutes.js           Login/register/logout endpoints
    templateRoutes.js       Gallery, categories, preview, template copy
    designRoutes.js         Dashboard, editor, form CRUD
    userRoutes.js           Profile / brand kit
  controllers/              Business logic, validation, queries and responses
    pageController.js
    authController.js
    templateController.js
    designController.js
    userController.js
  models/                   Mongoose schemas
    userModel.js
    templateModel.js
    designModel.js
    contentSchema.js         Shared design element/canvas schema
  middleware/auth.js        Session authorization + CSRF form protection
  views/                    Five original main pages + supporting HTML views
  public/
    components/             Shared header/footer for newly added pages
    js/render.js            Canvas rendering and preview fallback
    js/editor.js            Editor events + form serialization
    js/layout.js            Confirmation and back navigation
    js/ideas.js             Rule-based idea generator
    assets/photos/          Locally packaged original referenced photos
    output.css              Generated Tailwind utilities
  src/input.css             Tailwind import (no custom CSS)
  seed/templates.js         Original, editable starter designs
  seed/seed.js              Idempotent MongoDB insert/upsert
  utils/helpers.js          Validation and safe escaping helpers
  utils/view.js             Loads HTML files and replaces trusted slots
  utils/cards.js            Reusable server-rendered card and filter markup
  tests/                    Unit and MongoDB integration tests
  package.json              npm commands / dependencies
  package-lock.json         Reproducible dependency versions
  .env.example              Safe configuration example
  .gitignore                 Excludes secret and generated dependency files
  README.md
  VIVA.md
  TESTING.md
```

MVC flow: browser submits HTML **form** → Express route → middleware → controller → Mongoose model → MongoDB → redirect/read → HTML view. Views are plain HTML plus clearly commented server data slots; utils/view.js fills only named slots from trusted generated HTML or escaped data. Routes do not contain database logic. The browser canvas is not the database. It serializes the current design into a hidden HTML form field when Save is clicked.

## 5. Main route table

| Method | Route | Purpose | Login required |
|---|---|---|---|
| GET | / or /index.html | Home | No |
| GET | /templates.html?search=&category=&sort= | Gallery | No |
| GET | /category/:category | Category listing | No |
| GET | /template/:slug | Editable preview | No |
| GET | /register.html, /login.html | Auth forms | No |
| POST | /register, /login | Register or authenticate | No |
| POST | /logout | Destroy session | Yes |
| GET | /projects.html (also /dashboard.html) | Read own designs | Yes |
| GET | /create.html | Create form | Yes |
| POST | /designs | Create blank design | Yes |
| POST | /templates/:slug/use | Create copy from template | Yes |
| GET | /designs/:id/editor | Read one owned design | Yes |
| POST | /designs/:id/update | Save title, elements and background | Yes |
| POST | /designs/:id/rename | Update title | Yes |
| POST | /designs/:id/delete | Delete owned record | Yes |
| GET | /profile.html | Read account | Yes |
| POST | /profile | Update display name | Yes |
| GET | /brands.html | Brand page + account brand form | Conditional |
| POST | /brand | Save personal brand settings | Yes |
| GET | /ai.html | Creative ideas | No |

HTML forms support GET and POST natively; update/delete use explicit POST action routes (not fake GET mutations). All mutate routes require a CSRF token. All user Design queries include the authenticated owner. No browser localStorage is used for design storage.

## 6. Git and GitHub (exact PowerShell commands)

Create a new **empty** repository on GitHub (private if required by your teacher); do not initialize it with README or license. In VS Code inside the extracted canva folder:

```powershell
git init
git branch -M main
git add .
git status --short
git check-ignore .env
git diff --cached --name-only
```

Ensure .env and node_modules are NOT staged. .env.example and package-lock.json should be staged. If Git requires identity:

```powershell
git config user.name "Your Name"
git config user.email "your-github-email@example.com"
```

Commit and push (replace YOUR_USERNAME and YOUR_REPO):

```powershell
git commit -m "Build Canva semester project with MVC and MongoDB Atlas"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

If you receive "remote origin already exists", use `git remote -v`; only update the URL if you are certain it is the intended new repository. Never use git add -f .env. If you ever committed a secret, rotate it immediately; removing a file in a later commit does not erase history.

## 7. Troubleshooting

| Error | Fix |
|---|---|
| npm cannot find package.json | Open the inner canva folder; run Test-Path .\package.json. |
| npm is not recognized | Install supported Node.js, restart VS Code. |
| npm.ps1 execution is disabled | Use `npm.cmd install`, `npm.cmd run seed`, `npm.cmd start` or a Command Prompt terminal. |
| MONGO_URI invalid / missing | Copy .env.example to .env and fill real values. Ensure file isn't .env.txt. |
| Authentication failed | Check Database Access user/password, permission and URI encoding. |
| Server selection timeout | Check Atlas cluster is running, current IP is allowed and network/DNS is reachable. |
| SESSION_SECRET error | Generate a private 32-byte random hex string; save it in .env. |
| EADDRINUSE 3000 | Stop the process using port 3000, or change PORT in .env and open the new localhost port. |
| Empty gallery | Run npm run seed against the same database name used by app.js. |
| Protected page redirects | Register/login and retain browser cookies. Use localhost over HTTP with development mode. |
| CSS absent | npm install then npm run build:css. Use server URL, not Live Server. |
| Invalid form / 403 | Reload the page for the current session's CSRF token. |
| Production login won't stay signed in on localhost | Use NODE_ENV=development locally. Production uses secure HTTPS cookies. |

## 8. Verification and assets

See TESTING.md for what was tested and what still requires your Atlas connection. Original supplied Unsplash photo references are packaged locally and their source URLs are listed in public/assets/photos/sources.json. Editable slide/card content is original text and primitive shapes generated for this project; gallery photos are inspiration imagery, not editable layers. Before public redistribution, check the original photo permissions and trademark usage for your intended publication. Font Awesome is an installed dependency with its upstream licenses.
