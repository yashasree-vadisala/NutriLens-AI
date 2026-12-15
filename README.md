# NutriLens AI
**Scan. Understand. Eat Smarter.**
AI-powered food recognition and personalised nutrition analysis, focused on Indian cuisine.

## Status
Milestones 1-3 complete: design system, FastAPI + MongoDB Atlas, JWT auth, onboarding, BMI and nutrition targets, profile page.

## Run the backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
cp .env.example .env            # Windows: copy .env.example .env  -> then edit .env
uvicorn main:app --reload
```
API docs: http://localhost:8000/docs     Tests: `pytest`

## Run the frontend
```bash
cd frontend
npm install
cp .env.example .env            # Windows: copy .env.example .env
npm run dev
```
Open http://localhost:5173

## Folders
- `frontend/`      React + Vite + Tailwind (Member 3)
- `backend/`       FastAPI + MongoDB (Members 2 and 4)
- `ai-model/`      Dataset prep, training, inference (Member 1)
- `documentation/` Setup, API and model docs
