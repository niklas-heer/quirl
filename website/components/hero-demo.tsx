'use client';

import { count } from '@/lib/site-counts';

export function HeroDemo() {
  return (
    <video
      className="terminal-video"
      poster="/quirl-demo-poster.png"
      controls
      muted
      preload="none"
      playsInline
      onPlaying={() => count('video')}
      width={1200}
      height={720}
      aria-label="Quirl v0.7.0 demo: familiar commands with project-aware completion, pasted Bash loops and setup scripts, typed data tables with sort-by, group-by, and math, and sandboxed Lua"
      aria-describedby="demo-recording-context"
    >
      <source src="/quirl-demo.webm" type="video/webm" />
      <source src="/quirl-demo.mp4" type="video/mp4" />
      <a href="/quirl-demo.mp4">Watch the Quirl product tour.</a>
    </video>
  );
}
