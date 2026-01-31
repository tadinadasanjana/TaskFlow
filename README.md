# TaskFlow – Role‑Based Task Management System

A lightweight, interview‑ready task management web app with strict role separation and real‑time project tracking.

---

##  Purpose

Demonstrates role‑based access control (RBAC) and collaborative task workflows suitable for internship/portfolio projects and technical interviews.

---

## User Roles & Permissions

| Role | Permissions |
|------|--------------|
| **Manager** | • Create projects<br>• Add team members<br>• Assign a Team Lead<br>• Monitor overall project progress |
| **Team Lead** | • View assigned projects<br>• Break project into tasks<br>• Assign tasks to team members<br>• Track task completion |
| **Team Member** | • View assigned tasks<br>• Update task status (To Do / In Progress / Completed) |

---

## Workflow

1. **Login** – Choose a pre‑seeded user from the Quick Login screen.
2. **Manager Dashboard** – Create projects, add members, assign a lead.
3. **Team Lead Dashboard** – Assign tasks to members.
4. **Team Member Dashboard** – Update task status.
5. **Project Progress Dashboard** – Real‑time progress bars and task counts.

---

##  Tech Stack

- **Frontend‑only**: HTML, CSS, JavaScript (ES6+)
- **Data persistence**: Browser `localStorage`
- **Styling**: Custom CSS with Google Fonts (Cabinet Grotesk, Fira Code)
- **No backend**: Runs entirely in the browser

---

##  Project Structure

```
taskflow-rbac/
├── index.html      # Main UI layout and login screen
├── styles.css      # Theme, components, responsive layout
├── app.js          # Core logic, data model, role‑based views
└── README.md       # This file
```

---

##  Quick Start

1. **Clone or download** the `taskflow-rbac` folder.
2. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge, Safari).
3. **Login** by clicking any user button on the Quick Login screen.
4. **Explore** role‑specific dashboards and task boards.

> No server, build step, or dependencies required.

---

##  Data Model (localStorage)

```js
{
  users: [
    { id, name, role }  // Manager, Team Lead, Team Member
  ],
  projects: [
    { id, name, managerId, leadId, memberIds[], dueDate }
  ],
  tasks: [
    { id, projectId, title, assignedTo, assignedBy, status, dueDate, comments }
  ]
}
```

- **assignedBy**: Tracks which Team Lead assigned the task.
- **assignedTo**: Team Member responsible for the task.
- **status**: "To Do", "In Progress", "Completed".

---

##  Features

### Core
-  Role‑based login and access control
-  Project creation and staffing
-  Task assignment and status updates
-  Real‑time progress bars
-  Due dates and comments on tasks

### Nice‑to‑Have
-  Project filter on Tasks page
-  Progress bars and status color coding
-  Responsive UI with clean typography
-  Persistent data in localStorage

---

##  How to Reset Demo Data

If you want to start fresh:

1. Open browser DevTools (`F12` → Application → Local Storage).
2. Delete the key `taskflow-rbac`.
3. Refresh the page to re‑seed demo data.

---


##  License

MIT License 


**Built for interview‑ready demos and internship portfolios.** 

