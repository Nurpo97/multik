# әр жолды бөлек дауысқа айналдырады
cd "$(dirname "$0")/../.."; mkdir -p дауыс/брендтер
node -e 'for(const [i,t] of JSON.parse(require("fs").readFileSync("мультик/брендтер/мәтін.json")))console.log(i+"\t"+t)' | while IFS=$'\t' read -r i t; do [ -s "дауыс/брендтер/$i.mp3" ] || node дауыс.mjs "$t" --дауыс дәулет --жылдамдық -8 --атауы "брендтер/$i" </dev/null 2>&1 | tail -2; done
