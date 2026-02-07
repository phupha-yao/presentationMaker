"""
FastAPI backend for the agentic slide generator.
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from models import (
    SlideGenerationRequest,
    SlideGenerationResponse,
    ChatMessage,
)
from agents import SlideGenerationWorkflow


load_dotenv()

app = FastAPI(
    title="Agentic Slide Generator",
    description="Backend for generating presentation slides using AI agents",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize workflow
try:
    workflow = SlideGenerationWorkflow()
except Exception as e:
    print(f"Warning: Could not initialize workflow: {e}")
    workflow = None


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


@app.post("/generate-slide", response_model=SlideGenerationResponse)
def generate_slide(request: SlideGenerationRequest):
    """
    Generate or edit a presentation slide.

    This endpoint runs the complete three-agent workflow:
    1. Interviewer: Gathers requirements from user input
    2. Structurer: Creates the slide JSON
    3. Critic: Validates quality and requests revisions if needed

    Args:
        request: SlideGenerationRequest containing user message and context

    Returns:
        SlideGenerationResponse with the generated slide and updated chat history
    """
    if workflow is None:
        raise HTTPException(
            status_code=500,
            detail="Workflow not initialized. Check API keys and dependencies.",
        )

    try:
        slide, updated_history = workflow.run(
            user_message=request.user_message,
            chat_history=request.chat_history,
            current_slide_json=request.current_slide_json,
        )

        return SlideGenerationResponse(
            slide=slide,
            chat_history_update=updated_history,
        )
    except ValueError as e:
        if "Not ready to commit yet" in str(e):
            # Return interviewer's response without a slide
            raise HTTPException(
                status_code=202,  # Accepted - processing continues
                detail="Gathering more information. Please continue the conversation.",
            )
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
def chat(request: SlideGenerationRequest):
    """
    Chat endpoint for gathering slide requirements.

    This endpoint primarily uses the Interviewer agent to gather requirements
    without immediately committing to slide generation.

    Args:
        request: SlideGenerationRequest with the user's message

    Returns:
        JSON response with the interviewer's response and updated chat history
    """
    if workflow is None:
        raise HTTPException(
            status_code=500,
            detail="Workflow not initialized. Check API keys and dependencies.",
        )

    try:
        interviewer_output = workflow.interviewer.run(
            user_message=request.user_message,
            chat_history=request.chat_history,
            current_slide_json=request.current_slide_json,
        )

        updated_history = request.chat_history.copy()
        updated_history.append(ChatMessage(role="user", content=request.user_message))
        updated_history.append(
            ChatMessage(role="assistant", content=interviewer_output.message)
        )

        return {
            "message": interviewer_output.message,
            "is_commit": interviewer_output.is_commit,
            "requirements_summary": interviewer_output.requirements_summary,
            "chat_history": updated_history,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
def root():
    """Root endpoint with API information."""
    return {
        "name": "Agentic Slide Generator Backend",
        "version": "1.0.0",
        "description": "Three-agent system for generating presentation slides",
        "endpoints": {
            "health": "/health",
            "chat": "POST /chat - Gather requirements",
            "generate": "POST /generate-slide - Generate complete slide",
        },
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
    )
