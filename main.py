
import json
from pathlib import Path
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.llm import get_llm
from app.graph import graph
from app.database import init_db, SessionLocal
from app.models import ChatSession, SavedItinerary


# --------------------------------------------------
# ENVIRONMENT
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parent
load_dotenv(PROJECT_ROOT / ".env", override=True)


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="Swarajya Trails API",
    description="AI-powered Heritage Travel Assistant for Maharashtra",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

@app.on_event("startup")
def startup():
    init_db()


# --------------------------------------------------
# DATABASE PERSISTENCE
# --------------------------------------------------

def persist_chat_session(session_id: str, session_state: dict):
    db = SessionLocal()

    try:
        session = db.query(ChatSession).filter(
            ChatSession.session_id == session_id
        ).first()

        safe_state = json.loads(
            json.dumps(session_state, default=str)
        )

        if session:
            session.session_state = safe_state
        else:
            session = ChatSession(
                session_id=session_id,
                session_state=safe_state,
            )
            db.add(session)

        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


def persist_itinerary(
    session_id: str,
    destination: str,
    days: int,
    preferences: dict,
    itinerary: str,
):
    db = SessionLocal()

    try:
        record = SavedItinerary(
            session_id=session_id,
            destination=destination,
            duration_days=days,
            preferences=json.loads(
                json.dumps(preferences, default=str)
            ),
            itinerary_content=(
                itinerary
                if isinstance(itinerary, str)
                else json.dumps(itinerary, ensure_ascii=False, default=str)
            ),
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return record.id

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# --------------------------------------------------
# GRAPH CONFIGURATION
# --------------------------------------------------

def get_session_config(session_id: str):
    return {
        "configurable": {
            "thread_id": session_id
        }
    }


# --------------------------------------------------
# COMMON ERROR HANDLING
# --------------------------------------------------

def _graph_result(state, result_key, operation, status_code):
    error = state.get("error")

    if error:
        details = error.get("details")

        if details == "KnowledgeBaseNotFoundError":
            raise HTTPException(
                status_code=500,
                detail="Knowledge base not found. Run build_knowledge_base.py first.",
            )

        if details == "HTTPException":
            raise HTTPException(
                status_code=500,
                detail="GROQ_API_KEY is missing. Check the .env file.",
            )

        raise HTTPException(
            status_code=status_code,
            detail=(
                f"{operation}: "
                f"{details or error.get('message', 'Agent graph failed.')}"
            ),
        )

    result = state.get(result_key)

    if not isinstance(result, dict):
        raise HTTPException(
            status_code=status_code,
            detail=f"{operation}: graph returned no result.",
        )

    return result


# --------------------------------------------------
# HOME AND HEALTH
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Swarajya Trails!",
        "status": "Backend is running successfully",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/test-ai")
def test_ai():
    try:
        response = get_llm(0.3).invoke(
            "In two sentences, introduce the historical forts of Maharashtra."
        )
        return {"answer": response.content}

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Groq AI request failed: {exc}",
        )


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class ChatRequest(BaseModel):
    query: str = Field(min_length=3, max_length=1000)

    session_id: str = Field(
        default_factory=lambda: str(uuid4()),
        min_length=8,
        max_length=128,
    )


class FortRecommendationRequest(BaseModel):
    interests: str = "History and heritage"
    difficulty: str = "Any"
    region: str = "Maharashtra"


class ItineraryRequest(BaseModel):
    destination: str = Field(min_length=2, max_length=200)

    days: int = Field(default=1, ge=1, le=14)

    travel_style: str = Field(
        default="Balanced",
        max_length=100,
    )

    interests: str = Field(
        default="History and heritage",
        max_length=300,
    )

    difficulty: str = Field(
        default="Any",
        max_length=100,
    )

    region: str = Field(
        default="Maharashtra",
        max_length=150,
    )

    constraints: list[str] = Field(default_factory=list)

    session_id: str = Field(
        default_factory=lambda: str(uuid4()),
        min_length=8,
        max_length=128,
    )


class StoryRequest(BaseModel):
    fort: str = Field(min_length=2, max_length=200)


class CompareFortsRequest(BaseModel):
    fort_a: str = Field(min_length=2, max_length=200)
    fort_b: str = Field(min_length=2, max_length=200)


# --------------------------------------------------
# HISTORICAL QUESTION ANSWERING
# --------------------------------------------------

@app.get("/ask-history")
def ask_history(
    question: str = Query(..., min_length=3, max_length=1000)
):
    try:
        state = graph.invoke({
            "intent": "historical_question",
            "question": question,
            "query": "",
        })

        result = _graph_result(
            state,
            "historical_answer",
            "Historical question answering failed",
            500,
        )

        return {
            "question": result["question"],
            "answer": result["answer"],
            "sources": result["sources"],
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Historical question answering failed: {exc}",
        )


# --------------------------------------------------
# FORT RECOMMENDATIONS
# --------------------------------------------------

@app.post("/recommend-forts")
def recommend_forts(request: FortRecommendationRequest):
    try:
        state = graph.invoke({
            "intent": "fort_recommendation",
            "query": "",
            "interests": request.interests,
            "difficulty": request.difficulty,
            "region": request.region,
        })

        result = _graph_result(
            state,
            "recommendation_result",
            "Fort recommendation failed",
            502,
        )

        return {
            "preferences": request.model_dump(),
            "recommendations": result["recommendations"],
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Fort recommendation failed: {exc}",
        )


# --------------------------------------------------
# DYNAMIC ITINERARY GENERATION
# --------------------------------------------------

@app.post("/plan-itinerary")
def plan_itinerary(request: ItineraryRequest):
    try:
        state = graph.invoke(
            {
                "intent": "itinerary_planning",
                "query": "",
                "destination": request.destination,
                "days": request.days,
                "travel_style": request.travel_style,
                "interests": request.interests,
                "difficulty": request.difficulty,
                "region": request.region,
                "constraints": request.constraints,
            },
            config=get_session_config(request.session_id),
        )

        result = _graph_result(
            state,
            "itinerary_result",
            "Itinerary generation failed",
            502,
        )

        preferences = {
            "travel_style": request.travel_style,
            "interests": request.interests,
            "difficulty": request.difficulty,
            "region": request.region,
            "constraints": request.constraints,
        }

        # Save itinerary in PostgreSQL
        itinerary_id = persist_itinerary(
            session_id=request.session_id,
            destination=result["destination"],
            days=result["days"],
            preferences=preferences,
            itinerary=result["itinerary"],
        )

        # Save session preferences
        persist_chat_session(
            request.session_id,
            {
                "type": "itinerary",
                "destination": result["destination"],
                "days": result["days"],
                "preferences": preferences,
                "latest_itinerary_id": itinerary_id,
            },
        )

        return {
            "session_id": request.session_id,
            "itinerary_id": itinerary_id,
            "destination": result["destination"],
            "days": result["days"],
            "travel_style": result["travel_style"],
            "interests": result["interests"],
            "difficulty": result["difficulty"],
            "region": result["region"],
            "constraints": result["constraints"],
            "itinerary": result["itinerary"],
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Itinerary generation failed: {exc}",
        )


# --------------------------------------------------
# HISTORICAL STORYTELLING
# --------------------------------------------------

@app.post("/tell-story")
def tell_story(request: StoryRequest):
    try:
        state = graph.invoke({
            "intent": "storytelling",
            "query": "",
            "fort": request.fort,
        })

        result = _graph_result(
            state,
            "storytelling_result",
            "Story generation failed",
            502,
        )

        return {
            "fort": result["fort"],
            "story": result["story"],
            "sources": result.get("sources", []),
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Story generation failed: {exc}",
        )


# --------------------------------------------------
# FORT COMPARISON
# --------------------------------------------------

@app.post("/compare-forts")
def compare_forts(request: CompareFortsRequest):
    try:
        state = graph.invoke({
            "intent": "fort_comparison",
            "query": "",
            "fort_a": request.fort_a,
            "fort_b": request.fort_b,
        })

        result = _graph_result(
            state,
            "comparison_result",
            "Fort comparison failed",
            502,
        )

        return {
            "fort_a": result["fort_a"],
            "fort_b": result["fort_b"],
            "comparison": result["comparison"],
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Fort comparison failed: {exc}",
        )


# --------------------------------------------------
# MULTI-AGENT CONVERSATIONAL ASSISTANT
# --------------------------------------------------

@app.post("/chat")
def chat(request: ChatRequest):
    try:
        state = graph.invoke(
            {
                "query": request.query,
                "intent": None,
            },
            config=get_session_config(request.session_id),
        )

        # Handle agent errors
        error = state.get("error")

        if error:
            details = error.get("details")

            if details == "KnowledgeBaseNotFoundError":
                raise HTTPException(
                    status_code=500,
                    detail="Knowledge base not found. Run build_knowledge_base.py first.",
                )

            if details == "HTTPException":
                raise HTTPException(
                    status_code=500,
                    detail="GROQ_API_KEY is missing. Check the .env file.",
                )

            status_code = (
                500
                if error.get("agent") == "historical_question"
                else 502
            )

            raise HTTPException(
                status_code=status_code,
                detail=(
                    "Conversational request failed: "
                    f"{details or error.get('message', 'Agent graph failed.')}"
                ),
            )

        # Handle clarification
        if state.get("clarification_question"):
            response = {
                "session_id": request.session_id,
                "intent": "clarification",
                "clarification": state["clarification_question"],
            }

            persist_chat_session(
                request.session_id,
                {
                    "last_query": request.query,
                    "intent": "clarification",
                    "response": response,
                },
            )

            return response

        # Identify agent output
        intent = state.get("intent")

        result_mapping = {
            "historical_question": (
                "historical_answer",
                ("question", "answer"),
            ),
            "fort_recommendation": (
                "recommendation_result",
                ("recommendations",),
            ),
            "itinerary_planning": (
                "itinerary_result",
                (
                    "destination",
                    "days",
                    "travel_style",
                    "interests",
                    "difficulty",
                    "region",
                    "constraints",
                    "itinerary",
                ),
            ),
            "storytelling": (
                "storytelling_result",
                ("fort", "story"),
            ),
            "fort_comparison": (
                "comparison_result",
                ("fort_a", "fort_b", "comparison"),
            ),
        }

        agent_result = None

        if intent == "recommendation_then_itinerary":
            recommendation = state.get("recommendation_result")
            itinerary = state.get("itinerary_result")

            if not isinstance(recommendation, dict):
                raise HTTPException(
                    status_code=502,
                    detail="Fort recommendation result is missing.",
                )

            if not isinstance(itinerary, dict):
                raise HTTPException(
                    status_code=502,
                    detail="Itinerary result is missing.",
                )

            response = {
                "recommendations": recommendation.get("recommendations"),
                "itinerary": itinerary,
            }

        else:
            mapping = result_mapping.get(intent)

            if not mapping:
                raise HTTPException(
                    status_code=502,
                    detail="Unknown agent intent or missing result.",
                )

            result_key, keys = mapping
            agent_result = state.get(result_key)

            if not isinstance(agent_result, dict):
                raise HTTPException(
                    status_code=502,
                    detail="Conversational request returned no result.",
                )

            response = {
                key: agent_result.get(key)
                for key in keys
            }

        sources = (
            agent_result.get("sources", [])
            if isinstance(agent_result, dict)
            and intent in ("historical_question", "storytelling")
            else []
        )

        # Save chat session in PostgreSQL
        persist_chat_session(
            request.session_id,
            {
                "last_query": request.query,
                "intent": intent,
                "response": response,
                "sources": sources,
            },
        )

        return {
            "session_id": request.session_id,
            "intent": intent,
            "result": response,
            "sources": sources,
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Conversational request failed: {exc}",
        )


# --------------------------------------------------
# RETRIEVE SAVED ITINERARIES
# --------------------------------------------------

@app.get("/saved-itineraries/{session_id}")
def get_saved_itineraries(session_id: str):
    db = SessionLocal()

    try:
        records = (
            db.query(SavedItinerary)
            .filter(SavedItinerary.session_id == session_id)
            .order_by(SavedItinerary.created_at.desc())
            .all()
        )

        return {
            "session_id": session_id,
            "count": len(records),
            "itineraries": [
                {
                    "id": record.id,
                    "destination": record.destination,
                    "days": record.duration_days,
                    "preferences": record.preferences,
                    "itinerary": record.itinerary_content,
                    "created_at": (
                        record.created_at.isoformat()
                        if record.created_at else None
                    ),
                }
                for record in records
            ],
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve saved itineraries: {exc}",
        )

    finally:
        db.close()


# --------------------------------------------------
# RETRIEVE CHAT SESSION
# --------------------------------------------------

@app.get("/chat-session/{session_id}")
def get_chat_session(session_id: str):
    db = SessionLocal()

    try:
        session = (
            db.query(ChatSession)
            .filter(ChatSession.session_id == session_id)
            .first()
        )

        if not session:
            raise HTTPException(
                status_code=404,
                detail="Chat session not found.",
            )

        return {
            "session_id": session.session_id,
            "session_state": session.session_state,
            "created_at": (
                session.created_at.isoformat()
                if session.created_at else None
            ),
            "updated_at": (
                session.updated_at.isoformat()
                if session.updated_at else None
            ),
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve chat session: {exc}",
        )

    finally:
        db.close()
