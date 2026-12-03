
import { useState } from 'react'
import './Auth.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

function Auth({ onLogin, onClose }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })

    setError('')
  }

  const switchMode = (loginMode) => {
    setIsLogin(loginMode)
    setError('')
    setShowPassword(false)

    setFormData({
      username: '',
      email: '',
      password: ''
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isLogin ? 'login' : 'register'

      const body = isLogin
        ? {
            email: formData.email,
            password: formData.password
          }
        : formData

      const response = await fetch(
        `${API_URL}/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Authentication failed'
        )
      }

      localStorage.setItem('pixelquest_token', data.token)

      onLogin(data.user)

    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to server. Is the backend running?'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pq-auth-overlay">
      <div
        className="pq-auth-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pq-auth-title"
      >

        <button
          type="button"
          className="pq-auth-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close authentication"
        >
          ✕
        </button>

        <div className="pq-auth-logo">👾</div>

        <h1 id="pq-auth-title" className="pq-auth-title">
          PIXEL QUEST
        </h1>

        <p className="pq-auth-subtitle">
          ENTER THE ARCADE
        </p>

        <div className="pq-auth-tabs">
          <button
            type="button"
            className={isLogin ? 'active' : ''}
            onClick={() => switchMode(true)}
            disabled={loading}
          >
            LOGIN
          </button>

          <button
            type="button"
            className={!isLogin ? 'active' : ''}
            onClick={() => switchMode(false)}
            disabled={loading}
          >
            SIGN UP
          </button>
        </div>

        <h2 className="pq-auth-heading">
          {isLogin
            ? 'WELCOME BACK, PLAYER'
            : 'CREATE YOUR PLAYER'}
        </h2>

        <p className="pq-auth-description">
          {isLogin
            ? 'Your next quest awaits.'
            : 'Begin your journey to the top.'}
        </p>

        {error && (
          <div className="pq-auth-error" role="alert">
            ⚠ {error}
          </div>
        )}

        <form
          className="pq-auth-form"
          onSubmit={handleSubmit}
        >

          {!isLogin && (
            <div className="pq-auth-field">
              <label htmlFor="pq-username">
                USERNAME
              </label>

              <input
                id="pq-username"
                type="text"
                name="username"
                placeholder="Enter your gamer tag"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                minLength={3}
                maxLength={20}
                required
              />
            </div>
          )}

          <div className="pq-auth-field">
            <label htmlFor="pq-email">
              EMAIL ADDRESS
            </label>

            <input
              id="pq-email"
              type="email"
              name="email"
              placeholder="player@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="pq-auth-field">
            <label htmlFor="pq-password">
              PASSWORD
            </label>

            <div className="pq-password-wrapper">
              <input
                id="pq-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete={
                  isLogin
                    ? 'current-password'
                    : 'new-password'
                }
                minLength={8}
                required
              />

              <button
                type="button"
                className="pq-password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="pq-auth-submit"
            disabled={loading}
          >
            {loading
              ? 'CONNECTING...'
              : isLogin
                ? 'INITIALIZE SESSION →'
                : 'CREATE PLAYER →'}
          </button>
        </form>

        <p className="pq-auth-switch">
          {isLogin
            ? 'New to the arcade?'
            : 'Already a player?'}

          <button
            type="button"
            onClick={() => switchMode(!isLogin)}
            disabled={loading}
          >
            {isLogin ? 'Create account' : 'Login'}
          </button>
        </p>

        <div className="pq-auth-footer">
          ⚡ PLAY · COMPETE · LEVEL UP
        </div>

      </div>
    </div>
  )
}

export default Auth
