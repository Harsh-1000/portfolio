// The head is cut from Harsh's own cartoon picture; the body is drawn to match (dark outlines).
// Origin = between the feet; up is negative y.
// Arms are smooth curves through an elbow you choose, so they can never flip or kink.
import { staticFile, useCurrentFrame, interpolate } from "remotion";

export type Pt = [number, number];
export type Stage = "kid" | "student" | "adult";
// elbow and hand, as fractions of arm length, measured from the shoulder; +x points away from the body
export type Arm = { e: Pt; h: Pt };

export type Gaze = [number, number]; // screen direction: x -1 left .. 1 right, y -1 up .. 1 down; [0,0] = at the viewer

// eyes move smoothly between keyframes: [frame, x, y]
export const gazeAt = (f: number, keys: [number, number, number][]): Gaze => {
  const frames: number[] = [], xs: number[] = [], ys: number[] = [];
  keys.forEach(([at, x, y], i) => {
    if (i > 0) { frames.push(at); xs.push(keys[i - 1][1]); ys.push(keys[i - 1][2]); }
    frames.push(i > 0 ? at + 5 : at); xs.push(x); ys.push(y);
  });
  const o = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  if (frames.length === 1) return [xs[0], ys[0]];
  return [interpolate(f, frames, xs, o), interpolate(f, frames, ys, o)];
};

// A front-facing face, so he can look straight at the viewer. The hair on top is cut from Harsh's picture.
// Coordinates are hair.png pixels; the face is centred on x = 425.
const EYES = [{ cx: 325, cy: 588 }, { cx: 525, cy: 588 }];
const RX = 50, RY = 43, IX = 31, IY = 35;

const Face: React.FC<{ gaze: Gaze; blink: boolean; mouth: string; beard: boolean }> = ({ gaze, blink, mouth, beard }) => (
  <>
    <defs>
      <radialGradient id="skin" cx="0.5" cy="0.55" r="0.65">
        <stop offset="0" stopColor="#ffe6c3" /><stop offset="0.7" stopColor="#fcd7aa" /><stop offset="1" stopColor="#f2bd8f" />
      </radialGradient>
    </defs>
    <path d="M 150 500 C 130 300 260 200 425 200 C 600 200 725 300 702 500 L 668 560 L 640 470 L 210 470 L 184 560 Z" fill="#35241f" />
    {[180, 670].map((x, i) => (
      <g key={x}>
        <ellipse cx={x} cy={608} rx={42} ry={56} fill="#f6c193" stroke={LINE} strokeWidth={10} />
        <path d={`M ${x + (i ? -8 : 8)} 580 q ${i ? 26 : -26} 16 ${i ? 4 : -4} 52`} fill="none" stroke="#b9704f" strokeWidth={9} strokeLinecap="round" />
      </g>
    ))}
    <path d="M 200 380 C 420 270 640 330 652 440 L 656 590 C 650 700 520 770 425 772 C 330 770 200 700 194 590 L 194 440 Z" fill="url(#skin)" stroke={LINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 192 420 L 258 430 Q 232 500 214 590 Q 192 540 190 480 Z M 658 420 L 592 430 Q 618 500 636 590 Q 658 540 660 480 Z" fill="#35241f" />
    {[262, 588].map((x) => <ellipse key={x} cx={x} cy={668} rx={44} ry={22} fill="#f08f77" opacity={0.3} />)}
    {EYES.map((e, i) => (
      <g key={i}>
        <clipPath id={`eye${i}`}><ellipse cx={e.cx} cy={e.cy} rx={RX} ry={RY} /></clipPath>
        {blink ? (
          <path d={`M ${e.cx - RX} ${e.cy + 4} Q ${e.cx} ${e.cy + 30} ${e.cx + RX} ${e.cy + 4}`} fill="none" stroke={LINE} strokeWidth={12} strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx={e.cx} cy={e.cy} rx={RX} ry={RY} fill="#fffaf5" />
            <g clipPath={`url(#eye${i})`}>
              <g transform={`translate(${e.cx + gaze[0] * 17} ${e.cy + gaze[1] * 11})`}>
                <ellipse rx={IX} ry={IY} fill="#7a5340" stroke={LINE} strokeWidth={6} />
                <ellipse cy={-5} rx={IX * 0.62} ry={IY * 0.62} fill="#241512" />
                <path d={`M ${-IX * 0.6} ${IY * 0.45} Q 0 ${IY * 0.98} ${IX * 0.6} ${IY * 0.45}`} fill="none" stroke="#c1936f" strokeWidth={8} strokeLinecap="round" />
                <circle cx={-IX * 0.36} cy={-IY * 0.38} r={10} fill="#fff" />
                <circle cx={IX * 0.34} cy={IY * 0.3} r={5} fill="#fff" />
              </g>
            </g>
            <path d={`M ${e.cx - RX - 3} ${e.cy - 10} Q ${e.cx} ${e.cy - RY - 24} ${e.cx + RX + 3} ${e.cy - 10}`} fill="none" stroke={LINE} strokeWidth={13} strokeLinecap="round" />
          </>
        )}
      </g>
    ))}
    <path d="M 428 640 q 12 22 -8 27" fill="none" stroke="#c98563" strokeWidth={8} strokeLinecap="round" />
    {beard && (
      <g fill="#3a2923">
        <path d="M 196 600 C 205 700 330 776 425 778 C 520 776 645 700 654 600 C 632 650 590 682 545 690 C 505 696 470 672 425 672 C 380 672 345 696 305 690 C 260 682 218 650 196 600 Z" />
      </g>
    )}
    {mouth === "open" ? (
      <path d="M 378 700 Q 425 696 472 700 Q 462 748 425 750 Q 388 748 378 700 Z" fill="#8a2c38" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
    ) : (
      <path d={mouth === "focus" ? "M 398 714 Q 425 708 452 714" : "M 382 704 Q 425 742 468 704"} fill="none" stroke={beard ? "#ffd9bd" : "#8a3f2e"} strokeWidth={11} strokeLinecap="round" />
    )}
  </>
);

// square frames; the sticks run level from the top corners back to the ears
const Glasses: React.FC = () => (
  <g fill="none" stroke={LINE} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
    {EYES.map((e) => <rect key={e.cx} x={e.cx - 80} y={e.cy - 56} width={160} height={118} rx={24} fill="#dff1ff" fillOpacity={0.1} />)}
    <path d="M 405 558 Q 425 548 445 558" />
    <path d="M 245 558 L 184 558 M 605 558 L 666 558" />
  </g>
);

const Brows: React.FC<{ up: boolean }> = ({ up }) => (
  <g fill="none" stroke="#2e1d18" strokeWidth={17} strokeLinecap="round" transform={`translate(0 ${up ? -10 : 0})`}>
    <path d="M 270 494 Q 322 474 372 490" />
    <path d="M 478 490 Q 528 474 580 494" />
  </g>
);

export const BODY = {
  kid: { headW: 340, torso: 135, leg: 125, arm: 165, shoulder: 68, hip: 36, shirt: "#42557f", pants: "#2e3558", beard: false },
  student: { headW: 292, torso: 185, leg: 205, arm: 215, shoulder: 82, hip: 42, shirt: "#e8794f", pants: "#2e3558", beard: false },
  adult: { headW: 266, torso: 225, leg: 255, arm: 255, shoulder: 100, hip: 48, shirt: "#23262f", pants: "#343a55", beard: true },
};

const SKIN = "#fbd9ac", LINE = "#2b1a16";

export const POSE = {
  rest: { e: [0.12, 0.48], h: [0.15, 0.94] } as Arm,
  typing: { e: [0.2, 0.47], h: [-0.2, 0.68] } as Arm,
  cheer: { e: [0.46, 0.0], h: [0.6, -0.46] } as Arm,
  pump: { e: [0.44, 0.28], h: [0.46, -0.22] } as Arm,
  present: { e: [0.38, 0.38], h: [0.74, 0.18] } as Arm,
  hold: { e: [0.2, 0.52], h: [-0.24, 0.4] } as Arm,
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix = (a: Arm, b: Arm, k: number): Arm => ({ e: [lerp(a.e[0], b.e[0], k), lerp(a.e[1], b.e[1], k)], h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)] });
export const nudge = (a: Arm, dx: number, dy: number): Arm => ({ e: a.e, h: [a.h[0] + dx, a.h[1] + dy] });

const Tube: React.FC<{ d: string; w: number; color: string }> = ({ d, w, color }) => (
  <>
    <path d={d} fill="none" stroke={LINE} strokeWidth={w + 11} strokeLinecap="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
  </>
);

export type Props = {
  stage: Stage;
  armL?: Arm; armR?: Arm;
  liftL?: number; liftR?: number;  // how far each foot is off the ground
  bob?: number;
  tilt?: number;                   // head tilt, degrees
  mouth?: "smile" | "open" | "focus";
  backpack?: boolean;
  gaze?: Gaze;
};

export const Character: React.FC<Props> = (p) => {
  const s = BODY[p.stage];
  const f = useCurrentFrame();
  const gaze = p.gaze ?? [0, 0];
  const bob = p.bob ?? 0;
  const hipY = -s.leg + bob, shY = hipY - s.torso;
  const w = s.headW * 0.15;
  const k = s.headW / 865; // hair.png is 865 x 790; (425,762) is the chin
  const arm = (side: -1 | 1, a: Arm) => {
    const from: Pt = [side * (s.shoulder - 6), shY + 30];
    const at = (q: Pt): Pt => [from[0] + side * q[0] * s.arm, from[1] + q[1] * s.arm];
    const e = at(a.e), h = at(a.h);
    const c: Pt = [2 * e[0] - (from[0] + h[0]) / 2, 2 * e[1] - (from[1] + h[1]) / 2]; // curve passes through the elbow
    const t = 0.55, u = 1 - t; // the sleeve ends a bit past the middle
    const m: Pt = [u * u * from[0] + 2 * u * t * c[0] + t * t * h[0], u * u * from[1] + 2 * u * t * c[1] + t * t * h[1]];
    const c1: Pt = [from[0] + (c[0] - from[0]) * t, from[1] + (c[1] - from[1]) * t];
    return (
      <g>
        <Tube d={`M ${from} Q ${c} ${h}`} w={w * 0.78} color={SKIN} />
        <Tube d={`M ${from} Q ${c1} ${m}`} w={w} color={s.shirt} />
        <circle cx={h[0]} cy={h[1]} r={w * 0.56} fill={SKIN} stroke={LINE} strokeWidth={5.5} />
      </g>
    );
  };
  const leg = (side: -1 | 1, lift: number) => {
    const top: Pt = [side * s.hip, hipY - 4];
    const foot: Pt = [side * (s.hip + 8), -14 - lift];
    const knee: Pt = [side * (s.hip + 6 + lift * 0.35), (top[1] + foot[1]) / 2];
    return (
      <g>
        <Tube d={`M ${top} Q ${knee} ${foot}`} w={w * 1.12} color={s.pants} />
        <ellipse cx={foot[0] + side * 12} cy={foot[1] + 14} rx={w * 1.0} ry={w * 0.55} fill="#f4e9cf" stroke={LINE} strokeWidth={6} />
      </g>
    );
  };
  return (
    <g>
      {leg(-1, p.liftL ?? 0)}
      {leg(1, p.liftR ?? 0)}
      {p.backpack && <rect x={-s.shoulder - 30} y={shY + 16} width={s.shoulder * 2 + 60} height={s.torso * 0.8} rx={44} fill="#2f8f83" stroke={LINE} strokeWidth={6} />}
      <path d={`M ${-s.shoulder} ${shY + 40} Q ${-s.shoulder} ${shY - 2} ${-26} ${shY - 8} L 26 ${shY - 8} Q ${s.shoulder} ${shY - 2} ${s.shoulder} ${shY + 40} L ${s.hip + 24} ${hipY + 14} Q 0 ${hipY + 30} ${-s.hip - 24} ${hipY + 14} Z`} fill={s.shirt} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
      {p.backpack && [-1, 1].map((x) => <line key={x} x1={x * (s.shoulder - 38)} y1={shY} x2={x * (s.shoulder - 26)} y2={shY + s.torso * 0.55} stroke="#1f5f57" strokeWidth={18} strokeLinecap="round" />)}
      <rect x={-22} y={shY - 30} width={44} height={40} rx={14} fill="#eab98d" />
      <g transform={`rotate(${p.tilt ?? 0} 0 ${shY})`}>
        <g transform={`translate(${-425 * k} ${shY + 8 - 762 * k}) scale(${k})`}>
          <Face gaze={gaze} blink={f % 83 > 78} mouth={p.mouth ?? "smile"} beard={s.beard} />
          <image href={staticFile("hair.png")} width={865} height={790} />
          <Brows up={p.mouth === "open"} />
          <Glasses />
        </g>
      </g>
      {arm(-1, p.armL ?? POSE.rest)}
      {arm(1, p.armR ?? POSE.rest)}
    </g>
  );
};
