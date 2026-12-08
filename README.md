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
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Security
- Passwords are hashed using bcrypt.
- JWT protects authenticated routes.
- Role-based middleware restricts patient and doctor operations.
- Environment variables store database credentials and JWT secrets.

## Author
**Mansi Jogani**  
Roll Number: 24IT033  
Course: Advanced Web Development Frameworks  
Project: MediSlot Clinic Appointment Booking System