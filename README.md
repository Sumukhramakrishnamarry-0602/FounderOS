# FounderOS
Frontend milestone 1, most of 2, mock versions of 3 to 6, plus the other screens. All business data is demo data (`src/services/demo.ts`).

    npm install
    npm run dev      # http://localhost:3000
    npm run typecheck && npm run build

## Backend (second terminal)
    cd backend
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt     # macOS/Linux: .venv/bin/python
    .venv\Scripts\python -m uvicorn app.main:app --port 8000 --env-file .env

Copy `backend/env.example` to `backend/.env` and fill it in first.
