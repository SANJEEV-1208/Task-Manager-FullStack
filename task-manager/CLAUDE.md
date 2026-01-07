# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Task Management System with role-based access control (RBAC). A full-stack application with Express.js backend and React frontend for managing tasks, attendance, and leave requests across two user roles: manager and employee. Managers can approve leave requests and view employee statistics, while employees can mark attendance and apply for leave.

## Development Commands

### Backend (Node.js/Express)
```bash
cd task-manager
npm install          # Install dependencies (first time only)
npm run dev          # Start backend with nodemon (auto-reload)
npm start            # Start backend in production mode
```

Note: Backend code is in `task-manager/backend/` but dependencies and scripts are managed from root `task-manager/package.json`. The `server.js` entry point is located at `backend/server.js`.

### Frontend (React + Vite)
```bash
cd task-manager/frontend
npm install          # Install dependencies
npm run dev          # Start Vite dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Running Full Stack
```bash
# Terminal 1 - Backend
cd task-manager
npm run dev          # Runs on http://localhost:5000

# Terminal 2 - Frontend
cd task-manager/frontend
npm run dev          # Runs on http://localhost:5173
```

## Architecture

### Project Structure
```
task-manager/
├── backend/
│   ├── config/          # Database and Cloudinary config
│   ├── controllers/     # Business logic for each feature
│   ├── middleware/      # Auth and role checking middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── .env             # Environment variables (not in git)
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable React components
│   │   ├── context/     # React Context (AuthContext)
│   │   ├── pages/       # Page components for routes
│   │   └── services/    # API client (axios instance)
│   ├── package.json     # Frontend dependencies
│   └── vite.config.js   # Vite configuration
└── package.json         # Backend dependencies and scripts
```

### Monorepo Structure
- Root `task-manager/` directory contains package.json for backend dependencies and scripts
- `backend/` subdirectory contains all backend code (no separate package.json)
- `frontend/` subdirectory is a separate Vite React app with its own package.json
- Backend dependencies managed from root; frontend has separate dependency management

### Backend Architecture

**Entry Point**: `backend/server.js` (Express server)

**Database**: MongoDB with Mongoose ODM
- Connection managed in `backend/config/db.js`
- Uses `MONGO_URI` and `JWT_SECRET` from `backend/.env`

**Authentication & Authorization**:
- JWT-based authentication via `backend/middleware/authMiddleware.js`
- Role-based access control via `backend/middleware/roleMiddleware.js`
- Two roles: `manager`, `employee` (defined in User model)
- Managers can approve leave and view all employee statistics
- Employees can mark attendance and apply for leave
- Tokens issued with 7-day expiration

**File Upload**: Cloudinary integration for file attachments
- Configuration in `backend/config/cloudinary.js`
- Uses multer middleware for multipart/form-data handling
- Cloudinary credentials: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

**API Structure**:
Routes are modular and mounted in `backend/server.js`:
- `/api/auth` - Authentication (login/register)
- `/api/tasks` - Task management (CRUD, assignment)
- `/api/attendance` - Attendance tracking (employee-only)
- `/api/leave` - Leave requests and approvals
- `/api/work-reports` - Daily work reports with file attachments
- `/api/dashboard` - Dashboard statistics (role-specific endpoints)
- `/api/manager` - Manager-only endpoints (stats, reports)

**Models** (in `backend/models/`):
- `User.js`: name, email, password (hashed with bcryptjs), role (manager/employee)
- `Task.js`: title, description, assignedTo (User ref), assignedBy (User ref), status (pending/in-progress/completed), deadline
- `Attendance.js`: employee (User ref), date, status (present/absent) - **employee-only**
- `Leave.js`: employee (User ref), fromDate, toDate, reason, status (pending/approved/rejected) - **employees apply, managers approve**
- `WorkReport.js`: employee (User ref), task (Task ref, optional), date, hoursWorked (0-24), description, attachments[] (Cloudinary URLs)

**Controllers** (in `backend/controllers/`):
- `authController.js`: register, login (with bcryptjs password hashing)
- `taskController.js`: createTask, getAllTasks, getMyTasks, getEmployeeTasks, getEmployees, updateTaskStatus, updateTask
- `attendanceController.js`: markAttendance (employee-only), getMyAttendance (employee-only)
- `leaveController.js`: applyLeave (employee-only), getMyLeaves, getAllLeaves (manager-only), getPendingLeaves (manager-only), updateLeaveStatus (manager-only)
- `workReportController.js`: submitReport, getMyReports, getEmployeeReports, getAllReports
- `dashboardController.js`: getEmployeeDashboard (personal stats), getManagerDashboard (all employees stats)
- `managerController.js`: getSystemStats, generateAttendanceReport, generateTaskReport, generateEmployeeReport
- `userController.js`: user management operations (controller exists but no routes are registered in server.js)

**Middleware**:
- `authMiddleware.js` (`protect`): Validates JWT from `Authorization: Bearer <token>` header, attaches `req.user`
- `roleMiddleware.js` (`roleCheck`): Restricts routes to specific roles
  - Accepts single or multiple roles: `roleCheck("manager")` or `roleCheck("manager", "employee")`
  - Returns 403 if user's role doesn't match any allowed role

### Frontend Architecture

**Framework**: React 19 + Vite
- Uses React Compiler (enabled via babel-plugin-react-compiler)
- Client-side routing with React Router DOM v7

**Authentication Flow**:
- `AuthContext.jsx` manages global auth state using Context API
- User data stored in localStorage and synced with context state
- Login sends credentials to `/api/auth/login`, stores user object and token separately
- `ProtectedRoute.jsx` component wraps authenticated routes

**API Integration**:
- Centralized axios instance in `services/api.js`
- Base URL: `http://localhost:5000/api`
- Interceptor automatically adds JWT token from localStorage to all requests

**Routing** (in `App.jsx`):
- Public: `/login`, `/signup` (only show manager/employee role options)
- Protected (requires authentication):
  - `/` - Dashboard (role-specific: employees see personal stats, managers see employee table)
  - `/tasks` - Task management (managers can create, employees can update status)
  - `/attendance` - Attendance tracking (**employee-only**, managers redirected)
  - `/leave` - Leave requests (employees see application form, managers see approval interface)
- Wildcard route `*` redirects to `/`
- Note: WorkReports page exists but is not yet registered in App.jsx routes

**Pages** (in `src/pages/`):
- `Login.jsx`, `Signup.jsx`: Authentication forms (manager/employee options only)
- `Dashboard.jsx`: Role-specific dashboard (employees: personal stats, managers: employee table with stats)
- `Tasks.jsx`: Task list and management UI (conditional features based on role)
- `Attendance.jsx`: Attendance tracking interface (employee-only, managers redirected)
- `Leave.jsx`: Role-specific leave management (employees: application form, managers: approval interface)
- `WorkReports.jsx`: Daily work report submission with file upload (not routed yet)

**Components** (in `src/components/`):
- `Navbar.jsx`: Navigation component with user info and logout
- `ProtectedRoute.jsx`: Authentication wrapper for routes
- `RoleProtectedRoute.jsx`: Role-based access control wrapper
- `FileUpload.jsx`: Reusable file upload component with Cloudinary integration

## Working with This Codebase

### Adding New API Endpoints
1. Create controller function in appropriate controller file in `backend/controllers/`
2. Add route in corresponding route file in `backend/routes/`
3. Apply `protect` middleware for authentication
4. Apply `roleCheck(roles...)` middleware for authorization
5. Register routes in `backend/server.js` if creating a new route file

### Adding New Frontend Pages
1. Create page component in `frontend/src/pages/`
2. Add route in `frontend/src/App.jsx`
3. Wrap with `<ProtectedRoute>` for auth-only access
4. Wrap with `<RoleProtectedRoute allowedRoles={[...]}>` for role-based access
5. Add navigation link in `Navbar.jsx` if needed

### Database Schema Changes
1. Update model file in `backend/models/`
2. Mongoose uses schemaless MongoDB - no migrations needed
3. Consider data consistency with existing documents
4. Update relevant controllers to handle new fields

## Key Implementation Notes

### Authentication Token Handling
- Backend returns both `token` and `user` object on login/register
- Frontend stores `user` object in localStorage (used by AuthContext)
- API requests use separate `token` from localStorage (added by axios interceptor in `api.js`)
- This dual storage pattern exists: verify consistency when modifying auth flow

### Role-Based Access Control

**Backend Route Protection**:
- Employee-only routes (requires `roleCheck("employee")`):
  - GET `/api/tasks/my` - Get own tasks
  - PUT `/api/tasks/:id/status` - Update task status
  - POST `/api/leave/apply` - Apply for leave
  - POST `/api/attendance/mark` - Mark attendance
  - GET `/api/attendance/my` - View own attendance
  - GET `/api/dashboard/employee` - Get personal dashboard stats
  - POST/GET `/api/work-reports`, GET `/api/work-reports/my`
- Manager-only routes (requires `roleCheck("manager")`):
  - POST `/api/tasks` - Create task
  - GET `/api/tasks` - Get all tasks
  - GET `/api/tasks/employees` - Get employee list
  - GET `/api/tasks/employee/:id` - Get tasks for specific employee
  - PUT `/api/tasks/:id` - Update task
  - GET `/api/leave`, GET `/api/leave/pending`, PUT `/api/leave/:id` - View and manage leave requests
  - GET `/api/dashboard/manager` - Get all employees stats
  - GET `/api/work-reports/employee/:id`, GET `/api/work-reports` (all reports)
  - All `/api/manager/*` routes (stats and reports)
- All routes require authentication first (`protect` middleware), then role check where applicable

**Frontend Route Protection**:
- `ProtectedRoute`: Checks authentication only
- `RoleProtectedRoute`: Checks both authentication and specific role(s)
- Role-based UI rendering uses `user.role` from AuthContext
- Attendance page redirects managers to dashboard
- Dashboard, Leave, and Navbar render different content based on role

### Database Schema Relationships
- All models use ObjectId references to User model
- Tasks track both `assignedTo` (employee) and `assignedBy` (manager/admin) relationships
- WorkReports reference both `employee` (User) and optional `task` (Task)
- Use `.populate()` when fetching to include referenced user/task details

### File Upload Flow
- Frontend: `FileUpload.jsx` component handles drag-and-drop or file selection
- Files sent as multipart/form-data to backend endpoints
- Backend: multer processes the upload, stores in Cloudinary, returns secure URLs
- URLs stored in WorkReport model's `attachments` array

### CORS Configuration
- Backend allows all origins via `cors()` middleware (in backend/server.js)
- Update CORS settings for production deployment

## Environment Variables

Backend requires `.env` file in `backend/` directory:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `PORT`: Server port (defaults to 5000)
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name for file uploads
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret

## System Features

### Dashboard Statistics
- **Employee Dashboard**: Shows personal statistics
  - Active tasks (pending + in-progress)
  - Days present this month (calculated from attendance records)
  - Total leave days taken (sum of approved leaves)
- **Manager Dashboard**: Shows aggregated table of all employees
  - Employee name and email
  - Days present this month
  - Total leave days taken
  - Active tasks count
  - Fetched from `/api/dashboard/manager` endpoint

### Leave Management
- **Employees**: Can apply for leave via form (fromDate, toDate, reason)
  - Leave applications are restricted to employee role only (backend validation)
  - Can view own leave history
- **Managers**: Cannot apply for leave (role restriction)
  - See pending leave requests with employee details
  - Can approve or reject leave requests
  - Each action updates leave status and refreshes the list

### Attendance Tracking
- **Employees only**: Can mark attendance (restricted at route and controller level)
  - Attendance link shown in navbar for employees only
  - Managers redirected to dashboard if they try to access `/attendance`
  - Tracks daily presence with date and status (present/absent)

## Known Issues & Incomplete Features

- **WorkReports routing**: `WorkReports.jsx` page exists but is not registered in `App.jsx` routing
  - Backend API endpoints are fully implemented at `/api/work-reports`
  - Frontend needs to add `/work-reports` route to make the feature accessible
- **User management**: `userController.js` exists but no user management routes are registered in `server.js`
  - No API endpoints for user CRUD operations (create, update, delete users)
  - Managers cannot manage other users through the API
  - Need to create `backend/routes/userRoutes.js` and register it in `server.js`

## Database Migration

If you have existing admin users in the database, run the migration script before using the updated application:

```bash
cd task-manager/backend/scripts
node migrateAdminToManager.js
```

This script will delete all users with role="admin" from the database. The admin role has been removed from the system in favor of a simpler two-role structure (manager/employee).
