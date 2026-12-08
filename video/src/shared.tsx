import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig, random } from "remotion";
import { loadFont } from "@remotion/google-fonts/Outfit";

export const { fontFamily } = loadFont("normal", { weights: ["500", "800"], subsets: ["latin"] });
export const C = { deep: "#0d1024", night: "#151933", panel: "#1f2550", coral: "#e8794f", moon: "#f4e9cf", ink: "#ecebf5", muted: "#a9abcc", green: "#7ee0a8" };

export const ease = (f: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(f, [from, to], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

export const usePop = (delay: number, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } });
};

export const blinkAt = (f: number) => f % 78 > 73;

// headline: words spring in one after another
export const Caption: React.FC<{ kicker: string; text: string; accent?: number[] }> = ({ kicker, text, accent = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 76, right: 76, top: 170, fontFamily }}>
      <div style={{ display: "inline-block", padding: "12px 26px", borderRadius: 99, background: C.coral, color: C.deep, fontSize: 34, fontWeight: 800, letterSpacing: 3, opacity: ease(frame, 4, 18) }}>{kicker}</div>
      <div style={{ marginTop: 28, fontSize: 96, lineHeight: 1.08, fontWeight: 800, color: C.moon, textShadow: "0 6px 24px rgba(0,0,0,.55)" }}>
        {text.split(" ").map((w, i) => {
          const k = spring({ frame: frame - 8 - i * 4, fps, config: { damping: 13 } });
          return <span key={i} style={{ display: "inline-block", marginRight: 24, translate: `0px ${(1 - k) * 60}px`, opacity: k, color: accent.includes(i) ? C.coral : C.moon }}>{w}</span>;
        })}
      </div>
    </div>
  );
};

export const Stars: React.FC<{ n?: number; height?: number }> = ({ n = 70, height = 1200 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => (
        <circle key={i} cx={random(`x${i}`) * 1080} cy={random(`y${i}`) * height} r={2 + random(`r${i}`) * 3} fill={C.moon} opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 14 + i))} />
      ))}
    </>
  );
};

// full-frame svg with a slow camera push-in
export const Stage: React.FC<{ background: string; children: React.ReactNode }> = ({ background, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background }}>
      <AbsoluteFill style={{ scale: String(interpolate(frame, [0, durationInFrames], [1, 1.07])), transformOrigin: "50% 70%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
