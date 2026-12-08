import { AbsoluteFill, Composition, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { Audio } from "@remotion/media";
import { Agents, Awards, Bedroom, Campus, Finale, Office } from "./Scenes";
import { C } from "./shared";

const T = 15; // transition length in frames

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", top: 0, left: 0, height: 14, background: C.coral, width: `${interpolate(f, [0, 929], [0, 100])}%` }} />;
};

// 165+195+165+180+135+165 = 1005 frames, minus 5 overlapping transitions = 930 = 31s
export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: C.deep }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={165}><Bedroom /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={195}><Campus /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom-left" })} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={165}><Office /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={springTiming({ durationInFrames: T, config: { damping: 200 } })} />
      <TransitionSeries.Sequence durationInFrames={180}><Agents /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={135}><Awards /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={165}><Finale /></TransitionSeries.Sequence>
    </TransitionSeries>
    <Audio src={staticFile("soundtrack.wav")} />
    <Progress />
  </AbsoluteFill>
);

export const MyComposition = () => <Composition id="HarshStory" component={Story} durationInFrames={930} fps={30} width={1080} height={1920} />;
