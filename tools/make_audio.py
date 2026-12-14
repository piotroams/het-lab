# Maakt de opnames van Bliep met Piper (gratis, open source, stem 'pim', CC0).
#
# Nodig op de Mac (eenmalig): Piper en de stem in ~/het-lab-tools
#   python3 -m venv ~/het-lab-tools/piper-env
#   ~/het-lab-tools/piper-env/bin/pip install piper-tts
#   stem: nl_NL-pim-medium.onnx (+ .onnx.json) van huggingface.co/rhasspy/piper-voices
#         in ~/het-lab-tools/voices/
#
# Gebruik (in de projectmap):
#   node tools/collect-lines.mjs
#   ~/het-lab-tools/piper-env/bin/python tools/make_audio.py
#
# Alleen nieuwe of veranderde zinnen worden opnieuw gemaakt. Opnames die niet
# meer nodig zijn, worden weggehaald. Alles komt in audio/ met audio/manifest.json.
import hashlib, json, os, subprocess, sys, tempfile, wave, warnings
import numpy as np

warnings.filterwarnings('ignore')
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.environ.get('PIPER_HOME', os.path.expanduser('~/het-lab-tools'))
OUT = os.path.join(ROOT, 'audio')

VOICE = 'pim'
SPEED = 1.05        # pim praat van zichzelf iets snel
BLIEP = 1.22        # hoger en vrolijker: trager inspreken, sneller afspelen
WORD_SLOW = 1.1     # losse woorden en namen nog iets rustiger
BITRATE = 40000     # AAC, mono: helder genoeg voor spraak, klein bestand
TAG = f'{VOICE}|{SPEED}|{BLIEP}|{WORD_SLOW}|{BITRATE}'


def file_id(text):
    return hashlib.sha1(f'{TAG}|{text}'.encode()).hexdigest()[:12]


def pitch_up(samples, factor):
    n = int(len(samples) / factor)
    return np.interp(np.linspace(0, len(samples) - 1, n), np.arange(len(samples)), samples)


def render(voice, text, path):
    single = ' ' not in text.strip()
    cfg = SynthesisConfig(length_scale=SPEED * BLIEP * (WORD_SLOW if single else 1.0))
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, 'raw.wav')
        with wave.open(raw, 'wb') as w:
            voice.synthesize_wav(text, w, syn_config=cfg)
        with wave.open(raw) as w:
            params = w.getparams()
            data = np.frombuffer(w.readframes(params.nframes), dtype=np.int16).astype(np.float32)
        data = pitch_up(data, BLIEP)
        high = os.path.join(tmp, 'high.wav')
        with wave.open(high, 'wb') as w:
            w.setparams(params)
            w.writeframes(np.clip(data, -32768, 32767).astype(np.int16).tobytes())
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-c', '1', '-b', str(BITRATE),
                        high, path], check=True, capture_output=True)


def main():
    src = json.load(open(os.path.join(ROOT, 'tools', 'lines.json'), encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    voice = PiperVoice.load(os.path.join(TOOLS, 'voices', f'nl_NL-{VOICE}-medium.onnx'))

    manifest = {'voice': f'{VOICE}-bliep', 'lines': {}, 'names': {}}
    todo = [(l['text'], 'lines', l['key']) for l in src['lines']]
    todo += [(n, 'names', n.lower()) for n in src['names']]

    made = 0
    for i, (text, kind, key) in enumerate(todo):
        fid = file_id(text)
        manifest[kind][key] = fid
        path = os.path.join(OUT, f'{fid}.m4a')
        if not os.path.exists(path):
            render(voice, text, path)
            made += 1
            if made % 50 == 0:
                print(f'  {made} nieuw ({i + 1}/{len(todo)})', flush=True)

    used = set(manifest['lines'].values()) | set(manifest['names'].values())
    removed = 0
    for f in os.listdir(OUT):
        if f.endswith('.m4a') and f[:-4] not in used:
            os.remove(os.path.join(OUT, f))
            removed += 1

    with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'{made} nieuw, {removed} weg, {len(used)} opnames, {size / 1e6:.1f} MB in audio/')


if __name__ == '__main__':
    sys.exit(main())
