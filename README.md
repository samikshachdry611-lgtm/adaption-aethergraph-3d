
# AetherGraph 3D

**AetherGraph 3D** is an interactive WebGL spatial AI architecture synthesizer built for **Build with Adaption**. It converts system prompts or technical topics into a 3D node-link architecture graph powered by Adaption AI (`qwen3.5-397b`) with optional Web Search grounding, paired with a Three.js / React Three Fiber interface.

## Live Links

- **Frontend (Vercel):** `https://adaption-aethergraph-3d-frontend.vercel.app`
- **Backend API (Render):** `https://adaption-aethergraph-3d.onrender.com`
- **Repository:** `https://github.com/samikshachdry611-lgtm/adaption-aethergraph-3d`

## Key Features

- **3D Spatial Topology Graph:** Interactive starfield scene with orbiting camera controls, zoom, and clickable 3D nodes color-coded by system role (`Core`, `Connector`, `Data`, `Security`, `Output`).
- **Live Architecture Synthesis:** Uses the Adaption SDK (`responses.create` with `qwen3.5-397b`) via a FastAPI `/synthesize` endpoint to generate structured JSON graphs (`title`, `summary`, `nodes`, and `links`).
- **Web Search Grounding Toggle:** Option to ground generated architectures with Adaption's `web_search` tool.
- **Node Inspector HUD:** Displays architectural overview, selected node category, risk level, and technical deep dive.

## Tech Stack

- **Frontend:** React, Vite, Three.js, `@react-three/fiber`, `@react-three/drei`, `lucide-react`
- **Backend:** Python, FastAPI, Uvicorn, Pydantic, `python-dotenv`, `adaption` SDK
- **Deployment:** Vercel (frontend) & Render (backend)

## Local Setup

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn adaption python-dotenv pydantic
