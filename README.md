# EdMentor CRM 🎓

An enterprise-grade Customer Relationship Management (CRM) platform custom-tailored for educational mentoring organizations, career-transition academies, and B2B educational training programs. 

EdMentor CRM bridges the gap between sales pipelines, support ticketing, corporate outreach, and student conversions in a single, unified interface.

---

## 🏗️ Architecture & Stack

EdMentor CRM is built as a decoupled Client-Server application:

### Backend (REST API Server)
* **Framework**: Node.js with [Express](https://expressjs.com/)
* **Database**: MongoDB Atlas with [Mongoose ODM](https://mongoosejs.com/)
* **Security & Utility**: Helmet, CORS, JSON Web Tokens (JWT) for authentication
* **Email Integrations**: [Resend API](https://resend.com/) & Nodemailer
* **Background Tasks**: Overdue follow-up auto-scanner daemon running on intervals

### Frontend (Single Page App)
* **Framework**: React 19 (Vite)
* **Styling**: Tailwind CSS v4
* **Icons**: Lucide React
* **Routing**: React Router v7

---

## 🎯 Key Features & Modules

1. **Multi-Role Workspace Dashboard**: Custom interfaces dynamically customized for:
   * 🛡️ **Administrators**: Total oversight of revenue, programs, support tickets, and system metrics.
   * 💼 **Salesperson**: Dedicated Lead management, Kanban-like status workflows, and interactive communication history.
   * 🛠️ **Support Agents**: Support ticket assignment, resolution queues, and customer timeline logging.

2. **Lead & Customer Pipeline**:
   * Track leads from initial inquiry through qualification, course application, and final payment.
   * Lead history timelines tracking every field change and communication action.
   * Payment tracking for registered students (full vs. pending amount).

3. **B2B & Enterprise Accounts**:
   * Management of Corporate Organizations, B2B program opportunities, and organization contacts.
   * Contract value tracking and corporate program enrollments.

4. **Communication Hub**:
   * Preset rich email templates (e.g. Welcome Emails, Course Info, Payment Reminders) with placeholder interpolation.
   * Central logging of emails, phone calls, and text communication.

5. **Customer Support Ticketing**:
   * End-to-end ticketing portal with priority categorization (Low, Medium, High) and resolution workflows.

6. **Automatic Alerts & Notifications**:
   * Background runner scans database for pending follow-ups that are overdue and alerts the assigned salesperson instantly.

---

## 📁 Directory Structure

```filepath
CRM - EdMentor/
├── backend/
│   ├── config/             # Database connection, seed, and cleanup scripts
│   ├── controllers/        # Route controllers handling business logic
│   ├── middlewares/        # Authentication, Authorization, and security logic
│   ├── models/             # Mongoose schemas (Leads, Tickets, Payments, etc.)
│   ├── routes/             # REST API routers
│   ├── utils/              # Helper functions (email senders, etc.)
│   ├── server.js           # Server startup entry point & background scanners
│   └── .env                # Server-side environment configurations
│
├── frontend/
│   ├── public/             # Static public assets
│   ├── src/
│   │   ├── components/     # Layout shells (Header, Sidebar)
│   │   ├── context/        # Global React Contexts (Auth, Toast alerts)
│   │   ├── pages/          # App Views (Auth gate, Dashboard grids)
│   │   ├── App.jsx         # App router and gateway setup
│   │   └── main.jsx        # App entry point
│   ├── index.html          # HTML Entry shell
│   ├── vite.config.js      # Vite compilation config & API proxying setup
│   └── package.json        # Frontend dependencies
```

---

## ⚙️ Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
* A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) Cluster (or local MongoDB server)
* A [Resend API Key](https://resend.com/) (Optional, for email notifications)

---

### Step 1: Clone and Install Dependencies

Open a terminal at the project root folder and install dependencies in both the backend and frontend folders:

#### Backend Installation:
```bash
cd backend
npm install
```

#### Frontend Installation:
```bash
cd ../frontend
npm install
```

---

### Step 2: Environment Setup

Create a `.env` file in the `/backend` folder using the variables below:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/<database_name>
FRONTEND_URL=http://localhost:3000
RESEND_API_KEY=re_your_resend_api_key
```

> [!NOTE]
> The React frontend is configured to run on port `3000` by default. The Vite development proxy forwards all requests to `/api` directly to `http://localhost:5000` (the default port of the backend server).

---

### Step 3: Populate or Purge Mock Database

The system contains automation scripts to seed or reset your database with structured mock pipelines.

* **To Seed mock Leads, Payments, Tickets, and Users**:
  ```bash
  cd backend
  npm run seed
  ```
* **To Purge all data and keep only clean default accounts**:
  ```bash
  cd backend
  npm run clear-db
  ```

---

### Step 4: Run the Development Servers

To run the application, start both the API server and the Vite development client.

#### Run Backend:
```bash
cd backend
npm run dev
```
*Server will listen on: [http://localhost:5000](http://localhost:5000)*

#### Run Frontend:
```bash
cd frontend
npm run dev
```
*Client will boot on: [http://localhost:3000](http://localhost:3000)*

---

## 🔑 Default Sandbox Accounts

Use the following credentials to log in to the system after database seeding or purging:

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@edmentor.com` | `AdminPassword123!` |
| **Salesperson** | `sales@edmentor.com` | `SalesPassword123!` |
| **Support Agent** | `support@edmentor.com` | `SupportPassword123!` |

---

## 📝 License
This project is proprietary and custom-configured for EdMentor.
