import { useState, useEffect } from 'react'
import './App.css'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

function App() {
  const [seconds, setSeconds] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<'focus' | 'break'>('focus')
  const [sessions, setSessions] = useState(0)

  // Format a number of seconds as "MM:SS", e.g. 1500 -> "25:00".
  function formatTime(totalSeconds: number) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const remainingSeconds = String(totalSeconds % 60).padStart(2, '0');

    return `${minutes}:${remainingSeconds}`;
  }

  // Tick down once per second while running; the cleanup stops the old
  // interval when `isRunning` flips or the component unmounts.
  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const intervalId = setInterval(() => {
      setSeconds(s => s - 1);
    }, 1000);

    const cleanup = () => clearInterval(intervalId);
    return cleanup;
  }, [isRunning]);

  // Button handlers. Reset stops the timer and restores the current mode's full length.
  function handleStart() {
    setIsRunning(true);
  }

  function handlePause() {
    setIsRunning(false);
  }

  function handleReset() {
    setIsRunning(false);
    setSeconds(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }
  // When the clock hits zero: switch focus <-> break and count finished focus sessions.
  useEffect(() => {
    if (seconds === 0) {
      if (mode === 'focus') {
        setMode('break');
        setSeconds(BREAK_SECONDS);
        setSessions(s => s + 1);
      } else {
        setMode('focus');
        setSeconds(FOCUS_SECONDS);
      }
    }
  }, [seconds, mode]);

  return (
    <main className="app">
      <p className="mode">{mode === 'focus' ? 'Focus' : 'Break'}</p>

      <h1 className="clock">{formatTime(seconds)}</h1>

      <div className="controls">
        <button type="button" onClick={handleStart}>Start</button>
        <button type="button" onClick={handlePause}>Pause</button>
        <button type="button" onClick={handleReset}>Reset</button>
      </div>

      <p className="sessions">Sessions today: {sessions}</p>
    </main>
  )
}

export default App
