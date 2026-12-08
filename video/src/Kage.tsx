// Kage, the ninja from harshwithai.com (same colours and headband), drawn bigger for the video.
// Origin = between the feet.
import { useCurrentFrame } from "remotion";

const LINE = "#05060f", SUIT = "#222a55", DARK = "#161b3d", CORAL = "#e8794f", MOON = "#f4e9cf";

export const Kage: React.FC<{ wave: number }> = ({ wave }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f / 4) * 14;
  const blink = f % 61 > 56;
  const o = { stroke: LINE, strokeWidth: 8, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d={`M 70 -262 Q 150 ${-300 + flap} 205 ${-270 - flap} Q 150 ${-262 + flap} 84 -238 Z`} fill={CORAL} {...o} />
      <path d={`M 72 -246 Q 140 ${-222 - flap} 188 ${-196 + flap} Q 130 ${-204 - flap} 76 -226 Z`} fill={CORAL} {...o} />
      <path d="M -70 -160 L 80 -20" stroke={LINE} strokeWidth={22} strokeLinecap="round" />
      <path d="M -70 -160 L 80 -20" stroke="#8b93c4" strokeWidth={9} strokeLinecap="round" />
      {[-34, 34].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={-62} width={44} height={56} rx={16} fill={DARK} {...o} />
          <ellipse cx={x * 1.15} cy={-8} rx={32} ry={15} fill={SUIT} {...o} />
        </g>
      ))}
      <path d="M -62 -150 Q 0 -168 62 -150 L 56 -52 Q 0 -36 -56 -52 Z" fill={SUIT} {...o} />
      <rect x={-60} y={-92} width={120} height={20} fill={CORAL} {...o} />
      <path d="M -34 -150 L 6 -108 L 36 -150" fill="none" stroke={DARK} strokeWidth={9} />
      <circle cy={-236} r={104} fill={SUIT} {...o} />
      <path d="M -99 -268 Q 0 -300 99 -268 L 103 -238 Q 0 -266 -103 -238 Z" fill={CORAL} {...o} />
      <circle cy={-268} r={13} fill={MOON} {...o} />
      <path d="M -78 -230 Q 0 -250 78 -230 Q 84 -178 40 -174 Q 0 -186 -40 -174 Q -84 -178 -78 -230 Z" fill="#ffd9b0" {...o} />
      {[-34, 34].map((x) => (
        <g key={x}>
          {blink ? (
            <path d={`M ${x - 17} -206 q 17 12 34 0`} fill="none" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
          ) : (
            <>
              <ellipse cx={x} cy={-207} rx={15} ry={20} fill={LINE} />
              <circle cx={x - 5} cy={-215} r={6} fill="#fff" />
            </>
          )}
          <path d={`M ${x - 22} ${x < 0 ? -236 : -240} Q ${x} -248 ${x + 22} ${x < 0 ? -240 : -236}`} fill="none" stroke={LINE} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      <g>
        <path d="M 56 -132 Q 90 -100 80 -68" fill="none" stroke={LINE} strokeWidth={46} strokeLinecap="round" />
        <path d="M 56 -132 Q 90 -100 80 -68" fill="none" stroke={SUIT} strokeWidth={31} strokeLinecap="round" />
        <circle cx={80} cy={-62} r={19} fill="#ffd9b0" {...o} />
      </g>
      <g transform={`rotate(${wave} -56 -134)`}>
        <path d="M -56 -134 Q -112 -128 -122 -182" fill="none" stroke={LINE} strokeWidth={46} strokeLinecap="round" />
        <path d="M -56 -134 Q -112 -128 -122 -182" fill="none" stroke={SUIT} strokeWidth={31} strokeLinecap="round" />
        <circle cx={-123} cy={-190} r={20} fill="#ffd9b0" {...o} />
      </g>
    </g>
  );
};
