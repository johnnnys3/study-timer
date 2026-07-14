#!/usr/bin/env bash
#
# rec.sh — zero-dependency full-screen recorder for building-in-public content.
# Uses macOS's built-in `screencapture -v`. No ffmpeg / brew needed.
#
# Usage:
#   scripts/rec.sh start [label]   Start a background recording (e.g. a coding session)
#   scripts/rec.sh stop            Stop the current recording and finalize the file
#   scripts/rec.sh clip [seconds]  Record a fixed-length clip (default 30s), blocks until done
#   scripts/rec.sh status          Show whether a recording is running
#
# Recordings land in ./recordings/ as timestamped .mov files.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTDIR="$ROOT/recordings"
PIDFILE="$OUTDIR/.rec.pid"
mkdir -p "$OUTDIR"

stamp() { date +%Y%m%d-%H%M%S; }

is_running() {
  [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null
}

start() {
  if is_running; then
    echo "rec: already recording (pid $(cat "$PIDFILE")). Run 'stop' first." >&2
    return 0   # don't fail npm hooks if a recording is already up
  fi
  local label="${1:-session}"
  local out="$OUTDIR/$(stamp)-${label}.mov"
  # -v video, -C capture cursor. Records full screen until it receives SIGINT.
  screencapture -v -C "$out" &
  echo $! > "$PIDFILE"
  echo "$out" > "$OUTDIR/.rec.current"
  echo "rec: recording → ${out#$ROOT/}  (pid $!)"
}

stop() {
  if ! is_running; then
    echo "rec: nothing to stop."
    rm -f "$PIDFILE"
    return 0
  fi
  local pid; pid="$(cat "$PIDFILE")"
  kill -INT "$pid" 2>/dev/null || true   # SIGINT = same as Ctrl-C, finalizes the .mov
  # give screencapture a moment to flush and close the file cleanly
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.3
  done
  rm -f "$PIDFILE"
  local cur; cur="$(cat "$OUTDIR/.rec.current" 2>/dev/null || true)"
  rm -f "$OUTDIR/.rec.current"
  [[ -n "$cur" && -f "$cur" ]] && echo "rec: saved ${cur#$ROOT/} ($(du -h "$cur" | cut -f1))" || echo "rec: stopped."
}

clip() {
  local secs="${1:-30}"
  local out="$OUTDIR/$(stamp)-clip.mov"
  echo "rec: recording ${secs}s clip → ${out#$ROOT/} …"
  # -V records for a fixed duration then finalizes on its own.
  screencapture -v -C -V "$secs" "$out"
  echo "rec: saved ${out#$ROOT/} ($(du -h "$out" | cut -f1))"
}

status() {
  if is_running; then
    echo "rec: RECORDING (pid $(cat "$PIDFILE")) → $(cat "$OUTDIR/.rec.current" 2>/dev/null)"
  else
    echo "rec: idle."
  fi
}

cmd="${1:-status}"; shift || true
case "$cmd" in
  start)  start "$@" ;;
  stop)   stop ;;
  clip)   clip "$@" ;;
  status) status ;;
  *) echo "usage: rec.sh {start [label]|stop|clip [seconds]|status}" >&2; exit 1 ;;
esac
