import React from "react";
import { AbsoluteFill, Audio, Easing, Img, cancelRender, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { T } from "./timing";
import { FONT } from "./font";

let fontP: Promise<void> | null = null;
const loadFont = () => (fontP ??= new FontFace("Mont", `url(${FONT})`).load().then((f) => { (document.fonts as any).add(f); }));

const C = { brick: "#B5402A", deep: "#7E2417", cream: "#FBF1DC", gold: "#F2B33D", night: "#1B2A4A", steppe: "#7FA650", leather: "#7A4426", dark: "#2B1A14", milk: "#FFFDF6" };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic), back = Easing.out(Easing.back(1.7)), out = Easing.out(Easing.cubic);
const pr = (t: number, a: number, d: number, e: (x: number) => number = io) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: e });
const S = (id: number) => T.scenes.find((s) => s.id === id)!;
const wt = (id: number, i: number) => S(id).words[i].t;
const blink = (t: number, off = 0) => { const k = (t + off) % 3.1; return k < 0.16 ? Math.max(0.08, Math.abs(k - 0.08) / 0.08) : 1; };
const sin = Math.sin;

const Eye: React.FC<{ x: number; y: number; r: number; t: number; off?: number; lx?: number; ly?: number; open?: number }> = ({ x, y, r, t, off = 0, lx = 0, ly = 0, open = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${Math.max(0.04, blink(t, off) * open)})`}>
    <circle r={r} fill="#fff" /><circle cx={lx * r * 0.4} cy={ly * r * 0.4} r={r * 0.55} fill={C.dark} /><circle cx={lx * r * 0.4 - r * 0.17} cy={ly * r * 0.4 - r * 0.2} r={r * 0.17} fill="#fff" />
  </g>
);

/* ---------- тірі кесе ---------- */
const Bowl: React.FC<{ t: number; wake: number; lx?: number; brow?: number; mouth?: number }> = ({ t, wake, lx = 0, brow = 0, mouth = 0.4 }) => (
  <g>
    <ellipse cx={0} cy={395} rx={250} ry={34} fill="rgba(0,0,0,.28)" />
    <path d="M-120 340 L120 340 L145 392 L-145 392 Z" fill="#8E4B22" />
    <path d="M-390 0 C-380 215 -210 355 0 355 C210 355 380 215 390 0 Z" fill="#C4763A" />
    <path d="M-390 0 C-380 215 -210 355 0 355 C-150 330 -290 210 -300 40 Z" fill="#DB9250" opacity={0.8} />
    <path d="M250 60 C235 200 130 300 20 340 C200 335 350 210 375 50 Z" fill="#8E4B22" opacity={0.45} />
    {[-330, -264, -198, -132, -66, 0, 66, 132, 198, 264, 330].map((x) => (
      <path key={x} d={`M${x} ${112 - Math.abs(x) * 0.13} q -20 -22 0 -40 q 20 18 0 40`} fill={C.gold} opacity={0.95} />
    ))}
    <ellipse rx={390} ry={98} fill="#8E4B22" /><ellipse rx={362} ry={82} fill="#5B2E15" />
    <ellipse cy={9} rx={350} ry={72} fill={C.milk} />
    {[0, 1, 2].map((k) => { const q = ((t * 0.55 + k / 3) % 1); return <ellipse key={k} cx={40} cy={9} rx={330 * q} ry={67 * q} fill="none" stroke="#E6D9BC" strokeWidth={5 * (1 - q)} />; })}
    <g transform={`translate(0 ${190})`}>
      <Eye x={-95} y={0} r={46} t={t} lx={lx} open={wake} /><Eye x={95} y={0} r={46} t={t} lx={lx} open={wake} />
      <path d={`M-150 ${-66 - brow * 6} Q-95 ${-92 - brow * 6} -45 -66`} stroke={C.dark} strokeWidth={14} fill="none" strokeLinecap="round" opacity={wake} />
      <path d={`M45 ${-66 - brow * 26} Q95 ${-92 - brow * 44} 150 ${-66 - brow * 26}`} stroke={C.dark} strokeWidth={14} fill="none" strokeLinecap="round" opacity={wake} />
      <path d={`M-52 62 Q0 ${70 + 50 * mouth} 52 62 Q0 ${62 + 14 * mouth} -52 62 Z`} fill={C.dark} stroke={C.dark} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={-165} cy={48} r={26} fill="#E8653F" opacity={0.55 * wake} /><circle cx={165} cy={48} r={26} fill="#E8653F" opacity={0.55 * wake} />
    </g>
  </g>
);
const Bubbles: React.FC<{ t: number; n: number; x: number; w: number; y0: number; rise: number; seed: string; col?: string }> = ({ t, n, x, w, y0, rise, seed, col = "#fff" }) => (
  <g>{Array.from({ length: n }).map((_, i) => {
    const sp = 0.35 + random(seed + i) * 0.4, q = (t * sp + random(seed + "p" + i)) % 1, r = 9 + random(seed + "r" + i) * 24;
    const cx = x + (random(seed + "x" + i) - 0.5) * w + sin(t * 3 + i) * 14, cy = y0 - rise * q, pop = interpolate(q, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
    return <g key={i} opacity={pop}><circle cx={cx} cy={cy} r={r * (0.7 + q * 0.5)} fill={col} fillOpacity={0.28} stroke={col} strokeWidth={4} /><circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.2} fill={col} /></g>;
  })}</g>
);
const Rays: React.FC<{ t: number; a: string; b: string; cy: number }> = ({ t, a, b, cy }) => (
  <g><rect width={1080} height={1920} fill={a} /><g transform={`translate(540 ${cy}) rotate(${t * 5})`}>
    {Array.from({ length: 16 }).map((_, i) => <path key={i} d="M0 0 L-150 -1700 L150 -1700 Z" fill={b} opacity={0.5} transform={`rotate(${i * 22.5})`} />)}</g></g>
);

const S1: React.FC<{ t: number }> = ({ t }) => {
  const w = pr(t, 0.62, 0.3, back), ask = pr(t, 1.8, 0.35, back), sq = sin(Math.min(1, Math.max(0, (t - 0.62) / 0.55)) * Math.PI) * 0.12;
  const z = 1 + t * 0.03;
  return <g><Rays t={t} a={C.brick} b={C.deep} cy={900} />
    <g transform={`translate(540 ${880 + sin(t * 2.4) * 8}) scale(${1.02 * z * (1 - sq * 0.6)} ${1.02 * z * (1 + sq)}) rotate(${sin(t * 2) * 1.5 + ask * -5})`}>
      <Bowl t={t} wake={w} lx={interpolate(t, [0.9, 1.2, 1.5, 1.8], [0, -1, 1, 0], cl)} brow={ask} mouth={0.2 + w * 0.8 - ask * 0.5} />
    </g>
    <Bubbles t={t + 2} n={Math.round(6 + w * 12)} x={540} w={560} y0={860} rise={480} seed="s1" col={C.cream} /></g>;
};

/* ---------- бие мен құлын ---------- */
const Horse: React.FC<{ t: number; c: string; d: string; m: string; leg?: number; off?: number }> = ({ t, c, d, m, leg = 1, off = 0 }) => {
  const Leg = (x: number, col: string, r: number) => <g transform={`translate(${x} 285) rotate(${r}) scale(1 ${leg})`}><path d="M-25 -20 C-26 60 -15 90 -13 180 L13 180 C14 90 24 60 26 -20 Z" fill={col} /><path d="M-15 172 L15 172 L20 198 L-17 198 Z" fill={C.dark} /></g>;
  const nod = sin(t * 2 + off) * 2.5;
  return <g>
    <path d={`M128 200 C70 210 ${60 + sin(t * 3 + off) * 16} 300 ${74 + sin(t * 3 + off) * 30} 400 C${100 + sin(t * 3 + off) * 16} 340 122 300 142 240 Z`} fill={m} />
    {Leg(188, d, 3)}{Leg(338, d, -3)}
    <path d="M128 200 C160 168 250 196 330 184 C400 190 425 240 405 290 C385 325 340 322 290 318 C240 330 190 322 160 304 C112 290 98 232 128 200 Z" fill={c} />
    {Leg(150, c, -2)}{Leg(382, c, 2)}
    <g transform={`rotate(${nod} 370 220)`}>
      <path d="M318 188 C362 168 402 112 432 58 L436 26 L456 50 C488 62 520 104 546 142 C556 162 540 182 518 174 C494 170 476 150 462 146 C452 190 436 236 410 276 C380 290 330 240 318 188 Z" fill={c} />
      <path d="M306 190 C346 160 392 100 428 42 C440 40 452 52 462 72 C440 66 436 90 424 112 C400 150 372 190 330 214 Z" fill={m} />
      <path d="M518 128 C530 124 542 140 547 152 C548 168 538 178 520 173 C508 165 508 140 518 128 Z" fill={d} />
      <circle cx={532} cy={150} r={4} fill={C.dark} /><Eye x={474} y={96} r={11} t={t} off={off} lx={0.4} />
    </g></g>;
};
const Yurt: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <path d="M-200 0 L-200 -130 C-170 -210 -70 -262 0 -266 C70 -262 170 -210 200 -130 L200 0 Z" fill={C.cream} />
  <path d="M60 0 L200 0 L200 -130 C185 -180 130 -225 80 -245 C120 -160 110 -80 60 0 Z" fill="#E4D2AE" />
  <rect x={-202} y={-140} width={404} height={34} fill={C.brick} />{Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${-190 + i * 42} -110 l19 -26 l19 26 Z`} fill={C.gold} />)}
  <path d="M-44 -258 Q0 -296 44 -258 Z" fill={C.brick} /><path d="M-48 0 L-48 -118 L48 -118 L48 0 Z" fill={C.brick} /><path d="M-34 0 L-34 -104 L34 -104 L34 0 Z" fill={C.deep} /><path d="M0 -92 l22 34 l-22 34 l-22 -34 Z" fill={C.gold} />
</g>;
const S2: React.FC<{ t: number }> = ({ t }) => { const p = t * 26; return <g>
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FC0CE" /><stop offset=".62" stopColor="#FCE6B0" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#sky)" /><circle cx={300} cy={620 - t * 24} r={120} fill={C.gold} /><circle cx={300} cy={620 - t * 24} r={175} fill={C.gold} opacity={0.25} />
  <path transform={`translate(${-p * 0.3} 0)`} d="M-50 1000 L160 700 L290 830 L480 610 L690 850 L830 720 L1250 1000 Z" fill="#8FA3BF" /><path transform={`translate(${-p * 0.3} 0)`} d="M480 610 L408 694 L452 720 L486 690 L530 728 L566 708 Z M160 700 L112 768 L160 756 L204 746 Z" fill="#fff" />
  <path transform={`translate(${-p * 0.7} 0)`} d="M-50 990 Q300 880 640 970 T1300 930 V1920 H-50 Z" fill="#A9C26A" /><g transform={`translate(${815 - p * 0.7} 985)`}><Yurt s={0.62} /></g>
  <path d="M-50 1210 Q400 1110 1130 1200 V1920 H-50 Z" fill={C.steppe} />
  <g transform={`translate(${150 - p * 0.9} 740) scale(1.32)`}><ellipse cx={270} cy={482} rx={210} ry={18} fill="rgba(0,0,0,.2)" /><Horse t={t} c="#A85A2C" d="#7E3F1C" m={C.dark} /></g>
  <g transform={`translate(${35 + p * 0.5} ${1025 - Math.abs(sin(t * 6)) * 14}) scale(.72)`}><Horse t={t} c="#D08A4C" d="#A96734" m="#5B2E15" leg={1.12} off={1.4} /></g>
  {Array.from({ length: 46 }).map((_, i) => { const x = random("g" + i) * 1140 - 30, y = 1300 + random("gy" + i) * 560, k = sin(t * 2.4 + x * 0.01) * 9; return <path key={i} d={`M${x} ${y} q${k - 8} -30 ${k - 14} -48 M${x} ${y} q${k} -36 ${k} -62 M${x} ${y} q${k + 8} -30 ${k + 14} -46`} stroke={i % 3 ? "#5F8638" : "#93BA5C"} strokeWidth={7} fill="none" strokeLinecap="round" />; })}
</g>; };

/* ---------- саба пісу ---------- */
const S3: React.FC<{ t: number }> = ({ t }) => {
  const st = (1 - Math.cos(t * 6.6)) / 2, dy = st * 120, b = st * 7;
  const hx = 665, hy = 590 + dy;
  return <g><rect width={1080} height={1920} fill="#5E2A1B" />
    <g stroke="#9A5630" strokeWidth={17} opacity={0.75}>{Array.from({ length: 22 }).map((_, i) => <g key={i}><path d={`M${-700 + i * 110} 1240 L${-60 + i * 110} 400`} /><path d={`M${-60 + i * 110} 1240 L${-700 + i * 110} 400`} /></g>)}</g>
    <rect y={330} width={1080} height={92} fill={C.brick} />{Array.from({ length: 13 }).map((_, i) => <path key={i} d={`M${i * 90 - 15} 414 l45 -70 l45 70 Z`} fill={C.gold} />)}
    <rect width={1080} height={330} fill="#3F1A10" /><path d="M560 0 L300 1240 L1040 1240 L720 0 Z" fill={C.gold} opacity={0.13} />
    <rect y={1235} width={1080} height={700} fill={C.deep} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 200 - 20} 1420 q55 -90 110 0 q-55 90 -110 0 M${i * 200 + 35} 1370 v100`} fill="none" stroke={C.gold} strokeWidth={13} opacity={0.75} />)}
    {/* піспек */}<rect x={hx - 12} y={400 + dy} width={24} height={560} rx={12} fill="#E3B071" /><circle cx={hx} cy={400 + dy} r={27} fill={C.gold} />
    {/* саба */}
    <ellipse cx={hx} cy={1272} rx={330} ry={36} fill="rgba(0,0,0,.35)" />
    <path d={`M${hx - 62} 740 C${hx - 74} 860 ${hx - 285 - b} 960 ${hx - 292 - b} 1170 Q${hx - 290} 1268 ${hx - 200} 1268 L${hx + 200} 1268 Q${hx + 290} 1268 ${hx + 292 + b} 1170 C${hx + 285 + b} 960 ${hx + 74} 860 ${hx + 62} 740 Z`} fill="#9A5B32" />
    <path d={`M${hx + 62} 740 C${hx + 74} 860 ${hx + 285 + b} 960 ${hx + 292 + b} 1170 Q${hx + 290} 1268 ${hx + 200} 1268 L${hx + 60} 1268 C${hx + 200} 1130 ${hx + 100} 900 ${hx + 20} 740 Z`} fill="#6F3C1D" opacity={0.6} />
    <path d={`M${hx - 150} 1120 c-10 -80 70 -120 110 -60 c30 50 -40 80 -50 40 M${hx + 150} 1120 c10 -80 -70 -120 -110 -60 c-30 50 40 80 50 40 M${hx} 1190 v-160`} fill="none" stroke={C.gold} strokeWidth={15} strokeLinecap="round" />
    <ellipse cx={hx} cy={742} rx={70} ry={20} fill="#3F1A10" /><rect x={hx - 12} y={600 + dy} width={24} height={142 - dy > 0 ? 142 - dy : 0} fill="#E3B071" />
    <rect x={hx - 74} y={752} width={148} height={24} rx={12} fill={C.gold} />
    {[0, 1, 2, 3, 4].map((i) => { const q = (t * 1.05 + i * 0.2) % 1; return <circle key={i} cx={hx + (i - 2) * 46 * (0.6 + q)} cy={735 - 150 * q + 210 * q * q} r={12 - q * 5} fill={C.milk} opacity={1 - q} />; })}
    {/* апа */}
    <g transform={`translate(0 ${dy * 0.16})`}>
      <path d="M90 1300 C90 1050 130 850 250 815 C380 850 420 1050 415 1300 Z" fill="#2E6F77" /><path d="M250 815 L225 1300 L285 1300 Z" fill={C.gold} opacity={0.9} />
      <path d="M118 790 C110 610 180 500 262 500 C350 500 402 610 396 760 C410 880 340 960 262 968 C180 960 112 890 118 790 Z" fill={C.cream} />
      <path d="M148 560 C170 440 350 440 374 560 C330 520 200 520 148 560 Z" fill="#fff" /><path d="M160 545 Q262 490 364 545" stroke={C.brick} strokeWidth={13} fill="none" />
      <ellipse cx={272} cy={665} rx={92} ry={108} fill="#EDB98A" /><Eye x={248} y={650} r={15} t={t} lx={0.9} ly={st - 0.4} /><Eye x={318} y={650} r={15} t={t} lx={0.9} ly={st - 0.4} />
      <path d="M228 622 q18 -13 38 -3 M302 619 q18 -10 36 3" stroke={C.dark} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M285 668 q14 18 -3 22" stroke="#C98558" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M252 716 Q286 748 318 714" stroke={C.deep} strokeWidth={9} fill="none" strokeLinecap="round" /><circle cx={222} cy={700} r={19} fill="#E8653F" opacity={0.45} /><circle cx={345} cy={697} r={16} fill="#E8653F" opacity={0.45} />
    </g>
    {[[0, 890], [48, 940]].map(([o, sy], i) => { const ty = hy + 20 + o * 1.3, s0 = sy + dy * 0.16; return <g key={i}><path d={`M${350 - o} ${s0} Q${510} ${Math.max(s0, ty) + 130} ${hx - 8} ${ty}`} stroke={i ? "#2E6F77" : "#245860"} strokeWidth={62} fill="none" strokeLinecap="round" /><circle cx={hx} cy={ty} r={36} fill="#EDB98A" /></g>; })}
  </g>;
};

/* ---------- микроәлем ---------- */
const Micro: React.FC<{ x: number; y: number; t: number; i: number; kind: "b" | "y"; sc?: number }> = ({ x, y, t, i, kind, sc = 1 }) => {
  const ch = Math.abs(sin(t * 9 + i));
  return <g transform={`translate(${x + sin(t * 1.7 + i) * 18} ${y + sin(t * 2.3 + i * 2) * 16}) rotate(${sin(t * 2 + i) * 9}) scale(${sc})`}>
    {kind === "b" ? <><rect x={-120} y={-55} width={240} height={110} rx={55} fill="#E0523A" /><rect x={-98} y={-42} width={150} height={24} rx={12} fill="#fff" opacity={0.25} />{[-80, -40, 0, 40, 80].map((q) => <path key={q} d={`M${q} 53 q${sin(t * 12 + q) * 12} 20 ${sin(t * 12 + q) * 9} 38`} stroke="#E0523A" strokeWidth={9} strokeLinecap="round" fill="none" />)}</>
      : <><circle cx={78} cy={-72} r={46 + sin(t * 2 + i) * 4} fill="#D9962A" /><circle r={98} fill={C.gold} /><ellipse cx={-34} cy={-46} rx={34} ry={20} fill="#fff" opacity={0.35} /></>}
    <Eye x={-34} y={-10} r={21} t={t} off={i} lx={0.2} /><Eye x={28} y={-10} r={21} t={t} off={i} lx={0.2} /><ellipse cx={-3} cy={28} rx={20} ry={4 + 15 * ch} fill={C.dark} /></g>;
};
const S4a: React.FC<{ t: number }> = ({ t }) => {
  const zoom = 1.5 - 0.5 * pr(t, 0, 0.9, out), eat = pr(t, 1.7, 1.5), bub = pr(t, 2.3, 0.7), gs = pr(t, 1.45, 0.4, back);
  return <g><radialGradient id="mic"><stop offset="0" stopColor="#2F8C92" /><stop offset="1" stopColor="#0F3A48" /></radialGradient><rect width={1080} height={1920} fill="url(#mic)" />
    {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={random("d" + i) * 1080} cy={(random("dy" + i) * 1920 - t * 30 + 1920) % 1920} r={16 + random("dr" + i) * 60} fill="#fff" opacity={0.06} />)}
    <g transform={`translate(540 900) scale(${zoom}) translate(-540 -900)`}>
      {[[300, 640], [640, 560], [770, 930], [330, 1060], [560, 1190]].map(([x, y], i) => { const k = 1 - eat * 0.78; return <g key={i} transform={`translate(${x + 60 + sin(t + i) * 10} ${y + 60 + sin(t * 1.4 + i) * 10}) rotate(${i * 25 + t * 12}) scale(${gs * k})`}><path d="M0 -66 L57 -33 L57 33 L0 66 L-57 33 L-57 -33 Z" fill="#fff" /><path d="M0 -66 L57 -33 L0 0 L-57 -33 Z" fill="#fff" /><path d="M57 -33 L57 33 L0 66 L0 0 Z" fill="#CFE4E4" /><path d="M-57 -33 L0 0 L0 66 L-57 33 Z" fill="#E8F3F0" /></g>; })}
      <Micro x={260} y={620} t={t} i={0} kind="b" /><Micro x={720} y={1080} t={t} i={3} kind="b" /><Micro x={330} y={1240} t={t} i={5} kind="b" sc={0.85} />
      <Micro x={600} y={500} t={t} i={1} kind="y" sc={pr(t, 1.1, 0.4, back)} /><Micro x={270} y={960} t={t} i={2} kind="y" sc={pr(t, 1.25, 0.4, back) * 1.1} /><Micro x={800} y={800} t={t} i={4} kind="y" sc={pr(t, 1.4, 0.4, back) * 0.85} />
    </g><g opacity={bub}><Bubbles t={t} n={34} x={540} w={960} y0={1450} rise={1250} seed="m" /></g></g>;
};
const S4b: React.FC<{ t: number }> = ({ t }) => {
  const op = pr(t, 0, 0.35, back), q = sin(t * 38) * 5 * pr(t, 0.45, 0.3);
  return <g><rect width={1080} height={1920} fill="#F0B989" /><g transform="translate(540 860)">
    <circle cx={-400} cy={-10} r={120} fill="#E8653F" opacity={0.35} /><circle cx={400} cy={-10} r={120} fill="#E8653F" opacity={0.35} />
    <path d="M-120 -440 Q0 -360 120 -440" stroke="#CF8F5E" strokeWidth={24} fill="none" strokeLinecap="round" />
    <g transform={`scale(1 ${0.15 + 0.85 * op})`}><path d="M-400 -190 C-240 -310 240 -310 400 -190 C440 160 260 480 0 480 C-260 480 -440 160 -400 -190 Z" fill="#8F1F22" stroke="#D65A4A" strokeWidth={46} />
      <path d="M-330 -196 C-200 -268 200 -268 330 -196 L300 -120 Q0 -170 -300 -120 Z" fill="#fff" />
      <path d={`M-255 ${160 + q} C-240 -30 -60 -20 0 ${30 + q} C60 -20 240 -30 255 ${160 - q} C250 370 130 440 0 440 C-130 440 -250 370 -255 ${160 + q} Z`} fill="#F2787C" /><path d={`M0 ${60 + q} V350`} stroke="#D3565E" strokeWidth={14} strokeLinecap="round" />
    </g></g>
    {Array.from({ length: 18 }).map((_, i) => { const k = (t * 1.5 + random("t" + i)) % 1, x = 330 + random("tx" + i) * 420, y = 860 + random("ty" + i) * 330; return k < 0.55 ? <circle key={i} cx={x} cy={y - k * 30} r={k * 52} fill="#fff" fillOpacity={0.45} stroke="#fff" strokeWidth={5} opacity={op} /> : <g key={i} opacity={(1 - k) * 2 * op} stroke={C.gold} strokeWidth={9} strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map((a) => { const r1 = 24 + (k - 0.55) * 60, r2 = r1 + 26, A = (a * Math.PI) / 180; return <path key={a} d={`M${x + Math.cos(A) * r1} ${y - 16 + sin(A) * r1} L${x + Math.cos(A) * r2} ${y - 16 + sin(A) * r2}`} />; })}</g>; })}
  </g>;
};
const S4: React.FC<{ t: number }> = ({ t }) => { const c = wt(4, 9) - S(4).start - 0.1; return t < c ? <S4a t={t} /> : <S4b t={t - c} />; };

/* ---------- 100 тамшы ---------- */
const S8: React.FC<{ t: number }> = ({ t }) => {
  const k = wt(8, 5) - S(8).start - 0.1; const on = pr(t, k, 0.35, back), dim = pr(t, k - 0.25, 0.35);
  const D = "M0 -36 C16 -10 27 2 27 17 A27 27 0 0 1 -27 17 C-27 2 -16 -10 0 -36 Z";
  return <g><rect width={1080} height={1920} fill={C.gold} /><path d="M0 1330 Q540 1260 1080 1330 V1920 H0 Z" fill="#E09A25" />
    {Array.from({ length: 100 }).map((_, i) => { const c = i % 10, r = Math.floor(i / 10), hot = i === 44 || i === 45, a = pr(t, 0.05 + (c + r) * 0.035, 0.3, back); const x = 157 + c * 85, y = 390 + r * 86 + sin(t * 3 + c * 0.6 + r) * 4;
      return hot ? null : <path key={i} d={D} transform={`translate(${x} ${y}) scale(${a * (1 - dim * 0.12)})`} fill={C.milk} opacity={1 - dim * (r >= 2 && r <= 6 && c >= 2 && c <= 7 ? 1 : 0.45)} />; })}
    {[44, 45].map((i) => { const half = i === 45, c = i % 10, r = 4, a = pr(t, 0.05 + (c + r) * 0.035, 0.3, back); const x = 157 + c * 85 + (half ? 1 : -1) * on * 100 + on * -4, y = 390 + r * 86 + on * 30 + sin(t * 3 + c) * 4;
      return <g key={i} transform={`translate(${x} ${y}) scale(${a * (1 + on * 2.5)}) rotate(${on * sin(t * 5 + i) * 5})`}><path d={D} fill={C.milk} /><path d={D} fill={C.brick} opacity={on * (half ? 0.75 + 0.25 * sin(t * 7) : 1)} />{on > 0.2 && <><Eye x={-9} y={10} r={6.5} t={t} off={i} lx={half ? -0.6 : 0.6} open={on} /><Eye x={9} y={10} r={6.5} t={t} off={i} lx={half ? -0.6 : 0.6} open={on} /><path d="M-6 25 Q0 31 6 25" stroke={C.cream} strokeWidth={3} fill="none" strokeLinecap="round" /></>}</g>; })}
    <text x={540} y={1375} textAnchor="middle" fontFamily="Mont" fontSize={170} fill={C.deep} transform={`translate(540 1340) scale(${on}) translate(-540 -1340)`}>1–2 %</text></g>;
};

/* ---------- Геродот, қара фигуралы ваза ---------- */
const S5: React.FC<{ t: number }> = ({ t }) => {
  const s0 = S(5).start, k = wt(5, 5) - s0 - 0.1, n = Math.round((pr(t, k, 1.1, out) * 2500) / 10) * 10, K = "#1E1512", O = "#DE8142";
  const wr = pr(t, 0.3, 3.2, (x) => x), stir = sin(t * 5) * 26;
  const M = (y: number) => <g transform={`translate(${-(t * 18) % 120} ${y})`} stroke={K} strokeWidth={13} fill="none">{Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${i * 120} 70 V0 H92 `.replace("H92", `H${i * 120 + 92}`) + `V48 H${i * 120 + 34} V26 H${i * 120 + 64} M${i * 120 - 6} 70 H${i * 120 + 126}`} />)}</g>;
  const ln = Math.floor(wr * 5.99), lf = (wr * 5.99) % 1, px = 640 + 210 * lf, py = 985 + ln * 44;
  return <g><rect width={1080} height={1920} fill={O} /><rect y={300} width={1080} height={110} fill="#C96C31" />{M(320)}<rect y={1270} width={1080} height={110} fill="#C96C31" />{M(1290)}
    <g transform={`translate(0 ${sin(t * 1.8) * 4})`}>
      <path d="M60 1270 C60 1060 150 960 310 950 C470 960 560 1060 565 1270 Z" fill={K} /><path d="M180 975 C240 1080 340 1180 450 1262 M130 1010 C180 1120 260 1200 330 1262 M250 958 C330 1060 430 1130 530 1170" stroke={O} strokeWidth={7} fill="none" />
      <path d="M190 700 C170 560 250 480 335 485 C420 490 470 560 455 680 L470 745 L440 760 C445 900 390 1010 320 1025 C240 1010 200 900 205 790 Z" fill={K} />
      {Array.from({ length: 13 }).map((_, i) => { const a = Math.PI * (0.94 + i * 0.076); return <circle key={i} cx={322 + Math.cos(a) * 138} cy={632 + sin(a) * 142} r={33} fill={K} stroke={O} strokeWidth={5} />; })}
      <path d="M205 590 Q325 520 440 590" stroke={O} strokeWidth={12} fill="none" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${222 + i * 40} ${566 - Math.sin((i / 5) * 3.1) * 24} l14 -26 l14 26`} fill={O} />)}
      <g transform={`translate(0 0) scale(1)`}><path d="M262 640 q34 -30 66 -4 M365 636 q30 -24 58 2" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" /><g transform={`translate(0 ${660 * (1 - blink(t))}) scale(1 ${blink(t)})`}><path d="M265 664 q30 -22 60 0 q-30 20 -60 0 M368 664 q26 -20 52 0 q-26 18 -52 0" fill={O} /><circle cx={302} cy={664} r={8} fill={K} /><circle cx={402} cy={664} r={8} fill={K} /></g><path d="M352 660 L364 726 L338 732" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M282 770 Q340 742 402 768 M308 790 Q344 806 378 788" stroke={O} strokeWidth={9} fill="none" strokeLinecap="round" /></g>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${245 + i * 42} ${815 + (i % 2) * 14} q-20 40 4 70 q22 34 -2 ${64 - Math.abs(i - 2) * 20}`} stroke={O} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    </g>
    {/* скиф бие сүтін піседі */}
    <g transform="translate(735 560)"><path d="M-10 270 L190 270 L165 385 L15 385 Z" fill={K} /><path d="M0 300 H180 M8 335 H172" stroke={O} strokeWidth={7} /><path d={`M${60 + stir} 130 L${95 - stir * 0.4} 285`} stroke={K} strokeWidth={15} strokeLinecap="round" />
      <path d="M150 235 C140 120 175 75 225 75 C270 85 275 200 268 385 L205 385 L200 270 Z" fill={K} /><circle cx={212} cy={28} r={40} fill={K} /><path d="M168 20 C172 -40 215 -70 262 -78 C250 -45 262 -10 258 26 Z" fill={K} /><path d="M176 16 Q214 0 256 18" stroke={O} strokeWidth={6} fill="none" /><circle cx={192} cy={30} r={5} fill={O} />
      <path d={`M205 120 Q150 170 ${62 + stir} 150`} stroke={K} strokeWidth={26} fill="none" strokeLinecap="round" /><path d={`M200 130 Q150 178 ${70 + stir} 156`} stroke={O} strokeWidth={4} fill="none" /></g>
    {/* орама */}
    <rect x={600} y={950} width={300} height={285} fill={C.cream} /><rect x={580} y={930} width={340} height={34} rx={17} fill={K} /><rect x={580} y={1222} width={340} height={34} rx={17} fill={K} />
    {Array.from({ length: 6 }).map((_, i) => { const L = i < ln ? 1 : i === ln ? lf : 0; return L > 0.02 ? <path key={i} d={`M640 ${985 + i * 44} ` + Array.from({ length: Math.floor(L * 15) + 1 }).map((_, q) => `l5 -9 l5 ${11 + random("w" + i + q) * 5} l4 -4`).join(" ")} stroke={K} strokeWidth={6} fill="none" /> : null; })}
    <path d={`M430 1090 Q520 1180 ${px + 26} ${py + 30}`} stroke={K} strokeWidth={56} fill="none" strokeLinecap="round" /><path d={`M${px} ${py} L${px + 74} ${py - 120}`} stroke={C.deep} strokeWidth={12} strokeLinecap="round" /><circle cx={px + 28} cy={py + 6} r={30} fill={K} stroke={O} strokeWidth={5} />
    <g opacity={pr(t, k, 0.2)} transform={`translate(0 ${30 * (1 - pr(t, k, 0.35, back))})`}><rect x={70} y={285} width={730} height={145} rx={30} fill={K} stroke={O} strokeWidth={10} /><text x={435} y={390} textAnchor="middle" fontFamily="Mont" fontSize={92} fill={C.gold}>{`≈ ${n} жыл`}</text></g>
  </g>;
};

/* ---------- көктемгі рәсім ---------- */
const Person: React.FC<{ x: number; y: number; s: number; t: number; i: number; up: number }> = ({ x, y, s, t, i, up }) => {
  const col = ["#2E6F77", C.brick, "#3E4F8A", "#8A3B6B", "#3F7A4B"][i], w = i % 2 === 1, sk = ["#EDB98A", "#E3A674", "#EDB98A", "#F0C296", "#DFA06C"][i], a = 40 - up * 215 + sin(t * 3 + i) * 5;
  return <g transform={`translate(${x} ${y + sin(t * 2.6 + i) * 5}) scale(${s})`}>
    <ellipse cy={210} rx={140} ry={16} fill="rgba(0,0,0,.22)" /><path d="M-120 210 C-125 60 -80 0 0 0 C80 0 125 60 120 210 Z" fill={col} /><path d="M-16 0 L16 0 L22 210 L-22 210 Z" fill={C.gold} /><path d="M-100 85 q22 -30 44 0 M56 85 q22 -30 44 0" stroke={C.gold} strokeWidth={8} fill="none" />
    {w && <path d="M-82 -70 C-92 60 -40 78 0 80 C40 78 92 60 82 -70 C70 -160 -70 -160 -82 -70 Z" fill={C.cream} />}
    <circle cy={-66} r={62} fill={sk} />{!w && <><path d="M-70 -84 C-66 -160 66 -160 70 -84 Z" fill={i === 2 ? C.dark : C.cream} /><rect x={-76} y={-98} width={152} height={26} rx={13} fill={i === 2 ? "#6B4B36" : C.brick} /></>}{w && <path d="M-66 -92 C-50 -150 50 -150 66 -92 Q0 -120 -66 -92" fill="#fff" />}
    <Eye x={-22} y={-62} r={10} t={t} off={i * 0.7} ly={-up} /><Eye x={22} y={-62} r={10} t={t} off={i * 0.7} ly={-up} /><path d={`M-20 -34 Q0 ${-16 + up * 14} 20 -34 Z`} fill={C.deep} stroke={C.deep} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M86 82 Q${136} ${70 + a * 0.3} 70 ${a}`} stroke={col} strokeWidth={42} fill="none" strokeLinecap="round" /><path d={`M-86 82 Q${-136} ${70 + a * 0.3} -70 ${a}`} stroke={col} strokeWidth={42} fill="none" strokeLinecap="round" />
    <circle cx={-52} cy={a} r={20} fill={sk} /><circle cx={52} cy={a} r={20} fill={sk} /><path d={`M-62 ${a - 34} C-58 ${a + 24} 58 ${a + 24} 62 ${a - 34} Z`} fill="#C4763A" /><ellipse cy={a - 34} rx={62} ry={13} fill={C.milk} stroke="#8E4B22" strokeWidth={6} />
    {up > 0.05 && [0, 1, 2, 3].map((k) => { const q = Math.min(1, up * 0.6 + ((t * 0.7 + k * 0.25) % 1) * 0.4); return <circle key={k} cx={(k - 1.5) * 34} cy={a - 40 - 70 * sin(q * Math.PI)} r={8} fill={C.milk} />; })}
  </g>;
};
const S6: React.FC<{ t: number }> = ({ t }) => {
  const k = wt(6, 4) - S(6).start - 0.1, up = pr(t, k - 0.1, 0.4, back);
  return <g><rect width={1080} height={1920} fill="#9AD3DB" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${((i * 420 + t * 28) % 1300) - 110} ${400 + i * 105})`} fill="#fff" opacity={0.9}><ellipse rx={110} ry={36} /><ellipse cx={-30} cy={-28} rx={52} ry={40} /><ellipse cx={34} cy={-22} rx={44} ry={32} /></g>)}
    <path d="M0 940 Q300 820 620 900 T1080 850 V1920 H0 Z" fill="#A9C26A" />
    <g transform={`translate(540 1010) scale(${1.5 + t * 0.03})`}><Yurt /></g>
    <path d="M0 1010 Q540 940 1080 1010 V1920 H0 Z" fill={C.steppe} />
    {Array.from({ length: 34 }).map((_, i) => { const x = random("f" + i) * 1080, y = 1330 + random("fy" + i) * 560; return <g key={i} transform={`translate(${x} ${y}) rotate(${sin(t * 2 + i) * 9})`}><path d="M0 0 V40" stroke="#5F8638" strokeWidth={6} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 11} cy={sin(a / 57.3) * 11} r={8} fill={i % 2 ? "#E0523A" : C.gold} />)}<circle r={6} fill={C.cream} /></g>; })}
    <Person x={300} y={1000} s={0.92} t={t} i={3} up={up} /><Person x={780} y={1000} s={0.92} t={t} i={4} up={up} />
    <Person x={170} y={1160} s={1.08} t={t} i={0} up={up} /><Person x={540} y={1150} s={1.18} t={t} i={1} up={up} /><Person x={890} y={1160} s={1.08} t={t} i={2} up={up} />
    <g transform={`translate(400 480) rotate(${-7 * up}) scale(${pr(t, k, 0.35, back)})`}><rect x={-300} y={-105} width={600} height={210} rx={40} fill={C.night} /><text y={-6} textAnchor="middle" fontFamily="Mont" fontSize={92} fill={C.gold}>ЮНЕСКО</text><text y={76} textAnchor="middle" fontFamily="Mont" fontSize={64} fill="#fff">2018 жыл</text></g>
  </g>;
};

/* ---------- соңы ---------- */
const S7: React.FC<{ t: number }> = ({ t }) => {
  const s0 = S(7).start, c = wt(7, 4) - s0 - 0.1, b = wt(7, 6) - s0 - 0.15, tap = T.hits[3] - s0;
  const cm = pr(t, c, 0.35, back), bt = pr(t, b, 0.35, back), done = t >= tap, press = 1 - 0.1 * sin(pr(t, tap - 0.1, 0.25, (x) => x) * Math.PI);
  const cur = pr(t, b + 0.25, tap - b - 0.3);
  return <g><rect width={1080} height={1920} fill={C.night} />{Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={random("st" + i) * 1080} cy={random("sy" + i) * 1250} r={2 + random("sr" + i) * 5} fill={C.cream} opacity={0.4 + 0.5 * Math.abs(sin(t * 2 + i))} />)}
    <path d="M0 1240 Q300 1130 600 1210 T1080 1170 V1920 H0 Z" fill="#26406B" />
    <g transform={`translate(540 ${760 - 40 * bt + sin(t * 2.4) * 8}) scale(${0.92 - 0.1 * bt}) rotate(${sin(t * 3) * 3})`}><Bowl t={t} wake={1} lx={sin(t * 1.6)} brow={0.5 * (1 - cm)} mouth={0.9} /></g>
    <Bubbles t={t} n={16} x={540} w={560} y0={730} rise={400} seed="cta" col={C.cream} />
    <g transform={`translate(270 520) scale(${cm}) rotate(${sin(t * 4) * 4})`}><path d="M-150 -95 H150 Q190 -95 190 -55 V55 Q190 95 150 95 H-20 L-80 160 L-80 95 H-150 Q-190 95 -190 55 V-55 Q-190 -95 -150 -95 Z" fill="#fff" />{[-80, 0, 80].map((x, i) => <circle key={x} cx={x} cy={-Math.max(0, sin(t * 7 - i)) * 20} r={25} fill={C.brick} />)}</g>
    <g transform={`translate(540 1285) scale(${bt * press})`}><rect x={-370} y={-85} width={740} height={170} rx={85} fill={done ? C.steppe : "#E3342F"} /><text y={32} textAnchor="middle" fontFamily="Mont" fontSize={88} fill="#fff">{done ? "ТІРКЕЛДІМ ✓" : "ТІРКЕЛУ"}</text></g>
    {done && Array.from({ length: 22 }).map((_, i) => { const q = pr(t, tap, 0.9, out), A = (i / 22) * 6.283, r = 160 + q * (260 + random("c" + i) * 220); return <rect key={i} x={-11} y={-11} width={22} height={22} rx={5} fill={[C.gold, C.brick, C.cream][i % 3]} opacity={1 - q} transform={`translate(${540 + Math.cos(A) * r * 1.15} ${1285 + sin(A) * r * 0.7}) rotate(${q * 300})`} />; })}
    <g opacity={pr(t, b + 0.25, 0.15) * (1 - pr(t, tap + 0.5, 0.3))} transform={`translate(${950 - cur * 230} ${1590 - cur * 300}) scale(${1.05 * press})`}><path d="M0 0 L0 95 L23 73 L42 113 L61 104 L43 66 L74 64 Z" fill="#fff" stroke={C.dark} strokeWidth={7} strokeLinejoin="round" /></g></g>;
};

/* ---------- сүт толқыны, субтитр ---------- */
const Wave: React.FC<{ T0: number; t: number }> = ({ T0, t }) => {
  const q = (t - T0 + 0.27) / 0.54; if (q <= 0 || q >= 1) return null; const e = io(q), y = 2150 - e * 4500;
  const edge = (yy: number, ph: number) => Array.from({ length: 55 }).map((_, i) => `L${i * 20} ${yy + sin(i * 0.244 + ph + t * 9) * 70}`).join(" ");
  const back2 = Array.from({ length: 55 }).map((_, i) => `L${1080 - i * 20} ${y + 2350 + sin(i * 0.289 + t * 9) * 70}`).join(" ");
  return <g><path d={`M0 ${y - 80} ${edge(y - 80, 0)} ${back2} Z`} fill={C.gold} /><path d={`M0 ${y} ${edge(y, 0.4)} L1080 ${y + 2260} L0 ${y + 2260} Z`} fill={C.milk} /></g>;
};
const G: Record<number, number[]> = { 1: [3, 2], 2: [2, 2], 3: [3, 3], 4: [2, 2, 3, 2, 2, 1], 8: [4, 1, 2], 5: [1, 4, 3, 3], 6: [2, 2, 3], 7: [2, 2, 2, 2] };
const chunks = T.scenes.flatMap((s) => { let k = 0; return G[s.id].map((n) => s.words.slice(k, (k += n))); });
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = chunks.findIndex((c, k) => t >= c[0].t - 0.05 && t < Math.min(c[c.length - 1].e + 0.35, chunks[k + 1] ? chunks[k + 1][0].t - 0.05 : 30)); if (i < 0) return null; const c = chunks[i], a = pr(t, c[0].t - 0.05, 0.16, back), L = c.map((w) => w.w).join(" ").length;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1430, display: "flex", justifyContent: "center", transform: `scale(${0.85 + 0.15 * a})` }}><div style={{ background: C.cream, borderRadius: 34, padding: "18px 38px 22px", fontFamily: "Mont", fontSize: Math.min(74, 1290 / L), lineHeight: 1.15, whiteSpace: "nowrap", color: C.dark, boxShadow: "0 10px 0 rgba(43,26,20,.28)" }}>{c.map((w, k) => <span key={k} style={{ color: t >= w.t - 0.03 && t < w.e + 0.06 ? C.brick : C.dark }}>{(k ? " " : "") + w.w}</span>)}</div></div>;
};
const comps: Record<number, React.FC<{ t: number }>> = { 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8 };
export const Scene: React.FC = () => {
  const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => { loadFont().then(() => continueRender(h), cancelRender); }, [h]);
  const t = useCurrentFrame() / 30; const s = [...T.scenes].reverse().find((x) => t >= x.start)!; const X = comps[s.id];
  const hit = T.hits.reduce((a, q) => a + (t >= q && t < q + 0.25 ? (1 - (t - q) / 0.25) : 0), 0), z = 1 + hit * 0.025;
  return <AbsoluteFill style={{ background: C.brick }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", transform: `scale(${z})` }}><X t={t - s.start} /></svg>
    <Img src={staticFile("grain.png")} style={{ position: "absolute", width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: 0.4 }} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>{T.scenes.slice(1).map((x) => <Wave key={x.id} T0={x.start} t={t} />)}</svg>
    <Caption t={t} />
    <Img src={staticFile("logo.png")} style={{ position: "absolute", top: 150, right: 50, width: 170, height: 170, borderRadius: 28, boxShadow: "0 6px 20px rgba(0,0,0,.35)" }} />
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>;
};
