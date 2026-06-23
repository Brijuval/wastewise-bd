from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
import os, json
from dotenv import load_dotenv
from rag import query_rag, ingest_documents, get_index_stats

load_dotenv()

app = FastAPI(title="WasteWise BD API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# ── Models ────────────────────────────────────────────────────────────────────

class QueryRequest(BaseModel):
    question: str
    context: str = ""   # optional extra context from user (site type, location)

class ClassifyRequest(BaseModel):
    description: str    # free-text description of waste material

# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "WasteWise BD API running", "docs": "/docs"}


@app.get("/health")
def health():
    stats = get_index_stats()
    return {"status": "ok", "index": stats}


@app.post("/classify")
def classify_waste(req: ClassifyRequest):
    """
    Classifies C&D waste material into CPCB-defined categories
    and returns disposal guidance.
    """
    system_prompt = """You are a C&D (Construction & Demolition) waste compliance expert
for Bengaluru, India. Your knowledge is grounded in CPCB C&D Waste Management Rules 2016
and BBMP bylaws.

When given a waste material description, respond ONLY with a valid JSON object like:
{
  "category": "Category A | Category B | Category C | Category D",
  "material_type": "string",
  "reuse_potential": "High | Medium | Low",
  "disposal_method": "string",
  "nearest_facility_hint": "string",
  "compliance_form": "string or null",
  "sdg_impact": "string",
  "confidence": "High | Medium | Low"
}

CPCB Categories:
- Category A: Reusable materials (concrete chunks, bricks, stones)
- Category B: Recyclable materials (metals, wood, plastics, glass)
- Category C: Inert waste for landfill (mixed debris, tiles, ceramics)
- Category D: Hazardous waste (asbestos, paints, chemicals) — requires special handling

Be precise. No markdown, no explanation outside JSON."""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Classify this waste: {req.description}"}
        ],
        temperature=0.1,
        max_tokens=512
    )

    raw = response.choices[0].message.content.strip()
    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # Attempt to extract JSON from partial response
        import re
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            result = json.loads(match.group())
        else:
            raise HTTPException(status_code=500, detail="LLM returned malformed JSON")

    return {"success": True, "data": result}


@app.post("/query")
def query_policy(req: QueryRequest):
    """
    RAG-powered query against BBMP/CPCB policy documents.
    Falls back to LLM general knowledge if index is empty.
    """
    stats = get_index_stats()

    if stats.get("document_count", 0) > 0:
        # Use RAG
        answer, sources = query_rag(req.question)
        return {
            "success": True,
            "answer": answer,
            "sources": sources,
            "mode": "rag"
        }
    else:
        # Fallback: direct LLM with disclaimer
        system_prompt = """You are a C&D waste compliance expert for Bengaluru.
Answer based on CPCB C&D Waste Management Rules 2016 and BBMP bylaws.
Start your answer with: [General Knowledge - Upload policy documents for precise answers]
Keep answers concise and actionable."""

        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": req.question}
            ],
            temperature=0.2,
            max_tokens=800
        )
        return {
            "success": True,
            "answer": response.choices[0].message.content,
            "sources": [],
            "mode": "llm_fallback"
        }


@app.post("/upload-document")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a PDF policy document (BBMP/CPCB) to the RAG index.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    os.makedirs("documents", exist_ok=True)
    file_path = f"documents/{file.filename}"

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    result = ingest_documents("documents")
    return {
        "success": True,
        "message": f"Document '{file.filename}' ingested successfully",
        "index_stats": result
    }


@app.get("/disposal-sites")
def disposal_sites():
    """
    Returns known BBMP-authorized C&D disposal sites in Bengaluru.
    In production this would be a live DB query.
    """
    sites = [
        {
            "name": "Kannahalli C&D Waste Processing Facility",
            "zone": "East Bengaluru",
            "address": "Kannahalli, Bengaluru",
            "accepts": ["Category A", "Category B", "Category C"],
            "contact": "BBMP East Zone Office",
            "lat": 12.9784,
            "lng": 77.6408
        },
        {
            "name": "Doddabidarakallu Processing Plant",
            "zone": "North Bengaluru",
            "address": "Doddabidarakallu, Bengaluru",
            "accepts": ["Category A", "Category C"],
            "contact": "BBMP North Zone Office",
            "lat": 13.0569,
            "lng": 77.5562
        },
        {
            "name": "Mavallipura Integrated Facility",
            "zone": "North Bengaluru",
            "address": "Mavallipura, Bengaluru",
            "accepts": ["Category B", "Category C"],
            "contact": "BBMP Solid Waste Management",
            "lat": 13.1102,
            "lng": 77.5694
        }
    ]
    return {"success": True, "sites": sites}
