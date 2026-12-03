
import User from '../models/User.js'
import jwt from 'jsonwebtoken'

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  )
}

// Register a new player
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body || {}

    if (
      typeof username !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields'
      })
    }

    if (
      username.trim().length < 3 ||
      username.trim().length > 20
    ) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-20 characters'
      })
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and at most 72 bytes'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { username: username.trim() }
      ]
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      })
    }

    const user = await User.create({
      username: username.trim(),
      email: normalizedEmail,
      password
    })

    res.status(201).json({
      success: true,
      message: 'Player registered successfully!',
      token: generateToken(user._id),
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        totalScore: user.totalScore,
        gamesPlayed: user.gamesPlayed,
        level: user.level
      }
    })

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration details'
      })
    }

    console.error('Registration failed:', error.name)

    res.status(500).json({
      success: false,
      message: 'Registration failed'
    })
  }
}

// Login an existing player
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter email and password'
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select('+password')

    if (
      !user ||
      Buffer.byteLength(password, 'utf8') > 72 ||
      !(await user.matchPassword(password))
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Welcome back, player!',
      token: generateToken(user._id),
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        totalScore: user.totalScore,
        gamesPlayed: user.gamesPlayed,
        level: user.level
      }
    })

  } catch (error) {
    console.error('Login failed:', error.name)

    res.status(500).json({
      success: false,
      message: 'Login failed'
    })
  }
}
