
import { useState, useEffect } from 'react'

import './GameHistory.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const PAGE_SIZE = 5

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
  const playedDate = new Date(date)

  if (Number.isNaN(playedDate.getTime())) {
    return 'Date unavailable'
  }

  const today = new Date()

  const yesterday = new Date()

  yesterday.setDate(yesterday.getDate() - 1)

  const time = playedDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  if (
    playedDate.toDateString() === today.toDateString()
  ) {
    return `Today, ${time}`
  }

  if (
    playedDate.toDateString() === yesterday.toDateString()
  ) {
    return `Yesterday, ${time}`
  }

  return `${playedDate.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}, ${time}`
}

function GameHistory({
  currentUser,
  refreshVersion = 0,
}) {
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const [visibleCount, setVisibleCount] =
    useState(PAGE_SIZE)

  const [refreshKey, setRefreshKey] = useState(0)

  const [lastUpdated, setLastUpdated] =
    useState(null)

  const userId = currentUser?.id

  // Fetch game history from backend
  useEffect(() => {
    if (!userId) return

    const controller = new AbortController()

    async function fetchHistory() {
      setLoading(true)
      setError('')

      const token =
        localStorage.getItem('pixelquest_token')

      if (!token) {
        setScores([])
        setError('Please login to view your game history.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(
          `${API_URL}/api/scores/me`,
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
          !Array.isArray(data.scores)
        ) {
          throw new Error(
            data.message || 'Unable to load game history.'
          )
        }

        setScores(data.scores)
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

    fetchHistory()

    return () => controller.abort()

  }, [
    userId,
    refreshVersion,
    refreshKey,
  ])

  // Filter history by selected game
  const filteredScores =
    filter === 'all'
      ? scores
      : scores.filter(
          score => score.game === filter
        )

  // Display only selected number of records
  const visibleScores =
    filteredScores.slice(0, visibleCount)

  // Calculate XP from loaded history records
  const recentXP = filteredScores.reduce(
    (total, item) =>
      total + (Number(item.score) || 0),
    0
  )

  function handleFilterChange(event) {
    setFilter(event.target.value)
    setVisibleCount(PAGE_SIZE)
  }

  function refreshHistory() {
    setRefreshKey(previous => previous + 1)
  }

  function showMore() {
    setVisibleCount(previous =>
      previous + PAGE_SIZE
    )
  }

  function showLess() {
    setVisibleCount(PAGE_SIZE)
  }

  if (!currentUser) return null

  return (
    <section
      className="pq-history"
      aria-labelledby="pq-history-title"
    >

      {/* Section Header */}
      <div className="pq-history-header">

        <div>

          <p className="pq-history-eyebrow">
            ✦ YOUR BATTLE LOG
          </p>

          <h2 id="pq-history-title">
            GAME HISTORY<span>.</span>
          </h2>

          <p className="pq-history-description">
            Track your completed quests and XP rewards.
          </p>

        </div>

        <button
          type="button"
          className="pq-history-refresh"
          onClick={refreshHistory}
          disabled={loading}
        >
          {loading ? 'LOADING...' : '↻ REFRESH'}
        </button>

      </div>

      {/* History Filters */}
      <div className="pq-history-controls">

        <label htmlFor="pq-history-filter">
          FILTER BY GAME
        </label>

        <select
          id="pq-history-filter"
          className="pq-history-filter"
          value={filter}
          onChange={handleFilterChange}
        >

          <option value="all">
            All Games
          </option>

          {Object.entries(gameDetails).map(
            ([id, game]) => (

              <option key={id} value={id}>
                {game.icon} {game.name}
              </option>

            )
          )}

        </select>

      </div>

      {/* Loading State */}
      {loading ? (

        <div
          className="pq-history-state"
          role="status"
        >

          <div
            className="pq-history-spinner"
            aria-hidden="true"
          />

          <h3>LOADING BATTLE LOG...</h3>

          <p>
            Retrieving your completed quests.
          </p>

        </div>

      ) : error ? (

        /* Error State */
        <div
          className="pq-history-state pq-history-error"
          role="alert"
        >

          <span className="pq-history-state-icon">
            ⚠️
          </span>

          <h3>CONNECTION INTERRUPTED</h3>

          <p>{error}</p>

          <button
            type="button"
            className="pq-history-retry"
            onClick={refreshHistory}
          >
            TRY AGAIN ↗
          </button>

        </div>

      ) : (

        <>

          {/* History Statistics */}
          <div className="pq-history-stats">

            <article className="pq-history-stat">

              <span className="pq-history-stat-icon">
                🎮
              </span>

              <div>

                <p>RECENT GAMES</p>

                <strong>
                  {String(filteredScores.length)
                    .padStart(2, '0')}
                </strong>

              </div>

            </article>

            <article className="pq-history-stat">

              <span className="pq-history-stat-icon">
                ⚡
              </span>

              <div>

                <p>RECENT XP EARNED</p>

                <strong>
                  {recentXP.toLocaleString()}
                </strong>

              </div>

            </article>

          </div>

          {/* Empty State */}
          {filteredScores.length === 0 ? (

            <div className="pq-history-state">

              <span className="pq-history-state-icon">
                👾
              </span>

              <h3>NO QUESTS FOUND</h3>

              <p>
                {filter === 'all'
                  ? 'Complete your first game to begin your battle log.'
                  : 'No recent records found for this game.'}
              </p>

              {filter !== 'all' && (

                <button
                  type="button"
                  className="pq-history-retry"
                  onClick={() => {
                    setFilter('all')
                    setVisibleCount(PAGE_SIZE)
                  }}
                >
                  VIEW ALL GAMES
                </button>

              )}

            </div>

          ) : (

            <>

              {/* Game History Records */}
              <ul className="pq-history-list">

                {visibleScores.map(item => {
                  const game =
                    gameDetails[item.game] || {
                      name: item.game || 'Unknown Game',
                      icon: '🎮',
                      category: 'ARCADE',
                    }

                  const xp = Number(item.score) || 0

                  return (

                    <li
                      className="pq-history-item"
                      key={item._id}
                    >

                      <div
                        className="pq-history-game-icon"
                        aria-hidden="true"
                      >
                        {game.icon}
                      </div>

                      <div className="pq-history-game-info">

                        <p className="pq-history-category">
                          {game.category}
                        </p>

                        <h3>{game.name}</h3>

                        <p className="pq-history-date">
                          {formatDate(item.createdAt)}
                        </p>

                      </div>

                      <div className="pq-history-result">

                        <strong
                          className={
                            xp > 0
                              ? 'pq-history-xp'
                              : 'pq-history-xp zero'
                          }
                        >
                          {xp > 0 ? '+' : ''}
                          {xp} XP
                        </strong>

                        <span>
                          ✓ COMPLETED
                        </span>

                      </div>

                    </li>

                  )
                })}

              </ul>

              {/* Show More / Show Less */}
              <div className="pq-history-actions">

                {visibleCount < filteredScores.length && (

                  <button
                    type="button"
                    className="pq-history-more"
                    onClick={showMore}
                  >
                    SHOW MORE ↓
                  </button>

                )}

                {visibleCount > PAGE_SIZE && (

                  <button
                    type="button"
                    className="pq-history-more secondary"
                    onClick={showLess}
                  >
                    SHOW LESS ↑
                  </button>

                )}

              </div>

              <p className="pq-history-count">

                SHOWING {visibleScores.length}
                {' '}OF {filteredScores.length}
                {' '}RECENT QUESTS

              </p>

            </>

          )}

          {/* Last Updated */}
          <div className="pq-history-footer">

            <span>
              <span className="pq-history-live-dot" />
              DATABASE SYNCED
            </span>

            {lastUpdated && (

              <span>
                UPDATED AT{' '}
                {lastUpdated.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>

            )}

          </div>

          <p className="pq-history-limit">
            History includes up to your latest 50 completed games.
          </p>

        </>

      )}

    </section>
  )
}

export default GameHistory
