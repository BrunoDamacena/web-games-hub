export function createTimer(element) {
  // Time counted before the current run; time with the page closed never counts.
  let counted = 0;
  let startedAt = null;
  let interval;

  const elapsed = () => counted + (startedAt === null ? 0 : Date.now() - startedAt);
  const show = () => {
    const seconds = Math.floor(elapsed() / 1000);
    element.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };
  const stop = () => {
    counted = elapsed();
    startedAt = null;
    clearInterval(interval);
    interval = undefined;
    show();
  };

  return {
    elapsed,
    stop,
    // Does nothing while the timer is already running.
    start() {
      startedAt ??= Date.now();
      interval ??= setInterval(show, 500);
    },
    // Leaves the timer stopped at the given time.
    reset(milliseconds = 0) {
      stop();
      counted = milliseconds;
      show();
    },
  };
}
