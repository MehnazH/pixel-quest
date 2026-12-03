
import { useState, useEffect } from 'react'

import './Leaderboard.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const medals = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
}

function Leaderboard({
  currentUser,
  refreshVersion = 0,
}) {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(null)

  // Fetch leaderboard automatically
  useEffect(() => {
    const controller = new AbortController()

    async function fetchLeaderboard() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${API_URL}/api/scores/leaderboard`,
          {
            signal: controller.signal,
            cache: 'no-store',
          }
        )

        const data = await response.json()

        // Ignore cancelled or outdated requests
        if (controller.signal.aborted) return

        if (
          !response.ok ||
          !data.success ||
          !Array.isArray(data.leaderboard)
        ) {
          throw new Error(
            data.message || 'Unable to load leaderboard'
          )
        }

        setPlayers(data.leaderboard)
        setLastUpdated(new Date())

      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setError(
            err.message === 'Failed to fetch'
              ? 'Cannot connect to server. Try again.'
              : err.message
          )
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchLeaderboard()

    return () => controller.abort()

  }, [
    refreshKey,
    refreshVersion,
    currentUser?.id,
    currentUser?.totalScore,
    currentUser?.gamesPlayed,
    currentUser?.level,
  ])

  // Manual refresh
  function refreshLeaderboard() {
    setRefreshKey(previous => previous + 1)
  }

  const podiumPlayers = [
    players[1],
    players[0],
    players[2],
  ].filter(Boolean)

  return (
    <section className="pq-leaderboard" id="leaderboard">

      <div className="pq-lb-header">

        <div>

          <p className="pq-lb-eyebrow">
            ✦ THE HALL OF FAME
          </p>

          <h2>
            GLOBAL LEADERBOARD<span>.</span>
          </h2>

          <p className="pq-lb-description">
            Play. Compete. Claim your throne.
          </p>

        </div>

        <button
          type="button"
          className="pq-lb-refresh"
          onClick={refreshLeaderboard}
          disabled={loading}
        >

          <span className={loading ? 'pq-lb-spin' : ''}>
            ↻
          </span>

          {loading ? ' LOADING...' : ' REFRESH'}

        </button>

      </div>

      {/* Loading State */}
      {loading && players.length === 0 && (

        <div className="pq-lb-message" role="status">

          <div className="pq-lb-loader"></div>

          <p>CONNECTING TO THE ARCADE...</p>

        </div>

      )}

      {/* Error State */}
      {error && (

        <div className="pq-lb-error" role="alert">

          <p>⚠ {error}</p>

          <button
            type="button"
            onClick={refreshLeaderboard}
            disabled={loading}
          >
            TRY AGAIN
          </button>

        </div>

      )}

      {/* Empty State */}
      {!loading && !error && players.length === 0 && (

        <div className="pq-lb-message">

          <div className="pq-lb-empty-icon">
            🏆
          </div>

          <h3>NO PLAYERS YET</h3>

          <p>Be the first to claim the leaderboard!</p>

        </div>

      )}

      {players.length > 0 && (

        <>

          {/* Top Three Players */}
          <div className="pq-lb-podium">

            {podiumPlayers.map(player => (

              <div
                key={player.username}
                className={`pq-lb-podium-player rank-${player.rank}`}
              >

                <div className="pq-lb-medal">
                  {medals[player.rank]}
                </div>

                <div className="pq-lb-podium-avatar">
                  {player.avatar || '👾'}
                </div>

                <h3>{player.username}</h3>

                <p className="pq-lb-podium-level">
                  LEVEL {String(player.level ?? 1).padStart(2, '0')}
                </p>

                <p className="pq-lb-podium-score">
                  {(player.totalScore ?? 0).toLocaleString()} XP
                </p>

                <div className="pq-lb-podium-block">
                  #{player.rank}
                </div>

              </div>

            ))}

          </div>

          {/* Rankings Table */}
          <div className="pq-lb-table-wrapper">

            <table className="pq-lb-table">

              <thead>

                <tr>
                  <th scope="col">RANK</th>
                  <th scope="col">PLAYER</th>
                  <th scope="col">LEVEL</th>
                  <th scope="col">GAMES</th>
                  <th scope="col">TOTAL XP</th>
                </tr>

              </thead>

              <tbody>

                {players.map(player => {

                  const isCurrentUser =
                    currentUser?.username === player.username

                  return (

                    <tr
                      key={player.username}
                      className={
                        isCurrentUser
                          ? 'pq-lb-current-user'
                          : ''
                      }
                    >

                      <td className="pq-lb-rank">

                        {medals[player.rank] ||
                          String(player.rank).padStart(2, '0')}

                      </td>

                      <td>

                        <div className="pq-lb-player">

                          <span className="pq-lb-avatar">
                            {player.avatar || '👾'}
                          </span>

                          <span className="pq-lb-username">
                            {player.username}
                          </span>

                          {isCurrentUser && (

                            <span className="pq-lb-you">
                              YOU
                            </span>

                          )}

                        </div>

                      </td>

                      <td>

                        <span className="pq-lb-level">
                          LVL {String(player.level ?? 1).padStart(2, '0')}
                        </span>

                      </td>

                      <td className="pq-lb-games">
                        {player.gamesPlayed ?? 0}
                      </td>

                      <td className="pq-lb-score">
                        {(player.totalScore ?? 0).toLocaleString()}
                      </td>

                    </tr>

                  )
                })}

              </tbody>

            </table>

          </div>

          {/* Leaderboard Footer */}
          <div className="pq-lb-footer">

            <p>
              🏆 SHOWING TOP {players.length} PLAYERS
            </p>

            {lastUpdated && (

              <p>
                LAST UPDATED: {lastUpdated.toLocaleTimeString()}
              </p>

            )}

          </div>

        </>

      )}

    </section>
  )
}

export default Leaderboard
