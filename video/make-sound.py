# Original soundtrack for the video, generated from scratch (no third-party audio).
import math, random, struct, wave
SR, DUR, FPS = 44100, 31.0, 30
random.seed(7)
buf = [0.0] * int(SR * DUR)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)

def add(t, length, fn, vol):
    a = int(t * SR)
    for i in range(int(length * SR)):
        if a + i < len(buf): buf[a + i] += fn(i / SR) * vol

def tone(t, note, length, vol, decay=4.0, harm=0.25):
    f = hz(note)
    add(t, length, lambda x: min(1, x * 200) * math.exp(-decay * x) * (math.sin(2 * math.pi * f * x) + harm * math.sin(4 * math.pi * f * x)), vol)

def pad(t, notes, length, vol):
    for n in notes:
        f = hz(n)
        add(t, length, lambda x, f=f: min(1, x / .4) * min(1, (length - x) / .5) * (math.sin(2 * math.pi * f * x) + math.sin(2 * math.pi * f * 1.004 * x)) / 2, vol)

# music: C - Am - F - G, 96 bpm
beat = 60 / 96
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
bar = 4 * beat
for b in range(int(DUR / bar) + 1):
    t, c = b * bar, chords[b % 4]
    pad(t, c, bar, .045)
    tone(t, c[0] - 24, bar * .9, .10, 1.4, .1)
    tone(t + 2 * beat, c[0] - 24, beat * 1.5, .08, 2.5, .1)
    for i, k in enumerate([0, 1, 2, 1, 0, 2, 1, 2]):
        tone(t + i * beat / 2, c[k] + 12, .5, .045, 7)
    for i in range(4):
        add(t + i * beat, .18, lambda x: math.sin(2 * math.pi * (45 + 70 * math.exp(-30 * x)) * x) * math.exp(-18 * x), .16 if i % 2 == 0 else .09)
        add(t + (i + .5) * beat, .05, lambda x: (random.random() * 2 - 1) * math.exp(-80 * x), .035)

# effects, timed in video frames
at = lambda f: (f + (30 if f >= 285 else 0)) / FPS   # the college scene is 1s longer
def whoosh(f, vol=.13):
    state = [0.0]
    def fn(x):
        k = .02 + .28 * math.sin(math.pi * min(1, x / .45)) ** 2
        state[0] += k * ((random.random() * 2 - 1) - state[0])
        return state[0] * math.sin(math.pi * min(1, x / .45))
    add(at(f) - .1, .45, fn, vol * 2.2)
def pop(f, note=76): add(at(f), .16, lambda x: math.sin(2 * math.pi * hz(note) * (1 + 3 * x) * x) * math.exp(-28 * x), .22)
def key(f): add(at(f), .03, lambda x: (random.random() * 2 - 1) * math.exp(-180 * x), .10)
def chime(f, notes, gap=.09, vol=.14):
    for i, n in enumerate(notes): tone(at(f) + i * gap, n, .9, vol, 4.5, .15)
def thud(f, vol): add(at(f), .12, lambda x: math.sin(2 * math.pi * 90 * x) * math.exp(-35 * x), vol)

for f in (150, 300, 450, 615, 735): whoosh(f)
for f in range(10, 88, 4): key(f + random.randint(0, 2))
chime(92, [84, 88, 91])                                   # idea
for i in range(6): thud(158 + i * 15.7, .13)              # footsteps
pop(190, 72); pop(216, 76)                                # score cards
chime(250, [79, 84, 88, 91], .08, .15); thud(250, .25)    # honours cap
chime(262, [84, 88, 91, 96], .14, .13); whoosh(262, .10)  # honours banner
for f in range(312, 392, 3): key(f + random.randint(0, 1))
chime(395, [76, 83, 88])                                  # build passes
for i, f in enumerate((474, 490, 506, 522)): pop(f, 72 + i * 4)  # agents
chime(629, [72, 76, 79, 84, 88], .1, .15)                 # trophy
whoosh(783, .16); thud(801, .35); pop(808, 79); chime(812, [84, 91], .12, .10)  # Kage arrives

fade = int(SR * 1.2)
for i in range(fade): buf[-1 - i] *= i / fade
peak = max(abs(v) for v in buf)
g = .85 / peak
with wave.open("public/soundtrack.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(v * g * 32767)) for v in buf))
