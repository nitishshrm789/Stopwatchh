document.addEventListener("DOMContentLoaded", () => {
  const display = document.getElementById("display");
  const startStopBtn = document.getElementById("startStop");
  const lapBtn = document.getElementById("lap");
  const resetBtn = document.getElementById("reset");
  const lapsList = document.getElementById("laps");

  let running = false;
  let startTime = 0;
  let elapsed = 0; // ms accumulated when stopped
  let rafId = null;
  let laps = [];

  function formatTime(ms) {
    const centis = Math.floor(ms / 10);
    const cs = centis % 100;
    const totalSeconds = Math.floor(centis / 100);
    const s = totalSeconds % 60;
    const m = Math.floor(totalSeconds / 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(
      2,
      "0"
    )}.${String(cs).padStart(2, "0")}`;
  }

  function updateDisplay(now) {
    const current = running ? now - startTime + elapsed : elapsed;
    display.textContent = formatTime(current);
  }

  function tick() {
    updateDisplay(performance.now());
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    startTime = performance.now();
    running = true;
    startStopBtn.textContent = "Stop";
    startStopBtn.setAttribute("aria-pressed", "true");
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    elapsed = performance.now() - startTime + elapsed;
    running = false;
    startStopBtn.textContent = "Start";
    startStopBtn.setAttribute("aria-pressed", "false");
    cancelAnimationFrame(rafId);
    updateDisplay(performance.now());
  }

  function reset() {
    running = false;
    startTime = 0;
    elapsed = 0;
    laps = [];
    display.textContent = "00:00.00";
    startStopBtn.textContent = "Start";
    startStopBtn.setAttribute("aria-pressed", "false");
    lapBtn.disabled = true;
    resetBtn.disabled = true;
    cancelAnimationFrame(rafId);
    renderLaps();
  }

  function recordLap() {
    const current = running ? performance.now() - startTime + elapsed : elapsed;
    const prevTotal = laps.length ? laps[0].total : 0; // laps stored newest-first
    const lapEntry = {
      number: laps.length + 1,
      total: current,
      split: current - prevTotal,
    };
    laps.unshift(lapEntry);
    renderLaps();
  }

  function renderLaps() {
    lapsList.innerHTML = "";
    for (let i = 0; i < laps.length; i++) {
      const li = document.createElement("li");
      const lap = laps[i];
      li.innerHTML = `<span class="lap-num">Lap ${
        lap.number
      }</span><span class="lap-time">${formatTime(
        lap.total
      )}</span><span class="lap-diff">+${formatTime(lap.split)}</span>`;
      lapsList.appendChild(li);
    }
  }

  startStopBtn.addEventListener("click", () => {
    if (!running) start();
    else stop();
  });

  lapBtn.addEventListener("click", () => {
    if (!lapBtn.disabled) recordLap();
  });

  resetBtn.addEventListener("click", () => reset());

  // keyboard shortcuts: Space = start/stop, L = lap, R = reset
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      // Avoid toggling when focus is on an input
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      )
        return;
      e.preventDefault();
      startStopBtn.click();
      return;
    }
    const key = e.key.toLowerCase();
    if (key === "l") {
      lapBtn.click();
    }
    if (key === "r") {
      resetBtn.click();
    }
  });

  // initialize
  display.textContent = "00:00.00";
});
