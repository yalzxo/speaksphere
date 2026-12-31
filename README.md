# SpeakSphere

**Practice speaking before the real room.**

SpeakSphere is an AI-powered public speaking simulator that helps users practise presentations, interviews, startup pitches, vivas, and debates. It analyzes recorded speech, voice delivery, and visible body language to provide performance insights and actionable recommendations.

## Features

- **Multiple practice modes:** Presentation, HR Interview, Technical Interview, Startup Pitch, Viva, and Debate.
- **Simulated environments:** Each mode uses a suitable setting and audience configuration.
- **Audio and video recording:** Record practice sessions using a microphone and webcam.
- **Speech transcription:** Generate a transcript from the recorded speech.
- **Voice analysis:** Examine speaking rate, pauses, pitch variation, volume consistency, and filler words.
- **Body-language analysis:** Evaluate supported visual cues such as posture, camera-facing behaviour, and gestures.
- **Performance reports:** Review strengths, areas for improvement, and specific recommendations.
- **Timestamped timeline:** Revisit notable moments from a practice session.
- **Practice questions:** Receive questions based on the selected mode and the actual speech transcript.
- **Session history:** Revisit previous practice sessions and their reports.
- **Recording playback:** Replay a session and review the delivery.

> Features and analysis results depend on the services and models configured in the project. Measurements that cannot be obtained reliably should be marked unavailable rather than guessed.

## How It Works

1. Create an account and choose a practice mode.
2. Enter the simulated practice environment.
3. Record your speech using your microphone and webcam.
4. SpeakSphere processes the recording.
5. The system transcribes speech and extracts supported audio and visual metrics.
6. The scoring component calculates results from available measurements.
7. The report presents feedback, recommendations, and a timestamped timeline.
8. Follow-up questions are generated using the selected mode and the actual transcript.
9. Review the recording and revisit the session later.

## Practice Modes

| Mode                | Simulated setting               | Question focus                                             |
| ------------------- | ------------------------------- | ---------------------------------------------------------- |
| Presentation        | Lecture hall or conference room | Explanations, claims, examples, and implications           |
| HR Interview        | Interview room                  | Behavioural and experience-based topics                    |
| Technical Interview | Technical interview room        | Technical concepts, implementation choices, and trade-offs |
| Startup Pitch       | Investor boardroom              | Problem, solution, market, business model, and scalability |
| Viva                | University examination room     | Concepts, methodology, results, and limitations            |
| Debate              | Debate hall                     | Arguments, evidence, assumptions, and counterarguments     |

The environment and audience configuration are determined by the selected practice mode.

## Technology

The project uses a frontend, backend, and analysis pipeline. Update this section to reflect the exact libraries and services used in the current implementation.

Technologies may include:

- **Frontend:** React, TypeScript, and Tailwind CSS
- **Backend:** Python and FastAPI
- **Speech processing:** Speech-to-text and audio-analysis libraries
- **Computer vision:** OpenCV and MediaPipe
- **AI feedback and question generation:** An LLM provider
- **Database:** The database configured by the project
- **Visualizations:** A charting library used by the frontend

## Getting Started

### Prerequisites

Install the tools required by the project:

- Git
- Node.js and npm
- Python
- Any database required by the backend
- API credentials for external services used by the application

### 1. Clone the repository

```bash
git clone https://github.com/yalzxo/speaksphere.git
cd speaksphere
```

### 2. Set up the backend

Open a terminal and move into the backend directory:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**macOS / Linux**

```bash
source .venv/bin/activate
```

**Windows PowerShell**

```powershell
.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Create the environment file if the project provides an example:

```bash
cp .env.example .env
```

Add the required configuration values to `.env`. Do not commit API keys, passwords, or other secrets.

Start the backend using the entry point configured in the project. For example, if the FastAPI application is exposed as `app.main:app`:

```bash
uvicorn app.main:app --reload
```

### 3. Set up the frontend

Open a second terminal and move into the frontend directory:

```bash
cd frontend
npm install
```

If the frontend uses environment variables, create its `.env` file from the provided example and configure the backend API URL.

Start the development server:

```bash
npm run dev
```

Open the local address printed in the terminal.
