
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


PROJECT_ROOT = Path(__file__).resolve().parent.parent
INDEX_FOLDER = PROJECT_ROOT / "data" / "faiss_index"

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
RETRIEVAL_COUNT = 5


class KnowledgeBaseNotFoundError(FileNotFoundError):
    """Raised when the persisted FAISS index is missing."""


@dataclass(frozen=True)
class RetrievalResult:
    documents: list
    context: str
    sources: list[str]


@lru_cache(maxsize=1)
def _load_vector_store():
    if not (INDEX_FOLDER / "index.faiss").exists():
        raise KnowledgeBaseNotFoundError(str(INDEX_FOLDER))

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL
    )

    return FAISS.load_local(
        str(INDEX_FOLDER),
        embeddings,
        allow_dangerous_deserialization=True,
    )


def retrieve_history(question: str) -> RetrievalResult:
    if not question or not question.strip():
        return RetrievalResult([], "", [])

    results = _load_vector_store().similarity_search_with_relevance_scores(
        question.strip(),
        k=RETRIEVAL_COUNT,
    )

    documents = []

    for document, score in results:
        document.metadata["retrieval_score"] = round(float(score), 4)
        documents.append(document)

    context_parts = []

    for index, document in enumerate(documents, start=1):
        metadata = document.metadata

        context_parts.append(
            f"[Evidence {index}]\n"
            f"Source: {metadata.get('source', 'Unknown source')}\n"
            f"Chunk ID: {metadata.get('chunk_id', 'Unknown')}\n"
            f"Relevance score: {metadata['retrieval_score']}\n"
            f"Content:\n{document.page_content}"
        )

    sources = list(dict.fromkeys(
        str(doc.metadata.get("source", "Unknown source"))
        for doc in documents
    ))

    return RetrievalResult(
        documents=documents,
        context="\n\n".join(context_parts),
        sources=sources,
    )


def clear_retrieval_cache():
    _load_vector_store.cache_clear()
