
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Generate a unique ID for every completed game
export function createGameSessionId() {
  return crypto.randomUUID()
}

// Calculate XP for Number Guess
export function calculateNumberGuessXP(attempts) {
  if (attempts <= 5) return 100
  if (attempts <= 10) return 75
  if (attempts <= 15) return 50
  return 25
}

// Calculate XP for Memory Match
export function calculateMemoryMatchXP(moves) {
  if (moves <= 12) return 200
  if (moves <= 20) return 150
  if (moves <= 30) return 100
  return 50
}

// Calculate XP for Reaction Test
export function calculateReactionXP(reaction) {
  if (reaction < 200) return 150
  if (reaction < 300) return 100
  if (reaction < 400) return 75
  return 25
}

// Calculate XP for Rock Paper Scissors
export function calculateRpsXP(result) {
  if (result === 'win') return 50
  if (result === 'draw') return 10
  return 0
}

// Check whether the original login is still active
function isCurrentSession(token) {
  return localStorage.getItem('pixelquest_token') === token
}

// Handle expired login sessions
function expireSession(token) {
  if (!isCurrentSession(token)) return

  localStorage.removeItem('pixelquest_token')

  window.dispatchEvent(
    new CustomEvent('pixelquest:session-expired')
  )
}

// Notify App.jsx about updated player statistics
function notifyScoreSaved(user, score, game, token) {
  if (!user?.id || !isCurrentSession(token)) return

  window.dispatchEvent(
    new CustomEvent('pixelquest:score-saved', {
      detail: {
        user,
        score,
        game,
        token,
      },
    })
  )
}

// Refresh player data when a score was already saved
async function refreshPlayerStats(token, score, game) {
  if (!isCurrentSession(token)) return

  try {
    const response = await fetch(
      `${API_URL}/api/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    )

    if (!isCurrentSession(token)) return

    if (response.status === 401) {
      expireSession(token)
      return
    }

    const data = await response.json()

    if (response.ok && data.success && data.user) {
      notifyScoreSaved(
        data.user,
        score,
        game,
        token
      )
    }

  } catch (error) {
    console.warn(
      'Unable to refresh player statistics:',
      error.message
    )
  }
}

// Save completed game score
export async function saveGameScore(
  game,
  score,
  gameSessionId
) {
  const token = localStorage.getItem('pixelquest_token')

  // Guest mode
  if (!token) {
    return {
      success: false,
      guest: true,
      message: 'Login to save your XP!',
    }
  }

  // Validate game score
  if (
    !Number.isInteger(score) ||
    score < 0 ||
    !gameSessionId
  ) {
    return {
      success: false,
      message: 'Invalid game score.',
    }
  }

  try {
    const response = await fetch(
      `${API_URL}/api/scores`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          game,
          score,
          gameSessionId,
        }),
      }
    )

    // Expired or invalid login
    if (response.status === 401) {
      expireSession(token)

      return {
        success: false,
        expired: true,
        message: 'Session expired. Please login again.',
      }
    }

    // Duplicate score submission
    if (response.status === 409) {

      // Recover latest player stats
      await refreshPlayerStats(
        token,
        score,
        game
      )

      return {
        success: false,
        duplicate: true,
        message: 'This game score was already saved.',
      }
    }

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || 'Unable to save score'
      )
    }

    // Automatically update player dashboard
    if (data.user) {

      notifyScoreSaved(
        data.user,
        score,
        game,
        token
      )

    } else {

      await refreshPlayerStats(
        token,
        score,
        game
      )

    }

    return {
      success: true,
      user: data.user,
      score,
      message:
        score > 0
          ? `+${score} XP saved successfully!`
          : 'Round recorded successfully!',
    }

  } catch (error) {

    return {
      success: false,
      message:
        error.message === 'Failed to fetch'
          ? 'Cannot connect to server. Please try again.'
          : error.message,
    }

  }
}
