from pydantic import BaseModel, Field
from typing import List, Literal, Optional


class SlideSchema(BaseModel):
    """Pydantic model for slide data structure."""
    title: str = Field(..., description="The main headline of the slide")
    layout: Literal["title_only", "bullet_points", "two_column", "image_center"] = Field(
        ..., description="Layout type for the slide"
    )
    content: List[str] = Field(..., description="Main bullet points or text body")
    speaker_notes: str = Field(..., description="Script for the presenter")
    critique_status: str = Field(default="pending", description="Status from the critic agent")


class InterviewerOutput(BaseModel):
    """Output from the Interviewer agent."""
    message: str = Field(..., description="Clarifying questions or COMMIT signal")
    is_commit: bool = Field(
        default=False, description="True if the interviewer wants to commit to slide generation"
    )
    requirements_summary: Optional[str] = Field(
        None, description="Summary of requirements when committing"
    )


class CriticFeedback(BaseModel):
    """Feedback from the Critic agent."""
    approved: bool = Field(..., description="Whether the slide passes quality checks")
    issues: List[str] = Field(default_factory=list, description="List of issues found")
    suggestions: Optional[str] = Field(None, description="Suggestions for improvement")


class ChatMessage(BaseModel):
    """Chat message in the conversation."""
    role: Literal["user", "assistant"] = Field(..., description="Role of the message sender")
    content: str = Field(..., description="Content of the message")


class SlideGenerationRequest(BaseModel):
    """Request to generate or edit a slide."""
    user_message: str = Field(..., description="User's input message")
    chat_history: List[ChatMessage] = Field(
        default_factory=list, description="Chat history so far"
    )
    current_slide_json: Optional[SlideSchema] = Field(
        None, description="Current slide JSON if editing"
    )


class SlideGenerationResponse(BaseModel):
    """Response containing the generated slide."""
    slide: SlideSchema = Field(..., description="Generated slide")
    chat_history_update: List[ChatMessage] = Field(
        ..., description="Updated chat history"
    )
