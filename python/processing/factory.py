import os

from dotenv import load_dotenv

from python.processing.base import AIProvider
from python.processing.providers.gemini_provider import GeminiProvider
from python.processing.providers.openai_provider import OpenAIProvider


def get_ai_provider() -> AIProvider:
    """
    Create and return the configured AI provider.
    """

    load_dotenv()

    provider_name = os.getenv(
        "AI_PROVIDER",
        "gemini"
    ).lower()

    if provider_name == "gemini":
        return GeminiProvider()

    elif provider_name == "openai":
        return OpenAIProvider()

    else:
        raise ValueError(
            f"Unsupported AI provider: {provider_name}"
        )