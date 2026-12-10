# SRM RH — Human Resources Management Portal

Internal HR web application for **Société Régionale Multiservices Fès – Meknès (SRM)**.
It manages employees, leave requests, leave balances, business-trip orders, approvals and
PDF documents, with a dedicated self-service space for employees.

**Developed over 6 months** as an internship project.

![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![tests](https://img.shields.io/badge/tests-119%20passing-brightgreen)
![development](https://img.shields.io/badge/development-6%20months-blue)

> **Confidentiality.** The source code is the property of SRM and is not distributed.
> This repository documents the project for evaluation purposes only.

---

## Demo — current version

**Admin tour** — dashboard → missions → leaves → calendar → employee directory → approvals → accounts.

![Admin tour](docs/gifs/demo-admin.gif)

**Employee tour** — personal space → leave history → new request with working-day count → missions.

![Employee tour](docs/gifs/demo-employee.gif)

All names and records are **seeded demo data**, not real SRM employees.

---

## What this version adds

### HR / admin side

| Addition | Detail |
| --- | --- |
| **Approval workflow** | Pending queue with a live badge, approve / reject with reason, revalidation of conflicts at approval time |
| **HR calendar** | Approved leaves and missions by month, department filter, optional pending requests, “Absents aujourd'hui”, Moroccan public holidays |
| **Account management** | Create accounts, copy activation links, send 1-hour reset links, deactivate, delete, protect the HR's own account |
| **Leave engine** | Server-side working-day count, balance deduction, refunds on edit, early return (close) with unused-day refund |
| **Login protection** | 5 failed attempts → 15-minute lock, live countdown, per-IP throttling |
| **Missions** | Business-trip orders with PDF generation |
| **Notifications** | Badge and toast for new pending requests |

### Employee side

| Addition | Detail |
| --- | --- |
| **Self-service space** | Profile, department, remaining balance, leave and mission history |
| **Leave request** | Working-day preview excluding weekends and holidays, substitute selection, balance check |
| **Cancel request** | Cancel a pending request without HR intervention |
| **My missions** | Mission list with status and notification badge |
| **Notifications** | Refresh every 30 s and immediately when the tab regains focus, acknowledged server-side |
| **Activation** | Personal activation link, password set by the employee, never by HR |
| **Password reset** | Self-service 1-hour, single-use reset link |

---

## Architecture — current version

![Architecture](docs/diagrams/architecture.png)

Three tiers, top to bottom: the **React 19 SPA** (screens, HTTP client, PDF export) talks to the
**Laravel 10 REST API** (routes, Sanctum authentication and role middleware, controllers, domain
layer, Eloquent models), which reads and writes **MySQL 8**. Requests travel as JSON over HTTP;
the API accesses the database in SQL.

---

## Use cases — current version

![Use cases](docs/diagrams/use-case.png)

Two actors: the **HR administrator** manages employees, missions, leaves, approvals, the calendar
and accounts; the **employee** consults their space, requests or cancels leave, views missions,
receives notifications and activates or resets their account. Managing missions includes generating
a PDF; managing or requesting leave includes computing working days.

---

## Security

1. **Server-side authorization.** Every HR route sits behind a `role` middleware that checks account status and role. Employee endpoints resolve the employee from the token, never from the request body.
2. **Brute-force protection.** Five failed logins lock the account for 15 minutes, with a live countdown. Login is throttled per IP (10/min), password reset at 5/min. Unknown usernames return the same generic error, so accounts cannot be discovered.
3. **One-time links.** Activation and reset tokens are 64 random characters, looked up by SHA-256 hash, valid 48 h / 1 h, single-use, and invalidated when a new link is issued. Activation and reset links are purpose-scoped.
4. **Password handling.** Bcrypt hashing, never returned by the API. HR never chooses an employee password: accounts start with an unusable random value until the employee activates them.
5. **Account lifecycle.** HR cannot deactivate, delete or reset their own account through admin endpoints. Deactivation and deletion revoke existing sessions; deletion removes the account, tokens and activation rows in a transaction.
6. **Safe API errors.** Structured JSON for `401 / 403 / 404 / 422 / 429`, never an HTML redirect or a debug page. Throttled responses include `Retry-After`.

Verified by **32 authentication and authorization tests (148 assertions)** covering lockout, token reuse, link expiry, purpose separation, cross-role access and self-service scoping. A manual SQL-injection attempt on login returned `401`.

> Pre-production checklist: `APP_DEBUG=false`, dedicated MySQL user, restricted CORS, expiring tokens, HTTPS and security headers.

---

## Tests

**119 automated tests** — 78 backend (PHPUnit) + 41 frontend (Vitest).

```powershell
.\test.ps1                      # both suites (inside the source repository)
.\test.ps1 -Backend
.\test.ps1 -Frontend
.\test.ps1 -Filter LoginLockoutTest
```

The backend runs against a dedicated `srm_rh_test` database, so demo data is never touched.

| Area | Covered by |
| --- | --- |
| Authentication & lockout | `LoginLockoutTest`, `AuthenticationTest`, `Login.test.jsx` |
| Account lifecycle & one-time links | `AccountActivationTest`, `PasswordResetTest` |
| Leave rules & balances | `LeaveWorkingDaysTest`, `LeaveApprovalTest`, `HolidayWorkingDaysTest`, `workingDays.test.js` |
| Data integrity & conflicts | `DataIntegrityTest` |
| Calendar & notifications | `CalendarTest`, `CongeNotificationsTest`, `holidays.test.js` |
| Client plumbing | `api.test.js`, `Sidebar.test.jsx` |

The test names read as the specification: *“editing a leave recomputes days and refunds the difference”*, *“activation token cannot be reused”*, *“unknown email does not reveal anything”*.

---

## Business rules

- Working days are **Monday–Friday**, excluding the Moroccan public holidays stored in the database.
- Working days are always computed server-side; a count sent by the browser is ignored.
- A leave is refused if the balance is insufficient, if it overlaps another leave, if it clashes with a mission, or if the substitute is unavailable.
- Editing or closing an approved leave adjusts the balance by the difference; unused days are refunded.
- An employee only ever sees their own data.
- An account cannot be used before activation; a deactivated account cannot log in.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Testing Library, Vitest, jsPDF |
| Backend | Laravel 10, PHP 8.2, Sanctum, PHPUnit 10 |
| Database | MySQL 8 (dev + isolated test schema) |
| Tooling | PowerShell scripts, oxlint |

---

## Deployment (internal)

The application runs on the SRM internal network: MySQL, the Laravel API and the React
frontend, served over the LAN. Start, stop and test scripts, environment files and the
database configuration are kept with the source code, which is not distributed.

---

## Hardest problems I hit

| Problem | Root cause | What fixed it |
| --- | --- | --- |
| Pages felt slow — 0.3 to 1 s per request | OPcache was disabled, so PHP rebuilt the framework on every call; the dev server also handled one request at a time | OPcache enabled, indexed queries, Apache/PHP-FPM for real use — endpoints now measure **20–90 ms** |
| Leave days were wrong around weekends and holidays | Counting in the browser, with no holiday table and the wrong timezone | Server-side working-day engine, `Africa/Casablanca`, Moroccan holidays in the database |
| Balances drifted after editing or closing a leave | Only whole leaves were refunded | The difference is recomputed and refunded on edit, close and early return |
| The approval badge downloaded every pending leave every 30 s | The endpoint loaded full rows just to show a number | `COUNT(*)` plus a `LIMIT 5` preview |
| Employees missed an approval decided between two polls | Comparison used a `localStorage` snapshot | Server-side notification feed with a `seen_at` timestamp, refreshed on tab focus |
| Pending leaves appeared as “Approuvé” in the HR list | The status cell was hard-coded | Status badge now reads the real status |

---

## Confidentiality

This repository is a **documentation-only** view of the project. The application source code,
the database and the deployment configuration are the confidential property of
**Société Régionale Multiservices Fès – Meknès** and are not published.

Unauthorized copying, distribution or reuse of the source code is prohibited.
