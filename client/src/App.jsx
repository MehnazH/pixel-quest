
import { useState, useEffect } from 'react'

import NumberGuess from './NumberGuess'
import MemoryMatch from './MemoryMatch'
import ReactionTest from './ReactionTest'
import RockPaperScissors from './RockPaperScissors'

import Auth from './components/Auth'
import Leaderboard from './components/Leaderboard'
import GameHistory from './components/GameHistory'
import PersonalBests from './components/PersonalBests'

import './App.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

const XP_PER_LEVEL = 500

const games = [
  {
    name: 'Number Guess',
    icon: '🎯',
    description: 'Can you guess the secret number?',
    tag: 'BRAIN GAME',
    component: NumberGuess,
  },
  {
    name: 'Memory Match',
    icon: '🧠',
    description: 'Test your memory and focus.',
    tag: 'PUZZLE',
    component: MemoryMatch,
  },
  {
    name: 'Reaction Test',
    icon: '⚡',
    description: 'How fast are your reflexes?',
    tag: 'SPEED',
    component: ReactionTest,
  },
  {
    name: 'Rock Paper Scissors',
    icon: '✊',
    description: 'Challenge the computer.',
    tag: 'ARCADE',
    component: RockPaperScissors,
  },
]

// Prevent outdated responses from replacing newer stats
function mergePlayer(previous, updated) {
  if (!previous) return updated

  if (String(previous.id) !== String(updated.id)) {
    return previous
  }

  if (
    (updated.gamesPlayed ?? 0) <
    (previous.gamesPlayed ?? 0)
  ) {
    return previous
  }

  return {
    ...previous,
    ...updated,
  }
}

function App() {
  const [activeGame, setActiveGame] = useState(null)
  const [showAuth, setShowAuth] = useState(false)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [scrollTarget, setScrollTarget] = useState(null)

  const [leaderboardVersion, setLeaderboardVersion] =
    useState(0)

  const ActiveGameComponent = activeGame?.component

  // XP and level progression
  const totalXP = Math.max(
    0,
    Number(user?.totalScore) || 0
  )

  const currentLevel =
    Math.floor(totalXP / XP_PER_LEVEL) + 1

  const nextLevel = currentLevel + 1

  const currentLevelXP =
    totalXP % XP_PER_LEVEL

  const remainingXP =
    XP_PER_LEVEL - currentLevelXP

  const xpProgress =
    (currentLevelXP / XP_PER_LEVEL) * 100

  // Listen for successful score submissions
  useEffect(() => {
    function handleScoreSaved(event) {
      const updatedUser = event.detail?.user
      const token = event.detail?.token

      if (!updatedUser?.id) return

      // Ignore responses from previous login sessions
      if (
        !token ||
        localStorage.getItem('pixelquest_token') !== token
      ) {
        return
      }

      // Update player statistics
      setUser(previous =>
        mergePlayer(previous, updatedUser)
      )

      // Refresh leaderboard, history and personal bests
      setLeaderboardVersion(previous => previous + 1)
    }

    // Handle expired login sessions
    function handleSessionExpired() {
      if (localStorage.getItem('pixelquest_token')) {
        return
      }

      setUser(null)
      setAuthLoading(false)

      setAuthError(
        'Your session has expired. Please login again.'
      )

      setShowAuth(true)
    }

    window.addEventListener(
      'pixelquest:score-saved',
      handleScoreSaved
    )

    window.addEventListener(
      'pixelquest:session-expired',
      handleSessionExpired
    )

    return () => {
      window.removeEventListener(
        'pixelquest:score-saved',
        handleScoreSaved
      )

      window.removeEventListener(
        'pixelquest:session-expired',
        handleSessionExpired
      )
    }
  }, [])

  // Restore login after refreshing the page
  useEffect(() => {
    const controller = new AbortController()

    async function restoreSession() {
      const token = localStorage.getItem('pixelquest_token')

      if (!token) {
        setAuthLoading(false)
        return
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/me`,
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
          setUser(null)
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
          !data.user
        ) {
          throw new Error('Unable to restore session')
        }

        setUser(previous =>
          mergePlayer(previous, data.user)
        )

        setAuthError('')

      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          localStorage.getItem('pixelquest_token') === token
        ) {
          setAuthError(
            'Unable to restore session. Please try logging in again.'
          )
        }

      } finally {
        if (!controller.signal.aborted) {
          setAuthLoading(false)
        }
      }
    }

    restoreSession()

    return () => controller.abort()
  }, [])

  // Scroll after returning from a game
  useEffect(() => {
    if (!activeGame && scrollTarget) {
      document.getElementById(scrollTarget)?.scrollIntoView({
        behavior: window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches ? 'instant' : 'smooth',
      })

      setScrollTarget(null)
    }
  }, [activeGame, scrollTarget])

  // Successful login or registration
  function handleLogin(player) {
    setUser(player)
    setShowAuth(false)
    setAuthError('')
    setAuthLoading(false)

    setLeaderboardVersion(previous => previous + 1)
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('pixelquest_token')

    setUser(null)
    setShowAuth(false)
    setAuthError('')
    setActiveGame(null)
    setScrollTarget(null)

    window.scrollTo(0, 0)
  }

  // Open selected game
  function openGame(game) {
    setScrollTarget(null)
    setActiveGame(game)

    window.scrollTo(0, 0)
  }

  // Return to home
  function goHome() {
    setActiveGame(null)
    setScrollTarget(null)

    window.scrollTo(0, 0)
  }

  // Navigate between sections
  function navigateTo(event, id) {
    event.preventDefault()

    setActiveGame(null)
    setScrollTarget(id)
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">

        <div className="logo">
          PIXEL<span>QUEST.</span>
        </div>

        <div className="nav-links">

          <a
            href="#home"
            onClick={event => {
              event.preventDefault()
              goHome()
            }}
          >
            Home
          </a>

          <a
            href="#games"
            onClick={event =>
              navigateTo(event, 'games')
            }
          >
            Games
          </a>

          <a
            href="#leaderboard"
            className="leaderboard-nav-link"
            onClick={event =>
              navigateTo(event, 'leaderboard')
            }
          >
            🏆 Leaderboard
          </a>

          <a
            href="#about"
            onClick={event =>
              navigateTo(event, 'about')
            }
          >
            About
          </a>

        </div>

        {authLoading ? (

          <button
            className="login-btn"
            disabled
          >
            CONNECTING...
          </button>

        ) : user ? (

          <div className="player-nav">

            <div className="player-nav-info">

              <span className="player-avatar">
                {user.avatar || '👾'}
              </span>

              <div>

                <p className="player-name">
                  {user.username}
                </p>

                <p className="player-level">
                  LEVEL {String(currentLevel).padStart(2, '0')}
                </p>

              </div>

            </div>

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              LOGOUT ↗
            </button>

          </div>

        ) : (

          <button
            className="login-btn"
            onClick={() => setShowAuth(true)}
          >
            PLAYER LOGIN ↗
          </button>

        )}

      </nav>

      {/* Session Error */}
      {authError && (

        <div
          className="session-error"
          role="alert"
        >
          ⚠ {authError}
        </div>

      )}

      <main id="home">

        {!activeGame ? (

          <>

            {/* Hero Section */}
            <section className="hero">

              <p className="eyebrow">
                ✦ YOUR NEXT OBSESSION STARTS HERE
              </p>

              <h1>
                LEVEL UP.<br />
                <span>PLAY MORE.</span>
              </h1>

              <p className="hero-text">
                Escape the ordinary. Challenge your brain,
                beat your scores, and become the ultimate
                Pixel Quest champion.
              </p>

              <div className="hero-actions">

                <a
                  className="play-btn"
                  href="#games"
                  onClick={event =>
                    navigateTo(event, 'games')
                  }
                >
                  EXPLORE GAMES ↗
                </a>

                <a
                  className="view-leaderboard-btn"
                  href="#leaderboard"
                  onClick={event =>
                    navigateTo(event, 'leaderboard')
                  }
                >
                  🏆 VIEW LEADERBOARD
                </a>

              </div>

              <div className="hero-decoration">
                P / Q
              </div>

            </section>

            {/* Player Dashboard */}
            {user && (

              <section className="player-dashboard">

                <div className="dashboard-header">

                  <div>

                    <p className="eyebrow">
                      ✦ PLAYER COMMAND CENTER
                    </p>

                    <h2>
                      WELCOME, <span>{user.username}.</span>
                    </h2>

                    <p className="dashboard-description">
                      Your quest to the top starts here.
                    </p>

                  </div>

                  <div className="online-status">

                    <span className="online-dot"></span>

                    SESSION ACTIVE

                  </div>

                </div>

                <div className="player-stats">

                  {/* Total Score */}
                  <article className="stat-card">

                    <div className="stat-icon">
                      🏆
                    </div>

                    <p>TOTAL SCORE</p>

                    <h3>
                      {totalXP.toLocaleString()}
                    </h3>

                    <span>ALL-TIME POINTS</span>

                  </article>

                  {/* Games Played */}
                  <article className="stat-card">

                    <div className="stat-icon">
                      🎮
                    </div>

                    <p>GAMES PLAYED</p>

                    <h3>
                      {user.gamesPlayed ?? 0}
                    </h3>

                    <span>COMPLETED QUESTS</span>

                  </article>

                  {/* Player Level */}
                  <article className="stat-card">

                    <div className="stat-icon">
                      ⚡
                    </div>

                    <p>PLAYER LEVEL</p>

                    <h3>
                      {String(currentLevel).padStart(2, '0')}
                    </h3>

                    <span>KEEP LEVELING UP</span>

                  </article>

                </div>

                {/* XP Progress Bar */}
                <div className="pq-dashboard-xp">

                  <div className="pq-dashboard-xp-header">

                    <div>

                      <p className="pq-dashboard-xp-label">
                        ✦ LEVEL PROGRESSION
                      </p>

                      <h3>
                        LEVEL{' '}
                        {String(currentLevel).padStart(2, '0')}
                      </h3>

                    </div>

                    <div className="pq-dashboard-xp-next">

                      <p>NEXT LEVEL</p>

                      <strong>
                        {String(nextLevel).padStart(2, '0')}
                      </strong>

                    </div>

                  </div>

                  <div
                    className="pq-dashboard-xp-track"
                    role="progressbar"
                    aria-label="XP progress towards next level"
                    aria-valuemin={0}
                    aria-valuemax={XP_PER_LEVEL}
                    aria-valuenow={currentLevelXP}
                  >

                    <div
                      className="pq-dashboard-xp-fill"
                      style={{
                        width: `${xpProgress}%`,
                      }}
                    />

                  </div>

                  <div className="pq-dashboard-xp-details">

                    <span>
                      {currentLevelXP} / {XP_PER_LEVEL} XP
                    </span>

                    <strong>
                      {Math.floor(xpProgress)}%
                    </strong>

                  </div>

                  <div className="pq-dashboard-xp-footer">

                    <span>
                      ⚡ {remainingXP} XP TO YOUR NEXT LEVEL
                    </span>

                    <span>
                      KEEP PLAYING ↗
                    </span>

                  </div>

                </div>

                {/* Player Personal Bests */}
                <PersonalBests
                  key={`bests-${user.id}`}
                  currentUser={user}
                  refreshVersion={leaderboardVersion}
                />

                {/* Player Game History */}
                <GameHistory
                  key={`history-${user.id}`}
                  currentUser={user}
                  refreshVersion={leaderboardVersion}
                />

              </section>

            )}

            {/* Games Section */}
            <section
              className="games-section"
              id="games"
            >

              <div className="section-heading">

                <div>

                  <p className="eyebrow">
                    ✦ CHOOSE YOUR CHALLENGE
                  </p>

                  <h2>
                    THE ARCADE<span>.</span>
                  </h2>

                </div>

                <p>
                  {String(games.length).padStart(2, '0')}
                  {' '}GAMES AVAILABLE
                </p>

              </div>

              <div className="game-grid">

                {games.map((game, index) => (

                  <article
                    className="game-card"
                    key={game.name}
                  >

                    <div className="game-number">
                      0{index + 1}
                    </div>

                    <div className="game-icon">
                      {game.icon}
                    </div>

                    <p className="game-tag">
                      {game.tag}
                    </p>

                    <h3>{game.name}</h3>

                    <p className="game-description">
                      {game.description}
                    </p>

                    <button
                      className="game-btn"
                      onClick={() => openGame(game)}
                    >
                      PLAY NOW ↗
                    </button>

                  </article>

                ))}

              </div>

            </section>

            {/* Global Leaderboard */}
            <Leaderboard
              currentUser={user}
              refreshVersion={leaderboardVersion}
            />

          </>

        ) : (

          /* Active Game */
          <section className="active-game">

            <button
              className="back-btn"
              onClick={goHome}
            >
              ← BACK TO ARCADE
            </button>

            {ActiveGameComponent && (

              <ActiveGameComponent
                key={`${activeGame.name}-${user?.id || 'guest'}`}
              />

            )}

          </section>

        )}

      </main>

      {/* Footer */}
      <footer id="about">

        <div className="logo">
          PIXEL<span>QUEST.</span>
        </div>

        <p>
          BUILT FOR PLAYERS. POWERED BY CURIOSITY.
        </p>

        <p>© 2026 PIXEL QUEST</p>

      </footer>

      {/* Authentication Popup */}
      {showAuth && (

        <Auth
          onLogin={handleLogin}
          onClose={() => setShowAuth(false)}
        />

      )}

    </div>
  )
}

export default App
