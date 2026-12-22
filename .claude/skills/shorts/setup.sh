#!/usr/bin/env bash
# Dependencies for the shorts skill. Safe to run again: finishes at once when all is in place.
# Differs from upstream: no PyTorch (only used to detect CUDA), and mediapipe is pinned to
# 0.10.21, the last line with mp.solutions, which needs Python 3.9-3.12 and numpy<2. av is held
# back because faster-whisper passes an argument that newer av releases dropped.
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV="$HOME/.shorts-skill"
PY="$VENV/bin/python"

works() { "$PY" -c 'import faster_whisper, cv2, av, mediapipe as mp; mp.solutions.face_detection; assert int(av.__version__.split(".")[0]) < 19' >/dev/null 2>&1; }

if ! works; then
    if ! command -v uv >/dev/null; then
        python3 -m pip install --user --quiet uv
        export PATH="$(python3 -m site --user-base)/bin:$PATH"
    fi
    uv venv --quiet --clear --python 3.12 "$VENV"
    uv pip install --quiet --python "$PY" -r "$DIR/requirements.txt"
    works || { echo "Python packages do not load"; exit 1; }
fi

if [ ! -d "$DIR/remotion/node_modules/remotion" ]; then
    (cd "$DIR/remotion" && npm ci --no-audit --no-fund --silent)
fi

for c in ffmpeg ffprobe jq bc; do
    command -v "$c" >/dev/null || { echo "Missing: $c"; exit 1; }
done
echo "shorts: ready"
