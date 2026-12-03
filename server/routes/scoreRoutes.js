
import express from 'express'

import {
  saveScore,
  getMyScores,
  getPersonalBests,
  getLeaderboard,
} from '../controllers/scoreController.js'

import {
  protect,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Public route
router.get('/leaderboard', getLeaderboard)

// Protected routes
router.get('/me', protect, getMyScores)

router.get(
  '/personal-bests',
  protect,
  getPersonalBests
)

router.post('/', protect, saveScore)

export default router
