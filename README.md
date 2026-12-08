<<<<<<< HEAD
# -itue301-exam--24DIT070---batch-C-
=======
# MediSlot — ITUE301 Open-Book Practical

A task-wise React + Express + MongoDB implementation for Set B.

## 1. Requirements
- Node.js 20+, MongoDB running locally or Atlas account.
- Two terminals: one for `backend`, one for `frontend`.
- Copy `.env.example` to `.env` in each folder and update values.

## 2. Run backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```
API base: `http://localhost:5000/api/v1`.

The seed script creates 3 doctors and a demo doctor login:
- Email: `doctor@medislot.com`
- Password: `Doctor@123`
Create a patient using `POST /api/v1/auth/register`.

## 3. Run frontend
bash
cd frontend
npm install
cp .env.example .env
npm run dev

Open the Vite URL. Register a patient through the API first, then login.

## 4. Task-wise implementation map
- **Task 1:** `frontend/src/context/AuthContext.jsx`, `components/`, `pages/`, `App.jsx`.
- **Task 2:** API calls, loading/error states, client filters, cancellation, React.lazy/Suspense in `App.jsx`.
- **Task 3:** `backend/src/routes/`, `middleware/`, JWT + bcrypt.
- **Task 4:** `backend/src/models/`, validation, indexes, booking clash and fee rules.
- **Task 5:** `cache/doctorCache.js`, `events/appointmentEvents.js`, `listeners/reminderListener.js`.

## 5. Important environment files
Backend `.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
```
Frontend `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## 6. API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/doctors` | Public, cached |
| PATCH | `/doctors/:id` | Doctor |
| POST | `/appointments` | Patient |
| GET | `/appointments/my` | Patient |
| PATCH | `/appointments/:id/cancel` | Authenticated owner |
| PATCH | `/appointments/:id/status` | Doctor |

All API routes are under `/api/v1`.

## 7. Doctor login
The register API intentionally always creates `patient` users. For the seeded doctor account, the seed script inserts a doctor-role user directly into MongoDB. Do not expose role selection on public registration.

## 8. Richardson Maturity Model
MediSlot reaches **Level 2**: resources are exposed through distinct REST URLs and standard HTTP methods/status codes are used. It does not implement hypermedia controls (HATEOAS), so it does not reach Level 3.

## 9. Performance evidence — fill using your own machine
Do not invent measurements. Run the commands and record the actual output.

### Bundle size before and after lazy loading
Before lazy loading, temporarily import DoctorPanel normally in `App.jsx`, run `npm run build`, and record the main JS asset size. Then restore the lazy import and build again.

| Build | Main JS bundle size |
|---|---:|
| Before React.lazy | 173.57 KB |
| After React.lazy | 174.58 KB |

After lazy loading, Vite produced a separate `DoctorPanel-D2LVbDJm.js` chunk (0.37 KB).

The after build should contain a separate `DoctorPanel-*.js` chunk under `frontend/dist/assets/`. Capture a screenshot of the terminal build output.

### Network evidence
1. Start the app and open browser DevTools → Network.
2. Select **Slow 3G**, clear the request list, and open `/my-appointments`.
3. Confirm the DoctorPanel chunk has not been requested.
4. Navigate to `/doctor` as the doctor account.
5. Capture the request for the separate DoctorPanel chunk.

### Cache response-time evidence
Call `GET /api/v1/doctors` six times in Postman. For a true three-MISS/three-HIT sample, invalidate the cache or patch an unavailable doctor, then record MISS; make the next request HIT; repeat this cycle three times. Replace the blanks with Postman timings.

| Request | X-Cache | Response time (ms) |
|---|---|---:|
| 1 | MISS | ____ |
| 2 | HIT | ____ |
| 3 | MISS | ____ |
| 4 | HIT | ____ |
| 5 | MISS | ____ |
| 6 | HIT | ____ |
| Average MISS | | ____ |
| Average HIT | | ____ |

Interpretation: HIT requests should generally be faster because they avoid a MongoDB query; actual timings depend on the machine and database.

### Async reminder evidence
After booking, check the backend terminal. The `requestLogger` POST line should appear before `[REMINDER] done`, demonstrating that the HTTP response does not wait for the simulated 2-second reminder.

## 10. Scaling analysis (3–5 lines)
With three backend instances, each `node-cache` is local, so one instance's invalidation does not clear the others; replace it with shared Redis. An in-process EventEmitter only reaches listeners in the instance that emitted it; use a shared queue/broker such as BullMQ/Redis or RabbitMQ. Two instances can both pass a read-then-write slot-clash check at nearly the same time; enforce a database-level unique constraint on a normalized active-slot key (or use a transaction/atomic reservation strategy) so only one booking succeeds. Stateless API instances should keep shared state and coordination outside process memory.

## 11. Test checklist
- Register/login patient; verify password is never returned.
- GET doctors; inspect `X-Cache: MISS`, then `HIT`.
- Book same doctor/date/time twice; second request should return 409.
- Try unavailable doctor; expect 400.
- Cancel own booked appointment; another patient can then book that slot.
- Cancel another patient's appointment; expect 403.
- Doctor advances status one step at a time; skipped/backward status returns 400.
- Invalid date/time/ObjectId; expect 400.
- Confirm reminder starts and completes after the API response.
>>>>>>> ca49527 (Add MediSlot clinic appointment system)
