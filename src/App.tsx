import { useState, useEffect } from 'react'
import './App.css'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

function App() {
  const [seconds, setSeconds] = useState(FOCUS_SECONDS)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState('focus') // 'focus' | 'break'
  const [sessions, setSessions] = useState(0)

  // STEP 1 — format `seconds` as "MM:SS".
  // TODO: return a string like "25:00" / "04:09".
  
  function formatTime(totalSeconds: number) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const remainingSeconds = String(totalSeconds % 60).padStart(2, '0');

    return `${minutes}:${remainingSeconds}`;
  }

  // STEP 2 — tick down once per second while running.
  // TODO:      if !isRunning, do nothing.
  //            else start a setInterval that does setSeconds(s => s - 1) every 1000ms.
  //            RETURN a cleanup function that calls clearInterval — this is what
  //            stops the old timer when isRunning flips or the component unmounts.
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

  // STEP 3 — button handlers.
  // TODO: start = setIsRunning(true); pause = setIsRunning(false).
  //            reset = stop and set seconds back to the current mode's full length.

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
  // STEP 4 — when the clock hits zero: switch focus<->break, bump the counter
  // on a finished focus session, and play a sound. We'll wire this together
  // once steps 1-3 work.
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
        {/* TODO(you): wire onClick to your handlers from step 3 */}
        <button type="button" onClick={handleStart}>Start</button>
        <button type="button" onClick={handlePause}>Pause</button>
        <button type="button" onClick={handleReset}>Reset</button>
      </div>

      <p className="sessions">Sessions today: {sessions}</p>
    </main>
  )
}

export default App
