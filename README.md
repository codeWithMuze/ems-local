# Expense Management System (Local Only)

- Frontend: Next.js on http://localhost:3000
- Backend: Express on http://localhost:3001
- Database: SQLite (backend/data/expenses.db)
- OCR: Tesseract.js (runs locally; optional offline assets)
- External APIs: restcountries + exchangerate (cached in DB; offline fallback uses last cache)

## Setup

1) Backend
   - cd backend
   - npm install
   - Optional: npm run ocr:download-assets, then gunzip so `backend/assets/tesseract/eng.traineddata` exists for fully offline OCR
   - npm run dev

   Seeded admin:
   - email: admin@acme.local
   - password: admin123

2) Frontend
   - In v0 preview you can navigate to /login directly.
   - For local dev outside v0, scaffold a Next.js app or reuse this code in your project structure and run it at port 3000.

3) Login at http://localhost:3000/login and start using the app.

## Security & Permissions

- JWT-based authentication (8h expiry).
- Role-based access: EMPLOYEE, MANAGER, ADMIN.
- CORS allows your frontend origin (FRONTEND_ORIGIN) or any localhost origin by default; Helmet enabled. Rate limiting recommended for production.

## Endpoints Summary

- /auth/signup, /auth/login, /auth/me
- /users (admin only)
- /expenses (submit/list/ocr)
- /approvals (list/decision)
- /rules (admin manage)
- /utils/countries, /utils/convert

## Tests

- cd backend && npm test
