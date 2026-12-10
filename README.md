# SRM RH — Human Resources Management Portal

Internal HR web application for **Société Régionale Multiservices Fès – Meknès (SRM)**.
It manages business-trip orders, leave requests, leave balances, the employee directory and PDF document generation.

**Developed over 6 months** as an internship project.

![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![tests](https://img.shields.io/badge/tests-119%20passing-brightgreen)
![development](https://img.shields.io/badge/development-6%20months-blue)

> **Confidentiality.** The source code is the property of SRM and is not distributed.
> This repository documents the project for evaluation purposes only.

---

## Demo

| Login & dashboard | Employee search & history |
| --- | --- |
| ![Login](docs/gifs/login.gif) | ![Dashboard](docs/gifs/dashboard.gif) |

| Leave request | Business-trip order |
| --- | --- |
| ![Leave](docs/gifs/conge.gif) | ![Mission](docs/gifs/mission.gif) |

| Employee directory |
| --- |
| ![Employees](docs/gifs/employees.gif) |

---

## Why it's different

| | Point | What it means |
| --- | --- | --- |
| 1 | **Server-side rules** | Working days, balances, overlaps and roles are recomputed by the API. A modified client request cannot cheat the result. |
| 2 | **Working-day engine** | Leave is counted Monday–Friday, excluding Moroccan public holidays. The client mirrors it for preview; the server recomputes before saving. |
| 3 | **Balance accounting** | Editing or closing a leave refunds the difference automatically. |
| 4 | **Conflict prevention** | Overlapping leaves, leave-vs-mission clashes and unavailable substitutes are refused. |
| 5 | **Role isolation** | `rh_admin` and `employee` are separated by middleware, not by hidden buttons. |
| 6 | **Employee self-service** | Employees check their balance, request leave, follow missions and receive notifications. |
| 7 | **Test coverage** | 119 automated tests, including the tricky rules: holidays, refunds, lockout, link expiry, tampered inputs. |

---

## Architecture

```mermaid
flowchart LR
  U(["User<br/>browser"]) --> UI["React SPA<br/>17 components"]
  UI -->|"JSON / HTTPS"| API["Laravel REST API"]
  API --> M[("MySQL<br/>srm_rh")]
  UI --> PDF["PDF export<br/>(jsPDF)"]
```

- **Frontend:** React 19 + Vite, French UI, light/dark theme.
- **Backend:** Laravel 10 REST API, Sanctum token authentication.
- **Database:** MySQL 8, 7 models, 21 migrations.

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

## Roles and demo accounts

| Role | Access | Demo account |
| --- | --- | --- |
| `rh_admin` | Dashboard, employees, missions, leaves, approvals, calendar, accounts | `admin` / `admin` |
| `employee` | Own profile, balance, leaves, missions, notifications | `M1001` – `M1005` / `employe123` |

All accounts and data above are **seeded demo data**, not real SRM employees.

---

## Features

**HR space**

- Dashboard with employee, mission, leave and destination counters.
- Employee directory, search by matricule, leave and mission history.
- Leave management: working-day count, balance checks, refunds, early return.
- Approval queue with badge, approve / reject with reason.
- HR calendar: approved leaves, missions, department filter, optional pending, “Absents aujourd'hui”, public holidays.
- Account management: create accounts, activation links, password-reset links, deactivate, delete.
- PDF business-trip orders.

**Employee space**

- Personal profile, department and remaining balance.
- Leave request with working-day preview and substitute selection.
- Cancel a pending request.
- Mission list and notification badge.
- Notifications refresh every 30 s and immediately when the tab regains focus.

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

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Testing Library, Vitest, jsPDF |
| Backend | Laravel 10, PHP 8.2, Sanctum, PHPUnit 10 |
| Database | MySQL 8 (dev + isolated test schema) |
| Tooling | PowerShell scripts, oxlint, ESLint-compatible rules |

---

## Deployment (internal)

The application runs on the SRM internal network: MySQL, the Laravel API and the React
frontend, served over the LAN. Start, stop and test scripts, environment files and the
database configuration are kept with the source code, which is not distributed.

Development URLs: app `http://127.0.0.1:5173`, API `http://127.0.0.1:8000/api`.

---

## Confidentiality

This repository is a **documentation-only** view of the project. The application source code,
the database and the deployment configuration are the confidential property of
**Société Régionale Multiservices Fès – Meknès** and are not published.

Unauthorized copying, distribution or reuse of the source code is prohibited.

---

## Limitations and roadmap

- Email delivery is not configured: activation and reset links are generated and can be copied manually.
- The annual leave allowance is a fixed value; making it configurable per employee is a next step.
- Balances are a stored counter; a full debit/credit ledger is the longer-term evolution.
- No audit log of HR actions yet.
- Pre-production hardening: `APP_DEBUG=false`, dedicated database user, restricted CORS, expiring tokens, HTTPS, security headers.
- No end-to-end browser tests yet (unit/component tests only).

---

*SRM RH — internship project, 6 months. Documentation in French, German and English available on request.*
