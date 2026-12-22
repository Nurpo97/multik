#!/bin/bash
# OpenMontage-ты ~/.multik/openmontage ішіне орнатады (Mac, Linux/облако). Қайта іске қосуға болады.
set -u
REV=4daa0566053be270ee6109dee0b0c940bcce7301   # тексерілген нұсқа
D="$HOME/.multik/openmontage"
[ -x "$HOME/.multik/node/bin/node" ] && export PATH="$HOME/.multik/node/bin:$PATH"
export GIT_LFS_SKIP_SMUDGE=1
[ "$(cat "$D/.multik-ready" 2>/dev/null)" = "$REV" ] && { echo "ДАЙЫН: $D"; exit 0; }
mkdir -p "$D" && cd "$D" || exit 1
[ -d .git ] || git init -q || exit 1
if [ "$(git rev-parse -q --verify HEAD)" != "$REV" ]; then
  git fetch -q --depth 1 https://github.com/OpenMontageInc/OpenMontage "$REV" && git checkout -q "$REV" || exit 1
fi
[ -x .venv/bin/python ] || python3 -m venv .venv || exit 1
# Python мен Node бөліктері бір-біріне тәуелсіз, қатар жүреді
( .venv/bin/python -m pip install -q -r requirements.txt && .venv/bin/python -m pip install -q piper-tts ) > .install-pip.log 2>&1 & P=$!
( cd remotion-composer && npm ci --no-audit --no-fund ) > .install-npm.log 2>&1 & N=$!
wait $P; p=$?; wait $N; n=$?
[ $p = 0 ] || { echo "Python бөлігі орнатылмады:"; tail -15 .install-pip.log; }
[ $n = 0 ] || { echo "Node бөлігі орнатылмады:"; tail -15 .install-npm.log; }
[ $p = 0 ] && [ $n = 0 ] || exit 1
[ -f .env ] || cp .env.example .env
echo "$REV" > .multik-ready
echo "ДАЙЫН: $D"
