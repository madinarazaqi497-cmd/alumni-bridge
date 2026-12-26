# Alumni Bridge — Alumni Mentorship Requests

`CSE8603 | MADINA RAZAQI | 2877911 | niche-14`

Final project for CSE8603 Web Application Development, Satbayev University. It continues my semester project: version 1 stored data in a JSON file and had no login, version 2 uses PostgreSQL, user accounts and roles.

## 1. Goal and features

**Problem.** Students need advice on CVs, interviews and first jobs, but they do not know which graduates are ready to help. Graduates get messages in many different places and cannot control how many students they take.

**Solution.** One place where students find a mentor and send a request, and mentors answer it. Each mentor sets a number of open slots, so nobody gets too many students.

- Register and log in as a **student** or an **alumnus**
- Students search mentors, send a request, edit it or withdraw it
- Alumni manage their mentor profile and accept, decline or complete requests
- Accepting a request uses one open slot; completing or cancelling it gives the slot back
- Users see only their own requests

Request stages: `pending → accepted → completed`, and `pending / accepted → declined`.

## 2. Tech stack

| Part | Technology | Why |
|---|---|---|
| Frontend | React, Vite, React Router | Reusable components and fast development |
| Backend | Node.js, Express | Same language as the frontend, simple REST routing |
| Database | PostgreSQL with `pg` | Data is related (users, profiles, requests), and slots need transactions |
| Auth | bcrypt (`bcryptjs`), JWT | Passwords are never stored as text; the server keeps no session data |

### Structure

```
client/src/
  api/          all fetch calls
  components/   reusable parts
  pages/        one file per page
  AuthContext   the logged-in user, protected pages
server/
  db/           schema.sql, seed.sql
  src/routes/       URL → middleware → controller
  src/controllers/  rules and HTTP responses
  src/models/       SQL queries
  src/middleware/   login check, validation, errors
  tests/        automated API tests
docs/           screenshots, Postman collection
```

### Database

```mermaid
erDiagram
  users ||--o| alumni : "has a profile"
  users ||--o{ asks : "sends (student_id)"
  alumni ||--o{ asks : "receives (alumnus_id)"
```

## 3. Setup and run

You need Node.js 20 or newer and an empty PostgreSQL database (local, or a free hosted one such as [Neon](https://neon.tech)).

**Settings (first time only).** Copy `server/.env.example` to `server/.env` and fill it in:

| Variable | Value |
|---|---|
| `DATABASE_URL` | connection string, for example `postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require` |
| `JWT_SECRET` | long random text: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CLIENT_ORIGIN` | optional, default `http://localhost:5291` |
| `PORT` | optional, default `4291` |

**Database and backend**

```bash
cd server
npm install
npm run db:setup   # creates tables and sample data (deletes old data!)
npm start          # http://localhost:4291
```

**Frontend**, in a second terminal

```bash
cd client
npm install
npm run dev        # http://localhost:5291
```

**Demo accounts** (sample data, password `demo12345`): `student@example.com` (student), `daniyar@example.com` (alumnus).

**Tests:** `cd server && npm test`. For Postman, run `npm run db:setup`, then import `docs/alumni-bridge.postman_collection.json` and run the requests from top to bottom.

## 4. API endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | server status |
| POST | `/api/auth/register` | – | create an account |
| POST | `/api/auth/login` | – | get a token |
| GET | `/api/auth/me` | logged in | current user |
| GET | `/api/pulse` | – | summary numbers |
| GET | `/api/alumni?search=&field=&available=true` | – | list and filter mentors |
| GET | `/api/alumni/:id` | – | one mentor |
| POST | `/api/alumni` | alumnus | create own profile |
| PUT | `/api/alumni/:id` | alumnus, owner | update own profile |
| DELETE | `/api/alumni/:id` | alumnus, owner | delete own profile |
| GET | `/api/asks?stage=` | logged in | my requests |
| POST | `/api/asks` | student | send a request |
| PUT | `/api/asks/:id` | student, owner | edit a pending request |
| PATCH | `/api/asks/:id/stage` | alumnus, owner | accept, decline or complete |
| DELETE | `/api/asks/:id` | student, owner | withdraw a pending request |

Send the token as `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Status | Meaning |
|---|---|
| 400 | wrong input |
| 401 | not logged in, or wrong email/password |
| 403 | wrong role or not the owner |
| 404 | not found |
| 409 | conflict: email in use, duplicate request, no open slots, stage change not allowed |

## 5. Screenshots

**Find a mentor**

![Find a mentor](docs/1-mentors.png)

**Student requests**

![Student requests](docs/2-student-requests.png)

**Mentor inbox**

![Mentor inbox](docs/3-mentor-inbox.png)

## Personal seed

ID2 = 11, M = 10, L = R = 18 → hue = (11 × 11 + 10 × 17) mod 360 = **291**, accent = (291 + 55 + 18) mod 360 = **4**, niche index = (11 × 3 + 10 + 18) mod 24 = 13 → **niche 14**. The theme colours in `client/src/theme.js` come from this seed.
