from python.processing.providers.openai_provider import OpenAIProvider

provider = OpenAIProvider()

original_text = (
    "i want to go office tomorrow but "
    "i am not sure whether meeting is confirmed"
)

print("Original text:")
print(original_text)

print("\nProcessing with AI...")

improved_text = provider.process_text(original_text)

print("\nImproved text:")
print(improved_text)