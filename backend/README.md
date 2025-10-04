# EMS Backend (Local Only)

- Server: http://localhost:3001
- Stack: Express + SQLite (better-sqlite3), JWT auth, Tesseract OCR, Currency/Country APIs with DB caching.

## Quick Start
1) Node 18+ recommended.
2) Install deps:
   npm install
3) (Optional offline OCR) Download assets:
   npm run ocr:download-assets
   Then gunzip the file so `backend/assets/tesseract/eng.traineddata` exists.
4) Start:
   npm run dev

Seeded admin:
- email: admin@acme.local
- password: admin123

## Notes
- SQLite DB stored at backend/data/expenses.db
- Uploads stored at backend/uploads (served at /uploads)

## Tests
- npm test
