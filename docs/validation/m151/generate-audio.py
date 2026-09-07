"""Odtwarzalne próbki kierunku SFX M151; bez zewnętrznych nagrań."""
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

output = Path(__file__).parent
sampleRate = 44100
samples = [("chains", 0.28), ("feast", 0.78), ("spores", 0.19)]
for name, duration in samples:
    rng = random.Random(151)
    values = []
    filtered = 0.0
    for index in range(round(duration * sampleRate)):
        time = index / sampleRate
        progress = time / duration
        noise = rng.uniform(-1, 1)
        filtered = 0.86 * filtered + 0.14 * noise
        if name == "chains":
            envelope = min(1, time / 0.006) * (1 - progress) ** 2
            value = envelope * (0.32 * math.sin(2 * math.pi * 1637 * time)
                + 0.2 * math.sin(2 * math.pi * 2471 * time) + 0.35 * noise)
        elif name == "feast":
            if time < 0.45:
                value = 0.22 * filtered * (time / 0.45) ** 1.5
            else:
                local = time - 0.45
                envelope = min(1, local / 0.008) * math.exp(-local * 12)
                value = envelope * (0.55 * math.sin(2 * math.pi * (95 * local - 45 * local * local)) + 0.4 * filtered)
        else:
            envelope = min(1, time / 0.003) * (1 - progress) ** 3
            value = envelope * (0.8 * filtered + 0.23 * math.sin(2 * math.pi * (700 * time - 1000 * time * time)))
        values.append(value)
    peak = max(abs(value) for value in values)
    pcm = [round(value / peak * 0.35 * 32767) for value in values]
    wavPath = output / f"{name}-sample.wav"
    with wave.open(str(wavPath), "wb") as stream:
        stream.setnchannels(1)
        stream.setsampwidth(2)
        stream.setframerate(sampleRate)
        stream.writeframes(struct.pack(f"<{len(pcm)}h", *pcm))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wavPath), "-c:a", "libvorbis", "-q:a", "4", str(output / f"{name}-sample.ogg")], check=True)
    wavPath.unlink()
    print(f"{name}: {duration:.2f}s, peak -9.12 dBFS")
