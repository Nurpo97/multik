---
name: openmontage
description: OpenMontage видео студиясы: түсіндірме ролик, кинолық видео, дайын видеоны монтаждау, ұзын видеодан қысқа клиптер кесу, субтитр, дубляж, референс видеоға ұқсату. Пайдаланушы «OpenMontage», «монтаж», «видеоны кес», «клип жаса», «осындай видео жаса» десе қолдан. Кодпен салынған қарапайым мультикке `multik` скиллін қолдан.
---
# OpenMontage
Дереккөз: https://github.com/OpenMontageInc/OpenMontage (AGPL-3.0). Өзі репода жатпайды, `~/.multik/openmontage` ішіне орнатылады.

## Бастау
1. `bash .claude/skills/openmontage/install.sh` (орнатулы болса, бірден бітеді; облакода әр жаңа сессияда керек, жарты минуттай).
2. Әр командада:
   `cd ~/.multik/openmontage && export PATH="$PWD/.venv/bin:$HOME/.multik/node/bin:$PATH"`
   PATH-сыз Piper дауысы көрінбейді.
3. `~/.multik/openmontage/AGENT_GUIDE.md` оқы да, видео жасау тәртібін содан ал: `pipeline_defs/` → `skills/pipelines/` → `.agents/skills/`.

## Осы жобадағы айырмашылық
- Пайдаланушы код білмейді: қысқа, қарапайым сөзбен, оның тілінде жаз. Ұзақ техникалық мәзір көрсетпе.
- Reels үшін 9:16 (1080×1920) таңда, ал OpenMontage үлгілері әдетте 16:9.
- Қазақша дауыс: осы жобаның `дауыс.mjs` скрипті (`multik` скиллін қара).
- Облакода Remotion браузері: `find /opt/pw-browsers -type f -name chrome-headless-shell`. Жолын `video_compose`-қа `remotion_browser_executable` етіп, не CLI-ге `--browser-executable=` етіп бер.
- Облакода `backlot open` керек емес: тақтаны пайдаланушы көре алмайды.
- ИИ сурет, видео, музыка сервистері кілт сұрайды және көбі ақылы. Кілтсіз қолда бары: Remotion, HyperFrames, ffmpeg, SVG кейіпкер, three.js, субтитр, Piper. Ақылы сервисті бағасын айтып, рұқсат алмай іске қоспа. Кілтті чатқа жаздырма.
- Дайын видеоны `~/.multik/openmontage/projects/<аты>/renders/` ішінен осы репоның `дайын/` папкасына көшір, сосын CLAUDE.md бойынша тапсыр.
- Remotion-да қаріпті модуль деңгейінде `delayRender`-мен күтпе (видео қылғанда тұрып қалады): компонент ішінде, `useEffect`-те жүкте. Үлгі: `мультик/қымыз-openmontage/`.
