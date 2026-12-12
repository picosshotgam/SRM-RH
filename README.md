# SRM RH — Human Resources Management Portal

<p align="center">
  <img src="docs/logo.jpg" alt="SRM logo" width="150" />
</p>

Internal HR web application for **Société Régionale Multiservices Fès – Meknès (SRM)**.
It manages employees, leave requests and balances, mission orders, approvals, a shared calendar,
user accounts and PDF documents, with a self-service space for employees.

**Developed over 6 months** as an internship project. The interface is in French.

![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![tests](https://img.shields.io/badge/tests-119%20passing-brightgreen)
![development](https://img.shields.io/badge/development-6%20months-blue)

> **Confidentiality.** The source code is the property of SRM and is not distributed.
> This repository documents the project for evaluation purposes only.

---

## Architecture

![Architecture](docs/diagrams/architecture.png)

Three tiers, top to bottom: the **React 19 SPA** (screens, HTTP client, PDF export) talks to the
**Laravel 10 REST API** (routes, Sanctum authentication and role middleware, controllers, domain
layer, Eloquent models), which reads and writes **MySQL 8**. Requests travel as JSON over HTTP;
the API accesses the database in SQL.

---

## Use cases

![Use cases](docs/diagrams/use-case.png)

Two actors: the **HR administrator** manages employees, missions, leaves, approvals, the calendar
and accounts, and receives notifications of new requests; the **employee** consults their space,
requests or cancels leave, views missions, receives notifications and activates their account or
resets a forgotten password. Generating a PDF **extends** mission management (optional);
computing working days is **included** in managing and requesting leave (always).

---

## Features

### HR / admin side

| Feature | Detail |
| --- | --- |
| **Employees** | Directory with search, create, edit and delete |
| **Mission orders** | Create, edit and delete business-trip orders, with PDF generation |
| **Leaves** | Server-side working-day count, balance deduction, refunds on edit, early return (close) with unused-day refund |
| **Approval workflow** | Pending queue with a live badge, approve / reject with reason, conflicts and balance re-checked at approval time |
| **HR calendar** | Approved leaves and missions by month, department filter, optional pending requests, “Absents aujourd'hui”, Moroccan public holidays |
| **Account management** | Create accounts, copy activation links, issue 1-hour reset links, deactivate, delete, protect the HR's own account |
| **Login protection** | 5 failed attempts → 15-minute lock, live countdown, per-IP throttling |
| **Notifications** | Badge and toast for new pending requests |

### Employee side

| Feature | Detail |
| --- | --- |
| **Self-service space** | Profile, department, remaining balance, leave and mission history |
| **Leave request** | Working-day preview excluding weekends and holidays, substitute selection, balance check |
| **Cancel request** | Cancel a pending request without HR intervention |
| **My missions** | Mission list with status, PDF download and notification badge |
| **Notifications** | Refresh every 30 s and immediately when the tab regains focus, acknowledged server-side |
| **Activation** | Personal activation link, password set by the employee, never by HR |
| **Forgot password** | Self-service 1-hour, single-use reset link |

---

## Security

1. **Server-side authorization.** Every HR route sits behind a `role` middleware that checks account status and role. Employee endpoints resolve the employee from the token, never from the request body.
2. **Brute-force protection.** Five failed logins lock the account for 15 minutes, with a live countdown. Login is throttled per IP at 10/min and *forgot password* requests at 5/min. Unknown usernames return the same generic error, so accounts cannot be discovered.
3. **One-time links.** Activation and reset tokens are 64 random characters, looked up by SHA-256 hash, valid 48 h / 1 h, single-use, and invalidated when a new link is issued. Activation and reset links are purpose-scoped.
4. **Password handling.** Bcrypt hashing, never returned by the API. HR never chooses an employee password: accounts start with an unusable random value until the employee activates them.
5. **Account lifecycle.** HR cannot deactivate, delete or reset their own account through admin endpoints. Deactivation and deletion revoke existing sessions; deletion removes the account, tokens and activation rows in a transaction.
6. **Safe API errors.** Structured JSON for `401 / 403 / 404 / 422 / 429`, never an HTML redirect or a debug page. Throttled responses include `Retry-After`.

Covered by the authentication and authorization tests listed below: lockout, token reuse, link expiry, purpose separation, cross-role access and self-service scoping. A manual SQL-injection attempt on login returned `401`.

> Pre-production checklist: `APP_DEBUG=false`, dedicated MySQL user, restricted CORS, expiring tokens, HTTPS and security headers.

---

## Demo

All captures are taken from the running application at full window size, with demo data.
All names and records are **fictitious**, not real SRM employees.

### Login

**Brute-force protection.** After five wrong passwords the account is locked for 15 minutes: the
form explains why, shows a live countdown (*“Réessayer dans 14:59”*) and disables the button. A
real employee simply waits for the lock to expire or uses *forgot password*.

![Account lockout](docs/gifs/login-lockout.gif)

<h2 align="center">Admin space</h2>

#### Dashboard

The HR lands on the live KPIs — employees, mission orders, leave requests and active destinations
— then searches employee **M1006** (Salma ZAHRAOUI) by matricule. The balance card reads
**22 days initial, 5 taken, 17 remaining**, followed by her leave history (one approved 5-day leave)
and her mission history (one mission order to Meknès).

![Dashboard](docs/gifs/admin-dashboard.gif)

#### Missions

The mission list shows each order with its destination, period, transport, status and PDF / edit /
delete actions. The HR then opens the creation form: employee lookup by matricule, reason,
destination, dates, observation, transport, and brand and plate for a service vehicle.

![Missions](docs/gifs/admin-missions.gif)

#### Leaves

The leave list shows each request with its period, days, return date, reason, substitute and status.
The HR then opens the new-request form: employee lookup by matricule, remaining balance, dates,
reason and a substitute from the same department.

![Leaves](docs/gifs/admin-conges.gif)

#### Calendar

The monthly planning shows approved leaves and missions, the **Absents aujourd'hui** strip (always
today, independent of the displayed month), Moroccan public holidays, and the month navigation used
here to go back to November.

![Calendar](docs/gifs/admin-calendar.gif)

#### Employees

The HR adds a new collaborator — **M1006, Salma ZAHRAOUI, Assistante RH, support department** — and
saves. The success toast confirms the record and the directory finds her immediately through the
search field.

![Employees](docs/gifs/admin-employees.gif)

#### Approvals

The pending queue lists each employee request with the matricule, department, remaining balance,
period, working days, return date, reason and substitute. The HR **approves** Amine CHAMI's 3-day
request: it leaves the queue and his balance drops from 6 to 3 days. The HR then **refuses** his
other request, types the reason in the dialog and confirms; the employee sees that reason in
*Mes congés*.

![Approvals](docs/gifs/admin-approvals.gif)

#### Accounts

The HR creates the account of the employee just added: selecting **M1006** fills the login and email.
On save, a 48-hour activation link is generated and shown in a modal with **Copier le lien**, so HR
can hand it over. The account then appears as *En attente d'activation* — HR never sets the
password.

![Accounts](docs/gifs/admin-accounts.gif)

<h2 align="center">Employee space</h2>

#### My space

The employee sees only their own record, resolved from the token: name, function, department, the
remaining balance (**6 days**), 5 missions and 1 pending request, plus the latest leaves and
missions.

![My space](docs/gifs/employee-space.gif)

#### My leaves and new request

The page first lists the employee's requests across the whole lifecycle — *En attente*,
*Approuvé*, *Refusé* with the HR reason, and *Terminé* after the actual return — with the cancel
action available only on a pending request. The employee then clicks **Nouvelle demande**, enters
22/03/2027 → 24/03/2027 and the return date, and the app previews **3 working days** (weekends and
holidays excluded). After choosing a substitute from the same department and sending, the request
appears at the top of the list as *En attente*, waiting for HR.

![My leaves and new request](docs/gifs/employee-leaves.gif)

#### My missions

Five mission orders with destination, reason, period, transport and status, each with its PDF
download.

![My missions](docs/gifs/employee-missions.gif)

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
- Pending requests are re-checked for conflicts and balance when HR approves them.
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

---

## Deployment (internal)

The application runs on the SRM internal network: MySQL, the Laravel API and the React
frontend, served over the LAN. Start, stop and test scripts, environment files and the
database configuration are kept with the source code, which is not distributed.

---

## Known limitations

- **Email is not delivered yet.** The mail driver only writes messages to the log. HR copies the activation or reset link from the modal and hands it over; the modal still reads *“Email envoyé”* in this setup, because the log driver reports success.

---

## Problems I had and solved

| Problem | Root cause | What fixed it |
| --- | --- | --- |
| Leave days were wrong around weekends and holidays | Counting in the browser, with no holiday table and the wrong timezone | Server-side working-day engine, `Africa/Casablanca`, Moroccan holidays in the database |
| Deleting an employee erased their whole leave and mission history | Design weakness: the history tables used `ON DELETE CASCADE`, so the database removed those records with the employee | *Fix in progress:* deactivate departing employees (status + leaving date) instead of deleting them, `RESTRICT` foreign keys on history, hard delete only for records with no history |

---

## Confidentiality

This repository is a **documentation-only** view of the project. The application source code,
the database and the deployment configuration are the confidential property of
**Société Régionale Multiservices Fès – Meknès** and are not published.

Unauthorized copying, distribution or reuse of the source code is prohibited.
