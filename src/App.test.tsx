import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const clock = () => screen.getByRole('heading', { level: 1 })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const advance = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000))

describe('App (Pomodoro timer)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts in focus mode at 25:00 with zero sessions', () => {
    render(<App />)
    expect(screen.getByText('Focus')).toBeInTheDocument()
    expect(clock()).toHaveTextContent('25:00')
    expect(screen.getByText('Sessions today: 0')).toBeInTheDocument()
  })

  it('does not tick until Start is pressed', () => {
    render(<App />)
    advance(10)
    expect(clock()).toHaveTextContent('25:00')
  })

  it('counts down once per second after Start', () => {
    render(<App />)
    click('Start')
    advance(5)
    expect(clock()).toHaveTextContent('24:55')
  })

  it('formats single-digit seconds with a leading zero', () => {
    render(<App />)
    click('Start')
    advance(25 * 60 - 249) // 4:09 remaining
    expect(clock()).toHaveTextContent('04:09')
  })

  it('stops counting after Pause and resumes from the same time', () => {
    render(<App />)
    click('Start')
    advance(3)
    click('Pause')
    advance(30)
    expect(clock()).toHaveTextContent('24:57')
    click('Start')
    advance(2)
    expect(clock()).toHaveTextContent('24:55')
  })

  it('Reset stops the timer and restores 25:00', () => {
    render(<App />)
    click('Start')
    advance(10)
    click('Reset')
    expect(clock()).toHaveTextContent('25:00')
    advance(10)
    expect(clock()).toHaveTextContent('25:00')
  })

  it('switches to a 5-minute break and counts the session when focus ends', () => {
    render(<App />)
    click('Start')
    advance(25 * 60)
    expect(screen.getByText('Break')).toBeInTheDocument()
    expect(clock()).toHaveTextContent('05:00')
    expect(screen.getByText('Sessions today: 1')).toBeInTheDocument()
  })

  it('returns to focus after a break without counting another session', () => {
    render(<App />)
    click('Start')
    advance(25 * 60)
    advance(5 * 60)
    expect(screen.getByText('Focus')).toBeInTheDocument()
    expect(clock()).toHaveTextContent('25:00')
    expect(screen.getByText('Sessions today: 1')).toBeInTheDocument()
  })

  it('Reset during a break restores 05:00', () => {
    render(<App />)
    click('Start')
    advance(25 * 60)
    advance(30)
    click('Reset')
    expect(clock()).toHaveTextContent('05:00')
  })
})
