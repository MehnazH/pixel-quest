
import mongoose from 'mongoose'

const scoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    game: {
      type: String,
      required: true,
      enum: [
        'number-guess',
        'memory-match',
        'reaction-test',
        'rock-paper-scissors',
      ],
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 200,
      validate: {
        validator: Number.isInteger,
        message: 'Score must be a whole number',
      },
    },

    gameSessionId: {
      type: String,
      required: true,
      maxlength: 100,
    },
  },
  {
    timestamps: true,
  }
)

scoreSchema.index(
  { user: 1, gameSessionId: 1 },
  { unique: true }
)

scoreSchema.index({ user: 1, createdAt: -1 })

scoreSchema.index({ game: 1, score: -1 })

const Score = mongoose.model('Score', scoreSchema)

export default Score
