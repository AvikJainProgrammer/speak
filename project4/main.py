from faster_whisper import WhisperModel
import time

# ============== CONFIGURATION ==============
model_size = "large-v3"          # Best accuracy for Hindi
# Alternatives:
# model_size = "large-v3-turbo"  # Faster, good balance
# model_size = "medium"          # Works on lower VRAM (~6GB)

# Hindi-specific fine-tuned models (often better for Indian accents/Hinglish):
# model_size = "collabora/faster-whisper-large-v2-hindi"   # Good Hindi fine-tune
# model_size = "Oriserve/Whisper-Hindi2Hinglish-Apex"      # Try if available in CTranslate2 format

device = "cuda" if False else "cpu"   # Change to "cuda" if you have GPU + torch installed
compute_type = "float16" if device == "cuda" else "int8"

print(f"Loading model: {model_size} on {device}...")
model = WhisperModel(
    model_size,
    device=device,
    compute_type=compute_type
)

# ============== TRANSCRIPTION ==============
audio_file = "your_audio.m4a"   # Supports .wav, .mp3, .m4a, .ogg, etc.

start_time = time.time()

segments, info = model.transcribe(
    audio_file,
    language="hi",           # "hi" for Hindi, "sa" for Sanskrit, or None for auto-detect
    beam_size=5,
    vad_filter=True,         # Highly recommended - removes silence
    word_timestamps=False,   # Set to True if you need word-level timestamps
    temperature=0.0
)

print(f"\nDetected language: {info.language} (probability: {info.language_probability:.2f})")
print(f"Transcription completed in {time.time() - start_time:.2f} seconds\n")

for i, segment in enumerate(segments):
    print(f"[{segment.start:.2f} → {segment.end:.2f}] {segment.text.strip()}")