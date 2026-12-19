from faster_whisper import WhisperModel

# Load the multilingual Whisper model
MODEL_SIZE = "small"

print(f"Loading Whisper model: {MODEL_SIZE}")

model = WhisperModel(
    MODEL_SIZE,
    device="cpu",
    compute_type="int8"
)


def transcribe_audio(audio_path: str) -> str:
    """
    Convert an audio file into text using Whisper.
    """

    segments, info = model.transcribe(
        audio_path,
        beam_size=5
    )

    text = " ".join(
        segment.text.strip() for segment in segments
    )

    print(f"Detected language: {info.language}")
    print(f"Language probability: {info.language_probability:.2f}")

    return text


if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Usage: python transcribe.py <audio_file>")
        sys.exit(1)

    result = transcribe_audio(sys.argv[1])

    print("\nTranscription:")
    print(result)