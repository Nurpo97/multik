# әр облысты бөлек дауысқа айналдырады
cd "$(dirname "$0")/../.."; mkdir -p дауыс/брендтер_v2; cp -n дауыс/брендтер/s0.* дауыс/брендтер/s1.* дауыс/брендтер_v2/
node -e 'const j=JSON.parse(require("fs").readFileSync("мультик/брендтер_v2/brands.json"));for(const k in j)console.log(k+"\t"+j[k].n+", "+j[k].b.map(x=>x[2]).join(", ")+".")' | while IFS=$'\t' read -r i t; do [ -s "дауыс/брендтер_v2/$i.mp3" ] || node дауыс.mjs "$t" --дауыс дәулет --жылдамдық -8 --атауы "брендтер_v2/$i" </dev/null 2>&1 | tail -1 | grep -v онлайн; done
