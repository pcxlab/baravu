from python.processing.factory import get_ai_provider

provider = get_ai_provider()

print("Selected provider:", type(provider).__name__)
print("Model:", provider.model)