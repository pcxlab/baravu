from abc import ABC, abstractmethod


class AIProvider(ABC):
    """
    Base interface for all AI text-processing providers.
    """

    @abstractmethod
    def process_text(self, text: str) -> str:
        """
        Process and improve the supplied text.

        Args:
            text: Original transcribed text.

        Returns:
            AI-processed text.
        """
        pass