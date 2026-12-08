import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Character, POSE, gazeAt, mix, nudge } from "./Character";
import { Kage } from "./Kage";
import { C, Caption, Stage, Stars, ease, fontFamily, usePop } from "./shared";

const T = (p: React.SVGProps<SVGTextElement>) => <text fontFamily={fontFamily} fontWeight={800} textAnchor="middle" {...p} />;

const Card: React.FC<{ x: number; y: number; w: number; big: string; small: string; delay: number; bigSize?: number }> = ({ x, y, w, big, small, delay, bigSize = 92 }) => {
  const k = usePop(delay);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-95} width={w} height={190} rx={36} fill={C.panel} stroke={C.coral} strokeWidth={5} />
      <T y={14} fontSize={bigSize} fill={C.coral}>{big}</T>
      <T y={66} fontSize={32} fill={C.ink} fontWeight={500}>{small}</T>
    </g>
  );
};

const Desk: React.FC<{ y: number; color: string }> = ({ y, color }) => (
  <g>
    <rect x={-20} y={y} width={1120} height={46} rx={14} fill={color} />
    <rect x={-20} y={y + 40} width={1120} height={1920 - y} fill={color} />
    <rect x={-20} y={y + 40} width={1120} height={1920 - y} fill="#000" opacity={0.18} />
    <rect x={90} y={y + 110} width={380} height={130} rx={20} fill="#000" opacity={0.18} />
  </g>
);

// laptop seen from behind: the screen faces the character
const Laptop: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -170 0 L -146 -200 L 146 -200 L 170 0 Z" fill="#c9ccd8" />
    <circle cx={0} cy={-100} r={26} fill={C.coral} />
    <rect x={-196} y={-4} width={392} height={22} rx={10} fill="#9aa0b4" />
  </g>
);

/* 1 · a boy in Agra finds code */
export const Bedroom: React.FC = () => {
  const f = useCurrentFrame();
  const idea = usePop(92);
  const excited = f >= 92;
  const tap = (o: number) => Math.sin(f * 0.7 + o) * 0.028;
  const up = usePop(92, 14);
  const jump = excited ? -Math.abs(Math.sin((f - 92) / 9)) * 26 * Math.max(0, 1 - (f - 92) / 64) : 0;
  return (
    <>
      <Stage background="linear-gradient(#2b2352,#5a3d6b 55%,#8a5a5c)">
        <rect x={640} y={640} width={330} height={400} rx={24} fill="#141a3c" stroke="#e9c9a0" strokeWidth={18} />
        <circle cx={880} cy={730} r={52} fill={C.moon} />
        <line x1={805} y1={640} x2={805} y2={1040} stroke="#e9c9a0" strokeWidth={12} />
        <path d="M 0 590 Q 270 690 540 590 T 1080 590" fill="none" stroke="#2a1f35" strokeWidth={6} />
        {new Array(13).fill(0).map((_, i) => {
          const x = 40 + i * 83;
          return <circle key={i} cx={x} cy={615 + Math.sin((x / 540) * Math.PI) * 44} r={14} fill="#ffd978" opacity={0.55 + 0.45 * Math.sin(f / 7 + i * 1.7)} />;
        })}
        <g transform="translate(180 860) rotate(-4)">
          <rect x={-95} y={-120} width={190} height={240} rx={10} fill={C.moon} />
          <T y={-15} fontSize={46} fill={C.deep}>STUDY</T>
          <T y={45} fontSize={46} fill={C.coral}>HARD</T>
        </g>
        {["</>", "{ }", "if", "01", "++", ";"].map((s, i) => {
          const p = ((f + i * 23) % 80) / 80;
          return <T key={i} x={290 + i * 82} y={1300 - p * 420} fontSize={48} fill="#9fe8ff" opacity={f > 20 ? Math.sin(p * Math.PI) * 0.85 : 0}>{s}</T>;
        })}
        <g transform={`translate(500 ${1590 + jump}) scale(1.6)`}>
          <Character stage="kid" gaze={gazeAt(f, [[0, 0, 0.9], [92, 0.9, -0.9], [116, 0, 0]])} mouth={excited ? "open" : "focus"} tilt={excited ? Math.sin(f / 14) * 3 : 3 + Math.sin(f / 22) * 1.5}
            armL={mix(nudge(POSE.typing, 0, tap(0)), POSE.cheer, up)} armR={mix(nudge(POSE.typing, 0, tap(2.4)), POSE.cheer, up)} />
        </g>
        <ellipse cx={500} cy={1330} rx={330} ry={190} fill="#8fd0ff" opacity={0.13 + 0.03 * Math.sin(f / 2)} />
        <Desk y={1470} color="#7a4a33" />
        <Laptop x={500} y={1466} s={1.15} />
        <g transform="translate(900 1465)">
          <rect x={-48} y={-104} width={96} height={104} rx={16} fill={C.coral} />
          <path d="M 48 -80 q 44 8 0 56" fill="none" stroke={C.coral} strokeWidth={16} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-24 + i * 24} -120 q ${Math.sin(f / 9 + i) * 24} -34 0 -70`} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" />)}
        </g>
        <g transform={`translate(920 830) scale(${idea})`}>
          {new Array(8).fill(0).map((_, i) => <line key={i} x1={0} y1={-98} x2={0} y2={-132 - Math.sin(f / 4) * 10} stroke="#ffd978" strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
          <circle r={74} fill="#ffe27a" />
          <rect x={-30} y={62} width={60} height={44} rx={12} fill="#9aa0b4" />
        </g>
      </Stage>
      <Caption kicker="AGRA · SCHOOL DAYS" text="A curious kid discovers code." accent={[4]} />
    </>
  );
};

/* 2 · college: he walks toward the camera along the campus path */
export const Campus: React.FC = () => {
  const f = useCurrentFrame();
  const phase = f / 5;
  const step = Math.sin(phase) * (1 - ease(f, 90, 102));
  const near = ease(f, 0, 100);
  const cap = usePop(96, 10);      // graduation cap drops on
  const honours = usePop(108);
  return (
    <>
      <Stage background="linear-gradient(#3b4a8f,#d9806a 58%,#f2b880)">
        <circle cx={850} cy={760} r={100} fill="#ffe7b0" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 470 - f * 1.4) % 1400 + 1400) % 1400 - 160} cy={640 + i * 70} rx={120} ry={34} fill="#fff" opacity={0.55} />)}
        <g transform="translate(540 1210)">
          <rect x={-340} y={-300} width={680} height={300} fill="#a8503c" />
          <path d="M -370 -300 L 0 -430 L 370 -300 Z" fill="#8c3f30" />
          {new Array(6).fill(0).map((_, i) => <rect key={i} x={-290 + i * 107} y={-185} width={55} height={110} rx={26} fill="#ffe7b0" />)}
          <T y={-240} fontSize={46} fill={C.moon}>GLA UNIVERSITY</T>
        </g>
        <rect y={1210} width={1080} height={710} fill="#5f8a5b" />
        <path d="M 460 1210 H 620 L 1010 1920 H 70 Z" fill="#cdb08c" />
        {new Array(5).fill(0).map((_, i) => {
          const k = ((f / 40 + i / 5) % 1);
          return <rect key={i} x={540 - 10 - k * 30} y={1215 + k * k * 700} width={20 + k * 60} height={8 + k * 26} rx={8} fill="#b39470" />;
        })}
        {[100, 980].map((x) => (
          <g key={x} transform={`translate(${x} 1420)`}>
            <rect x={-18} y={-150} width={36} height={160} fill="#6b4430" />
            <circle cy={-220} r={110} fill="#3f6e49" /><circle cx={-70} cy={-170} r={74} fill="#4b7f55" /><circle cx={70} cy={-170} r={74} fill="#4b7f55" />
          </g>
        ))}
        <ellipse cx={540} cy={1490 + near * 150} rx={110 + near * 70} ry={20 + near * 10} fill="#000" opacity={0.2} />
        <g transform={`translate(540 ${1480 + near * 150}) scale(${0.78 + near * 0.5})`}>
          <Character stage="student" backpack gaze={[0, 0]} mouth={f >= 104 ? "open" : "smile"} bob={-Math.abs(step) * 12}
            liftL={Math.max(0, step) * 38} liftR={Math.max(0, -step) * 38}
            armL={nudge(POSE.rest, step * 0.04, -Math.max(0, -step) * 0.1)} armR={nudge(POSE.rest, -step * 0.04, -Math.max(0, step) * 0.1)} />
          {f >= 96 && (
            <g transform={`translate(0 ${-598 - Math.abs(step) * 12 - (1 - cap) * 520}) rotate(${(1 - cap) * -40})`} stroke="#05060f" strokeWidth={7} strokeLinejoin="round">
              <path d="M -78 6 L -72 52 Q 0 28 72 52 L 78 6 Z" fill="#1a1d33" />
              <path d="M 0 -52 L 150 -4 L 0 44 L -150 -4 Z" fill="#262b4a" />
              <path d="M 0 -4 L 112 14 L 118 84" fill="none" stroke="#ffcf4d" strokeWidth={10} strokeLinecap="round" />
              <circle cx={119} cy={96} r={17} fill="#ffcf4d" />
              <circle cx={0} cy={-4} r={13} fill="#ffcf4d" />
            </g>
          )}
        </g>
        <Card x={250} y={720} w={420} big={`${Math.round(ease(f, 42, 72, 0, 300))}+`} small="LeetCode problems" delay={40} />
        <Card x={830} y={720} w={420} big={`#${Math.round(ease(f, 68, 98, 0, 532))}`} small="TCS CodeVita rank" delay={66} />
        {f >= 106 && new Array(60).fill(0).map((_, i) => {
          const t = f - 106;
          const x = 540 + (random(`gx${i}`) - 0.5) * 1100 * Math.min(1, t / 20);
          const y = 1700 - Math.sin(Math.min(1, t / 40) * 1.9) * (300 + random(`gy${i}`) * 800) + Math.max(0, t - 40) * 6;
          return <rect key={i} x={x} y={y} width={16} height={28} rx={4} fill={["#ffcf4d", C.coral, C.moon, C.green][i % 4]} transform={`rotate(${t * 8 + i * 37} ${x} ${y})`} />;
        })}
        <g transform={`translate(540 1745) scale(${honours * (1.04 + 0.025 * Math.sin(f / 7))})`}>
          <rect x={-430} y={-92} width={860} height={184} rx={38} fill="#ffcf4d" stroke={C.deep} strokeWidth={8} />
          <T y={-6} fontSize={66} fill={C.deep}>B.Tech CSE · HONOURS</T>
          <T y={56} fontSize={38} fill={C.deep} fontWeight={500}>GLA University · Class of 2024</T>
        </g>
      </Stage>
      <Caption kicker="COLLEGE DAYS" text="Then came problem solving." accent={[2, 3]} />
    </>
  );
};

/* 3 · first job: typing, build passes, fist pump */
export const Office: React.FC = () => {
  const f = useCurrentFrame();
  const done = f >= 95;
  const raise = usePop(95, 13);
  const pump = done ? Math.abs(Math.sin((f - 95) / 8)) * Math.max(0, 1 - (f - 95) / 60) : 0;
  const tap = (o: number) => Math.sin(f * 0.75 + o) * 0.025;
  const code = ["@RestController", "class ComplianceApi {", "  @GetMapping", "  List<Record> find() {", "    return repo.filter();", "  }", "}"];
  const chars = Math.floor(ease(f, 12, 92, 0, code.join("").length));
  let left = chars;
  return (
    <>
      <Stage background="linear-gradient(#1d2a4d,#33527a 60%,#52708f)">
        <rect x={110} y={530} width={860} height={390} rx={28} fill="#0a0d1c" stroke="#c9ccd8" strokeWidth={16} />
        {code.map((line, i) => {
          const shown = line.slice(0, Math.max(0, left)); left -= line.length;
          return <text key={i} x={170} y={598 + i * 48} fontFamily="monospace" fontSize={38} fill={i === 0 || i === 2 ? C.coral : "#bfe8ff"} style={{ whiteSpace: "pre" }}>{shown}</text>;
        })}
        <g transform="translate(520 1660) scale(1.1)">
          <Character stage="student" gaze={gazeAt(f, [[0, 0, 0.8], [96, 0, 0]])} mouth={done ? "open" : "focus"} tilt={done ? -3 : Math.sin(f / 30) * 2}
            armL={nudge(POSE.typing, 0, tap(0))} armR={mix(nudge(POSE.typing, 0, tap(2.4)), nudge(POSE.pump, 0, -pump * 0.08), raise)} />
        </g>
        <Desk y={1480} color="#4a3550" />
        <Laptop x={520} y={1476} />
        <g transform={`translate(900 1420) rotate(${Math.sin(f / 22) * 4})`}>
          <rect x={-42} y={-20} width={84} height={76} rx={14} fill="#e9eef7" />
          <path d="M 0 -20 C -80 -110 -30 -170 0 -80 C 20 -180 90 -130 0 -20" fill="#4f9d69" />
        </g>
        <g transform={`translate(540 1650) scale(${done ? Math.min(1, (f - 95) / 7) : 0})`}>
          <rect x={-300} y={-52} width={600} height={104} rx={52} fill={C.green} />
          <T y={16} fontSize={48} fill={C.deep}>✓ Build successful</T>
        </g>
      </Stage>
      <Caption kicker="2024 · CONTATA SOLUTIONS" text="First job: building real backends." accent={[4]} />
    </>
  );
};

const Robot: React.FC<{ x: number; y: number; s: number; label: string; color: string; f: number }> = ({ x, y, s, label, color, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 70 q 30 60 60 0" fill="#ffd978" opacity={0.6 + 0.4 * Math.sin(f)} />
    <line x1={0} y1={-70} x2={0} y2={-105} stroke="#c9ccd8" strokeWidth={8} />
    <circle cy={-112} r={13} fill={color} />
    <rect x={-80} y={-70} width={160} height={140} rx={48} fill="#e9eef7" />
    <rect x={-58} y={-42} width={116} height={66} rx={30} fill={C.deep} />
    {[-26, 26].map((e) => <ellipse key={e} cx={e} cy={-9} rx={12} ry={f % 50 > 46 ? 2 : 15} fill={color} />)}
    <rect x={-108} y={118} width={216} height={62} rx={31} fill={color} />
    <T y={161} fontSize={36} fill={C.deep}>{label}</T>
  </g>
);

/* 4 · agents fly out of the laptop and get to work */
export const Agents: React.FC = () => {
  const f = useCurrentFrame();
  const bots = [
    { label: "MCP", color: C.coral, x: 215, y: 760, d: 24 },
    { label: "RAG", color: C.green, x: 865, y: 730, d: 40 },
    { label: "Voice", color: "#8fd0ff", x: 175, y: 1180, d: 56 },
    { label: "AWS", color: "#ffd978", x: 900, y: 1150, d: 72 },
  ];
  const pops = [usePop(24, 14), usePop(40, 14), usePop(56, 14), usePop(72, 14)];
  const sway = Math.sin(f / 18);
  const open = usePop(14, 16);
  return (
    <>
      <Stage background="radial-gradient(circle at 50% 70%,#35306e,#151933 60%,#0d1024)">
        <Stars />
        {new Array(9).fill(0).map((_, i) => <line key={`h${i}`} x1={0} x2={1080} y1={1560 + i * i * 6} y2={1560 + i * i * 6} stroke="#5b57b8" strokeOpacity={0.5} strokeWidth={3} />)}
        {new Array(13).fill(0).map((_, i) => <line key={`v${i}`} x1={540 + (i - 6) * 70} y1={1560} x2={540 + (i - 6) * 260} y2={1920} stroke="#5b57b8" strokeOpacity={0.5} strokeWidth={3} />)}
        {bots.map((b, i) => (
          <line key={b.label} x1={540} y1={1160} x2={540 + (b.x - 540) * pops[i]} y2={1160 + (b.y - 1160) * pops[i]} stroke={b.color} strokeWidth={6} strokeDasharray="14 22" strokeDashoffset={-f * 3} opacity={0.8 * pops[i]} />
        ))}
        <ellipse cx={540} cy={1640} rx={200} ry={30} fill="#000" opacity={0.35} />
        <g transform="translate(540 1640) scale(1.12)">
          <Character stage="adult" gaze={[0, 0]} mouth="smile" tilt={sway * 2.5} bob={Math.sin(f / 16) * 4}
            armL={mix(POSE.rest, nudge(POSE.present, 0, sway * 0.05), open)} armR={mix(POSE.rest, nudge(POSE.present, 0, -sway * 0.05), open)} />
        </g>
        {bots.map((b, i) => (
          <Robot key={b.label} f={f + i * 13} label={b.label} color={b.color} s={pops[i] * 1.05}
            x={540 + (b.x - 540) * pops[i]} y={1160 + (b.y - 1160) * pops[i] + Math.sin(f / 11 + i * 1.7) * 22} />
        ))}
      </Stage>
      <Caption kicker="NOW · WNC TECHNOLOGIES" text="Now I build AI agents." accent={[3, 4]} />
    </>
  );
};

const Trophy: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -70 -150 H 70 C 70 -60 40 -20 0 -14 C -40 -20 -70 -60 -70 -150 Z" fill="#ffcf4d" />
    <path d="M -70 -128 c -60 0 -40 76 18 70 M 70 -128 c 60 0 40 76 -18 70" fill="none" stroke="#ffcf4d" strokeWidth={16} />
    <rect x={-14} y={-18} width={28} height={44} fill="#e0a92c" /><rect x={-55} y={24} width={110} height={34} rx={8} fill="#6b4430" />
    <path d="M 0 -122 l 14 30 33 4 -24 23 7 33 -30 -17 -30 17 7 -33 -24 -23 33 -4 Z" fill="#fff3c4" />
  </g>
);

/* 5 · awards: holds the trophy, confetti */
export const Awards: React.FC = () => {
  const f = useCurrentFrame();
  const lift = usePop(12, 13);
  const hop = -Math.abs(Math.sin(f / 10)) * 18;
  return (
    <>
      <Stage background="linear-gradient(#3a1f4d,#5b2c55 55%,#1c1330)">
        <path d="M 150 0 L 40 1650 H 560 Z M 930 0 L 520 1650 H 1040 Z" fill="#fff" opacity={0.07} />
        <ellipse cx={540} cy={1590} rx={420} ry={70} fill="#ffcf4d" opacity={0.25} />
        <g transform={`translate(540 ${1580 + hop}) scale(1.2)`}>
          <Character stage="adult" gaze={gazeAt(f, [[0, 0, 0.9], [30, 0, 0]])} mouth="open" tilt={Math.sin(f / 16) * 3}
            armL={mix(POSE.rest, POSE.hold, lift)} armR={mix(POSE.rest, POSE.hold, lift)} />
        </g>
        <g transform={`translate(540 ${1180 + hop}) scale(${lift})`}><Trophy s={0.95} /></g>
        {new Array(90).fill(0).map((_, i) => {
          const y = ((random(`cy${i}`) * 1900 + f * (7 + random(`cs${i}`) * 9)) % 1900) - 40;
          return <rect key={i} x={random(`cx${i}`) * 1080 + Math.sin(f / 9 + i) * 26} y={y} width={18} height={30} rx={4} fill={[C.coral, "#ffcf4d", C.green, "#8fd0ff", C.moon][i % 5]} transform={`rotate(${f * 6 + i * 40} ${random(`cx${i}`) * 1080} ${y})`} />;
        })}
        <Card x={265} y={1720} w={440} big="2 Awards" small="Excellence · Guru" delay={30} bigSize={74} />
        <Card x={815} y={1720} w={440} big="928/1000" small="Claude Certified Architect" delay={46} bigSize={74} />
      </Stage>
      <Caption kicker="MILESTONES" text="Work that got noticed." accent={[3]} />
    </>
  );
};

/* 6 · wave goodbye */
export const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const btn = usePop(30);
  const name = usePop(10);
  const aside = ease(f, 30, 50);                       // Harsh makes room
  const jump = ease(f, 48, 66);                        // Kage flips in
  const kx = 1300 - jump * 490;
  const ky = 1560 - Math.sin(jump * Math.PI) * 380 - (f > 66 ? Math.abs(Math.sin((f - 66) / 8)) * 16 : 0);
  const bubble = usePop(72);
  const angle = 0.3 + Math.sin(f / 5) * 0.32;
  return (
    <>
      <Stage background="linear-gradient(#0d1024,#1d2150 55%,#5a3d6b)">
        <Stars n={100} />
        <circle cx={830} cy={720} r={130} fill={C.moon} />
        {new Array(12).fill(0).map((_, i) => {
          const h = 220 + random(`b${i}`) * 300;
          return (
            <g key={i}>
              <rect x={i * 94 - 10} y={1500 - h} width={90} height={h + 420} fill="#14183a" />
              {new Array(Math.floor(h / 80)).fill(0).map((_, j) => <rect key={j} x={i * 94 + 18} y={1530 - h + j * 80} width={26} height={30} fill="#ffd978" opacity={random(`w${i}-${j}`) > 0.5 ? 0.8 : 0.12} />)}
            </g>
          );
        })}
        <g transform={`translate(${540 - aside * 150} 1570) scale(${1.25 - aside * 0.1})`}>
          <Character stage="adult" gaze={[aside * (f < 96 ? 0.9 : 0), 0]} mouth={f % 70 < 28 ? "open" : "smile"} tilt={Math.sin(f / 20) * 2.5}
            armL={{ e: [0.5, 0.2], h: [0.5 + Math.sin(angle) * 0.46, 0.2 - Math.cos(angle) * 0.46] }} />
        </g>
        <rect y={1560} width={1080} height={360} fill="#0a0d1c" />
        <ellipse cx={810} cy={1566} rx={120 * jump} ry={18 * jump} fill="#000" opacity={0.5} />
        <g transform={`translate(${kx} ${ky}) rotate(${(1 - jump) * -360} 0 -170) scale(1.15)`}>
          <Kage wave={f > 66 ? Math.sin((f - 66) / 4) * 16 : 0} />
        </g>
        <g transform={`translate(770 925) scale(${bubble})`}>
          <path d="M -220 -105 H 220 Q 245 -105 245 -80 V 80 Q 245 105 220 105 H 80 L 40 160 L 30 105 H -220 Q -245 105 -245 80 V -80 Q -245 -105 -220 -105 Z" fill="#fff" stroke={C.deep} strokeWidth={8} />
          <T y={-38} fontSize={44} fill={C.coral}>Hi, I'm Kage!</T>
          <T y={22} fontSize={38} fill={C.deep}>Ask me anything,</T>
          <T y={70} fontSize={38} fill={C.deep}>I'll help you out.</T>
        </g>
      </Stage>
      <Caption kicker="HARSH SHARMA" text="I build backends that make AI useful." accent={[5, 6]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 150 }}>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 78, color: C.deep, background: C.coral, padding: "30px 62px", borderRadius: 99, scale: String(btn * (1 + 0.035 * Math.sin(f / 6))), opacity: name, boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>harshwithai.com</div>
      </AbsoluteFill>
    </>
  );
};
