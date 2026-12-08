# MediSlot – Clinic Appointment Booking System

## Project Overview
MediSlot is a web-based clinic appointment booking system. Patients can register, log in, view available doctors, book appointments, view their appointments and cancel bookings. Doctors can log in and manage their appointments.

## Technologies Used
- **Frontend:** React.js, Vite, JavaScript, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT and bcrypt
- **Caching:** NodeCache
- **Events:** Node.js EventEmitter

## Main Features
- Patient registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication and role-based authorization.
- Doctor listing with availability.
- Appointment booking and duplicate-slot validation.
- Video consultation fee discount.
- Patient appointment history and cancellation.
- Doctor appointment panel.
- Admin dashboard with clinic-wide appointment analytics and patient directory.
- Doctor appointment status management.
- Doctor API caching for 60 seconds.
- Asynchronous appointment reminder event.
- Request logging and centralized error handling.
- Lazy loading of the Doctor Panel.

## Performance Optimization

### 1. API Caching
NodeCache stores doctor-list API responses for 60 seconds. The API returns an `X-Cache` header to indicate `MISS` or `HIT`. This reduces repeated database queries.

### 2. React Lazy Loading
The Doctor Panel is loaded using React `lazy()` and `Suspense`. Vite generates a separate JavaScript chunk for the Doctor Panel instead of including it in the initial application bundle.

### 3. Database Indexing
Mongoose indexes are used on relevant appointment fields to improve database query performance.

### 4. Asynchronous Events
Node.js EventEmitter triggers appointment reminder processing without delaying the booking API response.

## Scalability Analysis
- **Caching:** Reduces repeated database reads.
- **Code Splitting:** Loads page code only when required.
- **Database Indexes:** Help queries perform efficiently as records increase.
- **Modular Architecture:** Separate routes, models and middleware make maintenance easier.
- **Event-Driven Processing:** Background tasks can be extended using a dedicated queue system in a larger deployment.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Patient registration |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/doctors` | Get available doctors |
| GET | `/api/v1/doctors/:id` | Get doctor details |
| POST | `/api/v1/appointments` | Book appointment |
| GET | `/api/v1/appointments/my` | Get patient appointments |
| GET | `/api/v1/appointments/doctor` | Get doctor's appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Cancel appointment |
| PATCH | `/api/v1/appointments/:id/status` | Update appointment status |
| GET | `/api/v1/admin/appointments` | Admin-only clinic appointment list |
| GET | `/api/v1/admin/patients` | Admin-only patient directory |

## Installation and Setup

### Backend
```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
```

Start backend:

```bash
npm run dev
```

### Frontend
Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

## Database
The project uses a local MongoDB database named `medislot` with User, Doctor and Appointment collections.

## Project Structure
```text
24IT033 AWDF/
├── backend/
│   ├── config/
│   ├── models/
│   ├── middleware/
│   ├── routes/
│   ├── events/
│   ├── listeners/
│   ├── server.js
│   ├── seed.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Security
- Passwords are hashed using bcrypt.
- JWT protects authenticated routes.
- Role-based middleware restricts patient and doctor operations.
- Environment variables store database credentials and JWT secrets.

### Local Environment and Doctor Login
Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`. Copy `frontend/.env.example` to `frontend/.env`. Start local MongoDB, then create/link the doctor login from `backend`:

```powershell
$env:DOCTOR_EMAIL = 'aisha.patel@medislot.local'
$env:DOCTOR_PASSWORD = 'choose-a-local-password'
node .\seed.js
```

The seed operation is additive: it preserves doctors and appointments, updates the seeded doctors' supported time slots, and hashes the password when creating the doctor account.

To create an administrator without hardcoding credentials, set the values in PowerShell and run the admin seed from `backend`:

```powershell
$env:ADMIN_EMAIL = 'admin@example.local'
$env:ADMIN_PASSWORD = 'choose-a-local-password'
npm run seed:admin
```

The admin seed is idempotent and preserves an existing admin password. The administrator signs in through the same `/` login form and is routed to `/admin`.

## Richardson Maturity Model
MediSlot reaches **Level 2 (Resources)**: clients interact with named resources through HTTP methods and status codes. It does not expose hypermedia controls or HATEOAS links, so it does not reach Level 3.

## Performance and Scaling Evidence

### Lazy-load bundle comparison
Both builds use Vite 6.4.1 and the same finished UI. The baseline statically imports both dashboards; the lazy version restores `React.lazy()` and creates separate dashboard chunks.

| Build | Main JS (kB) | Main JS gzip (kB) | DoctorPanel chunk (kB) | AdminPanel chunk (kB) |
|---|---:|---:|---:|---:|
| Static-import baseline | 283.43 | 88.26 | Included in main | Included in main |
| Lazy-loaded dashboards | 274.69 | 87.03 | 4.97 | 5.16 |

### Doctor-list cache timings
Measured locally with PowerShell `Invoke-WebRequest` against local MongoDB. Before each MISS, the doctor update endpoint set Aisha's available slots to their existing values, invalidating the cache; the HIT requests followed immediately.

| Request | `X-Cache` | Round-trip (ms) |
|---|---|---:|
| MISS 1 | MISS | 79.04 |
| MISS 2 | MISS | 23.13 |
| MISS 3 | MISS | 18.02 |
| Average MISS | - | 40.06 |
| HIT 1 | HIT | 13.87 |
| HIT 2 | HIT | 13.36 |
| HIT 3 | HIT | 13.07 |
| Average HIT | - | 13.43 |

The measured cache hits were faster on this localhost run; timings vary by machine and load.

### Three-instance scaling analysis
Each instance has its own `node-cache`, so updates can leave stale data on other instances; use shared Redis caching and invalidation. An in-process `EventEmitter` only reaches one instance and loses work on restart; use a durable message broker and separate workers. The check-then-insert slot clash can race across instances; enforce booking atomically with a database transaction/locking strategy and a suitable uniqueness design. Keep API instances stateless and put shared state and coordination outside their process memory.

## Author
**Mansi Jogani**  
Roll Number: 24IT033  
Course: Advanced Web Development Frameworks  
Project: MediSlot Clinic Appointment Booking System