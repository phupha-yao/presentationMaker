# Agentic Slide Generator Backend

A Python-based backend for generating presentation slides using a "Human-in-the-loop" agentic workflow with three AI agents: Interviewer, Structurer, and Critic.

## Project Overview

The system implements a three-agent collaboration:

1. **Interviewer Agent**: Conversational interface that gathers user requirements through clarifying questions
2. **Structurer Agent**: Creates the slide JSON structure based on gathered requirements
3. **Critic Agent**: Validates slide quality and requests revisions from the Structurer if needed

## Tech Stack

- **Python 3.10+**
- **FastAPI**: Web framework for the REST API
- **Pydantic**: Data validation and schema definition
- **Instructor**: Structured output from LLMs using patched Pydantic
- **OpenAI API**: LLM backend (gpt-4)
- **Uvicorn**: ASGI server

## Installation

### 1. Clone the repository
```bash
cd "c:\Users\otto1451\Imperial Computing\Hackathon\presentationMaker"
```

### 2. Create a Python virtual environment
```bash
python -m venv venv
```

### 3. Activate the virtual environment
**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### 4. Install dependencies
```bash
pip install -r requirements.txt
```

### 5. Set up environment variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=your_actual_api_key_here
```

## Running the Application

### Start the development server
```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### API Documentation

Once running, you can access:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## API Endpoints

### Health Check
```
GET /health
```
Returns the health status of the server.

### Chat (Interviewer)
```
POST /chat
Content-Type: application/json

{
  "user_message": "I want a slide about market size",
  "chat_history": [],
  "current_slide_json": null
}
```

Response: Interviewer's clarifying questions or COMMIT signal

### Generate Slide (Full Workflow)
```
POST /generate-slide
Content-Type: application/json

{
  "user_message": "I want a slide about market size with 5 bullet points",
  "chat_history": [
    {
      "role": "user",
      "content": "Create a market analysis slide"
    },
    {
      "role": "assistant",
      "content": "What metrics would you like to include?"
    },
    {
      "role": "user",
      "content": "Growth rate, TAM, and key competitors"
    }
  ],
  "current_slide_json": null
}
```

Response: Generated slide with updated chat history

## Data Models

### SlideSchema
```python
{
  "title": "Market Size Analysis",
  "layout": "bullet_points",
  "content": ["Growth rate: 25% YoY", "TAM: $50B", "Top competitors: A, B, C"],
  "speaker_notes": "This slide presents key market metrics...",
  "critique_status": "approved"
}
```

### Supported Layouts
- `title_only`: Title with no content
- `bullet_points`: Title with bullet points
- `two_column`: Two-column layout
- `image_center`: Image-centered layout

## Workflow Architecture

### Request Flow
1. User sends message via `/chat` or `/generate-slide`
2. **Interviewer Agent** analyzes user input and chat history
   - Either asks clarifying questions
   - Or signals COMMIT when enough info is gathered
3. **Structurer Agent** (on COMMIT) creates slide JSON based on requirements
4. **Critic Agent** validates the slide
   - If approved: Return to user
   - If issues found: Send feedback to Structurer (max 2 iterations)
5. Final slide returned to frontend renderer

### Agent Details

#### Interviewer Agent
- **Input**: User message + chat history + current slide (if editing)
- **Output**: `InterviewerOutput` with message and commit signal
- **Logic**: Asks clarifying questions until enough information is gathered

#### Structurer Agent
- **Input**: Requirements summary from Interviewer + optional feedback from Critic
- **Output**: `SlideSchema` JSON object
- **Constraint**: Must strictly follow schema (title, layout, content, speaker_notes)

#### Critic Agent
- **Input**: Generated `SlideSchema`
- **Output**: `CriticFeedback` with approval status and issues
- **Logic**: Analyzes content quality, clarity, and professional tone
- **Loop Control**: Max 2 iterations with Structurer to prevent infinite loops

## Error Handling

- `/chat` returns the interviewer's response without a slide
- `/generate-slide` returns `202 Accepted` if still gathering information
- Invalid requests return `400 Bad Request`
- Server errors return `500 Internal Server Error`

## Future Enhancements

1. Support for Google Generative AI as alternative LLM
2. Integration with LangChain/LangGraph for complex state management
3. Database persistence for chat history and slides
4. User authentication and multi-user support
5. Slide template library
6. Image generation integration
7. Export to PowerPoint/PDF formats

## Project Structure

```
presentationMaker/
├── main.py                 # FastAPI application
├── models.py              # Pydantic data models
├── agents.py              # Three-agent implementation
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variable template
├── .env                  # (Create from .env.example)
├── SPEC.md              # Project specification
└── README.md            # This file
```

## Development Notes

- The system uses OpenAI's gpt-4 model for all agents
- Instructor library patches Pydantic for reliable structured output
- All agent responses are validated against Pydantic models
- Chat history is maintained on the client side and passed per request

## Contributing

1. Ensure Python 3.10+ is installed
2. Follow PEP 8 style guidelines
3. Add tests for new features
4. Update documentation

## License

Part of the Imperial Computing Hackathon 2026 project.
