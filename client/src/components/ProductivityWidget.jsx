import { useEffect, useMemo, useState } from "react";

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

export default function ProductivityWidget({ tasks }) {
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingTasks = useMemo(
    () => tasks.filter((task) => !task.completed),
    [tasks]
  );
  const completionPercentage = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current > 1) return current - 1;
        setMode((currentMode) => {
          const nextMode = currentMode === "focus" ? "break" : "focus";
          setSecondsLeft(nextMode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS);
          return nextMode;
        });
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const resetTimer = () => {
    setIsRunning(false);
    setMode("focus");
    setSecondsLeft(FOCUS_SECONDS);
  };

  return (
    <section className="productivity-widget" aria-labelledby="productivity-title">
      <div className="widget-heading">
        <div>
          <p className="eyebrow">Today at a glance</p>
          <h2 id="productivity-title">Productivity snapshot</h2>
        </div>
        <span className="progress-badge">{completionPercentage}%</span>
      </div>

      <div className="progress-track" aria-label={`${completionPercentage}% of tasks completed`}>
        <span style={{ width: `${completionPercentage}%` }} />
      </div>
      <p className="progress-copy">
        {tasks.length === 0
          ? "Add a task to start building momentum."
          : `${completedCount} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} complete`}
      </p>

      <div className="next-task">
        <p className="eyebrow">Next up</p>
        <p className="next-task-title">
          {remainingTasks[0]?.title || "All caught up — nice work."}
        </p>
      </div>

      <div className="focus-sprint" aria-live="polite">
        <div className="sprint-header">
          <div>
            <p className="eyebrow">Focus sprint</p>
            <strong>{mode === "focus" ? "Work session" : "Short break"}</strong>
          </div>
          <span className="timer">{formatTime(secondsLeft)}</span>
        </div>
        <p className="sprint-copy">
          {mode === "focus"
            ? "Work on your next task without distractions."
            : "Recharge before your next focused session."}
        </p>
        <div className="sprint-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => setIsRunning((running) => !running)}
            disabled={remainingTasks.length === 0 && mode === "focus"}
          >
            {isRunning ? "Pause sprint" : mode === "focus" ? "Start sprint" : "Start break"}
          </button>
          <button type="button" className="secondary-button" onClick={resetTimer}>
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
