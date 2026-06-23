# WasteWise BD — C&D Waste Compliance Assistant for Bengaluru

**AI + Sustainability Project · 1M1B × IBM SkillsBuild Internship**

SDG 11 (Sustainable Cities) · SDG 12 (Responsible Consumption)

---

## Problem Statement

Bengaluru generates ~4,000 tonnes of Construction & Demolition (C&D) waste daily. Over 150 illegal dumping sites exist across the city because contractors lack easy access to:
- CPCB waste category guidance
- BBMP-authorized disposal sites
- Compliance form requirements

WasteWise BD solves this with an AI-powered classification and policy query tool grounded in real regulatory documents.

---

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React + Vite |
| Backend   | FastAPI (Python) |
| LLM       | Groq LLaMA 3.3 70B |
| RAG       | LlamaIndex + FAISS + HuggingFace Embeddings |
| Embedding | sentence-transformers/all-MiniLM-L6-v2 |
| Deploy    | Render (backend) + Vercel (frontend) |

---

## Features

1. **Waste Classifier** — Describe any C&D material → get CPCB category (A/B/C/D), disposal method, reuse potential, compliance form
2. **Policy Query (RAG)** — Chat with BBMP/CPCB policy PDFs. Falls back to LLM with disclaimer if no docs uploaded
3. **Disposal Sites** — BBMP-authorized facilities with category filtering and Google Maps links
4. **Document Upload** — Upload policy PDFs to activate the RAG pipeline

---

## Local Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Add your GROQ_API_KEY to .env

# Add policy PDFs to backend/documents/ folder (see Upload Docs page)

uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` — proxies `/api/*` to backend.

---

## Deployment

### Backend → Render
1. Push to GitHub
2. New Web Service on Render → connect repo → set Root Directory: `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add env var: `GROQ_API_KEY`

### Frontend → Vercel
1. New Project on Vercel → connect repo → set Root Directory: `frontend`
2. Add env var: `VITE_API_URL=https://your-render-url.onrender.com`
3. Deploy

---

## Policy Documents to Source

| Document | Source |
|----------|--------|
| CPCB C&D Waste Management Rules 2016 | cpcb.nic.in |
| BBMP Solid Waste Management Bylaws | bbmp.gov.in |
| MoEF&CC C&D Waste Guidelines | moef.gov.in |

Upload these via the "Upload Docs" page after deployment.

---

## Responsible AI

- **Transparency**: Every RAG answer cites source document, page, and relevance score
- **Fallback disclosure**: LLM-only answers are clearly labelled `[General Knowledge]`
- **No personal data**: Zero user data stored; documents remain on server only
- **Fairness**: Policy applied uniformly regardless of contractor size or location
- **Accuracy**: Confidence scores displayed; low-confidence answers flagged

---

## SDG Impact

If deployed across Bengaluru construction sites:
- Reduces illegal dumping by lowering the friction of compliance
- Increases recyclable material diversion (Category A+B = ~60% of C&D waste)
- Supports BBMP enforcement by making rules accessible in plain language
- Aligns with SDG 11.6 (reduce urban environmental impact) and SDG 12.5 (reduce waste generation)
