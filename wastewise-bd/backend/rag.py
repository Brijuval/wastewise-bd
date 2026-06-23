"""
RAG pipeline using LlamaIndex + FAISS + HuggingFace embeddings.
Documents: BBMP/CPCB policy PDFs.
"""

import os
import logging
from pathlib import Path
from typing import Tuple, List, Dict

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# LlamaIndex imports
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
    Settings,
)
from llama_index.core.node_parser import SentenceSplitter
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.core.llms import MockLLM

# ── Config ────────────────────────────────────────────────────────────────────

PERSIST_DIR = "./storage"
DOCUMENTS_DIR = "./documents"
EMBED_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# Use HuggingFace embeddings (free, no API key)
embed_model = HuggingFaceEmbedding(model_name=EMBED_MODEL_NAME)
Settings.embed_model = embed_model
Settings.llm = MockLLM()  # We handle LLM calls via Groq in main.py

_index = None  # cached in memory


def _load_or_create_index() -> VectorStoreIndex | None:
    global _index

    if _index is not None:
        return _index

    if os.path.exists(PERSIST_DIR) and os.listdir(PERSIST_DIR):
        try:
            storage_context = StorageContext.from_defaults(persist_dir=PERSIST_DIR)
            _index = load_index_from_storage(storage_context)
            logger.info("Loaded existing FAISS index from storage.")
            return _index
        except Exception as e:
            logger.warning(f"Failed to load index: {e}. Will recreate.")

    return None


def ingest_documents(documents_dir: str = DOCUMENTS_DIR) -> Dict:
    """
    Reads all PDFs from documents_dir, chunks them, embeds, and persists index.
    Returns stats dict.
    """
    global _index

    if not os.path.exists(documents_dir):
        return {"error": "Documents directory not found", "document_count": 0}

    pdf_files = list(Path(documents_dir).glob("*.pdf"))
    if not pdf_files:
        return {"error": "No PDF files found", "document_count": 0}

    logger.info(f"Ingesting {len(pdf_files)} PDF(s)...")

    reader = SimpleDirectoryReader(
        input_dir=documents_dir,
        required_exts=[".pdf"]
    )
    documents = reader.load_data()

    splitter = SentenceSplitter(chunk_size=512, chunk_overlap=64)
    nodes = splitter.get_nodes_from_documents(documents)

    _index = VectorStoreIndex(nodes)
    _index.storage_context.persist(persist_dir=PERSIST_DIR)

    logger.info(f"Index built with {len(nodes)} chunks from {len(documents)} pages.")
    return {
        "document_count": len(pdf_files),
        "page_count": len(documents),
        "chunk_count": len(nodes),
        "status": "success"
    }


def query_rag(question: str, top_k: int = 4) -> Tuple[str, List[Dict]]:
    """
    Retrieves relevant chunks from the index for a given question.
    Returns (synthesized_context, source_list) — Groq handles final answer in main.py.
    """
    index = _load_or_create_index()
    if index is None:
        return "", []

    retriever = index.as_retriever(similarity_top_k=top_k)
    nodes = retriever.retrieve(question)

    if not nodes:
        return "", []

    # Build context string from retrieved chunks
    context_parts = []
    sources = []

    for i, node in enumerate(nodes):
        text = node.node.text.strip()
        metadata = node.node.metadata or {}
        file_name = metadata.get("file_name", "Unknown document")
        page = metadata.get("page_label", "?")
        score = round(node.score, 3) if node.score else None

        context_parts.append(f"[Source {i+1}: {file_name}, p.{page}]\n{text}")
        sources.append({
            "file": file_name,
            "page": page,
            "relevance_score": score,
            "excerpt": text[:200] + "..." if len(text) > 200 else text
        })

    context = "\n\n---\n\n".join(context_parts)
    return context, sources


def get_index_stats() -> Dict:
    """Returns current index state for health checks."""
    index = _load_or_create_index()
    if index is None:
        return {"document_count": 0, "status": "empty — upload BBMP/CPCB PDFs to activate RAG"}

    pdf_files = list(Path(DOCUMENTS_DIR).glob("*.pdf")) if os.path.exists(DOCUMENTS_DIR) else []
    return {
        "document_count": len(pdf_files),
        "status": "active",
        "documents": [f.name for f in pdf_files]
    }
