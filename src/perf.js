/**
 * Frame-budget helpers shared by the background scene and the 3D lab.
 *
 * Browsers cap requestAnimationFrame differently (60 Hz, 120 Hz, or 30 Hz in
 * low-power / battery-saver modes), so "slow" has to be judged against what the
 * display actually delivers on an idle page — not against a fixed 60 fps.
 */
let baseline = null;

export function measureBaseline() {
  if (baseline) return baseline;
  baseline = new Promise((resolve) => {
    const gaps = [];
    let prev = 0;
    const tick = (t) => {
      if (prev) gaps.push(t - prev);
      prev = t;
      if (gaps.length < 24) requestAnimationFrame(tick);
      else {
        gaps.sort((a, b) => a - b);
        resolve(gaps[Math.floor(gaps.length / 2)]); // median interval in ms
      }
    };
    requestAnimationFrame(tick);
    setTimeout(() => resolve(16.7), 1500); // hidden tab etc.
  });
  return baseline;
}

/** Calls `onSlow` when frames keep arriving noticeably later than the display's cadence. */
export function createGovernor(onSlow) {
  let budget = 16.7 * 1.35;
  let time = 0;
  let frames = 0;
  let warmup = 2.5;
  measureBaseline().then((ms) => (budget = Math.max(ms, 16.7) * 1.35));
  return {
    rest(seconds = 1) {
      warmup = Math.max(warmup, seconds);
      time = frames = 0;
    },
    tick(raw) {
      if (warmup > 0) return void (warmup -= raw);
      if (raw > 0.25) return; // tab switch / breakpoint
      time += raw;
      frames++;
      if (time < 1.5) return;
      if ((time / frames) * 1000 > budget && onSlow() !== false) warmup = 1.2;
      time = frames = 0;
    },
  };
}
