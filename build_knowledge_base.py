
from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings


PROJECT_ROOT = Path(__file__).resolve().parent
FORTS_FOLDER = PROJECT_ROOT / "data" / "forts"
INDEX_FOLDER = PROJECT_ROOT / "data" / "faiss_index"

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"


def load_documents():
    files = (
        list(FORTS_FOLDER.glob("*.txt"))
        + list(FORTS_FOLDER.glob("*.md"))
    )

    documents = []

    for file_path in files:
        text = file_path.read_text(encoding="utf-8").strip()

        if text:
            documents.append(
                Document(
                    page_content=text,
                    metadata={
                        "source": file_path.name,
                        "source_path": str(
                            file_path.relative_to(PROJECT_ROOT)
                        ),
                        "document_title": file_path.stem.replace(
                            "_", " "
                        ).title(),
                        "source_type": file_path.suffix.lstrip("."),
                    },
                )
            )

    return documents


def main():
    documents = load_documents()

    if not documents:
        print("No usable historical text documents found.")
        return

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=120,
        add_start_index=True,
    )

    chunks = splitter.split_documents(documents)

    for index, chunk in enumerate(chunks):
        chunk.metadata["chunk_id"] = f"chunk-{index + 1:05d}"

    print(f"Documents loaded: {len(documents)}")
    print(f"Chunks created: {len(chunks)}")

    print("Loading embedding model...")

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBEDDING_MODEL
    )

    print("Building FAISS index...")

    vector_store = FAISS.from_documents(
        chunks,
        embeddings,
    )

    INDEX_FOLDER.mkdir(parents=True, exist_ok=True)
    vector_store.save_local(str(INDEX_FOLDER))

    print("Knowledge base successfully rebuilt!")
    print(f"Index location: {INDEX_FOLDER}")


if __name__ == "__main__":
    main()
