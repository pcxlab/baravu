from google import genai
from google.genai import types
import os

from python.processing.base import AIProvider
from python.processing.prompts import TEXT_PROCESSING_SYSTEM_PROMPT


class GeminiProvider(AIProvider):
    """
    Google Gemini implementation of the Baravu AI provider.
    """

    def __init__(self):

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError(
                "GEMINI_API_KEY is not configured."
            )

        self.model = os.getenv(
            "GEMINI_MODEL",
            "gemini-3.5-flash-lite"
        )

        self.client = genai.Client(
            api_key=api_key
        )

    def process_text(self, text: str) -> str:
        """
        Improve transcribed text using Google Gemini.
        """

        if not text.strip():
            return ""

        response = self.client.models.generate_content(
            model=self.model,
            contents=text,
            config=types.GenerateContentConfig(
                system_instruction=TEXT_PROCESSING_SYSTEM_PROMPT,
                temperature=0.2
            )
        )

        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return response.text.strip()