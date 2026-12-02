import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// run from the repo root: pnpm wrap
const dir = "out/hubben/demo.walk.ts-walkthrough-hubben";
const raw = `${dir}/video.webm`;
const cut = "out/hubben/output.mp4";
const final = "out/hubben-final.mp4"; // out/hubben is emptied on every walk
const music = "walkthroughs/hubben/music.wav";

// "<name>-start" → "<name>-end" plays this many times faster; in the order they happen
const speedUps: Record<string, number> = {
  login: 2,
  "assign-wait": 2,
};

const markers: Record<string, number> = JSON.parse(
  readFileSync("out/markers.json", "utf8"),
);

// 1. cut: drop everything before "start", speed up the sections above
const sections: { from: number; to?: number; speed: number }[] = [];
let at = markers.start;
for (const [name, speed] of Object.entries(speedUps)) {
  const from = markers[`${name}-start`];
  const to = markers[`${name}-end`];
  sections.push({ from: at, to: from, speed: 1 }, { from, to, speed });
  at = to;
}
sections.push({ from: at, speed: 1 }); // to the end

const trims = sections.map(({ from, to, speed }, i) => {
  const end = to === undefined ? "" : `:end=${to}`;
  return `[0:v]trim=start=${from}${end},setpts=(PTS-STARTPTS)/${speed}[v${i}]`;
});
const labels = sections.map((_, i) => `[v${i}]`).join("");
const filter = [...trims, `${labels}concat=n=${sections.length}:v=1:a=0[out]`].join(";");

execFileSync(
  "ffmpeg",
  ["-y", "-i", raw, "-filter_complex", filter, "-map", "[out]", cut],
  { stdio: "inherit" },
);

// 2. music: fades in over 3s, out over the last 5s
const duration = Number(
  execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", cut],
    { encoding: "utf8" },
  ),
);
const fadeStart = duration - 5;

execFileSync(
  "ffmpeg",
  [
    "-y", "-i", cut, "-i", music,
    "-map", "0:v", "-map", "1:a",
    "-af", `afade=t=in:st=0:d=3,afade=t=out:st=${fadeStart}:d=5`,
    "-c:v", "copy", "-c:a", "aac", "-shortest",
    final,
  ],
  { stdio: "inherit" },
);
