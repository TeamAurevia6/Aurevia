<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="User%20Frontend/public/Invert-Aurevia.png">
    <source media="(prefers-color-scheme: light)" srcset="User%20Frontend/public/Aurevia.png">
    <img src="User%20Frontend/public/Aurevia.png" alt="Aurevia" width="250">
  </picture>
</p>
<br>

Aurevia is a unified, real-time community ecosystem designed for seamless interactive communication, social sharing, and administrative control. It consists of three primary modules:
1. **User Frontend**: A modern client for community engagement, post sharing, messaging, and event coordination.
2. **Admin Frontend**: A central dashboard for moderators and admins to manage users, roles, approve/reject events, inspect analytics, and configure system-wide parameters.
3. **Backend Engine**: A robust API service powering the entire platform, featuring real-time socket connections, scheduled cron tasks, and MongoDB data modeling.
<br>

<p align="center">
  <img src="User%20Frontend/public/Icon.png" alt="Aurevia Icon" width="100" align="middle" />
  
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="User%20Frontend/public/Invert-Name.png">
    <source media="(prefers-color-scheme: light)" srcset="User%20Frontend/public/Name.png">
    <img src="User%20Frontend/public/Name.png" alt="Aurevia Name" width="250" align="middle">
  </picture>
</p>

---

## 🔗 Deployed Deployments & Links

*   **User Client (Frontend):** *`https://aurevia-user.onrender.com`*

*   **Admin Console (Frontend):** *`https://aurevia-admin.onrender.com`*

---

## ✨ Features

### 👤 User Portal
*   **Social Feed & Posts:** Create, comment, and save posts with dynamic feeds and interaction metrics.
*   **Real-time Chatting:** Instant one-on-one and group messaging powered by Socket.io, including active presence tracking and emoji selector.
*   **Events Management:** Browse, create, and RSVP to community events with live updates.
*   **Instant Notifications:** Real-time updates for comments, messages, events, and moderation actions.
*   **Unified Search:** Powerful search filters to easily locate posts, events, and other community users.

### 🛡️ Admin Dashboard
*   **Interactive Analytics:** System overview charts showcasing active user sign-ups, post counts, and event trends using Recharts.
*   **User Management:** Audit, edit profiles, search, and block/unblock users.
*   **Role Allocation:** Seamlessly change user authorization roles (Admin, Moderator, Organizer, User).
*   **Event Approval Pipeline:** Review user-submitted events, review details, and approve or reject them to maintain quality.
*   **Data Exporting:** Generate and download users and event statistics in CSV and Excel formats.

### ⚙️ Backend Engine
*   **RESTful API:** Secure API endpoints for authentication, profile updates, and social feed CRUD operations.
*   **WebSockets:** Bi-directional real-time connection for instant messaging, alerts, and live user status.
*   **Task Scheduling:** Background cron-jobs for cleaning tokens, updating expired events, and automated tasks.
*   **Secure Auth:** JWT-based authentication system with password hashing (bcryptjs) and token blacklisting support.

---

## 🛠️ Technology Stack

| Module | Technologies Used |
| :--- | :--- |
| **User Frontend** | React 19, Vite, Tailwind CSS v4, React Router, TanStack Query, Radix UI, Motion, Socket.io-client |
| **Admin Frontend** | React 19, Vite, Tailwind CSS v4, React Router, Recharts, Papaparse (CSV), XLSX (Excel), Radix UI |
| **Backend API** | Node.js, Express, MongoDB (Mongoose), Socket.io, node-cron, JSON Web Tokens (JWT), BcryptJS |

---

## 📁 Project Structure

```text
AUREVIA PROJECT/
├── Backend/                 # Express backend, socket controllers, DB schemas
├── User Frontend/           # Vite + React user engagement application
└── Admin Frontend/          # Vite + React management and dashboard application
```

---

## 🚀 Local Development Setup

Follow these steps to run Aurevia locally on your machine.

### 1. Clone the Repository
```bash
git clone <repository-url>
cd aurevia-project
```

### 2. Install Dependencies & Run

Open three terminal windows/tabs, one for each module:

#### Run the Backend
```bash
cd Backend
npm install
npm run dev
```

#### Run the User Frontend
```bash
cd "User Frontend"
npm install
npm run dev
```
*App will run at `http://localhost:5173`*

#### Run the Admin Frontend
```bash
cd "Admin Frontend"
npm install
npm run dev
```
*App will run at `http://localhost:5174`*
