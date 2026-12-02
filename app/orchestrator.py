
import json
import logging
from json import JSONDecoder
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError
from pydantic import field_validator

from app.llm import get_llm


logger = logging.getLogger(__name__)


Intent = Literal[
    "historical_question",
    "fort_recommendation",
    "itinerary_planning",
    "storytelling",
    "fort_comparison",
    "recommendation_then_itinerary",
    "clarification",
]


class OrchestratorDecision(BaseModel):
    model_config = ConfigDict(extra="ignore")

    intent: Intent
    needs_clarification: bool = False
    clarification_question: str = ""

    question: str = ""
    fort: str = ""
    fort_a: str = ""
    fort_b: str = ""

    destination: str = ""
    days: int | None = Field(default=None, ge=1, le=14)

    travel_style: str = ""
    interests: str = ""
    difficulty: str = ""
    region: str = ""
    constraints: list[str] = Field(default_factory=list)

    @field_validator("interests", mode="before")
    @classmethod
    def normalize_interests(cls, value):
        if isinstance(value, list):
            return ", ".join(str(item) for item in value)
        return value or ""


def _parse_json(text: str) -> dict:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        decoder = JSONDecoder()
        for index, character in enumerate(text):
            if character == "{":
                try:
                    result, _ = decoder.raw_decode(text[index:])
                    return result
                except json.JSONDecodeError:
                    continue
    raise ValueError("Could not parse orchestrator response as JSON.")


def orchestrator_agent(
    query: str,
    previous_itinerary: dict | None = None,
) -> dict:

    previous = previous_itinerary or {}

    previous_context = f"""
Previous itinerary details:
Destination: {previous.get("destination", "")}
Days: {previous.get("days", "")}
Travel style: {previous.get("travel_style", "")}
Interests: {previous.get("interests", "")}
Difficulty: {previous.get("difficulty", "")}
Region: {previous.get("region", "")}
Constraints: {previous.get("constraints", [])}
"""

    prompt = f"""
You are the intent detection and conversation understanding agent
for Swarajya Trails.

Understand the user's latest message using the previous itinerary
context when available.

{previous_context}

Latest user message:
{query}

Rules:
1. Classify the user's latest request.
2. If the user is changing an existing itinerary, use intent
   "itinerary_planning".
3. Preserve previous values when the user has not changed them.
4. Change only the preferences explicitly requested by the user.
5. If the user says "make it 3 days", retain the previous destination
   and other preferences.
6. If the user says "include moderate trekking", update difficulty
   and retain other preferences.
7. If the user requests a new destination, use that destination.
8. For a new itinerary without a destination, ask for clarification.
9. For storytelling, identify the fort.
10. For comparison, identify both forts.
11. Return only valid JSON. Do not include Markdown.

Return this JSON structure:
{{
  "intent": "itinerary_planning",
  "needs_clarification": false,
  "clarification_question": "",
  "question": "",
  "fort": "",
  "fort_a": "",
  "fort_b": "",
  "destination": "",
  "days": null,
  "travel_style": "",
  "interests": "",
  "difficulty": "",
  "region": "",
  "constraints": []
}}
"""

    try:
        response = get_llm(0).invoke(prompt)
        raw = response.content
        data = _parse_json(raw)
        decision = OrchestratorDecision.model_validate(data)

        result = decision.model_dump()
        result["query"] = query

        # Preserve existing itinerary values when not changed.
        if result["intent"] == "itinerary_planning":
            for key in [
                "destination",
                "days",
                "travel_style",
                "interests",
                "difficulty",
                "region",
                "constraints",
            ]:
                value = result.get(key)

                if value in (None, "", []):
                    old_value = previous.get(key)

                    if old_value not in (None, "", []):
                        result[key] = old_value

            if not result["destination"]:
                result["needs_clarification"] = True
                result["clarification_question"] = (
                    "Which fort or destination would you like to visit?"
                )

        return result

    except (ValueError, ValidationError, TypeError) as error:
        logger.exception("Orchestrator response could not be processed.")

        return {
            "intent": "clarification",
            "needs_clarification": True,
            "clarification_question": (
                "Could you rephrase your request so I can understand it?"
            ),
            "query": query,
            "error": str(error),
        }
