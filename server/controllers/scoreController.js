
import mongoose from 'mongoose'
import Score from '../models/Score.js'
import User from '../models/User.js'

// Maximum XP allowed for each game
const GAME_LIMITS = {
  'number-guess': 100,
  'memory-match': 200,
  'reaction-test': 150,
  'rock-paper-scissors': 50,
}

// Strict XP rewards allowed for each game
const ALLOWED_XP = Object.freeze({
  'number-guess': [25, 50, 75, 100],
  'memory-match': [50, 100, 150, 200],
  'reaction-test': [25, 75, 100, 150],
  'rock-paper-scissors': [0, 10, 50],
})

// =====================================
// SAVE GAME SCORE
// POST /api/scores
// =====================================

export const saveScore = async (req, res) => {
  const { game, score, gameSessionId } = req.body ?? {}

  // Validate game
  if (
    typeof game !== 'string' ||
    !Object.prototype.hasOwnProperty.call(
      GAME_LIMITS,
      game
    )
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid game.',
    })
  }

  // Validate score
  if (
    !Number.isInteger(score) ||
    score < 0 ||
    score > GAME_LIMITS[game]
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid game score.',
    })
  }

  // Validate strict XP reward
  if (!ALLOWED_XP[game].includes(score)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid XP reward for this game.',
    })
  }

  // Validate game session ID
  if (
    typeof gameSessionId !== 'string' ||
    !gameSessionId.trim() ||
    gameSessionId.length > 100
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid game session ID.',
    })
  }

  let session

  try {
    session = await mongoose.startSession()

    let savedScore
    let updatedUser

    await session.withTransaction(async () => {

      // Save game record
      const scores = await Score.create(
        [
          {
            user: req.user._id,
            game,
            score,
            gameSessionId,
          },
        ],
        { session }
      )

      savedScore = scores[0]

      // Update player statistics
      updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
          $inc: {
            totalScore: score,
            gamesPlayed: 1,
          },
        },
        {
          new: true,
          session,
        }
      )

      if (!updatedUser) {
        throw new Error('Player not found.')
      }

      // Calculate player level
      updatedUser.level =
        Math.floor(updatedUser.totalScore / 500) + 1

      await updatedUser.save({ session })
    })

    return res.status(201).json({
      success: true,
      message: 'Score saved successfully.',
      score: savedScore,

      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        totalScore: updatedUser.totalScore,
        gamesPlayed: updatedUser.gamesPlayed,
        level: updatedUser.level,
      },
    })

  } catch (error) {

    // Prevent duplicate score submissions
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This game score was already submitted.',
      })
    }

    console.error('Save score error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to save score.',
    })

  } finally {
    if (session) {
      await session.endSession()
    }
  }
}

// =====================================
// GET PLAYER GAME HISTORY
// GET /api/scores/me
// =====================================

export const getMyScores = async (req, res) => {
  try {

    const scores = await Score.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('game score createdAt')
      .lean()

    return res.status(200).json({
      success: true,
      count: scores.length,
      scores,
    })

  } catch (error) {

    console.error(
      'Game history error:',
      error.message
    )

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve game history.',
    })
  }
}

// =====================================
// GET PLAYER PERSONAL BESTS
// GET /api/scores/personal-bests
// =====================================

export const getPersonalBests = async (req, res) => {
  try {

    const records = await Score.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(
            req.user._id
          ),
        },
      },

      {
        $sort: {
          score: -1,
          createdAt: 1,
          _id: 1,
        },
      },

      {
        $group: {
          _id: '$game',

          bestScore: {
            $max: '$score',
          },

          gamesPlayed: {
            $sum: 1,
          },

          totalXP: {
            $sum: '$score',
          },

          achievedAt: {
            $first: '$createdAt',
          },
        },
      },
    ])

    // Return all four games, including unplayed games
    const personalBests = Object.entries(
      GAME_LIMITS
    ).map(([game, maxScore]) => {

      const record = records.find(
        item => item._id === game
      )

      const bestScore = record?.bestScore ?? 0

      const gamesPlayed = record?.gamesPlayed ?? 0

      const totalXP = record?.totalXP ?? 0

      const progress = Math.min(
        100,
        Math.round(
          (bestScore / maxScore) * 100
        )
      )

      return {
        game,
        bestScore,
        maxScore,
        gamesPlayed,
        totalXP,
        progress,

        hasPlayed: gamesPlayed > 0,

        perfectScore:
          gamesPlayed > 0 &&
          bestScore === maxScore,

        achievedAt:
          record?.achievedAt ?? null,
      }
    })

    return res.status(200).json({
      success: true,
      count: personalBests.length,
      personalBests,
    })

  } catch (error) {

    console.error(
      'Personal bests error:',
      error.message
    )

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve personal bests.',
    })
  }
}

// =====================================
// GET GLOBAL LEADERBOARD
// GET /api/scores/leaderboard
// =====================================

export const getLeaderboard = async (req, res) => {
  try {

    const users = await User.find()
      .select(
        'username avatar totalScore gamesPlayed level'
      )
      .sort({
        totalScore: -1,
        gamesPlayed: 1,
        _id: 1,
      })
      .limit(20)
      .lean()

    const leaderboard = users.map(
      (user, index) => ({
        rank: index + 1,
        ...user,
      })
    )

    return res.status(200).json({
      success: true,
      leaderboard,
    })

  } catch (error) {

    console.error(
      'Leaderboard error:',
      error.message
    )

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve leaderboard.',
    })
  }
}
