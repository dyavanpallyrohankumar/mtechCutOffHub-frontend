<div align="center">

# 🎓 CutoffHub

**India's engineering admission intelligence platform — explore states, entrance exams, colleges, branches and historical cutoffs in one place.**

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6.30-CA4245?logo=reactrouter&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

[Overview](#-project-overview) · [Features](#-features) · [Screenshots](#-application-screenshots) · [Architecture](#-system-architecture) · [Getting Started](#-installation-guide) · [API](#-api-documentation) · [Contributing](#-contributing)

</div>

> **Scope of this document.** This repository contains the **frontend only** (`mtech-cutoff-hub-frontend`, a React single-page application). The Spring Boot backend is **not part of this workspace**; backend behaviour described below is derived from the frontend API client and from the controller/DTO source shared by the maintainer. Anything that could not be verified is labelled **Not verified** or **Not configured**.

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Features](#-features)
3. [Application Screenshots](#-application-screenshots)
4. [Technology Stack](#-technology-stack)
5. [System Architecture](#-system-architecture)
6. [Project Structure](#-project-structure)
7. [Prerequisites](#-prerequisites)
8. [Installation Guide](#-installation-guide)
9. [Environment Configuration](#-environment-configuration)
10. [Database Setup](#-database-setup)
11. [Running the Application](#-running-the-application)
12. [User Guide](#-user-guide)
13. [API Documentation](#-api-documentation)
14. [Authentication and Security](#-authentication-and-security)
15. [Testing](#-testing)
16. [Build and Deployment](#-build-and-deployment)
17. [Troubleshooting](#-troubleshooting)
18. [Performance](#-performance)
19. [Responsive Design and Accessibility](#-responsive-design-and-accessibility)
20. [Contributing](#-contributing)
21. [Roadmap](#-roadmap)
22. [Known Limitations](#-known-limitations)
23. [FAQ](#-faq)
24. [License](#-license)
25. [Acknowledgments](#-acknowledgments)

---

## 📌 Project Overview

**CutoffHub** helps postgraduate engineering (M.Tech) aspirants in India make informed admission decisions. It brings together states, entrance examinations (for example GATE, TG PGECET and AP PGECET, as listed in the site's SEO metadata), colleges, branches/programs and **year-, phase-, category- and gender-wise opening/closing ranks**.

| | |
|---|---|
| **What it does** | Lets visitors drill down from *State → Exam → College → Branch → Cutoffs*, or from *Exam → Branch → Colleges offering it*. Gives administrators a protected console to manage the underlying data. |
| **Why it exists** | Cutoff data is normally scattered across PDFs and counselling sites. CutoffHub presents it in one searchable, comparable place. |
| **Intended users** | Students and parents researching admissions (public site); data administrators (admin console). |
| **Main objectives** | Fast discovery of colleges and branches; transparent historical cutoff analytics; easy, secure data maintenance (CRUD + Excel import). |

**Real-world use cases:** checking last year's closing rank for a branch before counselling; listing every college that offers a given branch for an exam; maintaining exam/college/branch/allotment data from an admin panel.

---

## ✨ Features

### Public site (no login)

| Feature | What it does | Pages / components | API |
|---|---|---|---|
| **Landing page** | Hero, animated stats, feature cards, supported exam pills, "how it works" steps, light/dark theme toggle | [`HomePage.tsx`](src/pages/public/HomePage.tsx), [`Counter.tsx`](src/components/Counter.tsx) | – |
| **State selection** | Lists states with search; stores the chosen state in `sessionStorage` | [`StatesPage.tsx`](src/pages/public/StatesPage.tsx) | `GET /api/public/states` |
| **Exam selection** | Lists exams for the chosen state with search; "Details" and "Colleges" actions | [`ExamsPage.tsx`](src/pages/public/ExamsPage.tsx) | `GET /api/public/states/{stateCode}/exams` |
| **Exam details** | Exam info and its programs | [`ExamDetailsPage.tsx`](src/pages/public/ExamDetailsPage.tsx) | `GET /api/public/exams/{examCode}` |
| **College explorer** | Loads colleges for the chosen exam, client-side search (name, code, district) and pagination (9 per page) | [`CollegesPage.tsx`](src/pages/public/CollegesPage.tsx) | `GET /api/public/colleges/exams/{examCode}` |
| **College branches** | Branches (programs) of a college for an exam | [`BranchesPage.tsx`](src/pages/public/BranchesPage.tsx) | `GET /api/public/colleges/exams/{examCode}/colleges/{collegeCode}` |
| **Branch explorer** | Two-step flow: pick an exam → see its branches with college counts → "View N Colleges" | [`BranchesExplorePage.tsx`](src/pages/public/BranchesExplorePage.tsx) | `GET /api/public/states/{stateCode}/exams`, `GET /api/public/programs/exam/{examCode}/courses` |
| **Colleges per branch** | Paginated colleges offering a branch; "View Cutoff" links to the cutoff page | [`BranchCollegesPage.tsx`](src/pages/public/BranchCollegesPage.tsx) | `GET /api/public/programs/exam/{examCode}/course/{courseCode}` |
| **Cutoff analytics** | College/branch header, stat cards (best opening, closing range, average percentile), filters (exam, phase, category, year), sortable table, **CSV export** | [`CutoffsPage.tsx`](src/pages/public/CutoffsPage.tsx) | `GET /api/public/cutoffs/program/{programCode}`, college details endpoint |
| **Contact & Privacy** | Contact/report-an-issue page and privacy policy | [`ContactPage.tsx`](src/pages/public/ContactPage.tsx), [`PrivacyPolicyPage.tsx`](src/pages/public/PrivacyPolicyPage.tsx) | – |
| **Theme** | Light/dark theme persisted in `localStorage` | [`useTheme.ts`](src/hooks/useTheme.ts) | – |

### Admin console (`/admin/*`, login required)

| Feature | What it does | Page | API prefix |
|---|---|---|---|
| **Secure login** | Username + password with **Email OTP** or **Authenticator (TOTP)** second factor | [`AdminLoginPage.tsx`](src/pages/admin/AdminLoginPage.tsx), [`OtpVerificationPage.tsx`](src/pages/admin/OtpVerificationPage.tsx) | `/api/auth/*` |
| **Dashboard** | Summary, yearly allotment trend, recent activity, data health. Falls back to **mock data** if the API fails | [`AdminDashboard.tsx`](src/pages/admin/AdminDashboard.tsx) | `/api/admin/dashboard/*` |
| **Manage Colleges** | Search, paginate, create, edit, delete colleges | [`ManageColleges.tsx`](src/pages/admin/ManageColleges.tsx) | `/api/admin/colleges` |
| **Manage Exams** | Tabs for Exams and States; state filter; CRUD | [`ManageExams.tsx`](src/pages/admin/ManageExams.tsx) | `/api/admin/exams` |
| **Manage Branches** | Filter by college/exam/course code; CRUD of college programs | [`ManageBranches.tsx`](src/pages/admin/ManageBranches.tsx) | `/api/admin/branches` |
| **Manage Allotments** | Paginated list, filter by college and/or program code, add allotment | [`ManageAllotments.tsx`](src/pages/admin/ManageAllotments.tsx) | `/api/admin/allotments` |
| **Excel Import** | Upload `.xlsx` for *master data* or *student data*; sample file provided | [`ExcelImportPage.tsx`](src/pages/admin/ExcelImportPage.tsx) | `/api/admin/uploads/*` |
| **Settings** | Change password; set up, enable and reset 2FA (QR code) | [`AdminSettingsPage.tsx`](src/pages/admin/AdminSettingsPage.tsx) | `/api/auth/*` |

### Planned / not implemented
- Blog/SEO content pages and static generation are *discussed* in [`todolist.md`](todolist.md) but **not implemented**.
- A `GoogleAd` component exists ([`GoogleAd.tsx`](src/components/GoogleAd.tsx)) but uses a placeholder publisher ID (`ca-pub-XXXXXXXXXXXX`); ads are **Not configured**.

---

## 🖼️ Application Screenshots

Captured from the running dev server (`npm run dev`). The backend was not reachable while capturing, so only pages that render without API data are shown.

| Screen | Image |
|---|---|
| Home page (desktop, light) | ![Home Page](docs/screenshots/home.png) |
| Home page (mobile, 390 px) | ![Home Page – Mobile](docs/screenshots/home-mobile.png) |
| Admin login (Email OTP / Authenticator) | ![Admin Login](docs/screenshots/admin-login.png) |
| Repository preview image – light (`public/preview_light.png`) | ![Preview Light](docs/screenshots/preview-light.png) |
| Repository preview image – dark (`public/preview_dark.png`) | ![Preview Dark](docs/screenshots/preview-dark.png) |

<details>
<summary>📋 Screenshot checklist (screens that need a running backend)</summary>

- [ ] State selection (`/states`)
- [ ] Exam selection (`/exams`)
- [ ] College explorer (`/colleges`)
- [ ] Branch explorer (`/branches`)
- [ ] Colleges per branch (`/exams/:examCode/course/:courseCode`)
- [ ] Cutoff analytics (`/exams/:examCode/colleges/:collegeCode/programs/:programCode/cutoffs`)
- [ ] Admin dashboard, Manage Colleges / Exams / Branches / Allotments, Excel Import, Settings

Save new images in `docs/screenshots/` and link them with relative paths. Never capture real credentials or tokens.
</details>

---

## 🧰 Technology Stack

Versions are the ranges declared in [`package.json`](package.json).

| Area | Technology |
|---|---|
| Language | TypeScript `^5.8.3` |
| UI framework | React `^18.3.1`, React DOM `^18.3.1` |
| Routing | React Router DOM `^6.30.1` (`BrowserRouter`, lazy-loaded admin routes) |
| Build tool | Vite `^5.4.19` with `@vitejs/plugin-react` |
| Styling | Tailwind CSS `^3.4.17`, `tailwindcss-animate`, `@tailwindcss/typography`, custom CSS in `src/styles` and per-page `<style>` blocks |
| UI components | Radix UI primitives (shadcn-style wrappers in `src/components/ui`), `lucide-react` icons, `sonner` toasts, `vaul`, `cmdk`, `embla-carousel-react`, `recharts` |
| Forms & validation | `react-hook-form` `^7.61`, `zod` `^3.25`, `@hookform/resolvers` |
| HTTP client | Axios `^1.13.6` |
| Data fetching | `@tanstack/react-query` `^5.83` (provider is mounted; pages mainly call Axios directly in `useEffect`) |
| State management | React Context (`AuthContext`), component state, `sessionStorage` / `localStorage` |
| Theming | Custom `useTheme` hook (`data-theme` attribute + `dark` class); `next-themes` is also a dependency |
| Testing | Vitest `^3.2.4`, Testing Library (React, jest-dom), jsdom |
| Linting | ESLint `^9.32` + `typescript-eslint` |
| Analytics | `@vercel/analytics`, `@vercel/speed-insights` |
| Hosting | Vercel (`vercel.json`) |
| CI/CD | Azure Pipelines mirror-to-GitHub job (`azure-pipelines.yml`) |
| Backend / DB | Not in this repo (REST API with JWT; framework and database **Not verified** from this repo) |

---

## 🏗️ System Architecture

The app is a client-side SPA. All data comes from a REST API whose base URL is `VITE_API_BASE_URL`.

### High-level architecture

```mermaid
flowchart LR
    U[Browser user] --> SPA[React SPA<br/>Vite build on Vercel]
    SPA -->|Axios + Bearer JWT| API[(REST API<br/>/api/public, /api/admin, /api/auth)]
    API --> DB[(Database<br/>Not verified)]
    SPA -. analytics .-> VA[Vercel Analytics / Speed Insights]
```

### Frontend architecture

```mermaid
flowchart TD
    main[main.tsx] --> App[App.tsx<br/>QueryClientProvider, AuthProvider, Router]
    App --> PL[PublicLayout + PublicNavbar]
    App --> PR[ProtectedRoute]
    PR --> AL[AdminLayout sidebar]
    PL --> Public[Public pages]
    AL --> Admin[Admin pages, lazy-loaded]
    Public --> API[src/api modules]
    Admin --> API
    API --> AX[axiosInstance<br/>baseURL, JWT interceptor, 401 handler]
```

### Public browsing flow

```mermaid
flowchart LR
    S["/states"] --> E["/exams"]
    E --> C["/colleges"]
    C --> B["/exams/:exam/colleges/:college/branches"]
    B --> CU["…/programs/:program/cutoffs"]
    BE["/branches explorer"] --> BC["/exams/:exam/course/:course"]
    BC --> CU
```

### Request flow

```mermaid
sequenceDiagram
    participant P as Page component
    participant A as src/api module
    participant X as axiosInstance
    participant S as REST API
    P->>A: call e.g. stateApi.getExams(code)
    A->>X: axios.get(url)
    X->>X: attach Bearer token if present
    X->>S: HTTP request
    S-->>X: response or 401
    X-->>P: data (401 clears session and redirects admin paths to login)
```

### Authentication flow

```mermaid
sequenceDiagram
    participant U as Admin
    participant L as AdminLoginPage
    participant S as /api/auth
    U->>L: username, password, method
    L->>S: POST /login
    alt otpRequired
        S-->>L: otpRequired = true
        L->>U: navigate to /admin/verify-otp
        U->>S: POST /verify-otp
        S-->>L: JWT
    else JWT returned directly
        S-->>L: jwt.token
    end
    L->>L: AuthContext.login stores token in sessionStorage
    L->>U: navigate to /admin/dashboard
```

### Data flow (cutoff page)

```mermaid
flowchart LR
    URL[URL params: examCode, collegeCode, programCode] --> CP[CutoffsPage]
    CP -->|getProgramCutoffs| API1["/api/public/cutoffs/program/:code"]
    CP -->|getCollegeDetails| API2["/api/public/colleges/exams/:exam/colleges/:college"]
    API1 --> Flat[Flatten years, phases, categories, exams, genders]
    Flat --> Filter[Filter and sort] --> UI[Stats, table, CSV export]
    API2 --> Header[College and branch header]
```

---

## 📁 Project Structure

```text
cutOffHub_frontend/
├── azure-pipelines.yml        # Azure DevOps → GitHub mirror pipeline
├── vercel.json                # Vercel build + SPA rewrite
├── vite.config.ts             # Dev server (0.0.0.0:8081), "@" alias → src
├── tailwind.config.js / postcss.config.js
├── eslint.config.js
├── tsconfig*.json
├── index.html                 # SEO meta tags, root element
├── todolist.md                # Maintainer notes (SEO ideas)
├── public/
│   ├── robots.txt, sitemap.xml
│   ├── redketchup/            # Favicons + webmanifest
│   ├── samples/admission-import.xlsx   # Excel import sample
│   └── preview_light.png, preview_dark.png
├── docs/screenshots/          # README screenshots
└── src/
    ├── main.tsx, App.tsx      # Entry point, providers, route table
    ├── api/                   # Axios instance + one module per resource
    ├── components/
    │   ├── layout/            # PublicLayout, PublicNavbar, AdminLayout
    │   ├── ui/                # shadcn/Radix-style primitives
    │   └── Counter, EmptyState, ErrorState, GoogleAd, LoadingSkeleton, NavLink
    ├── context/AuthContext.tsx
    ├── hooks/                 # useTheme, use-toast, use-mobile
    ├── mocks/dashboardMock.ts # Fallback data for the admin dashboard
    ├── pages/
    │   ├── public/            # Home, States, Exams, Colleges, Branches, Cutoffs, …
    │   └── admin/             # Login, OTP, Dashboard, Manage*, ExcelImport, Settings
    ├── routes/ProtectedRoute.tsx
    ├── styles/                # global.css, home.css, theme.css
    ├── test/                  # Vitest setup + example test
    ├── types/                 # college, cutoff, enums, exam, program, state
    └── utils/session.ts       # sessionStorage helper for state/exam codes
```

> A local `secrets/` directory exists but is excluded from analysis and from this document.

---

## ✅ Prerequisites

| Requirement | Notes |
|---|---|
| **Node.js** | Vite 5 needs Node 18+ (an exact version is **Not configured** — no `.nvmrc` or `engines` field) |
| **npm** | A `package-lock.json` is committed, so npm is the expected package manager |
| **Backend API** | Required for any data. Not included here; must be reachable from the browser |
| **Git** | To clone |

---

## 🚀 Installation Guide

Commands are identical on Windows (PowerShell), macOS and Linux.

```bash
# 1. Clone (the Azure pipeline mirrors this project to GitHub)
git clone https://github.com/dyavanpallyrohankumar/mtechCutOffHub-frontend.git
cd mtechCutOffHub-frontend

# 2. Install dependencies
npm install

# 3. Create your local env file (see next section)
#    macOS/Linux:  cp .env.example .env
#    Windows:      copy .env.example .env

# 4. Start the dev server
npm run dev
```

> The clone URL is taken from `azure-pipelines.yml`; use your own remote if different.

---

## ⚙️ Environment Configuration

Only one variable is read by the source (`src/api/axiosInstance.ts`):

| Variable | Purpose | Required | Example | Default |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend REST API | Optional | `http://localhost:8080` | `http://192.168.1.108:8080` (hard-coded LAN fallback) |

- `.env` and other `.env.*.local` files are git-ignored.
- Vite only exposes variables prefixed with `VITE_` to the browser — **never put secrets in them**.
- An `.env.example` file exists in the repo; its contents were not reviewed for this document.
- **CI secret:** the Azure pipeline needs a pipeline variable named `GITHUB_TOKEN` (never commit its value).

---

## 🗄️ Database Setup

**Not applicable to this repository.** The frontend has no database access, migrations or seed scripts. Data lives behind the backend API; the database engine, schema and migrations are **Not verified**.

Data can be loaded through the admin **Excel Import** page (`/admin/import`) using [`public/samples/admission-import.xlsx`](public/samples/admission-import.xlsx), which posts to `/api/admin/uploads/master` or `/api/admin/uploads/students`.

**Entities as seen by the frontend** (inferred from `src/types` and the DTOs; not a verified database schema):

```mermaid
erDiagram
    STATE ||--o{ EXAM : hosts
    EXAM ||--o{ COLLEGE_PROGRAM : "admits to"
    COLLEGE ||--o{ COLLEGE_PROGRAM : offers
    COURSE ||--o{ COLLEGE_PROGRAM : "is a"
    COLLEGE_PROGRAM ||--o{ CUTOFF : has
    COLLEGE_PROGRAM ||--o{ ALLOTMENT : receives
```

---

## ▶️ Running the Application

| Task | Command | Notes |
|---|---|---|
| Development | `npm run dev` | Serves on **http://localhost:8081**, bound to `0.0.0.0` (reachable on your LAN) |
| Type-check + production build | `npm run build` | Runs `tsc -b` then `vite build` → `dist/` |
| Preview production build | `npm run preview` | Vite default port |
| Lint | `npm run lint` | ESLint over the repo |

Stop any of them with `Ctrl + C`.

Useful URLs: `/` (home), `/states`, `/branches`, `/admin/login`.

---

## 📖 User Guide

### Find cutoffs by state and exam
1. Open **Explore States** from the home page (`/states`) and pick a state.
2. Choose an exam on `/exams` (use **Details** for exam info, **Colleges** to continue).
3. On `/colleges`, search by college name, code or district.
4. Open a college's branches, then a branch's **cutoffs**.
5. On the cutoff page filter by exam, phase, category and year, sort columns, or **Export CSV**.

### Find colleges by branch
1. Open **Branches** (`/branches`) and pick an exam.
2. Pick a branch card → **View N Colleges**.
3. Click **View Cutoff** on a college to see its cutoff analytics.
4. Use **Back to Exams** to return to the exam list.

### Administer data
1. Go to `/admin/login`, enter credentials and choose **Email OTP** or **Authenticator**.
2. Use the sidebar: **Dashboard**, **Colleges**, **Exams**, **Branches**, **Allotments**, **Excel Import**, **Settings**.
3. In **Settings** change your password or set up/reset 2FA.

---

## 🔌 API Documentation

Base URL: `VITE_API_BASE_URL`. The backend source is not in this workspace. The tables list the endpoints **called by the frontend** (`src/api`, `AdminDashboard.tsx`) and, for admin resources, the controllers/DTOs supplied by the maintainer. Response schemas beyond the TypeScript types are **Not verified**.

### Public (no token)

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/public/states` | List states |
| GET | `/api/public/states/{stateCode}/exams` | Exams for a state |
| GET | `/api/public/exams/{examCode}` | Exam details with programs |
| GET | `/api/public/colleges/exams/{examCode}?page&size` | Paged colleges for an exam |
| GET | `/api/public/colleges/exams/{examCode}/colleges/{collegeCode}` | College details with programs |
| GET | `/api/public/programs/exam/{examCode}/courses` | Branches (courses) with college counts |
| GET | `/api/public/programs/exam/{examCode}/course/{courseCode}` | Colleges offering a branch |
| GET | `/api/public/cutoffs/program/{programCode}` | Structured cutoffs (years → phases → categories → exams → genders) |
| GET | `/api/public/cutoffs/exam/{examCode}/college/{collegeId}` | Client method `getCollegeCutoffs` exists; no page currently calls it |
| GET | `/api/public/branches`, `/api/public/branches/{code}` | Client methods in `branchApi.ts`; no page currently calls them |

### Authentication

| Method | Route | Body | Result |
|---|---|---|---|
| POST | `/api/auth/login` | `{ username, password, method: "EMAIL" or "AUTHENTICATOR", otp? }` | `{ otpRequired, twoFactorEnabled, method, message, jwt: { token, expiresIn } or null }` |
| POST | `/api/auth/verify-otp` | `{ username, otp }` | `{ token, expiresIn }` |
| GET | `/api/auth/setup-2fa/{username}` | – | QR code image (blob) |
| POST | `/api/auth/enable-2fa` | `{ username, otp }` | message string |
| POST | `/api/auth/reset-2fa` | `{}` | new QR code (blob) |
| POST | `/api/auth/change-password` | `{ username, oldPassword, newPassword }` | – |

### Admin (Bearer JWT; paths under `/api/admin`)

<details>
<summary><b>Colleges</b> — <code>/api/admin/colleges</code></summary>

| Method | Route | Notes |
|---|---|---|
| GET | `/api/admin/colleges?keyword&page&size&sort` | Default page size 10, sort `collegeName` |
| POST | `/api/admin/colleges` | `201`; body = college fields |
| PUT | `/api/admin/colleges` | Body = college fields (code identifies the record) |
| DELETE | `/api/admin/colleges/{collegeCode}` | `204` |
</details>

<details>
<summary><b>Exams & States</b> — <code>/api/admin/exams</code></summary>

| Method | Route | Body |
|---|---|---|
| GET | `/api/admin/exams?stateCode&page&size` | – |
| GET | `/api/admin/exams/{examCode}` | – |
| POST | `/api/admin/exams` | `{ examCode, examName, conductingAuthority, stateCode }` |
| PUT | `/api/admin/exams/{examCode}` | same |
| DELETE | `/api/admin/exams/{examCode}` | – |
| GET / POST | `/api/admin/exams/states` | POST body `{ stateCode, stateName }` |
| GET / PUT / DELETE | `/api/admin/exams/states/{stateCode}` | PUT body `{ stateCode, stateName }` |
</details>

<details>
<summary><b>Branches (college programs)</b> — <code>/api/admin/branches</code></summary>

| Method | Route | Notes |
|---|---|---|
| GET | `/api/admin/branches?collegeCode&examCode&courseCode&page&size` | Default size 50 |
| GET | `/api/admin/branches/{collegeProgramCode}` | – |
| POST | `/api/admin/branches` | Body fields: `collegeProgramCode, collegeCode, examCode, courseCode, intake, fee, selfFinance, affiliatedUniversity, region, minorityStatus, collegeType, aidedStatus, hostelAvailability, phoneNumber, email, website` |
| PUT | `/api/admin/branches/{collegeProgramCode}` | same body |
| DELETE | `/api/admin/branches/{collegeProgramCode}` | `204` |
</details>

<details>
<summary><b>Allotments</b> — <code>/api/admin/allotments</code></summary>

| Method | Route |
|---|---|
| POST | `/api/admin/allotments` |
| GET | `/api/admin/allotments` (default size 50) |
| GET | `/api/admin/allotments/college/{collegeCode}` |
| GET | `/api/admin/allotments/branch/{collegeProgramCode}` |
| GET | `/api/admin/allotments/college/{collegeCode}/branch/{collegeProgramCode}` |

The request/response DTO (`StudentAllotmentDTO`) was not provided; the form uses the frontend `Allotment` type (`studentName, exam, collegeProgramCode, rank, scoreOrPercentile, category, allotedCategory, gender, region, phase, year`).
</details>

<details>
<summary><b>Dashboard & uploads</b></summary>

| Method | Route |
|---|---|
| GET | `/api/admin/dashboard/summary`, `/yearly-allotments`, `/recent-activity`, `/data-health` |
| POST (multipart `file`) | `/api/admin/uploads/master`, `/api/admin/uploads/students` |
</details>

Paged admin responses use `{ content, page, size, totalElements, totalPages, last }` (`PageResponse` in `src/types/college.ts`). Error response formats are **Not verified**; the UI reads `error.response.data.message` when present.

---

## 🔐 Authentication and Security

- **Login:** username + password, then Email OTP (`/admin/verify-otp`) or an Authenticator OTP sent with the login request.
- **Token handling:** the JWT is kept in `sessionStorage` (`auth_token`, `auth_username`, `two_factor_enabled`); it is cleared on tab close and on logout.
- **Request auth:** an Axios request interceptor adds `Authorization: Bearer <token>`.
- **Session expiry:** a response interceptor clears the session on HTTP `401` and redirects `/admin/*` pages to `/admin/login`.
- **Route protection:** `ProtectedRoute` redirects to `/admin/login` when no token exists. This is a UI guard only — authorization **must** be enforced by the backend.
- **Validation:** `react-hook-form` required-field rules; `.xlsx` extension check on import.
- **Not verified / not configured:** CORS, rate limiting and password hashing (backend concerns); CSP headers.
- **Caveat:** `AdminLoginPage.tsx` logs the login request metadata and the full login response with `console.log`. Remove these before production hardening.
- Never commit `.env` files, tokens or the `secrets/` directory.

---

## 🧪 Testing

- **Stack:** Vitest + Testing Library + jsdom; setup file [`src/test/setup.ts`](src/test/setup.ts) (jest-dom, `matchMedia` mock).
- **Existing tests:** a single placeholder test in [`src/test/example.test.ts`](src/test/example.test.ts).
- **Gap:** `package.json` has **no `test` script** and `vite.config.ts` has no `test` block. To try running tests: `npx vitest run` (**not executed** for this documentation; behaviour with the current config is Not verified).
- Coverage reporting: **Not configured**.

---

## 📦 Build and Deployment

| Item | Detail |
|---|---|
| Build | `npm run build` → `dist/` |
| Hosting | Vercel — [`vercel.json`](vercel.json): framework `vite`, output `dist`, SPA rewrite of all routes to `/index.html`, Git deployments enabled |
| Production site | `robots.txt` references `https://mtechcutoffhub.vercel.app/sitemap.xml` (liveness **Not verified**) |
| Env on host | Set `VITE_API_BASE_URL` in the Vercel project settings |
| CI/CD | [`azure-pipelines.yml`](azure-pipelines.yml): on every branch push (`pr: none`) it fetches all branches/tags and mirrors them to GitHub using `GITHUB_TOKEN`. It does **not** build, test or deploy |
| Rollback | Not configured in the repo (use Vercel's deployment history) |
| Verification | After deploying, open `/`, `/states` and `/admin/login`, and confirm API calls reach the intended backend |

---

## 🛠️ Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| `npm install` fails | Old Node or stale cache | Use Node 18+; delete `node_modules`, run `npm install` again |
| Pages show "No states found" / empty lists | Backend unreachable | Set `VITE_API_BASE_URL` to a running API; restart `npm run dev`; check CORS on the backend |
| Requests go to `192.168.1.108:8080` | Env var missing (hard-coded fallback) | Create `.env` with `VITE_API_BASE_URL` |
| Env change has no effect | Vite reads env at start | Restart the dev server |
| Redirected to `/admin/login` repeatedly | Expired/invalid JWT (`401`) | Log in again |
| OTP not accepted | Wrong 2FA method or expired code | Pick the method matching your account; set up 2FA in Settings |
| Port 8081 in use | Another process | Stop it or run `npx vite --port 8082` |
| `npm run build` fails | TypeScript errors (`tsc -b` runs first) | Fix reported type errors |
| Deep links 404 in production | Missing SPA rewrite | Keep the `rewrites` block in `vercel.json` |
| Exams page bounces to `/states` | No `stateCode` in `sessionStorage` | Pick a state first |
| Admin dashboard shows sample numbers | API failed → mock data fallback | Check `/api/admin/dashboard/*` |

---

## ⚡ Performance

- **Code splitting:** all admin pages and `AdminLayout` are loaded with `React.lazy` + `Suspense`.
- **Pagination:** admin tables use server-side paging; public college and branch lists paginate client-side (9 per page).
- **Memoization:** `useMemo` for filtering/sorting in list and cutoff pages.
- **Cancellation guards** in effects avoid state updates after unmount.
- **Caveat:** `CollegesPage` requests up to `size: 10000` colleges at once and filters in the browser.
- Bundle analysis, caching strategy (React Query is mounted but little used) and image optimisation: **Not verified**.

---

## 📱 Responsive Design and Accessibility

- **Responsive:** Tailwind responsive utilities and page-level CSS grids; the navbar collapses to a menu button on small screens (see the mobile screenshot).
- **Theming:** light and dark themes with persisted preference.
- **Accessibility:** `aria-label` on theme and menu toggle buttons; Radix UI primitives provide accessible dialogs and menus. A full accessibility audit (contrast, keyboard navigation, screen readers) has **not** been performed.
- **SEO:** descriptive `<title>`, meta description/keywords, `robots.txt`, `sitemap.xml`.

---

## 🤝 Contributing

1. Create a branch from the default branch: `feature/<short-name>` or `fix/<short-name>`.
2. Make focused changes; follow the existing TypeScript + Tailwind style and the `@/` import alias.
3. Run `npm run lint` and `npm run build` before opening a PR.
4. Add tests where practical (Vitest + Testing Library).
5. Commit messages in the history follow a loose Conventional-Commit style (`feat: …`); no formal convention is enforced.
6. Open a pull request describing the change and, for UI work, include screenshots.

---

## 🗺️ Roadmap

Only items recorded in the repo are listed:

- SEO content/blog pages and statically generated college pages (ideas in [`todolist.md`](todolist.md)).

---

## ⚠️ Known Limitations

- Frontend only; the backend, schema and API deployment are outside this repo.
- No working `npm test` script; only one placeholder test.
- Azure pipeline mirrors code only — no build, lint or test stage.
- Hard-coded LAN fallback API URL; placeholder AdSense ID; debug `console.log` calls in the login page.
- Some pages carry large commented-out legacy blocks (for example in `CollegesPage.tsx`).
- `branchApi.ts` still contains older admin methods (`getAll`, `create`, `createBranch`) superseded by `adminProgramApi.ts`; `allotmentApi.uploadCsv` targets `/api/admin/allotments/upload`, which no admin page uses.
- The admin dashboard silently falls back to mock data when its API fails.

---

## ❓ FAQ

**Does this repo include the backend?** No. Point `VITE_API_BASE_URL` at your API.

**Which port does the dev server use?** `8081` (see `vite.config.ts`).

**Where is the login token stored?** In `sessionStorage`; it disappears when the tab/session closes.

**How do I bulk-load data?** Admin → Excel Import, using the sample workbook in `public/samples/`.

**Why do I get bounced from `/exams`?** The app needs a state selected first (stored in `sessionStorage`).

**How do I report wrong cutoff data?** Use the Contact page in the app.

---

## 📄 License

**Not configured** — no `LICENSE` file or `license` field was found. Add one before distributing.

---

## 🙏 Acknowledgments

Built with [React](https://react.dev), [Vite](https://vitejs.dev), [Tailwind CSS](https://tailwindcss.com), [Radix UI](https://www.radix-ui.com), [Lucide](https://lucide.dev), [Recharts](https://recharts.org), [Axios](https://axios-http.com), [React Hook Form](https://react-hook-form.com), [TanStack Query](https://tanstack.com/query) and [Sonner](https://sonner.emilkowal.ski). `lovable-tagger` appears in dev dependencies, suggesting the project was scaffolded with Lovable (not otherwise verified).
