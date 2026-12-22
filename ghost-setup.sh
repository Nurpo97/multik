#!/bin/bash
# ghost-editor скиллін дайындайды (Mac, Linux/облако). Қайта іске қосуға болады, барын қайта жүктемейді.
R="$(cd "$(dirname "$0")" && pwd)"; S="$R/.claude/skills/ghost-editor"; V="$HOME/.venvs/media"
# Скилл ішіндегі жолдар ~/.claude/skills/ghost-editor деп жазылған
mkdir -p "$HOME/.claude/skills"
[ -e "$HOME/.claude/skills/ghost-editor" ] || ln -sfn "$S" "$HOME/.claude/skills/ghost-editor"
command -v ffmpeg >/dev/null || { echo "ffmpeg жоқ (Mac: brew install ffmpeg, Linux: apt-get install -y ffmpeg)"; exit 1; }
if ! "$V/bin/python" -c "import cv2, PIL, whisper, google.genai" 2>/dev/null; then
  if command -v uv >/dev/null; then
    [ -x "$V/bin/python" ] || uv venv -q --seed "$V" -p python3 || exit 1
    P=(uv pip install -q --python "$V/bin/python")
  else
    [ -x "$V/bin/python" ] || python3 -m venv "$V" || exit 1
    P=("$V/bin/python" -m pip install -q)
  fi
  # Linux: бейнекартасыз (CPU) нұсқа, әйтпесе 5 ГБ артық жүктеледі
  if [ "$(uname)" = Linux ]; then "${P[@]}" torch --index-url https://download.pytorch.org/whl/cpu || exit 1; fi
  "${P[@]}" numpy opencv-python-headless pillow google-genai openai-whisper || exit 1
fi
export PATH="$V/bin:$PATH"
python3 "$S/scripts/library_restore.py" --music-only & a=$!
python3 "$S/scripts/library_restore.py" --sfx-only --licensed-only & b=$!
bash "$S/scripts/hf.sh" --version >/dev/null 2>&1 & c=$!
# Бет танитын модель: облакода GitHub-тан ашылмайды, OpenCV-дің ресми Hugging Face бетінен аламыз
F="$S/library/models/face_detection_yunet_2023mar.onnx"; H=8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4
sum() { python3 -c "import hashlib,sys;print(hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest())" "$1" 2>/dev/null; }
bad=0
if [ "$(sum "$F")" != $H ]; then
  curl -fsSL -o "$F.tmp" https://huggingface.co/opencv/face_detection_yunet/resolve/main/face_detection_yunet_2023mar.onnx
  if [ "$(sum "$F.tmp")" = $H ]; then mv "$F.tmp" "$F"; else rm -f "$F.tmp"; bad=1; fi
fi
wait $a || bad=1; wait $b || bad=1; wait $c || bad=1
[ $bad = 0 ] && echo "ghost-editor дайын" || { echo "Бір бөлігі жүктелмеді, қайта іске қосыңыз"; exit 1; }
