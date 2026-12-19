from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from pathlib import Path
from python.processing.factory import get_ai_provider
import tempfile

from python.transcribe import transcribe_audio

app = FastAPI(
    title="Baravu API",
    description="Local speech transcription service",
    version="1.0.0"
)

class TextProcessingRequest(BaseModel):
    text: str

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "status": "running",
        "application": "Baravu"
    }


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No audio file provided"
        )

    suffix = Path(file.filename).suffix or ".webm"

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:

            temp_path = Path(temp_file.name)
            content = await file.read()
            temp_file.write(content)

        text = transcribe_audio(str(temp_path))

        return {
            "success": True,
            "text": text
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        if "temp_path" in locals():
            temp_path.unlink(missing_ok=True)

@app.post("/process-text")
async def process_text(request: TextProcessingRequest):

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="No text provided"
        )

    try:
        provider = get_ai_provider()

        improved_text = provider.process_text(request.text)

        return {
            "success": True,
            "provider": type(provider).__name__,
            "original_text": request.text,
            "improved_text": improved_text
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )