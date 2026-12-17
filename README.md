# CS 465: Full Stack Development I — Travlr Getaways

Welcome to the **Travlr Getaways** full-stack web application repository for **CS 465 (Full Stack Development I)** at Southern New Hampshire University (SNHU). Built across eight progressive milestones on the **MEAN stack** (MongoDB, Express, Angular, Node.js), this project delivers both a customer-facing travel portal (Express + Handlebars SSR) and a secured administrative Single-Page Application (Angular SPA) backed by a RESTful API and MongoDB persistence layer.

---

## Table of Contents

- [Portfolio Journal Reflection (Module Eight)](#portfolio-journal-reflection-module-eight)
  - [Architecture](#architecture)
  - [Functionality](#functionality)
  - [Testing](#testing)
  - [Reflection](#reflection)
- [Getting Started](#getting-started)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Module Development History](#module-development-history)
- [Git Branching Strategy](#git-branching-strategy)

---

## Portfolio Journal Reflection (Module Eight)

### Architecture

#### Compare and contrast the types of frontend development you used in your full stack project, including Express HTML, JavaScript, and the single-page application (SPA).

Throughout the Travlr Getaways project, three complementary frontend approaches were used, each suited to a different stage and user role:

1. **Static HTML & Express Static Assets (`public/*.html`):**
   - Initially, static HTML pages (`index.html`, `travel.html`, `rooms.html`, `meals.html`, `news.html`, `about.html`, `contact.html`) were served directly by Express using `express.static`. Static HTML is simple to host and fast to deliver, but every page duplication (headers, footers, trip cards) has to be maintained manually and cannot adapt dynamically to database changes without editing source files.
2. **Server-Side Rendered Express HTML with Handlebars (`app_server/views/*.hbs`) & JavaScript:**
   - Moving into an MVC architecture (`app_server/`), static markup was replaced by Handlebars templates (`index.hbs`, `travel.hbs`, `error.hbs`) and shared partials (`partials/header.hbs`, `partials/footer.hbs`). Instead of hardcoding trip cards, the Express controller (`app_server/controllers/travel.js`) executes server-side JavaScript (`fetch()` against `GET /api/trips`), receives live JSON data, and compiles complete HTML on the server using `{{#each trips}}` before sending the response to the browser. This improves SEO, reduces duplicated layout code, and keeps customer pages lightweight on the client, though each navigation still triggers a full server page reload.
3. **Angular Single-Page Application (`app_admin/`):**
   - For the administrative portal, an Angular SPA was built with TypeScript, Bootstrap 5, reactive forms, and client-side routing (`app_admin/src/app/app.routes.ts`). Unlike Express/Handlebars server rendering, the browser loads the Angular application bundle once and dynamically swaps views (`TripListing`, `AddTrip`, `EditTrip`, `Login`) via `Router` while exchanging only JSON payloads with `http://localhost:3000/api` through `HttpClient`. While an SPA has a steeper initial setup and build step than static HTML or Handlebars, it provides an app-like interactive experience, immediate client-side form validation, reactive state updates with Angular signals, and clean route/HTTP security integration (`authGuard` and `JwtInterceptor`).

#### Why did the backend use a NoSQL MongoDB database?

The backend (`app_api/`) uses **MongoDB** paired with **Mongoose** (`app_api/models/db.js`) because a document-oriented NoSQL database aligns naturally with a JavaScript/MEAN full-stack architecture:

- **Native JSON/BSON Alignment:** Trip packages and user records are stored as BSON documents that map directly to JavaScript objects and JSON payloads consumed by Express (`app_api`), Handlebars (`app_server`), and Angular (`app_admin`), eliminating the impedance mismatch and complex object-relational joins of SQL tables.
- **Flexible Schema Evolution with Application-Level Validation:** As the project evolved from static mockups (`name`, `image`, `description`) to full database records (`code`, `name`, `length`, `start`, `resort`, `perPerson`, `image`, `description` in `app_api/models/travlr.js`) and user credentials (`email`, `name`, `hash`, `salt` in `app_api/models/user.js`), MongoDB allowed rapid schema evolution while Mongoose enforced required fields, unique indexes (`code` and `email`), trimming, and type validation before persistence.
- **Scalability & Performance:** Document reads for catalog listings (`Trip.find({})`) and single-key lookups (`Trip.find({ code })`) retrieve complete trip records in a single query without multi-table joins, supporting straightforward horizontal scaling as catalog volume grows.

---

### Functionality

#### How is JSON different from JavaScript and how does JSON tie together the frontend and backend development pieces?

Although **JSON (JavaScript Object Notation)** originated from JavaScript object literal syntax, the two serve very different purposes:

- **JavaScript** is a full, Turing-complete programming language capable of executing logic, defining functions and classes, managing asynchronous control flow, and manipulating the DOM or Node.js runtime. JavaScript objects can contain methods, `undefined` values, comments, trailing commas, and unquoted property keys.
- **JSON** is a lightweight, language-independent **text data-interchange format**. It supports only structured data types (objects, arrays, strings, numbers, booleans, and `null`), requires double-quoted property names and strings, and prohibits functions, executable code, and comments.

In Travlr Getaways, JSON acts as the universal contract tying every tier of the stack together:

1. **Persistence to API:** MongoDB stores trip and user records as BSON documents, which Mongoose hydrates into JavaScript objects in `app_api/controllers/trips.js` and `app_api/controllers/authentication.js`. Express serializes those objects into JSON strings via `res.json(...)`.
2. **API to Customer Server (`app_server`):** `app_server/controllers/travel.js` sends an HTTP `GET` request with `'Accept': 'application/json'` to `/api/trips`, parses the JSON response via `response.json()`, and passes the resulting array to `travel.hbs` for server-side rendering.
3. **API to Admin SPA (`app_admin`):** `TripData` (`app_admin/src/app/services/trip-data.service.ts`) uses Angular's `HttpClient` to deserialize JSON arrays/objects into strongly typed TypeScript `Trip` and `AuthResponse` models, and serializes reactive form values back into JSON request bodies on `POST`, `PUT`, and authentication calls.

#### Provide instances in the full stack process when you refactored code to improve functionality and efficiencies, and name the benefits that come from reusable user interface (UI) components.

Several targeted refactorings improved maintainability, decoupled responsibilities, and reduced code duplication across the stack:

1. **Decoupling `app_server` from Direct Database Access (Module 5):**
   - Initially, `app_server/controllers/travel.js` queried Mongoose directly via `app_server/models/`. Refactoring the server controller to fetch from `GET /api/trips` and removing `app_server/models/` established a true separation of concerns: all database logic and validation now live exclusively in `app_api/`, allowing both the customer site and the Angular SPA to share a single API source of truth. Centralized JSON error handling was also added in `app.js` so `/api/*` errors always return structured JSON instead of HTML error pages.
2. **Backend Payload & Error-Handling Helpers (`app_api/controllers/trips.js`):**
   - Rather than repeating field extraction and Mongoose error checks (`ValidationError`, `CastError`, duplicate key `11000`) across `tripsAddTrip` and `tripsUpdateTrip`, shared helpers (`buildTripPayload` and `handleMutationError`) were extracted to keep CRUD handlers concise, consistent, and safe against unexpected request body fields.
3. **Shared Angular Form & Date Utilities (`app_admin/src/app/utils/trip-form.ts`):**
   - Both `AddTrip` and `EditTrip` needed identical reactive form validation rules, available image lists, and HTML `<input type="date">` / ISO-8601 conversions. Extracting `AVAILABLE_TRIP_IMAGES`, `createTripForm()`, `toDateInputValue()`, and `toIsoStartDate()` eliminated duplicate form logic across components.
4. **Centralized Authentication & Reusable UI Components (`app_admin/` and `app_server/`):**
   - Extracting `AuthenticationService` and `JwtInterceptor` removed manual token parsing and `Authorization` header logic from individual components and `TripData` calls.
   - Refactoring the trip catalog grid into a standalone `TripCard` component (`app_admin/src/app/trip-card/`)—alongside the `Navbar` component and Handlebars partials (`header.hbs`, `footer.hbs`)—demonstrated the core benefits of **reusable UI components**:
     - **Single Source of Truth & Consistency:** Updating markup, Bootstrap styling, currency/date formatting, or image fallbacks (`onImageError`) in `TripCard` updates every trip card uniformly.
     - **Separation of Concerns & Encapsulation:** `TripListing` manages list loading and array filtering, while each `TripCard` encapsulates its own edit navigation and inline delete confirmation state (`confirmingDelete`, `deleting`, `deleteError`) and communicates upward via `@Input() trip` and `@Output() tripDeleted`.
     - **Testability & Reusability:** Smaller, focused components and partials are straightforward to unit test (`*.spec.ts`) and reuse across future views without duplicating templates or event handlers.

---

### Testing

#### Methods for request and retrieval necessitate various types of API testing of endpoints, in addition to the difficulties of testing with added layers of security. Explain your understanding of methods, endpoints, and security in a full stack application.

A RESTful API maps standard **HTTP methods** to resource **endpoints** so clients can perform predictable operations and receive meaningful status codes:

- **Public Read Endpoints:** `GET /api/trips` and `GET /api/trips/:tripCode` retrieve trip collections or individual packages (`200 OK` or `404 Not Found`). Because `GET` requests are safe and idempotent, they can be tested quickly in a browser, via `curl`, or through automated unit tests without altering database state.
- **Authentication Endpoints:** `POST /api/register` and `POST /api/login` accept user credentials, validate required fields (`400 Bad Request`), check uniqueness (`409 Conflict` on duplicate email) or Passport `LocalStrategy` credentials (`401 Unauthorized` on invalid login), and return a signed JWT (`200 OK`).
- **Protected Mutating Endpoints:** `POST /api/trips` (`201 Created`), `PUT /api/trips/:tripCode` (`200 OK`), and `DELETE /api/trips/:tripCode` (`200 OK`) modify MongoDB state. Testing these requires verifying request payloads, Mongoose schema validation (`400 Bad Request` on missing fields or duplicate `code`), `404 Not Found` handling for nonexistent codes, CORS `OPTIONS` preflight responses, and database persistence after each call.

Introducing security layers—**PBKDF2-SHA512** salted password hashing (`app_api/models/user.js`), **Passport** local authentication (`app_api/config/passport.js`), **JWT** signing (`JWT_SECRET`, 1-hour expiry), Express **`authenticateJWT`** middleware (`app_api/routes/index.js`), Angular **`authGuard`** (`app_admin/src/app/guards/auth.guard.ts`), and **`JwtInterceptor`** (`app_admin/src/app/utils/jwt.interceptor.ts`)—makes testing significantly more involved:

- **Authentication Prerequisites & Token Lifecycle:** Protected `POST`, `PUT`, and `DELETE` endpoints can no longer be tested in isolation. Testers must first authenticate against `POST /api/login` (or `POST /api/register`), capture the returned JWT, and attach `Authorization: Bearer <token>` headers to subsequent requests—while managing token expiration and `JWT_SECRET` environment configuration.
- **Negative & Boundary Security Testing:** Every protected route and UI guard must be verified against missing headers, malformed Bearer strings, tampered signatures, and expired tokens to confirm that the API returns `401 Unauthorized` and the Angular SPA redirects unauthenticated users to `/login`.
- **Client-Side Isolation in Unit Tests:** Frontend tests (`jwt.interceptor.spec.ts`, `authentication.service.spec.ts`) must mock HTTP traffic with `HttpTestingController`, construct synthetic JWT payloads with controlled `exp` timestamps, and clear `localStorage` between runs so security behavior is verified deterministically without coupling unit tests to a live database.

---

### Reflection

#### How has this course helped you in reaching your professional goals? What skills have you learned, developed, or mastered in this course to help you become a more marketable candidate in your career field?

CS 465 has been directly aligned with my goal of building production-ready, end-to-end web applications as a software engineer. Rather than studying frontend markup, APIs, databases, and authentication in isolation, building **Travlr Getaways** from static HTML files all the way to a secured MEAN stack application showed me how architectural decisions ripple across every layer of a system.

Key skills I developed and strengthened through this course include:

- **Full-Stack MEAN Architecture & Separation of Concerns:** Designing a clean multi-tier application separating static/SSR customer delivery (`app_server`), a stateless REST API (`app_api`), NoSQL persistence (`MongoDB` + `Mongoose`), and an administrative Angular SPA (`app_admin`).
- **RESTful API Design & Data Modeling:** Writing Mongoose schemas with field-level validation and indexes, building full CRUD controllers (`GET`, `POST`, `PUT`, `DELETE`) with appropriate HTTP status codes, configuring CORS preflight handling, and managing database lifecycles and seeding.
- **Modern Angular SPA Development:** Creating standalone components, reactive forms, shared form/date utilities, signal-based UI state, RxJS `HttpClient` services, client-side routing, and Bootstrap 5 responsive layouts.
- **Application Security & Authentication:** Implementing salted PBKDF2-SHA512 password hashing, Passport local authentication, environment-configured JWT signing and verification, route guards (`CanActivateFn`), and HTTP interceptors.
- **Engineering Workflow & Verification:** Managing iterative feature delivery across Git branches (`module1` through `module7` and `main`), writing unit specs (`vitest` / Angular `TestBed`), testing endpoints with `curl`/`mongosh`, and documenting architectural evolution cleanly.

Together, these competencies—especially the ability to connect a typed SPA frontend to a secured, database-backed REST API while reasoning about refactoring, data serialization, and security testing—make me a stronger, more versatile candidate for full-stack and backend/frontend engineering roles.

---

## Getting Started

### Prerequisites

- **Node.js** (v18.x or newer recommended)
- **npm**
- **MongoDB** (v6.x or newer running locally on `mongodb://127.0.0.1:27017/travlr`)

### Installation & Environment Setup

1. Clone the repository and check out `main`:
   ```bash
   git clone https://github.com/BoomBloom/CS-465.git
   cd CS-465
   git checkout main
   ```
2. Install backend/server dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables for JWT authentication:
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET` inside `.env` with a strong secret value before starting the server.
4. Install Angular Admin SPA dependencies:
   ```bash
   cd app_admin
   npm install
   cd ..
   ```

### Populating the Database (Seeding)

Ensure your MongoDB service is running, then seed the `travlr` database from `data/trips.json`:

```bash
npm run seed
```

### Running the Application

Run the Express server (customer portal + REST API) and the Angular Admin SPA in separate terminals:

```bash
# Terminal 1: Express server & REST API on http://localhost:3000
npm start

# Terminal 2: Angular Admin SPA on http://localhost:4200
cd app_admin
npm start
```

- **Customer Portal (Handlebars SSR):** `http://localhost:3000/travel`
- **Customer Home & Static Pages:** `http://localhost:3000/` (`rooms.html`, `meals.html`, `news.html`, `about.html`, `contact.html`)
- **Admin SPA (Angular):** `http://localhost:4200/` (register or sign in at `/login` to add, edit, or delete trips)

### Running Angular Unit Tests

```bash
cd app_admin
npm test
```

### Database Inspection with `mongosh`

```bash
mongosh travlr
```

```javascript
show collections
db.trips.countDocuments()
db.trips.find().pretty()
db.users.find({}, { hash: 0, salt: 0 }).pretty()
```

---

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | No | Register a new admin user (`name`, `email`, `password`) and return a signed JWT |
| `POST` | `/api/login` | No | Authenticate via Passport Local (`email`, `password`) and return a signed JWT |
| `GET` | `/api/trips` | No | Retrieve all trips from MongoDB |
| `GET` | `/api/trips/:tripCode` | No | Retrieve a trip matching `:tripCode` |
| `POST` | `/api/trips` | Bearer JWT | Create a new trip (validated against `tripSchema`) |
| `PUT` | `/api/trips/:tripCode` | Bearer JWT | Update an existing trip by `:tripCode` |
| `DELETE` | `/api/trips/:tripCode` | Bearer JWT | Delete an existing trip by `:tripCode` |

---

## Project Structure

```text
travlr/
├── .env.example                           # Environment template (JWT_SECRET)
├── .gitignore                             # Ignores node_modules, .env, logs, zips, and OS files
├── CS_465_Software_Design_Document_Final.docx
├── README.md                              # Portfolio documentation and Module 8 reflection
├── app.js                                 # Express setup, Passport init, CORS, /api & SSR routing, error handlers
├── package.json                           # Backend dependencies and scripts (start, seed)
├── seed.js                                # Root convenience runner for database seeding
├── trips.json                             # Root copy of trip seed data
├── data/
│   └── trips.json                         # Seed dataset of 6 trip packages
├── bin/
│   └── www                                # HTTP server entry point (port 3000)
├── app_api/                               # RESTful API & Persistence Layer
│   ├── config/
│   │   └── passport.js                    # Passport LocalStrategy authenticating by email
│   ├── controllers/
│   │   ├── authentication.js              # register & login handlers returning JWTs
│   │   └── trips.js                       # Full CRUD handlers (tripsList, tripsFindByCode, tripsAddTrip, tripsUpdateTrip, tripsDeleteTrip)
│   ├── models/
│   │   ├── db.js                          # Mongoose connection lifecycle & graceful shutdown
│   │   ├── seed.js                        # Database seeder script
│   │   ├── travlr.js                      # Trip Mongoose schema & validation
│   │   └── user.js                        # User Mongoose schema (PBKDF2-SHA512 & generateJWT)
│   └── routes/
│       └── index.js                       # /api routes & authenticateJWT middleware
├── app_server/                            # Customer-Facing MVC Server (Handlebars SSR)
│   ├── controllers/
│   │   ├── main.js                        # Home page controller
│   │   └── travel.js                      # Fetches JSON from GET /api/trips and renders travel.hbs
│   ├── routes/
│   │   ├── index.js                       # Home route (/)
│   │   ├── travel.js                      # Travel route (/travel)
│   │   └── users.js                       # Users route (/users)
│   └── views/
│       ├── error.hbs                      # Error template
│       ├── index.hbs                      # Home template
│       ├── travel.hbs                     # Dynamic trip catalog using {{#each trips}}
│       ├── layouts/layout.hbs             # Base layout
│       └── partials/                      # Reusable header.hbs & footer.hbs partials
├── app_admin/                             # Administrative Angular SPA
│   ├── package.json                       # Angular 22, Bootstrap 5, RxJS, Vitest dependencies
│   ├── public/images/                     # Trip and UI image assets
│   └── src/app/
│       ├── app.config.ts                  # Router, HttpClient, and authInterceptProvider
│       ├── app.routes.ts                  # Client routes with authGuard on add-trip & edit-trip
│       ├── storage.ts                     # BROWSER_STORAGE InjectionToken
│       ├── guards/auth.guard.ts           # Route guard redirecting unauthenticated users to /login
│       ├── models/                        # Trip, User, AuthResponse TypeScript interfaces/classes
│       ├── services/                      # TripData & AuthenticationService
│       ├── utils/                         # JwtInterceptor & shared trip-form.ts helpers
│       ├── navbar/                        # Reusable navigation bar with login/logout status
│       ├── login/                         # Login & registration form component
│       ├── trip-listing/                  # Admin catalog grid container
│       ├── trip-card/                     # Reusable trip card with conditional Edit/Delete actions
│       ├── add-trip/                      # Reactive form for creating trips
│       └── edit-trip/                     # Reactive form for updating trips
└── public/                                # Static HTML mockups, CSS, and images served by Express
```

---

## Module Development History

- **Module One:** Scaffolded the Express application and served static HTML mockups from `public/`.
- **Module Two:** Refactored the customer site into MVC (`app_server/`) using Handlebars views and reusable `header.hbs`/`footer.hbs` partials.
- **Module Three:** Transitioned `travel.hbs` from static markup to dynamic Handlebars iteration (`{{#each trips}}`) backed by `trips.json`.
- **Module Four:** Integrated MongoDB and Mongoose (`app_api/models/db.js`, `travlr.js`, `seed.js`), created initial read API endpoints, and rendered live database records.
- **Module Five:** Decoupled `app_server` from Mongoose so `app_server/controllers/travel.js` consumes `GET /api/trips` over HTTP `fetch()`, with centralized JSON error handling in `app.js`.
- **Module Six:** Expanded `app_api` to full CRUD (`POST`, `GET`, `PUT`, `DELETE`), enabled CORS preflight support, and built the Angular Admin SPA (`app_admin/`) with `Navbar`, `TripListing`, `TripCard`, `AddTrip`, `EditTrip`, `TripData`, and shared form utilities.
- **Module Seven:** Implemented PBKDF2-SHA512 password hashing (`User`), Passport local strategy, JWT issuance and verification (`authenticateJWT`), Angular `AuthenticationService`, `JwtInterceptor`, `Login`, and `authGuard`, and expanded the seed catalog to six packages plus the finalized Software Design Document.
- **Module Eight:** Polished the repository documentation and added the CS 465 Portfolio Journal Reflection in `README.md`.

---

## Git Branching Strategy

- `main`: Final full-stack application, Software Design Document, and Module Eight portfolio README.
- `module1` – `module7`: Progressive milestone baselines tracking the evolution from static HTML to the secured MEAN stack application.
- `travlr_project_submission`: Project submission snapshot aligned with `main`.
