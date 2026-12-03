
import { useState, useRef } from 'react'

import XPGuide from './components/XPGuide'

import {
  createGameSessionId,
  calculateNumberGuessXP,
  saveGameScore,
} from './utils/scoreService'

import './NumberGuess.css'

function NumberGuess() {
  const [secretNumber, setSecretNumber] = useState(
    () => Math.floor(Math.random() * 100) + 1
  )

  const [guess, setGuess] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState(
    'Guess a number between 1 and 100!'
  )
  const [won, setWon] = useState(false)
  const [history, setHistory] = useState([])

  // XP reward states
  const [earnedXP, setEarnedXP] = useState(0)
  const [saving, setSaving] = useState(false)
  const [scoreSaved, setScoreSaved] = useState(false)
  const [scoreMessage, setScoreMessage] = useState('')
  const [canRetry, setCanRetry] = useState(false)

  // Score submission protection
  const completedRef = useRef(false)
  const savingRef = useRef(false)
  const sessionIdRef = useRef(null)
  const savedRef = useRef(false)

  // Save score to MongoDB
  async function submitScore(xp) {
    if (savingRef.current || savedRef.current) return

    savingRef.current = true

    setSaving(true)
    setCanRetry(false)
    setScoreMessage('Saving your score...')

    try {
      const result = await saveGameScore(
        'number-guess',
        xp,
        sessionIdRef.current
      )

      if (result.success) {
        savedRef.current = true

        setScoreSaved(true)
        setScoreMessage(`✓ +${xp} XP SAVED!`)

      } else if (result.guest) {
        setScoreMessage(
          'Guest mode — Login to save your XP!'
        )

      } else if (result.duplicate) {
        savedRef.current = true

        setScoreSaved(true)
        setScoreMessage('✓ Score already saved!')

      } else {
        setScoreMessage(result.message)
        setCanRetry(!result.expired)
      }

    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  // Check player's guess
  function checkGuess(event) {
    event.preventDefault()

    if (won || completedRef.current) return

    const number = Number(guess)

    if (
      guess.trim() === '' ||
      !Number.isInteger(number) ||
      number < 1 ||
      number > 100
    ) {
      setMessage(
        '⚠ Enter a valid number between 1 and 100!'
      )
      return
    }

    const newAttempts = attempts + 1

    setAttempts(newAttempts)

    setHistory(prev => [
      ...prev,
      {
        number,
        result:
          number === secretNumber
            ? 'correct'
            : number < secretNumber
            ? 'low'
            : 'high',
      },
    ])

    if (number === secretNumber) {
      completedRef.current = true

      setWon(true)

      setMessage(
        `🎉 Correct! You guessed it in ${newAttempts} attempts!`
      )

      const xp = calculateNumberGuessXP(newAttempts)

      setEarnedXP(xp)

      sessionIdRef.current = createGameSessionId()

      submitScore(xp)

    } else if (number < secretNumber) {
      setMessage('📈 Too low! Try a higher number.')

    } else {
      setMessage('📉 Too high! Try a lower number.')
    }

    setGuess('')
  }

  // Restart game
  function restartGame() {
    if (savingRef.current) return

    setSecretNumber(
      Math.floor(Math.random() * 100) + 1
    )

    setGuess('')
    setAttempts(0)

    setMessage(
      'Guess a number between 1 and 100!'
    )

    setWon(false)
    setHistory([])

    // Reset XP reward states
    setEarnedXP(0)
    setSaving(false)
    setScoreSaved(false)
    setScoreMessage('')
    setCanRetry(false)

    completedRef.current = false
    savingRef.current = false
    savedRef.current = false
    sessionIdRef.current = null
  }

  return (
    <div className="guess-page">

      <div className="guess-card">

        <p className="guess-label">
          PIXEL QUEST / GAME 01
        </p>

        <div className="target-icon">
          🎯
        </div>

        <h1>
          NUMBER <span>GUESS</span>
        </h1>

        <p className="guess-description">
          A secret number is waiting. Can you find it?
        </p>

        {/* XP Rewards Guide */}
        <XPGuide game="number-guess" />

        {/* Game Statistics */}
        <div className="attempt-box">

          <div className="guess-stat">
            <span>RANGE</span>
            <strong>1–100</strong>
          </div>

          <div className="guess-stat">
            <span>ATTEMPTS</span>
            <strong>{attempts}</strong>
          </div>

        </div>

        {/* Guess Controls */}
        {!won && (

          <form
            className="guess-controls"
            onSubmit={checkGuess}
          >

            <input
              type="number"
              min="1"
              max="100"
              step="1"
              value={guess}
              onChange={event =>
                setGuess(event.target.value)
              }
              placeholder="Enter your guess"
              aria-label="Your guess"
              autoComplete="off"
            />

            <button
              type="submit"
              disabled={saving}
            >
              GUESS ↗
            </button>

          </form>

        )}

        {/* Game Message */}
        <p
          className={`guess-message ${
            won ? 'won' : ''
          }`}
          role="status"
        >
          {message}
        </p>

        {/* Guess History */}
        {history.length > 0 && (

          <div className="history">

            <p>YOUR GUESSES</p>

            <div className="history-list">

              {history.map((item, index) => (

                <span
                  key={index}
                  className={item.result}
                >

                  {item.number}

                  <small>
                    {item.result === 'correct'
                      ? ' ✓'
                      : item.result === 'low'
                      ? ' ↑'
                      : ' ↓'}
                  </small>

                </span>

              ))}

            </div>

          </div>

        )}

        {/* XP Reward */}
        {won && (

          <div className="pq-xp-reward">

            <div className="pq-xp-icon">
              ⚡
            </div>

            <p>QUEST COMPLETE</p>

            <h2>+{earnedXP} XP</h2>

            <span
              className={
                scoreSaved
                  ? 'pq-xp-status saved'
                  : 'pq-xp-status'
              }
              role="status"
            >
              {scoreMessage}
            </span>

            {canRetry && (

              <button
                className="pq-xp-retry"
                onClick={() => submitScore(earnedXP)}
                disabled={saving}
              >
                ↻ RETRY SAVING SCORE
              </button>

            )}

          </div>

        )}

        {/* Restart Button */}
        <button
          className="restart-btn"
          onClick={restartGame}
          disabled={saving}
        >
          {saving
            ? 'SAVING SCORE...'
            : won
            ? '↻ PLAY AGAIN'
            : '↻ RESTART GAME'}
        </button>

      </div>

    </div>
  )
}

export default NumberGuess
