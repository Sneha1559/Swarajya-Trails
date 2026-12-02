
from uuid import uuid4

from langgraph.graph import END, START, StateGraph
from langgraph.checkpoint.memory import MemorySaver

from app.agents import (
    historical_question_agent,
    fort_recommendation_agent,
    itinerary_planning_agent,
    storytelling_agent,
    fort_comparison_agent,
)
from app.orchestrator import orchestrator_agent
from app.state import AgentState


def _error_update(agent, error):
    messages = {
        "storytelling": "Storytelling agent failed.",
        "historical_question": "Historical question agent failed.",
        "fort_recommendation": "Fort recommendation agent failed.",
        "itinerary_planning": "Itinerary planning agent failed.",
        "fort_comparison": "Fort comparison agent failed.",
    }
    return {
        "error": {
            "agent": agent,
            "message": messages.get(agent, str(error)),
            "details": type(error).__name__,
        },
        "current_agent_output": str(error),
    }


def orchestrator_node(state: AgentState):
    try:
        previous = state.get("itinerary_result") or {}
        if previous:
            decision = orchestrator_agent(
                state.get("query", ""),
                previous_itinerary=previous,
            )
        else:
            decision = orchestrator_agent(state.get("query", ""))

        update = {
            "orchestration_result": decision,
            "intent": decision.get("intent"),
            "clarification_question": decision.get(
                "clarification_question", ""
            ),
            "error": None,
        }

        for key in [
            "question", "fort", "fort_a", "fort_b",
            "destination", "days", "travel_style",
            "interests", "difficulty", "region", "constraints",
        ]:
            if decision.get(key) not in (None, "", []):
                update[key] = decision[key]

        return update
    except Exception as error:
        return _error_update("orchestrator", error)


def historical_question_node(state: AgentState):
    try:
        result = historical_question_agent(
            state.get("question") or state.get("query", "")
        )
        return {
            "historical_answer": result,
            "retrieved_context": result.get("context", ""),
            "source_names": result.get("sources", []),
            "current_agent_output": result,
            "error": None,
        }
    except Exception as error:
        return _error_update("historical_question", error)


def fort_recommendation_node(state: AgentState):
    try:
        result = fort_recommendation_agent(
            interests=state.get("interests") or "History and heritage",
            difficulty=state.get("difficulty") or "Any",
            region=state.get("region") or "Maharashtra",
        )
        return {
            "recommendation_result": result,
            "current_agent_output": result,
            "error": None,
        }
    except Exception as error:
        return _error_update("fort_recommendation", error)


def itinerary_planning_node(state: AgentState):
    try:
        previous = state.get("itinerary_result") or {}
        recommendation = state.get("recommendation_result") or {}

        destination = (
            state.get("destination")
            or previous.get("destination")
        )

        if not destination and state.get("intent") == "recommendation_then_itinerary":
            text = str(recommendation.get("recommendations", "")).strip()
            if text:
                destination = text.splitlines()[0].strip()
                destination = destination.lstrip("-•*0123456789. ").strip()

        if not destination:
            return {
                "error": {
                    "agent": "itinerary_planning",
                    "message": "No destination was found in the recommendation.",
                    "details": "MissingDestination",
                },
                "current_agent_output": "No destination was found.",
            }

        kwargs = {
            "destination": destination,
            "days": state.get("days", previous.get("days", 1)),
            "travel_style": state.get(
                "travel_style",
                previous.get("travel_style", "Balanced"),
            ),
        }

        optional_values = {
            "interests": state.get("interests", previous.get("interests")),
            "difficulty": state.get("difficulty", previous.get("difficulty")),
            "region": state.get("region", previous.get("region")),
            "constraints": state.get("constraints", previous.get("constraints")),
            "previous_itinerary": previous.get("itinerary", ""),
        }

        for key, value in optional_values.items():
            if value not in (None, "", []):
                kwargs[key] = value

        result = itinerary_planning_agent(**kwargs)

        return {
            "destination": destination,
            "itinerary_result": result,
            "current_agent_output": result,
            "clarification_question": "",
            "error": None,
        }
    except Exception as error:
        return _error_update("itinerary_planning", error)


def storytelling_node(state: AgentState):
    try:
        result = storytelling_agent(state.get("fort", ""))
        return {
            "storytelling_result": result,
            "retrieved_documents": result.get("documents", []),
            "current_agent_output": result,
            "error": None,
        }
    except Exception as error:
        return _error_update("storytelling", error)


def fort_comparison_node(state: AgentState):
    try:
        result = fort_comparison_agent(
            state.get("fort_a", ""),
            state.get("fort_b", ""),
        )
        return {
            "comparison_result": result,
            "current_agent_output": result,
            "error": None,
        }
    except Exception as error:
        return _error_update("fort_comparison", error)


def routing_error_node(state: AgentState):
    return {
        "error": {
            "agent": "routing",
            "message": "Unknown or missing intent.",
            "details": "UnknownIntent",
        }
    }


def route_intent(state: AgentState):
    if state.get("query"):
        return "orchestrator"

    routes = {
        "historical_question": "historical_question",
        "fort_recommendation": "fort_recommendation",
        "itinerary_planning": "itinerary_planning",
        "storytelling": "storytelling",
        "fort_comparison": "fort_comparison",
        "recommendation_then_itinerary": "fort_recommendation",
        "clarification": END,
    }
    return routes.get(state.get("intent"), "routing_error")


def route_after_orchestrator(state: AgentState):
    if state.get("error") or state.get("clarification_question"):
        return END

    routes = {
        "historical_question": "historical_question",
        "fort_recommendation": "fort_recommendation",
        "itinerary_planning": "itinerary_planning",
        "storytelling": "storytelling",
        "fort_comparison": "fort_comparison",
        "recommendation_then_itinerary": "fort_recommendation",
    }
    return routes.get(state.get("intent"), "routing_error")


def route_after_recommendation(state: AgentState):
    if state.get("error"):
        return END
    if state.get("intent") == "recommendation_then_itinerary":
        return "itinerary_planning"
    return END


def build_graph():
    workflow = StateGraph(AgentState)

    workflow.add_node("orchestrator", orchestrator_node)
    workflow.add_node("historical_question", historical_question_node)
    workflow.add_node("fort_recommendation", fort_recommendation_node)
    workflow.add_node("itinerary_planning", itinerary_planning_node)
    workflow.add_node("storytelling", storytelling_node)
    workflow.add_node("fort_comparison", fort_comparison_node)
    workflow.add_node("routing_error", routing_error_node)

    workflow.add_conditional_edges(
        START,
        route_intent,
        {
            "orchestrator": "orchestrator",
            "historical_question": "historical_question",
            "fort_recommendation": "fort_recommendation",
            "itinerary_planning": "itinerary_planning",
            "storytelling": "storytelling",
            "fort_comparison": "fort_comparison",
            "routing_error": "routing_error",
            END: END,
        },
    )

    workflow.add_conditional_edges(
        "orchestrator",
        route_after_orchestrator,
        {
            "historical_question": "historical_question",
            "fort_recommendation": "fort_recommendation",
            "itinerary_planning": "itinerary_planning",
            "storytelling": "storytelling",
            "fort_comparison": "fort_comparison",
            "routing_error": "routing_error",
            END: END,
        },
    )

    workflow.add_conditional_edges(
        "fort_recommendation",
        route_after_recommendation,
        {
            "itinerary_planning": "itinerary_planning",
            END: END,
        },
    )

    for node in [
        "historical_question",
        "itinerary_planning",
        "storytelling",
        "fort_comparison",
        "routing_error",
    ]:
        workflow.add_edge(node, END)

    return workflow.compile(checkpointer=MemorySaver())


class GraphWithDefaultThread:
    def __init__(self, compiled_graph):
        self.compiled_graph = compiled_graph

    def invoke(self, input, config=None, **kwargs):
        config = dict(config or {})
        configurable = dict(config.get("configurable", {}))

        if not any(
            configurable.get(key)
            for key in ("thread_id", "checkpoint_ns", "checkpoint_id")
        ):
            configurable["thread_id"] = str(uuid4())

        config["configurable"] = configurable
        return self.compiled_graph.invoke(input, config=config, **kwargs)

    def __getattr__(self, name):
        return getattr(self.compiled_graph, name)


graph = GraphWithDefaultThread(build_graph())
