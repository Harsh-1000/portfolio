# Harsh story video (Remotion)

Source of the 31 second reel on the portfolio hero (`assets/harsh-story.mp4` / `.webm`).
Vertical 1080x1920, 30fps, 930 frames, composition id `HarshStory`.
**Read `CLAUDE.md` in this folder first** if you are an AI session asked to edit the video.

## Setup
```bash
cd video
npm install --include=dev
# AI skills Remotion work used (optional, reinstallable, listed in skills-lock.json):
npx skills add remotion-dev/skills
```

## Edit and preview
```bash
npm run dev            # Remotion Studio
python3 make-sound.py  # regenerates public/soundtrack.wav (timings match Scenes.tsx)
npx tsc --noEmit       # type check
```

## Render and ship to the site
```bash
npx remotion render HarshStory out/harsh-story.mp4
# MP4 for the site (H.264 + AAC, 720x1280)
ffmpeg -y -i out/harsh-story.mp4 -vf scale=720:1280 -c:v libx264 -crf 26 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k ../assets/harsh-story.mp4
# WebM fallback (VP9 + Opus)
ffmpeg -y -i out/harsh-story.mp4 -vf scale=720:1280 -c:v libvpx-vp9 -crf 36 -b:v 0 \
  -c:a libopus -b:a 80k ../assets/harsh-story.webm
```
Then bump `?v=` on `SRC`/`ALT` in `js/story.js`. If video length changes, update `LIKE_AT` and
`CLAP_AT` in `js/story.js` and the "31s" mentions (none are shown on the button now).
