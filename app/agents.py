
from app.llm import get_llm
from app.retrieval import retrieve_history


def _document_metadata(retrieval):
    return [
        {
            "page_content": document.page_content,
            "metadata": dict(document.metadata),
        }
        for document in retrieval.documents
    ]


def _format_sources(sources):
    return "\n".join(
        f"[{index}] {source}"
        for index, source in enumerate(sources, start=1)
    )


def historical_question_agent(question: str) -> dict:
    retrieval = retrieve_history(question)

    if not retrieval.documents:
        return {
            "question": question,
            "answer": "Not enough historical evidence was found.",
            "context": "",
            "sources": [],
            "documents": [],
        }

    prompt = f"""
You are Shivdoot, the historical AI guide for Swarajya Trails.

Answer using ONLY the supplied historical evidence.
Do not invent facts, dates, people or events.
Cite factual claims using the provided source filenames.
If evidence is insufficient, clearly say so.
Use simple English.

Historical evidence:
{retrieval.context}

Available sources:
{_format_sources(retrieval.sources)}

Question:
{question}
"""

    response = get_llm(0.2).invoke(prompt)

    return {
        "question": question,
        "answer": response.content,
        "context": retrieval.context,
        "sources": retrieval.sources,
        "documents": _document_metadata(retrieval),
    }


def fort_recommendation_agent(
    interests="History and heritage",
    difficulty="Any",
    region="Maharashtra",
) -> dict:

    prompt = f"""
You are Swarajya Trails, a Maharashtra heritage travel assistant.
Recommend three suitable forts.

Interests: {interests}
Trekking difficulty: {difficulty}
Preferred region: {region}

Explain location, historical importance, suitability and
practical considerations.

Do not invent exact prices, opening hours or current conditions.
"""

    response = get_llm(0.3).invoke(prompt)

    return {"recommendations": response.content}


def itinerary_planning_agent(
    destination: str,
    days: int = 1,
    travel_style: str = "Balanced",
    interests: str = "History and heritage",
    difficulty: str = "Any",
    region: str = "Maharashtra",
    constraints: list[str] | None = None,
    previous_itinerary: str = "",
) -> dict:

    constraints = constraints or []

    prompt = f"""
You are Swarajya Trails, a Maharashtra heritage travel assistant.

Create a practical {days}-day itinerary.

Destination: {destination}
Travel style: {travel_style}
Interests: {interests}
Trekking difficulty: {difficulty}
Preferred region: {region}
Additional constraints: {", ".join(constraints) or "None"}

Previous itinerary:
{previous_itinerary or "No previous itinerary."}

Instructions:
1. Generate exactly {days} days.
2. Respect all preferences and constraints.
3. Retain suitable activities from the previous itinerary.
4. Reorganise activities when preferences change.
5. Include morning, afternoon and evening activities.
6. Include historical attractions and sensible visit order.
7. Include practical travel and safety tips.
8. Do not invent exact prices, opening hours or travel times.
9. Mention details travellers should verify.

Use clear day headings and bullet points.
"""

    response = get_llm(0.4).invoke(prompt)

    return {
        "destination": destination,
        "days": days,
        "travel_style": travel_style,
        "interests": interests,
        "difficulty": difficulty,
        "region": region,
        "constraints": constraints,
        "itinerary": response.content,
    }


def storytelling_agent(fort: str) -> dict:
    retrieval = retrieve_history(fort)

    if not retrieval.documents:
        return {
            "fort": fort,
            "story": (
                f"Not enough historical evidence was found "
                f"to create a reliable story about {fort}."
            ),
            "context": "",
            "sources": [],
            "documents": [],
        }

    prompt = f"""
You are Shivdoot, the historical storyteller of Swarajya Trails.

Create an engaging historical narrative about {fort}.

Use ONLY the historical evidence below.
Do not invent historical events, dates, people or quotations.
Cite factual claims using the provided source filenames.
Use simple, engaging English and a suitable title.

Historical evidence:
{retrieval.context}

Available sources:
{_format_sources(retrieval.sources)}
"""

    response = get_llm(0.5).invoke(prompt)

    return {
        "fort": fort,
        "story": response.content,
        "context": retrieval.context,
        "sources": retrieval.sources,
        "documents": _document_metadata(retrieval),
    }


def fort_comparison_agent(fort_a: str, fort_b: str) -> dict:
    prompt = f"""
Compare these two Maharashtra forts for a heritage traveller.

Fort A: {fort_a}
Fort B: {fort_b}

Compare:
- Historical significance
- Architecture
- Heritage experience
- Trekking difficulty, when reliably known
- Suitable travellers

Do not invent historical facts or current conditions.
Use a clear table if suitable.
"""

    response = get_llm(0.3).invoke(prompt)

    return {
        "fort_a": fort_a,
        "fort_b": fort_b,
        "comparison": response.content,
    }
