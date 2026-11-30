# SRM — Human Resources Management Portal

Internal HR web application for **Société Régionale Multiservices Fès – Meknès (SRM)**. It manages business-trip orders, leave requests, leave balances, the employee directory, and PDF document generation.

> **Project status:** demo / internship application. Authentication is intentionally simplified (`admin` / `admin`) and must not be used as-is in production.

<p align="center">
  <img src="frontend/public/logo.jpg" alt="SRM logo" width="180" />
</p>

## Table of contents

- [Application architecture](#application-architecture)
- [Use case diagram](#use-case-diagram)
- [Animated demos](#animated-demos)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Installation](#installation)
- [Demo account](#demo-account)
- [API](#api)
- [Design](#design)
- [Useful scripts](#useful-scripts)
- [Known limitations](#known-limitations)

## Application architecture

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#1f2937','primaryTextColor':'#ffffff','primaryBorderColor':'#6b7280','lineColor':'#9ca3af','tertiaryColor':'#1f2937','clusterBkg':'#111827','clusterBorder':'#6b7280','titleColor':'#ffffff','textColor':'#ffffff','edgeLabelBackground':'#111827','fontSize':'14px'}}}%%
flowchart TB
  User(["👤 HR Agent<br/>browser"])

  subgraph Frontend["React app · frontend"]
    direction TB
    UI["Screens<br/>Login · Dashboard<br/>Missions · Congés · Employees"]
    API["api.js<br/>HTTP client"]
    PDF["pdfGenerator.js<br/>local PDF export"]
    UI --> API
    UI --> PDF
  end

  subgraph Backend["Laravel API · backend"]
    direction TB
    Routes["routes/api.php"]
    Ctrl["Controllers"]
    Models["Eloquent models"]
    Routes --> Ctrl --> Models
  end

  DB[("MySQL<br/>srm_rh")]

  User --> UI
  API -->|"JSON over HTTP"| Routes
  Models -->|"SQL"| DB

  classDef plain fill:#1f2937,stroke:#6b7280,stroke-width:1.5px,color:#ffffff

  class User,UI,API,PDF,Routes,Ctrl,Models,DB plain

  style Frontend fill:#111827,stroke:#6b7280,stroke-width:1.5px,color:#ffffff
  style Backend fill:#111827,stroke:#6b7280,stroke-width:1.5px,color:#ffffff
```

In short: the **React app** draws the screens and makes PDFs in the browser. It sends requests to the **Laravel API**, which reads and writes the **MySQL** database.

> **A note on `localhost:5173`:** while developing, Vite serves the React app on that local port, which is why you open `http://localhost:5173`. It is only a development tool, not part of the app's logic; in production the built React files are served as plain static files.

## Use case diagram

```mermaid
flowchart LR
  Actor["👤 HR Agent<br/>(admin)"]

  subgraph Portal["SRM HR Portal"]
    UC1(["Log in"])
    UC2(["View dashboard statistics"])
    UC3(["Search employee by number"])
    UC4(["View leave balance and history"])
    UC5(["Manage business-trip orders"])
    UC6(["Manage leave requests"])
    UC7(["Close leave / early return"])
    UC8(["Manage employees"])
    UC9(["Export mission or leave PDF"])
    UC10(["Switch light / dark theme"])
  end

  Actor --> UC1
  Actor --> UC2
  Actor --> UC3
  Actor --> UC5
  Actor --> UC6
  Actor --> UC8
  Actor --> UC10

  UC3 -.->|«include»| UC4
  UC5 -.->|«include»| UC9
  UC6 -.->|«include»| UC9
  UC6 -.->|«extend»| UC7
```

The HR agent is the only actor. Searching an employee includes viewing their leave balance and history; managing missions and leave requests both include PDF export; closing a leave request extends leave management.

## Animated demos

All GIFs were recorded from the running application with the seeded demo data.

### 1. Login and dashboard access

![Login and dashboard](docs/gifs/login.gif)

**What happens:** the user types `admin` / `admin`, clicks **Se connecter**, and lands on the dashboard with live employee, mission, leave, and destination counts.

### 2. Dashboard search and employee history

![Employee search and history](docs/gifs/dashboard.gif)

**What happens:** the user enters employee number `M1001`, clicks **Consulter**, and the page shows the employee's leave balance, leave history, and mission history.

### 3. Business-trip orders (missions)

![Mission management](docs/gifs/mission.gif)

**What happens:** the user opens the mission list, clicks **Nouveau Ordre de Mission**, types `M1003`, and the employee's name, job title, department, and province are filled in automatically.

### 4. Leave requests (congés)

![Leave request management](docs/gifs/conge.gif)

**What happens:** the user opens the leave list, starts a new request, types `M1001`, and the app displays the remaining leave balance (`15 days`) and auto-fills the employee details.

### 5. Employee directory

![Employee directory and editing](docs/gifs/employees.gif)

**What happens:** the user opens the employee manager, scrolls through the directory, filters it with `EL A`, and opens the edit dialog for **EL ALAMI Yassine**.

## Features

- **HR login** with a local session and a remembered light / dark theme.
- **Dashboard** with employee, mission, leave-request, and active-destination counters.
- **Search by employee number** to view leave balance, leave history, and mission history.
- **Business-trip orders:** create, edit, delete, search, paginate, and export to PDF.
- **Leave requests:** automatic day calculation, balance checks, substitute employee, early-return closing, and day refunds.
- **Employees:** add, edit, delete, search, and paginate the directory.
- **PDF documents** generated in the browser (mission order and leave request).
- **Responsive interface** with dark mode.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, Lucide React, react-datepicker, jsPDF |
| Backend | Laravel 10, PHP 8.1+, Eloquent, REST API |
| Database | MySQL / MariaDB (`srm_rh`) |
| Styling | Plain CSS, system fonts, light/dark theme through CSS variables |






