#!/usr/bin/env python3
"""Sintesis audio ORIGINAL (tanpa sampel pihak ketiga): musik, ambience, SFX -> public/assets/audio/*.mp3
Instrumen disimulasikan: oud (petikan aditif), ney (seruling+napas), pad, rebana, lonceng. Lisensi: CC0 (dibuat oleh program ini).
Ini bukan rekaman instrumen asli; ganti dengan rekaman nyata kapan saja (nama file sama)."""
import os, subprocess, wave, tempfile, numpy as np
from scipy.signal import butter, lfilter, fftconvolve
SR = 44100; RNG = np.random.default_rng(7)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'public/assets/audio')
def t_(d): return np.arange(int(d * SR)) / SR
def env_adsr(n, a, d, s, r):
    e = np.ones(n); na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, max(na, 1)); e[na:na + nd] = np.linspace(1, s, max(nd, 1))[:max(0, n - na)] if nd else 1; e[na + nd:] = s
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def bp(x, lo, hi, order=2): b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, f, order=2): b, a = butter(order, f / (SR / 2), 'low'); return lfilter(b, a, x)
def hp(x, f, order=2): b, a = butter(order, f / (SR / 2), 'high'); return lfilter(b, a, x)
# ---------- instrumen ----------
def oud(f, d=1.6, vel=1.0):
    t = t_(d); y = np.zeros_like(t)
    for h in range(1, 13):
        dec = 2.2 + 1.3 * h; y += (vel / h ** 1.05) * np.sin(2 * np.pi * f * h * (1 + 0.0003 * h * h) * t) * np.exp(-dec * t)
    y2 = np.zeros_like(t)
    for h in range(1, 9): y2 += (vel / h ** 1.1) * np.sin(2 * np.pi * f * 1.0012 * h * t + 0.3) * np.exp(-(2.4 + 1.3 * h) * t)  # pasangan senar sedikit tidak sama
    pick = lp(RNG.normal(size=len(t)) * np.exp(-t * 90), 3500) * 0.25
    y = (y + 0.7 * y2) * 0.35 + pick; return y * np.minimum(1, t / 0.002)
def ney(f, d=1.5, vib=0.004, vel=1.0):
    t = t_(d); v = 1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.4)
    ph = 2 * np.pi * np.cumsum(f * v) / SR; y = np.sin(ph) + 0.32 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    breath = bp(RNG.normal(size=len(t)), 1800, 5200) * 0.06
    return (y * 0.5 + breath) * env_adsr(len(t), 0.09, 0.15, 0.78, min(0.25, d * .4)) * vel
def pad(f, d=4.0, vel=1.0):
    t = t_(d); y = np.zeros_like(t)
    for dt, am in ((0.996, 1), (1.0, 1), (1.004, 0.9), (0.5, 0.7)): y += am * (2 * ((f * dt * t) % 1) - 1) * 0.3
    y = lp(y, 900) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t)); return y * env_adsr(len(t), min(1.2, d * .3), 0.2, 0.8, min(1.5, d * .35)) * vel * 0.5
def bell(f, d=2.0, vel=1.0):
    t = t_(d); y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-k * t) for r, a, k in ((1, 1, 2.4), (2.76, .45, 3.4), (5.4, .2, 5.5), (8.9, .08, 8))); return y * vel * 0.4 * np.minimum(1, t / 0.002)
def dum(vel=1.0): t = t_(0.35); fr = 60 + 70 * np.exp(-t * 25); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 11) * vel * 0.9
def tek(vel=1.0): t = t_(0.12); return hp(RNG.normal(size=len(t)), 2500) * np.exp(-t * 55) * vel * 0.35
def shaker(vel=1.0): t = t_(0.08); return hp(RNG.normal(size=len(t)), 6000) * np.exp(-t * 60) * vel * 0.12
# ---------- mixer melingkar (loop mulus) ----------
class Mix:
    def __init__(s, dur): s.n = int(dur * SR); s.L = np.zeros(s.n); s.R = np.zeros(s.n)
    def add(s, sig, at, pan=0.0, gain=1.0):
        i = int(at * SR) % s.n; gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        k = 0
        while k < len(sig):
            m = min(len(sig) - k, s.n - i); s.L[i:i + m] += sig[k:k + m] * gain * gl; s.R[i:i + m] += sig[k:k + m] * gain * gr; k += m; i = 0
    def reverb(s, wet=0.22, rt=1.8):
        n = int(rt * SR); t = np.arange(n) / SR
        for ch in ('L', 'R'):
            ir = RNG.normal(size=n) * np.exp(-t * 3.2 / rt * 2); ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
            x = getattr(s, ch); big = np.concatenate([x, x, x]); w = fftconvolve(big, ir)[:len(big)][s.n:2 * s.n]; setattr(s, ch, x * (1 - wet * .5) + w * wet * 3)
    def out(s, peak=0.8): m = np.vstack([s.L, s.R]); m = m / max(1e-9, np.abs(m).max()) * peak; return m
def to_mp3(stereo, name, folder, kbps=128):
    d = os.path.join(OUT, folder); os.makedirs(d, exist_ok=True)
    data = (np.clip(stereo.T if stereo.ndim == 2 else stereo[:, None], -1, 1) * 32767).astype('<i2'); ch = data.shape[1]
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf: w = tf.name
    with wave.open(w, 'wb') as f: f.setnchannels(ch); f.setsampwidth(2); f.setframerate(SR); f.writeframes(data.tobytes())
    dest = os.path.join(d, name + '.mp3'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', dest], check=True); os.remove(w)
    print(f'{folder}/{name}.mp3', round(len(data) / SR, 1), 's', os.path.getsize(dest) // 1024, 'KB', flush=True)
# ---------- komposisi ----------
def freq(root, scale, deg):
    o, i = divmod(deg, len(scale)); return root * 2 ** ((scale[i] + 1200 * o) / 1200)
HIJAZ = [0, 100, 400, 500, 700, 800, 1000]; NAHAWAND = [0, 200, 300, 500, 700, 800, 1100]; RAST = [0, 200, 350, 500, 700, 900, 1050]; KURD = [0, 100, 300, 500, 700, 800, 1000]
def song(spec):
    bpm, bars, root, sc = spec['bpm'], spec['bars'], spec['root'], spec['scale']; beat = 60 / bpm; bar = beat * 4; m = Mix(bars * bar)
    for b in range(bars):
        t0 = b * bar; ch = spec['bass'][b % len(spec['bass'])]
        if spec.get('pad', 1): m.add(pad(freq(root / 2, sc, ch), bar * 2.2), t0, -0.2, spec.get('padgain', 0.7))
        if spec.get('oud', 1):
            pat = spec['arp'][b % len(spec['arp'])]
            for k, off in enumerate(pat):
                if off is None: continue
                m.add(oud(freq(root, sc, ch + off), 1.4, 0.8 + 0.2 * (k % 2 == 0)), t0 + k * beat / 2 * spec.get('arpdiv', 1), -0.35, spec.get('oudgain', 0.8))
        pr = spec.get('perc')
        if pr:
            p = pr[b % len(pr)]
            for k, c in enumerate(p):
                tk = t0 + k * beat / 2
                if c == 'D': m.add(dum(0.8), tk, 0.0, spec.get('percgain', 0.6))
                elif c == 't': m.add(tek(0.7), tk, 0.1, spec.get('percgain', 0.6))
                elif c == 's': m.add(shaker(0.6), tk, 0.2, spec.get('percgain', 0.6))
    mel = spec.get('melody', [])
    for b, notes in enumerate(mel):
        for deg, st, du in notes:
            if deg is None: continue
            m.add(ney(freq(root, sc, deg), du * beat * 1.05, 0.004), b * bar + st * beat, 0.3, spec.get('neygain', 0.8))
    for b, st, deg, kind in spec.get('bells', []): m.add(bell(freq(root * 2, sc, deg), 2.2, 0.7), b * bar + st * beat, 0.5, 0.35)
    m.reverb(spec.get('wet', 0.22), spec.get('rt', 1.8)); return m.out(spec.get('peak', 0.8))
PA = [(7, 0, 1.5), (8, 1.5, .5), (7, 2, 1), (6, 3, 1)], [(5, 0, 2), (4, 2, 1), (5, 3, 1)], [(3, 0, 1.5), (2, 1.5, .5), (3, 2, 1), (4, 3, 1)], [(4, 0, 1), (3, 1, 1), (0, 2, 2)]
PB = [(4, 0, 1), (6, 1, 1), (7, 2, 2)], [(8, 0, 1.5), (9, 1.5, .5), (8, 2, 1), (7, 3, 1)], [(6, 0, 1), (5, 1, 1), (4, 2, 2)], [(3, 0, 1), (2, 1, 1), (3, 2, 1), (4, 3, 1)]
ARP1 = [[0, 2, 4, 2, 0, 2, 4, 7]]; ARP2 = [[0, 4, 2, 4, 7, 4, 2, 4]]
def tracks():
    T = {}
    T['home-theme'] = song(dict(bpm=78, bars=16, root=293.66, scale=HIJAZ, bass=[0, 0, 3, 0, 0, 5, 4, 0, 0, 0, 3, 4, 5, 4, 0, 0], arp=ARP1 + ARP2, perc=['D.t.D.t.', 'D.t.D.tt', 'D.t.D.t.', 'D.t.Dtt.'], percgain=.5,
        melody=list(PA) + list(PB) + list(PA[:3]) + [[(4, 0, 1), (3, 1, 1), (2, 2, 2)]] + list(PB[:3]) + [[(4, 0, 1), (2, 1, 1), (0, 2, 2)]], bells=[(0, 0, 4, 0), (4, 0, 4, 0), (8, 0, 4, 0), (12, 0, 4, 0)], wet=.3))
    T['cozy-library'] = song(dict(bpm=62, bars=16, root=261.63, scale=NAHAWAND, bass=[0, 0, 3, 3, 5, 4, 0, 0, 0, 5, 3, 4, 5, 4, 0, 0], arp=[[0, 4, 2, None, 7, None, 4, None], [0, 2, 4, None, 2, None, 0, None]], perc=None, padgain=.9, oudgain=.7,
        melody=[[(7, 0, 3)], [(6, 0, 1.5), (4, 2, 2)], [(5, 0, 3)], [(4, 0, 1), (3, 1, 1), (0, 2, 2)], [], [(2, 0, 2), (4, 2, 2)], [(6, 0, 3)], [(4, 0, 4)], [(7, 0, 2), (6, 2, 2)], [(5, 0, 3)], [(4, 0, 2), (2, 2, 2)], [(3, 0, 4)], [], [(2, 0, 2), (3, 2, 2)], [(4, 0, 3)], [(0, 0, 4)]], bells=[(2, 0, 7, 0), (6, 0, 4, 0), (10, 0, 7, 0), (14, 0, 4, 0)], wet=.38, rt=2.4, neygain=.7))
    T['arabian-adventure'] = song(dict(bpm=100, bars=16, root=329.63, scale=HIJAZ, bass=[0, 0, 4, 0, 3, 3, 4, 0, 0, 5, 4, 3, 0, 4, 0, 0], arp=[[0, 2, 4, 7, 4, 2, 4, 2], [0, 4, 2, 4, 0, 4, 7, 4]], arpdiv=1, perc=['D.tsD.ts', 'D.tsDttt', 'D.tsD.ts', 'Dstt D.t'.replace(' ', '.')], percgain=.7,
        melody=[[(7, 0, .75), (8, .75, .25), (7, 1, 1), (4, 2, 2)], [(6, 0, 1), (7, 1, 1), (8, 2, 2)], [(9, 0, 1), (8, 1, 1), (7, 2, 1), (6, 3, 1)], [(7, 0, 4)]] * 2 + [[(4, 0, 1), (5, 1, 1), (6, 2, 2)], [(7, 0, 1.5), (6, 1.5, .5), (5, 2, 2)], [(4, 0, 1), (3, 1, 1), (2, 2, 2)], [(0, 0, 4)]] * 2, wet=.2))
    T['peaceful-journey'] = song(dict(bpm=70, bars=16, root=392.0 / 2, scale=RAST, bass=[0, 0, 3, 4, 0, 5, 3, 0, 0, 3, 4, 5, 3, 4, 0, 0], arp=[[0, 2, 4, 2, 7, 4, 2, 4], [0, 4, 7, 4, 2, 4, 0, 2]], perc=['D...t...', 'D...t.s.'], percgain=.35, padgain=.8,
        melody=[[(4, 0, 1.5), (5, 1.5, .5), (7, 2, 2)], [(8, 0, 1), (7, 1, 1), (5, 2, 2)], [(4, 0, 1.5), (2, 1.5, .5), (4, 2, 2)], [(0, 0, 4)]] * 2 + [[(7, 0, 2), (9, 2, 2)], [(8, 0, 2), (7, 2, 2)], [(5, 0, 1), (4, 1, 1), (2, 2, 2)], [(4, 0, 4)]] * 2, bells=[(0, 0, 4, 0), (8, 0, 4, 0)], wet=.3))
    T['reflective-calm'] = song(dict(bpm=54, bars=12, root=146.83 * 2, scale=KURD, bass=[0, 0, 3, 0, 5, 3, 0, 0, 3, 4, 3, 0], arp=[[0, None, None, None, 4, None, None, None]], arpdiv=2, perc=None, padgain=1.0, oudgain=.45, neygain=.65,
        melody=[[(4, 0, 4)], [(3, 0, 2), (2, 2, 2)], [(0, 0, 4)], [], [(2, 0, 3)], [(4, 0, 2), (3, 2, 2)], [(0, 0, 4)], [], [(5, 0, 4)], [(4, 0, 2), (2, 2, 2)], [(3, 0, 2), (0, 2, 2)], []], wet=.45, rt=3.0))
    return T
def completion():  # non-loop, resolusi hangat
    bpm = 100; beat = 60 / bpm; sc = HIJAZ; root = 293.66; m = Mix(8 * beat * 4 + 3)
    mel = [(7, 0, 1), (8, 1, .5), (7, 1.5, .5), (4, 2, 1), (6, 3, 1), (7, 4, 1), (9, 5, 1), (8, 6, 1), (7, 7, 1), (6, 8, 1), (4, 9, 1), (5, 10, 1), (3, 11, 1), (4, 12, 2), (7, 14, 2), (7, 16, 3), (11, 19, 1), (14, 20, 6)]
    for deg, st, du in mel: m.add(ney(freq(root, sc, deg), du * beat * 1.1), st * beat, 0.3, 0.8)
    for b in range(8):
        ch = [0, 3, 4, 0, 0, 3, 4, 0][b]; m.add(pad(freq(root / 2, sc, ch), 4 * beat * 1.6), b * 4 * beat, -.2, .8)
        for k, off in enumerate([0, 2, 4, 2, 7, 4, 2, 4]): m.add(oud(freq(root, sc, ch + off), 1.2), b * 4 * beat + k * beat / 2, -.35, .8)
    for k in range(0, 32, 2): m.add(dum(.7), k * beat, 0, .5); m.add(tek(.6), (k + 1) * beat, .1, .5)
    m.add(bell(freq(root * 2, sc, 7), 3), 26 * beat, .5, .6); m.reverb(.3, 2.2); o = m.out(.8); n = o.shape[1]; o[:, -int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); return o
# ---------- ambience ----------
def loopify(x, xf=2.0):
    n = int(xf * SR); head = x[:n] * np.linspace(0, 1, n) + x[-n:] * np.linspace(1, 0, n); return np.concatenate([head, x[n:-n]])
def slow(n, hz, depth=1.0):  # modulasi lambat acak
    t = np.arange(n) / SR; ph = RNG.uniform(0, 6.28, 3); return 0.5 + 0.5 * sum(np.sin(2 * np.pi * hz * k * t + ph[k - 1]) / k for k in (1, 2, 3)) / 1.8 * depth
def amb_wind(d=26):
    n = int((d + 2) * SR); w = RNG.normal(size=n); y = lp(w, 700) * slow(n, .09) * 1.2 + bp(w, 400, 1500) * slow(n, .13) * .5 + hp(lp(w, 4000), 1800) * slow(n, .21) ** 2 * .12
    return loopify(y), None
def amb_ocean(d=26):
    n = int((d + 2) * SR); w = RNG.normal(size=n); sw = np.abs(np.sin(2 * np.pi * (1 / 7.5) * np.arange(n) / SR + .6)) ** 1.8
    return loopify(lp(w, 500) * (0.25 + .9 * sw) + hp(lp(w, 6000), 1500) * sw * .35), None
def amb_market(d=26):
    n = int((d + 2) * SR); y = np.zeros(n)
    for v in range(7):
        w = bp(RNG.normal(size=n), 220 + 90 * v, 900 + 140 * v); e = slow(n, 2.5 + .7 * v) ** 3; y += w * e * (.5 / (1 + v * .1))
    y = lp(y, 2500) * 0.9
    for _ in range(9):
        at = int(RNG.uniform(0, d) * SR); b = bell(RNG.choice([1800, 2400, 3100]), .5, .5) * .09; y[at:at + len(b)] += b[:max(0, n - at)]
    return loopify(y), None
def amb_birds(d=26):
    n = int((d + 2) * SR); y = lp(RNG.normal(size=n), 500) * slow(n, .07) * .25
    for _ in range(26):
        at = RNG.uniform(0.5, d); f0 = RNG.uniform(2300, 4200); k = RNG.integers(2, 6)
        for j in range(k):
            tt = t_(0.13); fr = f0 * (1 + .25 * np.sin(2 * np.pi * (14 + 8 * RNG.random()) * tt)) * (1 + .3 * tt); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / .13) ** 2 * .18
            i = int((at + j * .17) * SR); y[i:i + len(s)] += s[:max(0, n - i)]
    return loopify(y), None
def amb_library(d=26):
    n = int((d + 2) * SR); y = lp(RNG.normal(size=n), 200) * .35 + lp(RNG.normal(size=n), 900) * slow(n, .05) * .08
    for _ in range(8):
        at = int(RNG.uniform(1, d) * SR); tt = t_(.45); s = bp(RNG.normal(size=len(tt)), 1500, 6000) * (np.sin(np.pi * tt / .45) ** 2) * RNG.uniform(.05, .12); y[at:at + len(tt)] += s[:max(0, n - at)]
    return loopify(y), None
# ---------- SFX ----------
def sfx_all():
    S = {}
    t = t_(.09); S['button-click'] = (np.sin(2 * np.pi * 950 * t) * .5 + np.sin(2 * np.pi * 1500 * t) * .25) * np.exp(-t * 60) + hp(RNG.normal(size=len(t)), 3000) * np.exp(-t * 90) * .15
    t = t_(.55); S['page-turn'] = bp(RNG.normal(size=len(t)), 1200, 7000) * np.sin(np.pi * np.clip(t / .55, 0, 1)) ** 2 * .35 * (1 + .5 * np.sin(2 * np.pi * 18 * t))
    def seq(notes, kind, gap, tail=1.0):
        out = np.zeros(int((len(notes) * gap + tail) * SR))
        for i, f in enumerate(notes): s = kind(f); k = int(i * gap * SR); out[k:k + len(s)] += s[:len(out) - k]
        return out
    S['correct-answer'] = seq([659.25, 987.77], lambda f: bell(f, .9, 1), .11, .8) * .8
    t = t_(.8); S['incorrect-answer'] = (np.sin(2 * np.pi * 293.66 * t) * np.exp(-t * 5) * np.minimum(1, t / .02) * .35 + np.concatenate([np.zeros(int(.16 * SR)), np.sin(2 * np.pi * 220 * t[:-int(.16 * SR)]) * np.exp(-t[:-int(.16 * SR)] * 5)]) * .3)
    S['item-discovery'] = seq([784, 988, 1175, 1568], lambda f: bell(f, .8, 1), .08, .8) * .7
    S['mission-complete'] = seq([523.25, 659.25, 784, 1046.5, 1318.5], lambda f: bell(f, 1.4, 1) + ney(f / 2, 1.4, .003) * .5, .13, 1.6) * .6
    t = t_(.5); S['passport-stamp'] = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * .9 + lp(RNG.normal(size=len(t)), 3000) * np.exp(-t * 40) * .4
    wu = seq([392, 523.25, 659.25, 783.99, 1046.5, 1318.5], lambda f: bell(f, 1.8, 1), .12, 2.0) * .55
    pd = pad(196, len(wu) / SR, 1.0) * .5; S['world-unlocked'] = wu + pd[:len(wu)]
    return S
if __name__ == '__main__':
    import sys; what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what in ('all', 'music'):
        for n, o in tracks().items(): to_mp3(o, n, 'music', 128)
        to_mp3(completion(), 'game-completion', 'music', 128)
    if what in ('all', 'ambience'):
        for n, f in (('desert-wind', amb_wind), ('ocean-waves', amb_ocean), ('marketplace-ambience', amb_market), ('birds-ambience', amb_birds), ('library-ambience', amb_library)):
            x, _ = f(); x = x / np.abs(x).max() * .7; to_mp3(np.vstack([x, np.roll(x, int(.013 * SR))]), n, 'ambience', 96)
    if what in ('all', 'sfx'):
        for n, s in sfx_all().items(): s = np.asarray(s, float); s = s / np.abs(s).max() * .8; to_mp3(s, n, 'sfx', 96)
