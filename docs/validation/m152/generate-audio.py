"""Deterministyczne finalne cue synergii, rozwinięcie zaakceptowanych próbek M151."""
import math
import random
import struct
import subprocess
import wave
from pathlib import Path
output = Path('public/assets/synergies/audio')
output.mkdir(parents=True, exist_ok=True)
rate = 44100
for name, duration, variants in [('activation', .6, 1), ('ignite', .28, 2), ('charge', .18, 2), ('prepare', .45, 1), ('pulse', .33, 1), ('hatch', .19, 2), ('burst', .19, 2)]:
    for variant in range(1, variants + 1):
        rng = random.Random(152 + variant)
        filtered = 0
        values = []
        for i in range(round(duration * rate)):
            t = i / rate
            p = t / duration
            noise = rng.uniform(-1, 1)
            filtered = .86 * filtered + .14 * noise
            envelope = min(1, t / .006) * (1 - p) ** 2
            if name == 'ignite':
                value = envelope * (.32 * math.sin(2 * math.pi * (1637 + variant * 43) * t) + .2 * math.sin(2 * math.pi * 2471 * t) + .35 * noise)
            elif name == 'prepare':
                value = .5 * filtered * p ** 1.5 * min(1, (1-p)*40)
            elif name == 'pulse':
                value = envelope * (.55 * math.sin(2 * math.pi * (95*t-45*t*t)) + .4 * filtered)
            elif name == 'activation':
                value = envelope * (.22 * math.sin(2*math.pi*98*t) + .18 * math.sin(2*math.pi*147*t) + .15 * math.sin(2*math.pi*196*t) + .14*noise*math.exp(-t*20))
            else:
                frequency = 350 if name == 'charge' else 700 if name == 'hatch' else 510
                value = envelope * (.8*filtered + .23*math.sin(2*math.pi*((frequency+variant*35)*t-1000*t*t)))
            values.append(value)
        peak = max(abs(v) for v in values)
        pcm = [round(v / peak * .35 * 32767) for v in values]
        wav = output / f'{name}-{variant}.wav'
        with wave.open(str(wav), 'wb') as stream:
            stream.setnchannels(1)
            stream.setsampwidth(2)
            stream.setframerate(rate)
            stream.writeframes(struct.pack(f'<{len(pcm)}h', *pcm))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'libvorbis', '-q:a', '4', str(wav.with_suffix('.ogg'))], check=True)
        wav.unlink()
        print(name, variant, duration)
