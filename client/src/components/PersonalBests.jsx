
import { useState, useEffect } from 'react'
import './PersonalBests.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const gameDetails = {
  'number-guess': {
    name: 'Number Guess',
    icon: '🎯',
    category: 'BRAIN GAME',
  },

  'memory-match': {
    name: 'Memory Match',
    icon: '🧠',
    category: 'PUZZLE',
  },

  'reaction-test': {
    name: 'Reaction Test',
    icon: '⚡',
    category: 'SPEED',
  },

  'rock-paper-scissors': {
    name: 'Rock Paper Scissors',
    icon: '✊',
    category: 'ARCADE',
  },
}

function formatDate(date) {
  if (!date) return 'Not achieved yet'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable'
  }

  return parsedDate.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function PersonalBests({
  currentUser,
  refreshVersion = 0,
}) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(null)

  const userId = currentUser?.id

  // Fetch personal bests from backend
  useEffect(() => {
    if (!userId) return

    const controller = new AbortController()

    async function fetchPersonalBests() {
      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('pixelquest_token')

      if (!token) {
        setRecords([])
        setError('Please login to view your personal bests.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          `${API_URL}/api/scores/personal-bests`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },

            signal: controller.signal,
            cache: 'no-store',
          }
        )

        if (
          controller.signal.aborted ||
          localStorage.getItem('pixelquest_token') !== token
        ) {
          return
        }

        // Handle expired session
        if (response.status === 401) {
          localStorage.removeItem('pixelquest_token')

          window.dispatchEvent(
            new CustomEvent('pixelquest:session-expired')
          )

          return
        }

        const data = await response.json()

        if (
          controller.signal.aborted ||
          localStorage.getItem('pixelquest_token') !== token
        ) {
          return
        }

        if (
          !response.ok ||
          !data.success ||
          !Array.isArray(data.personalBests)
        ) {
          throw new Error(
            data.message ||
            'Unable to retrieve personal bests.'
          )
        }

        setRecords(data.personalBests)
        setLastUpdated(new Date())

      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setError(
            error.message === 'Failed to fetch'
              ? 'Cannot connect to server. Please try again.'
              : error.message
          )
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchPersonalBests()

    return () => controller.abort()

  }, [userId, refreshVersion, refreshKey])

  // Calculate summary statistics
  const perfectScores = records.filter(
    record => record.perfectScore
  ).length

  const gamesExplored = records.filter(
    record => record.hasPlayed
  ).length

  const totalBestXP = records.reduce(
    (total, record) =>
      total + (Number(record.bestScore) || 0),
    0
  )

  const maximumBestXP = records.reduce(
    (total, record) =>
      total + (Number(record.maxScore) || 0),
    0
  )

  const overallProgress =
    maximumBestXP > 0
      ? Math.round(
          (totalBestXP / maximumBestXP) * 100
        )
      : 0

  function refreshPersonalBests() {
    setRefreshKey(previous => previous + 1)
  }

  // Hide section for guest users
  if (!currentUser) return null

  return (
    <section
      className="pq-bests"
      aria-labelledby="pq-bests-title"
    >

      {/* Section Header */}
      <div className="pq-bests-header">

        <div>

          <p className="pq-bests-eyebrow">
            ✦ YOUR GREATEST ACHIEVEMENTS
          </p>

          <h2 id="pq-bests-title">
            PERSONAL BESTS<span>.</span>
          </h2>

          <p className="pq-bests-description">
            Beat your records. Master every game.
          </p>

        </div>

        <button
          type="button"
          className="pq-bests-refresh"
          onClick={refreshPersonalBests}
          disabled={loading}
        >
          {loading ? 'SYNCING...' : '↻ REFRESH'}
        </button>

      </div>

      {/* Loading State */}
      {loading ? (

        <div
          className="pq-bests-state"
          role="status"
        >

          <div className="pq-bests-spinner"></div>

          <p>Loading your personal bests...</p>

        </div>

      ) : error ? (

        /* Error State */
        <div
          className="pq-bests-state pq-bests-error"
          role="alert"
        >

          <span>⚠</span>

          <p>{error}</p>

          <button
            type="button"
            className="pq-bests-refresh"
            onClick={refreshPersonalBests}
          >
            TRY AGAIN
          </button>

        </div>

      ) : (

        <>

          {/* Summary Statistics */}
          <div className="pq-bests-summary">

            <article className="pq-bests-stat">

              <span className="pq-bests-stat-icon">
                🎮
              </span>

              <div>

                <p>GAMES EXPLORED</p>

                <strong>
                  {gamesExplored} / {records.length}
                </strong>

              </div>

            </article>

            <article className="pq-bests-stat">

              <span className="pq-bests-stat-icon">
                🏆
              </span>

              <div>

                <p>PERFECT SCORES</p>

                <strong>
                  {perfectScores} / {records.length}
                </strong>

              </div>

            </article>

            <article className="pq-bests-stat">

              <span className="pq-bests-stat-icon">
                ⚡
              </span>

              <div>

                <p>GAME MASTERY</p>

                <strong>
                  {overallProgress}%
                </strong>

              </div>

            </article>

          </div>

          {/* Personal Best Cards */}
          <div className="pq-bests-grid">

            {records.map(record => {
              const game =
                gameDetails[record.game] || {
                  name: record.game,
                  icon: '🎮',
                  category: 'ARCADE',
                }

              const progress = Math.max(
                0,
                Math.min(
                  100,
                  Number(record.progress) || 0
                )
              )

              const remainingXP = Math.max(
                0,
                record.maxScore - record.bestScore
              )

              return (
                <article
                  key={record.game}
                  className={`pq-bests-card ${
                    record.perfectScore
                      ? 'pq-bests-perfect'
                      : ''
                  }`}
                >

                  {/* Game Information */}
                  <div className="pq-bests-card-header">

                    <div className="pq-bests-game-icon">
                      {game.icon}
                    </div>

                    <div className="pq-bests-game-info">

                      <p>{game.category}</p>

                      <h3>{game.name}</h3>

                    </div>

                    {record.perfectScore && (
                      <span
                        className="pq-bests-trophy"
                        title="Maximum XP achieved"
                        aria-label="Maximum XP achieved"
                      >
                        🏆
                      </span>
                    )}

                  </div>

                  {/* Best Score */}
                  <div className="pq-bests-score">

                    <p>PERSONAL BEST</p>

                    <div>

                      <strong>
                        {record.hasPlayed
                          ? record.bestScore
                          : '—'}
                      </strong>

                      <span>
                        / {record.maxScore} XP
                      </span>

                    </div>

                  </div>

                  {/* Progress Bar */}
                  <div
                    className="pq-bests-track"
                    role="progressbar"
                    aria-label={`${game.name} mastery`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  >

                    <div
                      className="pq-bests-fill"
                      style={{
                        width: `${progress}%`,
                      }}
                    />

                  </div>

                  <div className="pq-bests-progress-details">

                    <span>GAME MASTERY</span>

                    <strong>{progress}%</strong>

                  </div>

                  {/* Achievement Status */}
                  <div
                    className={`pq-bests-achievement ${
                      record.perfectScore
                        ? 'achieved'
                        : ''
                    }`}
                  >

                    {!record.hasPlayed
                      ? '🎮 PLAY TO SET YOUR FIRST RECORD'
                      : record.perfectScore
                        ? '🏆 MAXIMUM XP ACHIEVED'
                        : `⚡ ${remainingXP} XP TO PERFECT SCORE`}

                  </div>

                  {/* Game Statistics */}
                  <div className="pq-bests-card-stats">

                    <div>

                      <p>GAMES PLAYED</p>

                      <strong>
                        {record.gamesPlayed}
                      </strong>

                    </div>

                    <div>

                      <p>TOTAL XP</p>

                      <strong>
                        {(record.totalXP ?? 0).toLocaleString()}
                      </strong>

                    </div>

                  </div>

                  {/* Achievement Date */}
                  <div className="pq-bests-date">

                    <span>RECORD SET</span>

                    <strong>
                      {formatDate(record.achievedAt)}
                    </strong>

                  </div>

                </article>
              )
            })}

          </div>

          {/* Overall Mastery */}
          <div className="pq-bests-overall">

            <div className="pq-bests-overall-header">

              <div>

                <p>✦ OVERALL GAME MASTERY</p>

                <h3>
                  {totalBestXP} / {maximumBestXP} XP
                </h3>

              </div>

              <strong>{overallProgress}%</strong>

            </div>

            <div
              className="pq-bests-track"
              role="progressbar"
              aria-label="Overall game mastery"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overallProgress}
            >

              <div
                className="pq-bests-fill"
                style={{
                  width: `${overallProgress}%`,
                }}
              />

            </div>

            <p className="pq-bests-overall-message">

              {perfectScores === records.length &&
               records.length > 0
                ? '🏆 You have achieved maximum XP in every game!'
                : 'Keep playing to achieve maximum XP in every game.'}

            </p>

          </div>

          {/* Database Sync Footer */}
          <div className="pq-bests-footer">

            <div className="pq-bests-sync">

              <span className="pq-bests-sync-dot"></span>

              DATABASE SYNCED

            </div>

            {lastUpdated && (

              <span>

                UPDATED{' '}

                {lastUpdated.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}

              </span>

            )}

          </div>

        </>

      )}

    </section>
  )
}

export default PersonalBests
