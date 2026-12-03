
import { useState, useRef, useEffect } from 'react'

import XPGuide from './components/XPGuide'

import {
  createGameSessionId,
  calculateReactionXP,
  saveGameScore,
} from './utils/scoreService'

import './ReactionTest.css'

function ReactionTest() {
  const [status, setStatus] = useState('idle')
  const [reaction, setReaction] = useState(null)
  const [best, setBest] = useState(null)
  const [rounds, setRounds] = useState(0)

  // XP reward states
  const [earnedXP, setEarnedXP] = useState(0)
  const [saving, setSaving] = useState(false)
  const [scoreSaved, setScoreSaved] = useState(false)
  const [scoreMessage, setScoreMessage] = useState('')
  const [canRetry, setCanRetry] = useState(false)

  // Game references
  const timeoutRef = useRef(null)
  const startTime = useRef(0)
  const statusRef = useRef('idle')

  // Score submission protection
  const savingRef = useRef(false)
  const savedRef = useRef(false)
  const sessionIdRef = useRef(null)

  // Clean up timer
  useEffect(() => {
    return () => clearTimeout(timeoutRef.current)
  }, [])

  // Update game status
  function updateStatus(nextStatus) {
    statusRef.current = nextStatus
    setStatus(nextStatus)
  }

  // Reset XP display
  function resetXP() {
    setEarnedXP(0)
    setSaving(false)
    setScoreSaved(false)
    setScoreMessage('')
    setCanRetry(false)

    savedRef.current = false
    sessionIdRef.current = null
  }

  // Save score to MongoDB
  async function submitScore(xp) {
    if (savingRef.current || savedRef.current) return

    savingRef.current = true

    setSaving(true)
    setCanRetry(false)
    setScoreMessage('Saving your score...')

    try {
      const result = await saveGameScore(
        'reaction-test',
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

  // Start a new reaction round
  function startGame() {
    if (savingRef.current) return

    clearTimeout(timeoutRef.current)

    resetXP()

    updateStatus('waiting')

    const delay = Math.random() * 4000 + 1500

    timeoutRef.current = setTimeout(() => {
      startTime.current = performance.now()

      updateStatus('ready')

    }, delay)
  }

  // Handle reaction zone clicks
  function handleClick() {
    if (savingRef.current) return

    const currentStatus = statusRef.current

    if (
      currentStatus === 'idle' ||
      currentStatus === 'result' ||
      currentStatus === 'early'
    ) {
      startGame()

    } else if (currentStatus === 'waiting') {
      clearTimeout(timeoutRef.current)

      updateStatus('early')

    } else if (currentStatus === 'ready') {

      const time = Math.round(
        performance.now() - startTime.current
      )

      // Prevent duplicate round completion
      updateStatus('result')

      setReaction(time)

      setBest(prev =>
        prev === null
          ? time
          : Math.min(prev, time)
      )

      setRounds(prev => prev + 1)

      // Calculate XP reward
      const xp = calculateReactionXP(time)

      setEarnedXP(xp)

      // Unique ID for this round
      sessionIdRef.current = createGameSessionId()

      // Automatically save XP
      submitScore(xp)
    }
  }

  // Reset game statistics
  function resetGame() {
    if (savingRef.current) return

    clearTimeout(timeoutRef.current)

    updateStatus('idle')

    setReaction(null)
    setBest(null)
    setRounds(0)

    startTime.current = 0

    resetXP()
  }

  // Reaction speed rating
  function getRating() {
    if (reaction === null) return ''

    if (reaction < 200) {
      return '🔥 Lightning fast!'
    }

    if (reaction < 300) {
      return '⚡ Excellent reflexes!'
    }

    if (reaction < 400) {
      return '🎯 Nice reaction!'
    }

    return '💪 Keep practicing!'
  }

  const messages = {
    idle: 'CLICK TO START',
    waiting: 'WAIT FOR GREEN...',
    ready: 'CLICK NOW!',
    early: 'TOO EARLY!',
    result: `${reaction} ms`,
  }

  const descriptions = {
    idle: 'Test your reaction speed.',
    waiting: "Don't click yet!",
    ready: 'As fast as possible!',
    early: 'Click to try again.',
    result: saving
      ? 'Saving your XP...'
      : getRating() + ' Click to play again.',
  }

  return (
    <div className="reaction-page">

      <div className="reaction-container">

        <p className="reaction-label">
          PIXEL QUEST / GAME 03
        </p>

        <h1>
          REACTION <span>TEST</span>
        </h1>

        <p className="reaction-subtitle">
          Think fast. Click faster.
        </p>

        {/* XP Rewards Guide */}
        <XPGuide game="reaction-test" />

        {/* Game Statistics */}
        <div className="reaction-stats">

          <div>
            <p>LAST REACTION</p>

            <strong>
              {reaction === null
                ? '—'
                : `${reaction} ms`}
            </strong>
          </div>

          <div>
            <p>PERSONAL BEST</p>

            <strong>
              {best === null
                ? '—'
                : `${best} ms`}
            </strong>
          </div>

          <div>
            <p>ROUNDS</p>

            <strong>
              {rounds}
            </strong>
          </div>

        </div>

        {/* Reaction Zone */}
        <button
          type="button"
          className={`reaction-zone ${status}`}
          onClick={handleClick}
          disabled={saving}
        >

          <span className="reaction-icon">

            {status === 'early'
              ? '❌'
              : status === 'waiting'
              ? '✋'
              : status === 'result'
              ? '🏆'
              : '⚡'}

          </span>

          <strong>
            {messages[status]}
          </strong>

          <small>
            {descriptions[status]}
          </small>

        </button>

        {/* XP Reward */}
        {status === 'result' && (

          <div className="pq-xp-reward">

            <div className="pq-xp-icon">
              ⚡
            </div>

            <p>REACTION COMPLETE</p>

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
                type="button"
                className="pq-xp-retry"
                onClick={() =>
                  submitScore(earnedXP)
                }
                disabled={saving}
              >
                ↻ RETRY SAVING SCORE
              </button>

            )}

          </div>

        )}

        {/* Reset Button */}
        <button
          type="button"
          className="reaction-reset"
          onClick={resetGame}
          disabled={saving}
        >
          {saving
            ? 'SAVING SCORE...'
            : '↻ RESET STATS'}
        </button>

      </div>

    </div>
  )
}

export default ReactionTest
