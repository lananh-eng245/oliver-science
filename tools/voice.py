"""Tạo giọng đọc (bé trai, tiếng Anh Mỹ, giọng tổng hợp) cho mọi câu trong say.json.
  python voice.py make <thư mục wav> [phần] [số phần]   đọc từng câu, nghe lại bằng whisper, chọn bản rõ nhất
  python voice.py again <thư mục wav> 0 1 "câu" ...      đọc lại những câu nghe chưa rõ
  python voice.py pack <thư mục wav>                    gộp thành ../voice/*.mp3 và ../voice.js
Cần: pip install kokoro-onnx soundfile sherpa-onnx scipy, ffmpeg, và trong thư mục KOKORO: k.onnx (kokoro-v1.0), voices.bin,
sherpa-onnx-whisper-base.en/ . Câu đã có file wav thì bỏ qua, nên sửa nội dung xong chỉ cần chạy lại collect.js, make, pack."""
import sys, os, json, re, hashlib, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = Path(__file__).parent; DIR = Path(os.environ.get('KOKORO', '.')); SR = 24000
SHIFT = 1.22          # nâng cả cao độ lẫn âm sắc lên tầm giọng trẻ khoảng 8 tuổi
key = lambda t: re.sub(r'[^a-z0-9]+', ' ', t.lower()).strip()
name = lambda t: hashlib.md5(key(t).encode()).hexdigest()[:12] + '.wav'

# Kokoro học theo bộ ký hiệu của misaki, khác espeak ở nguyên âm đôi (không đổi thì "boy" nghe thành "bye")
MISAKI = [('eɪ', 'A'), ('aɪ', 'I'), ('oʊ', 'O'), ('aʊ', 'W'), ('ɔɪ', 'Y'), ('tʃ', 'ʧ'), ('dʒ', 'ʤ'), ('ɜːɹ', 'ɜɹ'), ('ɜː', 'ɜɹ'), ('ɚ', 'əɹ'), ('ɐ', 'ə'), ('ᵻ', 'ɪ'), ('ː', '')]

def tempo(a, r):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={r:.3f}', '-f', 'f32le', '-'], input=a.astype('float32').tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, 'float32')

def segments(a, gap=.16):
    h = 240; on = [np.abs(a[i:i + h]).max() > .03 for i in range(0, len(a), h)]; out = []; s = None; last = 0
    for i, x in enumerate(on):
        if x: s = i if s is None else s; last = i
        elif s is not None and (i - last) * .01 > gap: out.append((s * h, last * h + h)); s = None
    if s is not None: out.append((s * h, last * h + h))
    return out

def make(out, part, parts, again=None):
    """again: danh sách câu nghe chưa rõ, thử thêm nhiều cách đọc rồi lấy bản rõ nhất"""
    import onnxruntime as ort, sherpa_onnx
    from kokoro_onnx import Kokoro
    o = ort.SessionOptions(); o.intra_op_num_threads = 1
    k = Kokoro.from_session(ort.InferenceSession(str(DIR / 'k.onnx'), o, providers=['CPUExecutionProvider']), str(DIR / 'voices.bin'))
    V = [k.get_voice_style('am_puck') * .15 + k.get_voice_style('af_heart') * .85, k.get_voice_style('af_heart')]; voice = V[0]
    w = DIR / 'sherpa-onnx-whisper-base.en'
    asr = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(w / 'base.en-encoder.int8.onnx'), decoder=str(w / 'base.en-decoder.int8.onnx'), tokens=str(w / 'base.en-tokens.txt'), num_threads=1, language='en')
    pad = np.zeros(SR // 2, 'float32'); out.mkdir(exist_ok=True, parents=True)
    def read(t, speed):
        p = k.tokenizer.phonemize(t, 'en-us')
        for a, b in MISAKI: p = p.replace(a, b)
        return k.create(p, voice=voice, speed=speed, is_phonemes=True)[0]
    def hear(a):
        s = asr.create_stream(); s.accept_waveform(16000, resample_poly(np.concatenate([pad, a, pad]), 2, 3).astype('float32')); asr.decode_stream(s); return key(s.result.text)
    def child(a, rate):
        a = resample_poly(a, 100, round(SHIFT * 100)).astype('float32')
        i = np.flatnonzero(np.abs(a) > .012); a = a[max(0, i[0] - 900):i[-1] + 2200]
        a = tempo(a, rate); f = min(200, len(a) // 4); a = a.copy(); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        return a / np.abs(a).max() * .89
    def say(t, how):
        long = len(t.split()) > 3
        if how == 'car':
            a = read(f'Listen to this word. {t}. Good.', .9); s = segments(a)
            if len(s) != 3: return None
            return child(a[max(0, s[1][0] - 700):s[1][1] + 1200], .74)
        txt = t if re.search(r'[.!?]$', t) else t + '.'
        return child(read(txt, how), (.84 if long else .74) / how)
    for t in (again or json.load(open(HERE / 'say.json')))[part::parts]:
        f = out / name(t)
        if f.exists() and not again: continue
        best = None; short = len(t.split()) <= 3
        for how in [(n, h) for n in (0, 1) for h in ('car', 1.0, 1.15, .9, 1.3, .8)] if again else [1.0, 'car', .9] if short else [.9, 1.0, .8]:
            if again: voice = V[how[0]]; how = how[1]
            a = say(t, how)
            if a is None: continue
            h = hear(a); d = dist(h.replace(' ', ''), spell(key(t)).replace(' ', ''))
            if best is None or d < best[0]: best = (d, a, h, how)
            if d == 0: break
        sf.write(f, best[1], SR); print(f'{best[0]}\t{best[3]}\t{t}\t{best[2]}', flush=True)

NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
def spell(t): return ' '.join(NUM[int(x)] if x.isdigit() and int(x) <= 20 else x for x in t.split())
def dist(a, b):
    a = ''.join(spell(a).split()); r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, r[0] = r[0], i
        for j, y in enumerate(b, 1): p, r[j] = r[j], min(r[j] + 1, r[j - 1] + 1, p + (x != y))
    return r[-1]

def pack(wav, size=260000):
    out = HERE.parent / 'voice'; out.mkdir(exist_ok=True); [f.unlink() for f in out.glob('*.mp3')]
    idx = {}; n = 0; buf = b''
    for t in json.load(open(HERE / 'say.json')):
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav / name(t)), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
        if buf and len(buf) + len(b) > size: (out / f'{n}.mp3').write_bytes(buf); n += 1; buf = b''
        idx[key(t)] = [n, len(buf), len(b)]; buf += b
    (out / f'{n}.mp3').write_bytes(buf)
    v = hashlib.md5(b''.join((out / f'{i}.mp3').read_bytes() for i in range(n + 1))).hexdigest()[:6]   # tên file đổi theo bản, để máy không lấy nhầm file cũ
    for i in range(n + 1): (out / f'{i}.mp3').rename(out / f'{v}-{i}.mp3')
    (HERE.parent / 'voice.js').write_text(f'window.VOICE_V = "{v}";\n/* Do tools/voice.py tạo ra: câu -> [số file trong voice/, vị trí, độ dài] */\nwindow.VOICE = {{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in idx.items()) + '\n};\n')
    print(len(idx), 'câu,', n + 1, 'file,', sum(f.stat().st_size for f in out.glob('*.mp3')) // 1024, 'KB')

if __name__ == '__main__':
    d = Path(sys.argv[2])
    if sys.argv[1] == 'again': make(d, int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]); sys.exit()
    make(d, *(map(int, sys.argv[3:5]) if len(sys.argv) > 3 else (0, 1))) if sys.argv[1] == 'make' else pack(d)
