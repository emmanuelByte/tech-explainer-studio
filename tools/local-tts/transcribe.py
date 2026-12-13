"""Rough transcription of narration clips, to catch misread words.

Usage (from the repo root):  npm run studio:hear <video> [beat ...]
or directly:  tools/local-tts/.venv/bin/python -I tools/local-tts/transcribe.py a.wav b.wav

wav2vec2 prints capital letters without punctuation. Compare each line with the beat's
`say`: units, symbols, acronyms and names are the usual failures. It cannot judge tone.
"""
import sys, os, glob, torch, torchaudio

args = sys.argv[1:]
if len(args) >= 1 and not args[0].endswith('.wav'):
    folder = os.path.join('videos', args[0], 'audio')
    beats = args[1:]
    files = [os.path.join(folder, b + '.wav') for b in beats] if beats else sorted(glob.glob(os.path.join(folder, '*.wav')))
else:
    files = args
if not files:
    sys.exit('No clips found. Run studio:narrate first.')

bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
model = bundle.get_model().eval()
labels = bundle.get_labels()
for f in files:
    wave, rate = torchaudio.load(f)
    wave = torchaudio.functional.resample(wave.mean(0, keepdim=True), rate, bundle.sample_rate)
    with torch.inference_mode():
        emissions, _ = model(wave)
    ids = torch.unique_consecutive(emissions[0].argmax(-1)).tolist()
    text = ''.join(labels[i] for i in ids if i != 0).replace('|', ' ').strip()
    print(f"{os.path.basename(f)[:-4]:<16} {text}")
