
import { useState, useRef } from 'react'

import XPGuide from './components/XPGuide'

import {
  createGameSessionId,
  calculateRpsXP,
  saveGameScore,
} from './utils/scoreService'

import './RockPaperScissors.css'

const choices = [
  { name: 'Rock', icon: '✊' },
  { name: 'Paper', icon: '✋' },
  { name: 'Scissors', icon: '✌️' },
]

function RockPaperScissors() {
  const [player, setPlayer] = useState(null)
  const [computer, setComputer] = useState(null)
  const [wins, setWins] = useState(0)
  const [losses, setLosses] = useState(0)
  const [draws, setDraws] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)

  const [result, setResult] = useState(
    'Choose your weapon!'
  )

  const [status, setStatus] = useState('idle')

  // XP reward states
  const [earnedXP, setEarnedXP] = useState(0)
  const [saving, setSaving] = useState(false)
  const [scoreSaved, setScoreSaved] = useState(false)
  const [scoreMessage, setScoreMessage] = useState('')
  const [canRetry, setCanRetry] = useState(false)

  // Duplicate submission protection
  const savingRef = useRef(false)
  const sessionIdRef = useRef(null)
  const savedRef = useRef(false)

  // Reset XP reward display
  function resetXP() {
    setEarnedXP(0)
    setSaving(false)
    setScoreSaved(false)
    setScoreMessage('')
    setCanRetry(false)

    sessionIdRef.current = null
    savedRef.current = false
  }

  // Save completed round to MongoDB
  async function submitScore(xp) {
    if (savingRef.current || savedRef.current) return

    savingRef.current = true

    setSaving(true)
    setCanRetry(false)
    setScoreMessage('Saving your score...')

    try {
      const response = await saveGameScore(
        'rock-paper-scissors',
        xp,
        sessionIdRef.current
      )

      if (response.success) {
        savedRef.current = true

        setScoreSaved(true)

        setScoreMessage(
          xp > 0
            ? `✓ +${xp} XP SAVED!`
            : '✓ Round recorded successfully!'
        )

      } else if (response.guest) {
        setScoreMessage(
          'Guest mode — Login to save your progress!'
        )

      } else if (response.duplicate) {
        savedRef.current = true

        setScoreSaved(true)
        setScoreMessage('✓ Score already saved!')

      } else {
        setScoreMessage(response.message)
        setCanRetry(!response.expired)
      }

    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  // Play a new round
  function playGame(choice) {
    if (savingRef.current) return

    resetXP()

    const computerChoice =
      choices[Math.floor(Math.random() * choices.length)]

    setPlayer(choice)
    setComputer(computerChoice)

    let roundResult

    // Draw
    if (choice.name === computerChoice.name) {
      setDraws(prev => prev + 1)

      setResult("🤝 IT'S A DRAW!")
      setStatus('draw')
      setStreak(0)

      roundResult = 'draw'

    // Player wins
    } else if (
      (
        choice.name === 'Rock' &&
        computerChoice.name === 'Scissors'
      ) ||
      (
        choice.name === 'Paper' &&
        computerChoice.name === 'Rock'
      ) ||
      (
        choice.name === 'Scissors' &&
        computerChoice.name === 'Paper'
      )
    ) {
      setWins(prev => prev + 1)

      setResult('🏆 YOU WIN!')
      setStatus('win')

      const newStreak = streak + 1

      setStreak(newStreak)

      setBestStreak(prev =>
        Math.max(prev, newStreak)
      )

      roundResult = 'win'

    // Computer wins
    } else {
      setLosses(prev => prev + 1)
      setStreak(0)

      setResult('💀 COMPUTER WINS!')
      setStatus('lose')

      roundResult = 'lose'
    }

    // Calculate XP reward
    const xp = calculateRpsXP(roundResult)

    setEarnedXP(xp)

    // Generate unique ID for this round
    sessionIdRef.current = createGameSessionId()

    // Automatically save completed round
    submitScore(xp)
  }

  // Reset local game statistics
  function resetGame() {
    if (savingRef.current) return

    setPlayer(null)
    setComputer(null)

    setWins(0)
    setLosses(0)
    setDraws(0)

    setStreak(0)
    setBestStreak(0)

    setResult('Choose your weapon!')
    setStatus('idle')

    resetXP()
  }

  // Calculate win rate
  const totalRounds = wins + losses + draws

  const winRate = totalRounds
    ? Math.round((wins / totalRounds) * 100)
    : 0

  return (
    <div className="rps-page">

      <div className="rps-container">

        <p className="rps-label">
          PIXEL QUEST / GAME 04
        </p>

        <h1>
          ROCK PAPER <span>SCISSORS</span>
        </h1>

        <p className="rps-subtitle">
          Three weapons. One winner.
        </p>

        {/* XP Rewards Guide */}
        <XPGuide game="rock-paper-scissors" />

        {/* Game Statistics */}
        <div className="rps-stats">

          <div>
            <p>WINS</p>

            <strong className="rps-wins">
              {wins}
            </strong>
          </div>

          <div>
            <p>DRAWS</p>

            <strong className="rps-draws">
              {draws}
            </strong>
          </div>

          <div>
            <p>LOSSES</p>

            <strong className="rps-losses">
              {losses}
            </strong>
          </div>

        </div>

        {/* Battle Arena */}
        <div className="rps-battle">

          <div className="rps-fighter">

            <div className="rps-weapon">
              {player ? player.icon : '❔'}
            </div>

            <h3>YOU</h3>

            <p>
              {player ? player.name : 'Waiting'}
            </p>

          </div>

          <div className="rps-vs">
            VS
          </div>

          <div className="rps-fighter">

            <div className="rps-weapon">
              {computer ? computer.icon : '🤖'}
            </div>

            <h3>COMPUTER</h3>

            <p>
              {computer ? computer.name : 'Waiting'}
            </p>

          </div>

        </div>

        {/* Round Result */}
        <div
          className={`rps-result ${status}`}
          role="status"
        >
          {result}
        </div>

        {/* Weapon Selection */}
        <div className="rps-choices">

          {choices.map(choice => (

            <button
              type="button"
              key={choice.name}
              onClick={() => playGame(choice)}
              disabled={saving}
              aria-label={`Choose ${choice.name}`}
            >

              <span>
                {choice.icon}
              </span>

              <strong>
                {choice.name.toUpperCase()}
              </strong>

            </button>

          ))}

        </div>

        {/* XP Reward */}
        {status !== 'idle' && (

          <div className="pq-xp-reward">

            <div className="pq-xp-icon">

              {status === 'win'
                ? '🏆'
                : status === 'draw'
                ? '🤝'
                : '💀'}

            </div>

            <p>ROUND COMPLETE</p>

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

        {/* Extra Statistics */}
        <div className="rps-extra-stats">

          <div>
            <p>🔥 WIN STREAK</p>

            <strong>
              {streak}
            </strong>
          </div>

          <div>
            <p>🏆 BEST STREAK</p>

            <strong>
              {bestStreak}
            </strong>
          </div>

          <div>
            <p>WIN RATE</p>

            <strong>
              {winRate}%
            </strong>
          </div>

        </div>

        {/* Reset Game */}
        <button
          type="button"
          className="rps-reset"
          onClick={resetGame}
          disabled={saving}
        >
          {saving
            ? 'SAVING SCORE...'
            : '↻ RESET GAME'}
        </button>

      </div>

    </div>
  )
}

export default RockPaperScissors
