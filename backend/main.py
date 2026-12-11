import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from adaption import Adaption

load_dotenv()

app = FastAPI(title="AetherGraph 3D Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SynthesizeRequest(BaseModel):
    prompt: str
    use_web_search: bool = True

@app.post("/synthesize")
def synthesize_3d_graph(req: SynthesizeRequest):
    api_key = os.getenv("ADAPTION_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ADAPTION_API_KEY missing in backend/.env")

    client = Adaption()

    instructions = """
    You are AetherGraph 3D, a spatial systems architect powered by Adaption AI.
    Convert the user's topic or architecture prompt into a 3D node-link graph.
    Return ONLY valid JSON with no markdown fences and no extra commentary:
    {
      "title": "Short System Title",
      "summary": "1-sentence architectural overview",
      "nodes": [
        {
          "id": "n1",
          "label": "Node Name (max 3 words)",
          "category": "Core | Connector | Data | Security | Output",
          "x": number between -4 and 4,
          "y": number between -3 and 3,
          "z": number between -4 and 4,
          "risk": "Low | Medium | High",
          "detail": "2-sentence technical deep dive on this node's role and bottlenecks."
        }
      ],
      "links": [
        { "source": "n1", "target": "n2" }
      ]
    }
    Generate 6 to 8 well-spaced 3D nodes so they do not overlap.
    """

    tools = [{"type": "web_search"}] if req.use_web_search else []

    try:
        response = client.responses.create(
            model="qwen3.5-397b",
            instructions=instructions,
            input=f"Synthesize a 3D spatial architecture for: {req.prompt}",
            tools=tools,
        )
        raw = response.output_text.strip()
        if raw.startswith("```"):
            raw = raw.replace("```json", "").replace("```", "").strip()
        return json.loads(raw)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def read_root():
    return {"status": "ok", "service": "AetherGraph 3D API"}
