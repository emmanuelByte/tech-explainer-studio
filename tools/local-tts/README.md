# Local voice worker (Chatterbox)

The studio's narration voice. It runs on this machine only; no hosted TTS. Voice:
`voices/baseVoice.wav` (git-ignored; the file stem is the voice id). Use a recording
you own or may use: clean, one speaker, no music or reverb.

## One-time setup (5 to 15 minutes, installs PyTorch)

```bash
/opt/homebrew/bin/python3.11 -m venv tools/local-tts/.venv
tools/local-tts/.venv/bin/pip install -r tools/local-tts/requirements.txt
```

The first generation downloads about 2 GB of model weights into `.cache/` (git-ignored).

## Start it (leave the terminal open)

```bash
cd tools/local-tts && HF_HOME="$PWD/.cache" .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8123
```

Check: `curl -s http://127.0.0.1:8123/health` lists `baseVoice`. The device is picked
automatically (CUDA, then Apple MPS, then CPU); force one with `LOCAL_TTS_DEVICE=cpu`.

## Files

- `server.py`: the HTTP worker (`/health`, `/generate`, `/align`).
- `align.py`: wav2vec2 forced alignment, used to split a sentence take between beats.
- `transcribe.py`: rough transcription for checking takes (`npm run studio:hear <video> [beat ...]`).

How the studio uses it (one take per sentence, fades, loudness): `docs/PRODUCTION-GUIDE.md`, section 5.
