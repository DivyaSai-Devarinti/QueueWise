# QueueWise

A MERN appointment booking and live queue management application for clinics, salons, and service centers.

## Features

- Customer registration, login, profile and password editing, appointment booking, automatic daily service token numbers, cancellation, history, and queue tracking.
- Staff dashboard with today's appointments, service queues, call-next, complete, and skip actions.
- Admin dashboard with operational counts and weekly appointment analytics, staff/customer account management, and service catalog management.
- JWT authentication, bcrypt password hashing, role-based authorization, request validation, and MongoDB unique indexes.
- Responsive React interface with live queue polling for customer tracking.

## Stack

- React, Vite, React Router, lucide-react
- Node.js, Express, MongoDB, Mongoose
- JWT and bcryptjs

## Application Architecture

QueueWise follows a client-server architecture.

- Frontend: React and Vite provide the user interface.
- Backend: Node.js and Express handle business logic and REST APIs.
- Database: MongoDB stores users, services, and appointments.
- Authentication: JWT manages user sessions and role-based access.

### Request Flow

React Frontend → Express REST API → Authentication
Middleware → Controllers → Mongoose Models → MongoDB
## Requirements

- Node.js 20.19+ (recommended for current Vite/Mongoose releases)
- MongoDB local instance or MongoDB Atlas connection string

## Setup

1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create the first admin account during startup.
2. In `server/`, run `npm install`, then `npm run dev`.
3. Copy `client/.env.example` to `client/.env` if the API is not at `http://localhost:5000/api`.
4. In `client/`, run `npm install`, then `npm run dev`.
5. Open the Vite URL (normally `http://localhost:5173`). Register a customer, or sign in with the admin credentials from `server/.env`.

Alternatively, after configuring `server/.env`, install root dependencies once with `npm install` and run `npm run dev` from the QueueWise workspace root to launch both the API and frontend together. Use `Ctrl+C` to stop both.

The API seeds General consultation, Dental consultation, and Health checkup services when it starts. New public registrations always receive the customer role; create staff accounts through Admin → Team & customers.

## Testing

The following workflows were tested manually:

- Customer registration and login.
- Appointment booking and cancellation.
- Automatic token generation.
- Queue position tracking.
- Staff call-next functionality.
- Appointment completion and skipping.
- Admin service and user management.
- Role-based access restrictions.
- Invalid input and authentication error handling.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/me`
- `GET /api/services`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- `POST /api/appointments`, `GET /api/appointments/my`, `GET /api/appointments`, `PATCH /api/appointments/:id/cancel`
- `GET /api/queue/today`, `GET /api/queue/status/:id`, `POST /api/queue/next`, `PATCH /api/queue/:id/complete`, `PATCH /api/queue/:id/skip`
- `GET /api/admin/dashboard`, `GET /api/admin/users`, `POST /api/admin/staff`, `PATCH /api/admin/users/:id/status`

All endpoints except register, login, and the health endpoint require a bearer token. Service listing requires authentication. Staff/admin APIs enforce roles on the server.

## Queue and token behavior

Tokens increment atomically per service and UTC date key. The unique compound index on service/date/token prevents duplicates. A partial unique index allows only one `called` appointment per service and date. Customers can cancel only appointments still in `waiting`; staff can complete or skip only the currently called appointment. Queue estimates use the service's configured duration and the number of people ahead.

## Deployment notes

Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `PORT` on the API host. Set `VITE_API_URL` to the deployed API base URL on the frontend build. Never commit real environment files or credentials.
## Code0 Usage

Code0 was used as an AI-assisted development and code review tool to analyze the QueueWise application and support quality improvements.

The following activities were performed using Code0:

### 1. Project Architecture Review
- **Activity:** Reviewed the existing MERN project structure and application architecture.
- **Code0 Assistance:** Analyzed the separation between frontend, backend, routes, controllers, models, and database configuration.
- **Independent Verification:** Manually inspected the project folders and verified the connections between the frontend, backend, and MongoDB.
- **Outcome:** Improved understanding and documentation of the application's architecture.

### 2. Backend API and Security Review
- **Activity:** Reviewed authentication, appointment, and queue management APIs.
- **Code0 Assistance:** Examined JWT authentication, role-based authorization, request validation, and error-handling logic.
- **Independent Verification:** Checked the relevant Express routes, middleware, controllers, and API responses.
- **Outcome:** Identified areas for improving API reliability and security.

### 3. Frontend Code Review
- **Activity:** Reviewed the React frontend and its integration with backend APIs.
- **Code0 Assistance:** Analyzed component organization, routing, dashboard structure, and API integration.
- **Independent Verification:** Manually navigated the customer, staff, and admin workflows.
- **Outcome:** Improved understanding of frontend structure and user workflow consistency.

### 4. Testing and Edge-Case Analysis
- **Activity:** Reviewed important application workflows and potential edge cases.
- **Code0 Assistance:** Suggested test scenarios for appointment booking, token generation, cancellations, and queue operations.
- **Independent Verification:** Checked the suggested scenarios against the application's actual behavior.
- **Outcome:** Created a more systematic approach to validating the application's functionality.

**Note:** Code0 was used as an assistance and review tool. All suggestions were evaluated, and application behavior was independently verified before being considered.
