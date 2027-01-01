cd "$(dirname "$0")/../.."; g(){ [ -s "дауыс/тұлғалар/$1.mp3" ] || node дауыс.mjs "$2" --дауыс дәулет --жылдамдық -8 --атауы "тұлғалар/$1" </dev/null 2>&1 | tail -1 | grep -v онлайн; }; export -f g
g s0 "Әр өңірден шыққан, қазақтың атақты тұлғалары! Сіздің өңіріңізден кім шықты екен?"
g s1 "Сіздің өңіріңізден тағы кім шықты? Пікірге жазыңыз! Тіркелуді ұмытпаңыз!"
node -e 'const j=JSON.parse(require("fs").readFileSync("мультик/тұлғалар/people.json"));for(const k in j)process.stdout.write(k+"\0"+j[k].n+", "+j[k].b.map(x=>x[2]).join(", ")+".\0")' | xargs -0 -n2 -P4 bash -c 'g "$0" "$1"'; true
