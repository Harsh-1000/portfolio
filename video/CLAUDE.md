# Context for AI sessions editing the story video

## What this is
A ~31s animated reel about Harsh Sharma, made with Remotion + React + SVG. Embedded in the
portfolio by `js/story.js` (play button on the hero picture, Kage brings a phone with a ninja-smoke
trick, likes and forwards the reel, then stands by the picture). Final approved version = "v10".

## Story (scenes, in frames @30fps; 5 transitions of 15 frames overlap)
1. Bedroom 165: curious kid in Agra discovers code. Kid stage.
2. Campus 195: walks toward camera, stops ~frame 96, graduation cap drops, gold banner
   "B.Tech CSE · HONOURS / GLA University · Class of 2024", confetti. Student stage.
3. Office 165: backend intern / engineer at work. Adult stage (beard).
4. Agents 180: MCP servers, RAG, agents.
5. Awards 135: two WNC company awards.
6. Finale 165: Kage (ninja mascot) flips in, bubble "Hi, I'm Kage! Ask me anything, I'll help you
   out.", harshwithai.com button.
Total 930 frames. The user wanted 31s ("32s felt too long, make 31 so it feels smooth").

## Files
- `src/Character.tsx` jointed SVG character. Arms are quadratic curves through an elbow point.
  Face is a drawn front-facing face (moving eyes via `gazeAt`, blink every 83 frames, mouth
  smile/open/focus, square glasses with level temple sticks, beard on adult). `public/hair.png`
  is the hair cut out from the cartoon picture and drawn over the face. Exports Character, POSE,
  mix, nudge, gazeAt, BODY.
- `src/Scenes.tsx` the six scenes. `src/Kage.tsx` big ninja in the site's colours.
- `src/shared.tsx` palette `C`, ease, usePop, Caption, Stars, Stage.
- `src/Composition.tsx` TransitionSeries + `<Audio src={staticFile("soundtrack.wav")}/>` + progress bar.
- `make-sound.py` synthesizes the soundtrack with Python's `wave` (music loop, keys, whooshes,
  chimes, thuds, pops). Event timings are hard-coded to scene frames (+30 frames offset after
  frame 285 for the longer college scene). Change scene lengths => update both.
- `public/head.png`, `public/hair.png` cut from the cartoon picture used on the site.

## Feedback the user gave (keep these true)
- Arms and legs must not move weirdly: slow walk, elbow-curve arms.
- Face must look straight at the viewer, not tilted or side view like the source art; eyes should
  look in sensible directions per scene (gaze keyframes).
- Glasses are square, temple sticks level.
- Sound is wanted. Use original generated audio, no third-party music.
- The college (B.Tech Honours) moment must be on screen long enough to register.
- Total length 31s.
- Kage appears at the end, introduced as the site's chat helper.

## Prompt that started it (paraphrased)
"Make a short animated story of my life (kid in Agra coding, B.Tech from GLA University with
honours, work at WNC, AI agents, two awards) in the style of my cartoon picture on the site, with
Kage at the end. Use Remotion and its skills."
Skills used: remotion-best-practices, remotion-captions, remotion-multimedia,
remotion-interactivity and the other `remotion-*` skills from `remotion-dev/skills`
(see `skills-lock.json`). Also the Remotion packages: transitions, google-fonts (Outfit), media.

## Site-side behaviour (not in this folder)
`js/story.js`, `css/story.css`, `sections/hero.html`. Constants `LIKE_AT` 9.4s and `CLAP_AT` 21.8s
sync Kage's like and "Two awards!" to the video. Never add a "31s" label to the button (user
asked to remove it). Fallbacks: MP4 + WebM sources, muted autoplay with "Tap for sound",
failure panel with "Open the video" link.

## Git rules for this repo
Commit as Harsh-1000 only, no Co-Authored-By or any Claude attribution lines.
