
import express from 'express'
import {
  register,
  login
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.post('/register', register)
router.post('/login', login)

// Protected player profile route
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      avatar: req.user.avatar,
      totalScore: req.user.totalScore,
      gamesPlayed: req.user.gamesPlayed,
      level: req.user.level,
      createdAt: req.user.createdAt
    }
  })
})

export default router
