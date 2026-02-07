"""
Agentic workflow for slide generation.
Contains three agents: Interviewer, Structurer, and Critic.
"""

import json
import instructor
from openai import OpenAI
from typing import Optional, List
from models import SlideSchema, InterviewerOutput, CriticFeedback, ChatMessage


def setup_instructor_client():
    """Set up the Instructor client with OpenAI."""
    client = OpenAI()
    return instructor.patch(client)


class InterviewerAgent:
    """Agent A: Conversational interviewer that gathers requirements."""

    def __init__(self, client):
        self.client = client

    def run(
        self,
        user_message: str,
        chat_history: List[ChatMessage],
        current_slide_json: Optional[SlideSchema] = None,
    ) -> InterviewerOutput:
        """
        Run the interviewer agent.

        Args:
            user_message: The user's current input
            chat_history: Previous messages in the conversation
            current_slide_json: Current slide if editing

        Returns:
            InterviewerOutput with either a question or a COMMIT signal
        """
        context_info = ""
        if current_slide_json:
            context_info = f"\n\nCurrent slide:\n{current_slide_json.model_dump_json(indent=2)}"

        history_text = "\n".join(
            [f"{msg.role.capitalize()}: {msg.content}" for msg in chat_history]
        )

        prompt = f"""You are an interviewer agent gathering requirements for a presentation slide.

Previous conversation:
{history_text if history_text else "No previous messages"}

{context_info}

User's current message: {user_message}

Your task:
1. If you need more information to create a high-quality slide, ask clarifying questions.
2. If you have enough information, respond with "COMMIT" followed by a brief summary of requirements.

Examples of good clarifying questions:
- "What is the target audience for this slide?"
- "How many bullet points do you want?"
- "What layout would work best for this content?"

Respond in the specified JSON format."""

        response = self.client.messages.create(
            model="gpt-4",
            response_model=InterviewerOutput,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )

        return response


class StructurerAgent:
    """Agent B: The actor that creates the slide JSON."""

    def __init__(self, client):
        self.client = client

    def run(
        self,
        requirements_summary: str,
        additional_context: str = "",
    ) -> SlideSchema:
        """
        Run the structurer agent to generate a slide.

        Args:
            requirements_summary: Summary of user requirements from the interviewer
            additional_context: Any additional context or feedback

        Returns:
            SlideSchema containing the generated slide
        """
        feedback_section = ""
        if additional_context:
            feedback_section = f"\n\nFeedback to address:\n{additional_context}"

        prompt = f"""You are a slide structurer. Your task is to create a well-structured presentation slide based on user requirements.

User Requirements:
{requirements_summary}
{feedback_section}

Create a slide following these guidelines:
- Title should be concise and compelling
- Choose an appropriate layout (title_only, bullet_points, two_column, or image_center)
- Content should be clear bullet points or text
- Speaker notes should provide detailed talking points
- Ensure professional quality and coherence

Respond with a valid JSON slide object."""

        response = self.client.messages.create(
            model="gpt-4",
            response_model=SlideSchema,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )

        return response


class CriticAgent:
    """Agent C: Quality assurance validator."""

    def __init__(self, client):
        self.client = client

    def run(self, slide: SlideSchema) -> CriticFeedback:
        """
        Run the critic agent to validate slide quality.

        Args:
            slide: The slide to evaluate

        Returns:
            CriticFeedback with approval status and any issues
        """
        slide_json = slide.model_dump_json(indent=2)

        prompt = f"""You are a quality critic for presentation slides. Evaluate the following slide and identify any issues.

Slide Content:
{slide_json}

Check for:
1. Clarity and conciseness of the title
2. Appropriateness of layout choice
3. Quality and clarity of bullet points/content
4. Professional tone in speaker notes
5. Overall coherence and flow

If you find issues, list them specifically. If the slide is high quality, approve it.

Respond in the specified JSON format with approved=true/false, issues list, and optional suggestions."""

        response = self.client.messages.create(
            model="gpt-4",
            response_model=CriticFeedback,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )

        return response


class SlideGenerationWorkflow:
    """Orchestrates the three-agent workflow."""

    def __init__(self):
        self.client = setup_instructor_client()
        self.interviewer = InterviewerAgent(self.client)
        self.structurer = StructurerAgent(self.client)
        self.critic = CriticAgent(self.client)
        self.max_critic_loops = 2

    def run(
        self,
        user_message: str,
        chat_history: List[ChatMessage],
        current_slide_json: Optional[SlideSchema] = None,
    ) -> tuple[SlideSchema, List[ChatMessage]]:
        """
        Run the complete three-agent workflow.

        Args:
            user_message: User's input
            chat_history: Previous messages
            current_slide_json: Current slide if editing

        Returns:
            Tuple of (final_slide, updated_chat_history)
        """
        # Step 1: Interviewer gathers requirements
        interviewer_output = self.interviewer.run(
            user_message, chat_history, current_slide_json
        )

        # Update chat history
        updated_history = chat_history.copy()
        updated_history.append(ChatMessage(role="user", content=user_message))

        if not interviewer_output.is_commit:
            # Still gathering information
            updated_history.append(
                ChatMessage(role="assistant", content=interviewer_output.message)
            )
            raise ValueError(
                "Not ready to commit yet"
            )  # Signal to continue conversation

        # Step 2: Structurer creates the slide
        requirements = interviewer_output.requirements_summary or "Create a professional slide"
        slide = self.structurer.run(requirements)

        # Step 3: Critic validates and potentially requests revisions
        critic_loop_count = 0
        while critic_loop_count < self.max_critic_loops:
            feedback = self.critic.run(slide)

            if feedback.approved:
                # Slide is approved
                slide.critique_status = "approved"
                updated_history.append(
                    ChatMessage(
                        role="assistant",
                        content=f"Slide created successfully! {feedback.suggestions or ''}",
                    )
                )
                return slide, updated_history

            # If not approved, request revision
            critic_loop_count += 1
            feedback_text = "; ".join(feedback.issues)
            if critic_loop_count < self.max_critic_loops:
                slide = self.structurer.run(requirements, feedback_text)
            else:
                # Max loops reached, approve anyway
                slide.critique_status = "approved_with_issues"
                updated_history.append(
                    ChatMessage(
                        role="assistant",
                        content=f"Slide created (max iterations reached). Note: {feedback_text}",
                    )
                )
                return slide, updated_history

        return slide, updated_history
