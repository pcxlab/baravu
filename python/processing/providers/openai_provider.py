import os

from dotenv import load_dotenv
from openai import OpenAI

from python.processing.base import AIProvider
from python.processing.prompts import TEXT_PROCESSING_SYSTEM_PROMPT


# Load environment variables from the project .env file.
load_dotenv()


class OpenAIProvider(AIProvider):
    """
    OpenAI implementation of the Baravu AI provider.
    """

    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise ValueError(
                "OPENAI_API_KEY is not configured."
            )

        self.model = os.getenv(
            "OPENAI_MODEL",
            "gpt-4.1-mini"
        )

        self.client = OpenAI(api_key=api_key)

    def process_text(self, text: str) -> str:
        """
        Improve transcribed text using OpenAI.
        """

        if not text.strip():
            return ""

        response = self.client.responses.create(
            model=self.model,
            instructions=TEXT_PROCESSING_SYSTEM_PROMPT,
            input=text
        )

        return response.output_text.strip()