#!/usr/bin/env python3
"""Original ambient loops for The Bible Companion, synthesized from scratch (no samples, no third-party audio).
Copyright (c) 2026 Gwynn LLC. All rights reserved.

Every layer is rendered circularly (notes and reverb tails wrap around the loop, noise is shaped in the frequency
domain over the whole loop, and every slow modulation has a period that divides the loop), so each file loops
seamlessly. Output: www/music/<id>.m4a (AAC, stereo, 48 kbps) plus www/music/music.json with exact durations.

    pip install numpy && python3 tools/gen-music.py     (needs ffmpeg on PATH)
"""
import json, os, subprocess, sys
import numpy as np

SR = 32000
LOOP = 72.0
N = int(SR * LOOP)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "www", "music")
rng = np.random.default_rng(2026)


def hz(note):
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    n, o = note[:-1], int(note[-1])
    return 440.0 * 2 ** ((names[n] + 12 * (o + 1) - 69) / 12)


def add_wrapped(buf, sig, start):
    i = int(start * SR) % N
    while len(sig):
        k = min(len(sig), N - i)
        buf[i:i + k] += sig[:k]
        sig = sig[k:]
        i = 0


def pad_note(f, dur, bright=0.5):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 4.5) * np.minimum(1, (dur - t) / 6.0).clip(0)
    env = env ** 1.6
    out = np.zeros_like(t)
    for det in (-0.0018, 0.0, 0.0021):
        ph = rng.uniform(0, 2 * np.pi)
        for k, a in ((1, 1.0), (2, 0.35 * bright), (3, 0.14 * bright), (4, 0.06 * bright)):
            out += a * np.sin(2 * np.pi * f * k * (1 + det) * t + ph * k)
    vib = 1 + 0.06 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0, 6))
    return out * env * vib / 3


def piano_note(f, dur=7.0, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    B = 0.0004
    for k in range(1, 8):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2:
            break
        out += (1 / k ** 1.4) * np.exp(-t * (0.55 + 0.45 * k)) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6))
    att = np.minimum(1, t / 0.006)
    return out * att * vel * 0.5


def shaped_noise(slope, lo=40, hi=12000):
    """Loopable colored noise: random phases over the loop's own spectrum."""
    freqs = np.fft.rfftfreq(N, 1 / SR)
    mag = np.zeros_like(freqs)
    band = (freqs > lo) & (freqs < hi)
    mag[band] = freqs[band] ** (-slope / 2)
    roll = 1 / (1 + (freqs / hi) ** 4)
    spec = mag * roll * np.exp(1j * rng.uniform(0, 2 * np.pi, len(freqs)))
    x = np.fft.irfft(spec, N)
    return x / (np.abs(x).max() + 1e-9)


def reverb(x, secs=3.2, wet=0.45, seed=0):
    r = np.random.default_rng(seed)
    L = int(secs * SR)
    t = np.arange(L) / SR
    ir = r.standard_normal(L) * np.exp(-t * 6.9 / secs)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    # gentle damping of highs in the tail
    ir = np.convolve(ir, np.ones(6) / 6, mode="same")
    ir /= np.sqrt((ir ** 2).sum())
    h = np.zeros(N); h[:L] = ir
    y = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), N)  # circular: tails wrap into the loop start
    return (1 - wet) * x + wet * y * 1.4


def lowpass(x, cut):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / cut) ** 4), len(x))


def lfo(period, depth, phase=0.0):
    """Slow swell whose period divides the loop so it stays seamless."""
    t = np.arange(N) / SR
    p = LOOP / max(1, round(LOOP / period))
    return 1 - depth + depth * (0.5 + 0.5 * np.sin(2 * np.pi * t / p + phase))


def chords_layer(chords, bright, gain):
    buf = np.zeros(N)
    step = LOOP / len(chords)
    for i, ch in enumerate(chords):
        for n in ch:
            add_wrapped(buf, pad_note(hz(n), step + 7.0, bright), i * step - 1.5)
    return buf * gain


def piano_layer(events, gain):
    buf = np.zeros(N)
    for t0, n, v in events:
        add_wrapped(buf, piano_note(hz(n), 7.5, v), t0)
    return buf * gain


def stereo(mono_l, mono_r=None):
    return np.stack([mono_l, mono_l if mono_r is None else mono_r], axis=1)


def finish(L, R, name):
    L = reverb(L, 3.4, 0.5, seed=1); R = reverb(R, 3.4, 0.5, seed=2)
    x = np.stack([L, R], axis=1)
    x -= x.mean(axis=0)
    rms = np.sqrt((x ** 2).mean())
    x *= 10 ** (-20 / 20) / (rms + 1e-9)          # about -20 dBFS RMS
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    pcm = (x * 32767).astype("<i2")
    os.makedirs(ROOT, exist_ok=True)
    wav = os.path.join(ROOT, name + ".wav")
    with open(wav, "wb") as f:
        n = len(pcm) * 4
        f.write(b"RIFF" + (36 + n).to_bytes(4, "little") + b"WAVEfmt " + (16).to_bytes(4, "little") + (1).to_bytes(2, "little") + (2).to_bytes(2, "little")
                + SR.to_bytes(4, "little") + (SR * 4).to_bytes(4, "little") + (4).to_bytes(2, "little") + (16).to_bytes(2, "little") + b"data" + n.to_bytes(4, "little"))
        f.write(pcm.tobytes())
    out = os.path.join(ROOT, name + ".m4a")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", out], check=True)
    os.remove(wav)
    return out


def twilight():
    ch = [["D3", "A3", "E4", "F#4"], ["B2", "F#3", "A3", "D4"], ["G2", "D3", "F#3", "B3"], ["A2", "E3", "A3", "C#4"]]
    pad = chords_layer(ch, 0.55, 1.0)
    bass = chords_layer([["D2"], ["B1"], ["G1"], ["A1"]], 0.2, 0.55)
    mel = [(3, "F#5", .35), (11, "A5", .28), (21, "D5", .3), (30, "F#5", .26), (39, "B4", .3), (48, "D5", .26), (57, "E5", .3), (65, "C#5", .24)]
    pno = piano_layer(mel, 0.5)
    air = lowpass(shaped_noise(1.0, 200, 6000), 3000) * 0.02 * lfo(18, 0.6)
    L = lowpass(pad + bass, 2600) + pno * 0.9 + air
    R = lowpass(np.roll(pad, 400) + bass, 2600) + np.roll(pno, 260) * 1.0 + np.roll(air, 9000)
    return finish(L, R, "twilight")


def still_waters():
    ch = [["F3", "C4", "E4", "A4"], ["D3", "A3", "C4", "E4"], ["Bb2", "F3", "A3", "D4"], ["C3", "G3", "C4", "D4"]]
    pad = chords_layer(ch, 0.35, 0.8)
    notes = ["C5", "A4", "F4", "G4", "E5", "D5", "A4", "C5", "F5", "E5", "C5", "D5"]
    ev = [(1.5 + i * 6.0 + rng.uniform(-.4, .4), n, rng.uniform(.25, .4)) for i, n in enumerate(notes)]
    pno = piano_layer(ev, 0.75)
    water = lowpass(shaped_noise(1.7, 60, 4000), 900) * 0.11 * lfo(9, 0.75)
    water_r = lowpass(shaped_noise(1.7, 60, 4000), 900) * 0.11 * lfo(9, 0.75, 1.7)
    L = lowpass(pad, 2000) + pno + water
    R = lowpass(np.roll(pad, 500), 2000) + np.roll(pno, 300) + water_r
    return finish(L, R, "still-waters")


def gentle_rain():
    rain_l = lowpass(shaped_noise(0.9, 300, 11000), 7000) * 0.16 * lfo(24, 0.25)
    rain_r = lowpass(shaped_noise(0.9, 300, 11000), 7000) * 0.16 * lfo(24, 0.25, 2.0)
    drops = np.zeros(N)
    for _ in range(int(LOOP * 7)):
        f = rng.uniform(1800, 4200); d = int(0.03 * SR)
        t = np.arange(d) / SR
        add_wrapped(drops, np.sin(2 * np.pi * f * t) * np.exp(-t * 160) * rng.uniform(.02, .07), rng.uniform(0, LOOP))
    pad = chords_layer([["A2", "E3", "B3", "C4"], ["F2", "C3", "E3", "A3"]], 0.25, 0.42)
    L = rain_l + drops + lowpass(pad, 1400)
    R = rain_r + np.roll(drops, 777) + lowpass(np.roll(pad, 600), 1400)
    return finish(L, R, "gentle-rain")


def morning_light():
    ch = [["G3", "D4", "A4", "B4"], ["E3", "B3", "D4", "G4"], ["C3", "G3", "B3", "E4"], ["D3", "A3", "D4", "F#4"]]
    pad = chords_layer(ch, 0.7, 0.85)
    arp = []
    seq = [["G4", "B4", "D5", "A5"], ["E4", "G4", "B4", "D5"], ["C4", "E4", "G4", "B4"], ["D4", "F#4", "A4", "E5"]]
    for i, s in enumerate(seq):
        for j in range(6):
            arp.append((i * 18 + j * 3 + 0.5, s[j % 4], .22 + .06 * (j % 2)))
    pno = piano_layer(arp, 0.55)
    L = lowpass(pad, 3200) + pno
    R = lowpass(np.roll(pad, 450), 3200) + np.roll(pno, 220)
    return finish(L, R, "morning-light")


if __name__ == "__main__":
    tracks = [("twilight", "Twilight", twilight), ("still-waters", "Still Waters", still_waters), ("gentle-rain", "Gentle Rain", gentle_rain), ("morning-light", "Morning Light", morning_light)]
    only = sys.argv[1:]
    meta = []
    for tid, name, fn in tracks:
        if not only or tid in only:
            fn()
            print("made", tid, flush=True)
        meta.append({"id": tid, "n": name, "src": "/music/" + tid + ".m4a", "dur": LOOP})
    with open(os.path.join(ROOT, "music.json"), "w") as f:
        json.dump({"sr": SR, "tracks": meta}, f)
