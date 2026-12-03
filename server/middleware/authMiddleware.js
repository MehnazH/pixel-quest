
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  const authorization = req.headers.authorization

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please login first.'
    })
  }

  const token = authorization.split(' ')[1]

  let decoded

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    )
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }

  try {
    req.user = await User.findById(decoded.id)
      .select('-password')

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Player not found'
      })
    }

    next()

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    })
  }
}
