from dotenv import load_dotenv

from python.processing.providers.gemini_provider import GeminiProvider

load_dotenv()

provider = GeminiProvider()

original_text = (
    "i want to go office tomorrow but "
    "i am not sure whether meeting is confirmed"
)

print("Original text:")
print(original_text)

print("\nProcessing with Gemini...")

improved_text = provider.process_text(original_text)

print("\nImproved text:")
print(improved_text)