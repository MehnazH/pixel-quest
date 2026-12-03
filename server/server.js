
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import helmet from 'helmet'

import connectDB from './config/db.js'

import authRoutes from './routes/authRoutes.js'
import scoreRoutes from './routes/scoreRoutes.js'

import Score from './models/Score.js'

import {
  apiLimiter,
  authLimiter,
  scoreLimiter,
} from './middleware/rateLimiter.js'

// =====================================
// ENVIRONMENT CONFIGURATION
// =====================================

dotenv.config()

const app = express()

const PORT = process.env.PORT || 5000

const isProduction =
  process.env.NODE_ENV === 'production'

// =====================================
// PROXY CONFIGURATION
// =====================================

if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1)
}

// =====================================
// SECURITY HEADERS
// =====================================

app.use(helmet())

app.disable('x-powered-by')

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = (
  process.env.CLIENT_URL ||
  'http://localhost:5173'
)
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without a browser origin,
      // such as CMD curl and server health checks
      if (!origin) {
        return callback(null, true)
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      const error = new Error(
        'Origin not allowed by CORS'
      )

      error.code = 'CORS_DENIED'

      return callback(error)
    },

    methods: ['GET', 'POST', 'OPTIONS'],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
    ],
  })
)

// =====================================
// GENERAL API RATE LIMITING
// =====================================

app.use('/api', apiLimiter)

// =====================================
// REQUEST BODY SIZE LIMIT
// =====================================

app.use(
  express.json({
    limit: '10kb',
  })
)

// =====================================
// WELCOME ROUTE
// =====================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to PIXEL QUEST API!',
  })
})

// =====================================
// HEALTH CHECK
// =====================================

app.get('/api/health', (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? 'PIXEL QUEST API is running'
      : 'Database connection unavailable',

    database: databaseConnected
      ? 'Connected'
      : 'Disconnected',
  })
})

// =====================================
// AVAILABLE GAMES
// =====================================

app.get('/api/games', (req, res) => {
  res.status(200).json({
    success: true,

    games: [
      {
        id: 'number-guess',
        name: 'Number Guess',
      },
      {
        id: 'memory-match',
        name: 'Memory Match',
      },
      {
        id: 'reaction-test',
        name: 'Reaction Test',
      },
      {
        id: 'rock-paper-scissors',
        name: 'Rock Paper Scissors',
      },
    ],
  })
})

// =====================================
// AUTHENTICATION RATE LIMITING
// =====================================

app.post('/api/auth/login', authLimiter)

app.post('/api/auth/register', authLimiter)

// =====================================
// SCORE SUBMISSION RATE LIMITING
// =====================================

app.post('/api/scores', scoreLimiter)

// =====================================
// API ROUTES
// =====================================

app.use('/api/auth', authRoutes)

app.use('/api/scores', scoreRoutes)

// =====================================
// 404 ERROR HANDLER
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  })
})

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  // Block unauthorized browser origins
  if (error.code === 'CORS_DENIED') {
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed.',
    })
  }

  // Reject oversized requests
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large.',
    })
  }

  // Reject malformed JSON
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request.',
    })
  }

  // Avoid exposing internal errors
  console.error('Server error:', error.message)

  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  })
})

// =====================================
// START SERVER
// =====================================

async function startServer() {
  try {
    // Validate required environment variables
    if (!process.env.MONGO_URI) {
      throw new Error(
        'MONGO_URI is missing from environment variables.'
      )
    }

    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error(
        'JWT_SECRET must contain at least 32 characters.'
      )
    }

    if (
      isProduction &&
      !process.env.CLIENT_URL
    ) {
      throw new Error(
        'CLIENT_URL is required in production.'
      )
    }

    // Connect to MongoDB
    await connectDB()

    // Ensure score indexes exist
    await Score.createIndexes()

    // Start Express server
    app.listen(PORT, () => {
      console.log('')
      console.log('=====================================')
      console.log('       PIXEL QUEST BACKEND')
      console.log('=====================================')
      console.log(`Server running on port ${PORT}`)
      console.log(
        `Environment: ${process.env.NODE_ENV || 'development'}`
      )
      console.log('MongoDB connected')
      console.log('Authentication API ready')
      console.log('Score API ready')
      console.log('Leaderboard API ready')
      console.log('Personal Bests API ready')
      console.log('Helmet security enabled')
      console.log('Rate limiting enabled')
      console.log('CORS protection enabled')
      console.log('Request size limit: 10 KB')
      console.log('=====================================')
      console.log('')
    })

  } catch (error) {
    console.error(
      'Server startup failed:',
      error.message
    )

    process.exit(1)
  }
}

startServer()
