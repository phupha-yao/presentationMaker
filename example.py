"""
Example usage of the Agentic Slide Generator.

This demonstrates how to interact with the system programmatically.
"""

import requests
import json
from typing import List, Dict, Any


API_BASE_URL = "http://localhost:8000"


def chat_with_interviewer(
    user_message: str,
    chat_history: List[Dict[str, str]] = None,
) -> Dict[str, Any]:
    """
    Send a message to the Interviewer agent.

    Args:
        user_message: The user's message
        chat_history: Previous messages

    Returns:
        Response from the interviewer
    """
    if chat_history is None:
        chat_history = []

    payload = {
        "user_message": user_message,
        "chat_history": chat_history,
        "current_slide_json": None,
    }

    response = requests.post(f"{API_BASE_URL}/chat", json=payload)
    response.raise_for_status()
    return response.json()


def generate_slide(
    user_message: str,
    chat_history: List[Dict[str, str]] = None,
) -> Dict[str, Any]:
    """
    Generate a complete slide using the full three-agent workflow.

    Args:
        user_message: The user's final message with full requirements
        chat_history: Previous messages

    Returns:
        Response with the generated slide
    """
    if chat_history is None:
        chat_history = []

    payload = {
        "user_message": user_message,
        "chat_history": chat_history,
        "current_slide_json": None,
    }

    response = requests.post(f"{API_BASE_URL}/generate-slide", json=payload)
    response.raise_for_status()
    return response.json()


def example_conversation_flow():
    """
    Example: Generate a market analysis slide through conversation.
    """
    print("=" * 60)
    print("Example 1: Interactive Conversation Flow")
    print("=" * 60)

    # Start conversation
    chat_history = []

    # User's initial request
    user_input = "I want to create a slide about our market size"
    print(f"\nUser: {user_input}")

    # Get interviewer's response
    response = chat_with_interviewer(user_input, chat_history)
    chat_history.append({"role": "user", "content": user_input})
    chat_history.append({"role": "assistant", "content": response["message"]})

    print(f"Interviewer: {response['message']}")
    print(f"Commit signal: {response['is_commit']}")

    if response["is_commit"]:
        # If interviewer is ready, generate the slide
        print("\nGenerating slide...")
        slide_response = generate_slide(user_input, chat_history)
        print("\nGenerated Slide:")
        print(json.dumps(slide_response["slide"], indent=2))
    else:
        # Continue conversation
        user_input = "We have a TAM of $50 billion and growing at 25% annually"
        print(f"\nUser: {user_input}")

        response = chat_with_interviewer(user_input, chat_history)
        chat_history.append({"role": "user", "content": user_input})
        chat_history.append({"role": "assistant", "content": response["message"]})

        print(f"Interviewer: {response['message']}")
        print(f"Commit signal: {response['is_commit']}")

        if response["is_commit"]:
            # Generate the slide
            print("\nGenerating slide...")
            slide_response = generate_slide(user_input, chat_history)
            print("\nGenerated Slide:")
            print(json.dumps(slide_response["slide"], indent=2))


def example_direct_generation():
    """
    Example: Generate a slide directly with full context.
    """
    print("\n" + "=" * 60)
    print("Example 2: Direct Slide Generation")
    print("=" * 60)

    user_message = """
    Create a product overview slide with these specifications:
    - Title should be catchy
    - 4-5 bullet points covering: Features, Benefits, Target Users, Pricing Model, Timeline
    - Use a bullet_points layout
    - Include professional speaker notes for a tech conference presentation
    """

    print(f"\nUser Request: {user_message.strip()}")
    print("\nGenerating slide (full workflow)...")

    try:
        response = generate_slide(user_message)
        print("\nGenerated Slide:")
        print(json.dumps(response["slide"], indent=2))
    except requests.exceptions.HTTPError as e:
        print(f"HTTP Error: {e}")
        if hasattr(e.response, "json"):
            print(f"Details: {e.response.json()}")


def main():
    """
    Run examples of the slide generator.
    """
    print("\n" + "=" * 60)
    print("Agentic Slide Generator - Usage Examples")
    print("=" * 60)
    print("\nMake sure the server is running on http://localhost:8000")

    try:
        # Check health
        response = requests.get(f"{API_BASE_URL}/health")
        print("\n✓ Server is running")

        # Run examples
        example_conversation_flow()
        example_direct_generation()

    except requests.exceptions.ConnectionError:
        print("\n✗ Cannot connect to server at http://localhost:8000")
        print("Please start the server first with: python main.py")
    except Exception as e:
        print(f"\n✗ Error: {e}")


if __name__ == "__main__":
    main()
