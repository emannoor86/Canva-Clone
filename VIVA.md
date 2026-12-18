# Canva Semester Project — Viva Preparation

## 1. Introduction (say this in class)

"My project is an independent educational Canva-style graphic design platform. A user can browse categories and templates, register or log in, create designs from scratch or from a template, change text, shapes and colors in a canvas editor, download PNG images, and manage saved designs. The five main navigation pages are the original Home, Templates, Projects, Brands and AI Tools. The backend uses Express MVC and stores data in MongoDB Atlas."

## 2. Objectives

- Build a fully connected multipage app rather than static HTML.
- Separate responsibilities so code remains easy to maintain and demonstrate.
- Implement actual MongoDB CRUD through HTML forms.
- Authenticate users and securely restrict their own designs.
- Provide a working graphic design editor.
- Organize source code and dependencies for GitHub submission.

## 3. Technology stack

| Technology | Why used |
|---|---|
| HTML5 | Structure of every page and forms |
| Tailwind CSS | Utility classes for responsive styles; no custom CSS |
| JavaScript | Canvas editor, previews, DOM events and local idea suggestions |
| Node.js | Runs JavaScript on the server |
| Express.js | HTTP routing and middleware |
| MongoDB Atlas | Cloud document database |
| Mongoose | Schemas, validation, models and MongoDB operations |
| express-session | Server-side authenticated session ID |
| connect-mongo | Persist sessions in MongoDB |
| bcryptjs | Hash and compare passwords |
| Git/GitHub | Version control and submission |

## 4. MVC — understand the four pieces

Think of a restaurant: the route is the menu/order counter, the controller is the chef deciding what to do, the model is the organized pantry interface, and the view is the finished meal served to the customer.

- Model: data schema and storage operations. User, Template, Design.
- View: HTML plus Tailwind classes, with data values supplied by the controller.
- Controller: decides what happens when a request arrives. It validates input, calls the model and sends a view or redirect.
- Route: tells Express which controller to call for a particular URL and method.

Example from routes/designRoutes.js:

```js
router.post('/designs/:id/rename', requireAuth, c.rename);
```

The browser submits a rename form using POST. Express matches the route. requireAuth checks that a user has logged in. c.rename reads req.params.id, validates req.body.title, and calls Design.findOneAndUpdate with both the ID and owner. If no document matches, it responds with 404. Otherwise it redirects to Projects. MongoDB is updated, not just the visible card.

## 5. app.js, config, routes and middleware

- app.js calls express(), configures body parsing, static files, security headers, sessions and CSRF middleware, attaches routers, handles errors and starts the server after database connection.
- config/db.js calls mongoose.connect(uri) once. Models share the same connection.
- express.urlencoded({extended:false}) parses standard HTML form input into req.body. GET search parameters are req.query; :id in an Express route becomes req.params.id.
- express.static serves public CSS, JS and assets. HTML views stay outside public and are served through controllers, so a protected editor cannot be accessed as an unguarded static file.
- Routes use requireAuth before protected operations. The user ID is obtained from the authenticated session, never from a submitted owner field.
- CSRF: a random secret token belongs to the user's session and is placed in a hidden field on every POST form. On submission the middleware compares the values. A forged form from another site lacks the correct token.

## 6. Data models

- User fields: _id, name, email (unique), passwordHash (hidden by default), brandName, brandColor, brandFont, timestamps.
- Template fields: _id, slug (unique), title, description, category, inspiration image, featured, canvas content.
- Design fields: _id, owner (references User), title, optional source template, canvas content and timestamps.
- Canvas content: width, height, background and elements array. Each element has an ID, type, x/y, width/height, and color. Text also has content, font, font size and bold status.
- MongoDB records are stored as BSON documents. Embedded canvas elements are stored inside a Design document, useful because one save updates the graphic as one unit.
- Unique indexes prevent duplicate emails and duplicate seed slugs. An owner + updatedAt index helps list personal designs.

## 7. CRUD (show this with MongoDB Atlas open)

| Action | Form / request | Model operation | Result |
|---|---|---|---|
| Create | POST /designs | Design.create | New owned design |
| Create from template | POST /templates/:slug/use | Template.findOne then Design.create | Independent copy |
| Read | GET /projects.html | Design.find({owner}) | Dashboard with saved records |
| Read one | GET /designs/:id/editor | Design.findOne({_id,owner}) | Loads real saved JSON |
| Update | POST /designs/:id/update | Design.findOneAndUpdate | Save new title/background/elements |
| Rename | POST /designs/:id/rename | Design.findOneAndUpdate | New title |
| Delete | POST /designs/:id/delete | Design.findOneAndDelete | Remove owned design |

HTML forms normally support GET and POST. We use explicit POST routes for rename/delete so clicking a GET link never changes stored data. A 303 redirect after each successful POST prevents an accidental duplicate submission when the user refreshes. Template catalogue operations are seed insert and read; user design CRUD satisfies the teacher's mandatory CRUD requirement.

## 8. Authentication explained

1. User submits registration name, email, password and confirmation.
2. Controller validates fields, hashes the password using bcrypt.hash(password, 12), and inserts User. The database never receives the original password.
3. Log in: look up normalized email, then bcrypt.compare(plainPassword, passwordHash).
4. If successful, regenerate the session ID to protect against session fixation, store the user's ID and name, and send an HttpOnly SameSite cookie.
5. express-session and connect-mongo save the session server-side in the database. Subsequent browser requests include the cookie, enabling Express to load the corresponding session.
6. requireAuth redirects unauthenticated GET requests to Login and rejects unauthenticated POST requests.
7. Every design-specific Mongoose query includes owner = session user ID. Even guessing another design ID is not sufficient to access it.
8. Logout destroys the server-side session and clears the browser cookie.

Development uses HTTP localhost. Production mode requires HTTPS with secure cookies, strong secrets and appropriate network/proxy configuration.

## 9. Editor explained step by step

- editor.html contains the toolbar, element panel, canvas and a Save form.
- designController.editor retrieves one Design record from MongoDB, checks its owner, then injects a safely serialized JSON document into a non-executable script element.
- editor.js reads that data and keeps the working copy in browser memory. It does not write to a database until a form is submitted.
- render.js uses CanvasRenderingContext2D to clear/fill a background, draw each rectangle or ellipse, and draw wrapped text.
- Adding a shape creates one JS object and pushes it into elements.
- Selecting uses the pointer coordinate converted into design-space coordinates: (pointer position - canvas left/top) multiplied by the ratio of internal canvas pixels to rendered size.
- Hit testing checks elements from front to back. The selected ID determines which element is edited.
- Dragging changes x/y, resizing changes width/height, and clamping keeps elements inside canvas boundaries.
- Inputs update text, font size, font family, color or background, then redraw.
- Save sets the hidden content input to JSON.stringify(design). The HTML form posts title/content/CSRF to the update route.
- validateContent on the server checks dimensions, color format, element types and count, sizes, positions and text lengths. Only safe normalized fields are persisted.
- PNG export creates a separate canvas with no selection outline and uses toBlob('image/png') to download a real image. Save and export are distinct.
- Project thumbnails and template previews reuse the same render.js function.

## 10. Data seeding

seed/templates.js defines 22 original editable design compositions across multiple categories. seed/seed.js connects using MONGO_URI and runs bulkWrite updateOne operations filtered by slug, with $setOnInsert and upsert:true. Existing templates remain untouched and running the seed repeatedly will not create duplicates. Templates are copied into user designs, never modified directly.

## 11. How all pages connect

Home → Templates → Category → Template preview → Log in or sign up → Use This Template → Editor → Save → Projects → Reopen/rename/delete.

Home → Login → Projects → Create a design → Editor.

Brands → save account brand settings → Editor → apply brand color/font.
AI Tools → rule-based idea generator → create a design with a suggested title.
Profile → display name form → update User.

There are exactly five main sections; supporting views are extra routes beneath that navigation. The original pages' layouts remain, while data shown in galleries/projects is now live.

## 12. Teacher questions and answers

**Q: Why MVC instead of everything in app.js?**  
A: Each responsibility has one home. Changing a route does not require rewriting a database schema. Controllers can be tested and maintained separately.

**Q: What is Node versus Express?**  
A: Node is the runtime that executes JS outside a browser. Express is the web framework that provides routing, request/response and middleware.

**Q: What is Mongoose versus MongoDB?**  
A: MongoDB is the database. Mongoose is an object-document mapper that describes schemas, validates data, and sends queries to MongoDB.

**Q: Where is your cloud connection?**  
A: config/db.js reads MONGO_URI from the environment and connects once before Express starts.

**Q: How does the controller obtain form input?**  
A: express.urlencoded parses POST fields into req.body, route parameters into req.params, and URL query parameters into req.query.

**Q: Where exactly is CRUD implemented?**  
A: designRoutes maps request URLs to designController, which calls create/find/findOneAndUpdate/findOneAndDelete in designModel.

**Q: Why not use browser localStorage?**  
A: It is client storage only and not shared across devices. Our records persist in MongoDB and are linked to authenticated users.

**Q: Why not send passwords to MongoDB directly?**  
A: We use salted bcrypt hashes. Hashing is one-way and bcrypt.compare verifies a supplied password against the stored hash.

**Q: What is the difference between session and cookie?**  
A: The session holds server-side state. The cookie is a browser identifier used to retrieve the session. A cookie does not hold the user's password.

**Q: What stops users from changing the ID in the URL?**  
A: The controller queries by both the submitted design ID and the current session's owner ID and returns 404 if no record exists.

**Q: Why is POST used for Delete?**  
A: Native HTML forms support GET and POST. POST makes an intentional data-changing submission with CSRF protection; GET remains read-only.

**Q: Is the editor functional?**  
A: Yes: the canvas uses real JS rendering, supports text and shapes, position, resizing, selection, background and export. Save posts the full normalized design document to MongoDB.

**Q: Does the AI page use ChatGPT?**  
A: No. It provides a transparent local rule-based idea generator. No paid API or external model is required.

**Q: Can this edit videos or multi-page presentations?**  
A: No. This semester scope is a single-canvas graphic editor. Presentation, video cover, website and sheet graphics are static design formats.

**Q: Where is CSS?**  
A: src/input.css imports Tailwind. Utility classes are written in the HTML and JS, and npm run build:css creates public/output.css. No custom CSS rules were authored.

**Q: Why is .env excluded from GitHub?**  
A: It contains database credentials and session secrets. .env.example shows variable names but contains no real secrets.

**Q: What happens if Atlas is unreachable?**  
A: Startup fails before the server accepts requests; check URI, Atlas IP allowlist, credentials and network connectivity.

## 13. Suggested 3-minute demonstration

Start server → show Home and Templates → register → select template → add text and shape → change background, drag/resize → save → show project in MongoDB Atlas → reopen → rename → delete → logout and demonstrate protected route. Explain the route, controller and model for the rename operation and point to the matching Atlas record.

## 14. Honest scope

This is a university-scale independent app, not Canva's entire commercial product. It does not implement collaborative editing, paid subscriptions, real AI generation, image upload, video editing or multi-page documents. The original navigation/visual design was preserved and extended. Atlas validation must be carried out using your own credentials; use the test instructions before presentation.
