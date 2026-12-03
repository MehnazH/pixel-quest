
import { useState, useEffect, useRef, useCallback } from 'react'

import XPGuide from './components/XPGuide'

import {
  createGameSessionId,
  calculateMemoryMatchXP,
  saveGameScore,
} from './utils/scoreService'

import './MemoryMatch.css'

const symbols = [
  '🎮',
  '👾',
  '🚀',
  '⚡',
  '💎',
  '🔥',
  '🎯',
  '🏆',
]

// Shuffle cards
function shuffleCards() {
  const deck = [...symbols, ...symbols].map(
    (symbol, index) => ({
      id: index,
      symbol,
    })
  )

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }

  return deck
}

function MemoryMatch() {
  const [cards, setCards] = useState(shuffleCards)
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)

  // XP reward states
  const [earnedXP, setEarnedXP] = useState(0)
  const [saving, setSaving] = useState(false)
  const [scoreSaved, setScoreSaved] = useState(false)
  const [scoreMessage, setScoreMessage] = useState('')
  const [canRetry, setCanRetry] = useState(false)

  // Score submission protection
  const completedRef = useRef(false)
  const savingRef = useRef(false)
  const savedRef = useRef(false)
  const sessionIdRef = useRef(null)

  const won = matched.length === cards.length

  // Game timer
  useEffect(() => {
    if (!started || won) return

    const timer = setInterval(() => {
      setSeconds(prev => prev + 1)
    }, 1000)

    return () => clearInterval(timer)

  }, [started, won])

  // Check matching cards
  useEffect(() => {
    if (flipped.length !== 2) return

    const [first, second] = flipped

    const isMatch =
      cards[first].symbol === cards[second].symbol

    const timeout = setTimeout(() => {
      if (isMatch) {
        setMatched(prev => [
          ...prev,
          first,
          second,
        ])
      }

      setFlipped([])

    }, isMatch ? 300 : 800)

    return () => clearTimeout(timeout)

  }, [flipped, cards])

  // Save score to MongoDB
  const submitScore = useCallback(async (xp) => {
    if (savingRef.current || savedRef.current) return

    savingRef.current = true

    setSaving(true)
    setCanRetry(false)
    setScoreMessage('Saving your score...')

    try {
      const result = await saveGameScore(
        'memory-match',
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
  }, [])

  // Automatically save XP after victory
  useEffect(() => {
    if (!won || completedRef.current) return

    completedRef.current = true

    const xp = calculateMemoryMatchXP(moves)

    setEarnedXP(xp)

    sessionIdRef.current = createGameSessionId()

    submitScore(xp)

  }, [won, moves, submitScore])

  // Flip a card
  function flipCard(index) {
    if (
      won ||
      flipped.length >= 2 ||
      flipped.includes(index) ||
      matched.includes(index)
    ) {
      return
    }

    if (!started) {
      setStarted(true)
    }

    setFlipped(prev => [...prev, index])

    if (flipped.length === 1) {
      setMoves(prev => prev + 1)
    }
  }

  // Restart game
  function restartGame() {
    if (savingRef.current) return

    setCards(shuffleCards())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setSeconds(0)
    setStarted(false)

    // Reset XP states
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

  // Format timer
  function formatTime(time) {
    const minutes = Math.floor(time / 60)

    const remainingSeconds = time % 60

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`
  }

  return (
    <div className="memory-page">

      <div className="memory-container">

        <p className="memory-label">
          PIXEL QUEST / GAME 02
        </p>

        <h1>
          MEMORY <span>MATCH</span>
        </h1>

        <p className="memory-subtitle">
          Flip. Match. Remember. Repeat.
        </p>

        {/* XP Rewards Guide */}
        <XPGuide game="memory-match" />

        {/* Game Statistics */}
        <div className="memory-stats">

          <div>
            <p>MOVES</p>
            <strong>{moves}</strong>
          </div>

          <div>
            <p>PAIRS</p>
            <strong>{matched.length / 2} / 8</strong>
          </div>

          <div>
            <p>TIME</p>
            <strong>{formatTime(seconds)}</strong>
          </div>

        </div>

        {/* Memory Card Grid */}
        <div className="memory-grid">

          {cards.map((card, index) => {

            const isFlipped = flipped.includes(index)

            const isMatched = matched.includes(index)

            const isVisible = isFlipped || isMatched

            return (

              <button
                type="button"
                key={card.id}
                className={`memory-card ${
                  isFlipped ? 'flipped' : ''
                } ${
                  isMatched ? 'matched' : ''
                }`}
                onClick={() => flipCard(index)}
                disabled={
                  won ||
                  isMatched ||
                  isFlipped ||
                  flipped.length >= 2
                }
                aria-label={
                  isVisible
                    ? `Card ${index + 1}: ${card.symbol}`
                    : `Hidden card ${index + 1}`
                }
              >

                <span className="memory-card-symbol">
                  {isVisible ? card.symbol : '?'}
                </span>

              </button>

            )

          })}

        </div>

        {/* Victory Message */}
        {won && (

          <div
            className="memory-victory"
            role="status"
          >

            <h2>🎉 YOU WIN!</h2>

            <p>
              You matched all 8 pairs in {moves} moves!
            </p>

            <p>
              Time taken: {formatTime(seconds)}
            </p>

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
                type="button"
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
          type="button"
          className="memory-restart"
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

export default MemoryMatch
