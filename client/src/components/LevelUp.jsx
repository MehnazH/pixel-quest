
import { useEffect, useRef } from 'react'

import './LevelUp.css'

const confettiColors = [
  '#b4ff39',
  '#a78bfa',
  '#facc15',
  '#ffffff',
  '#8b5cf6',
]

const confettiPieces = Array.from(
  { length: 40 },
  (_, index) => ({
    id: index,
    left: `${(index * 37) % 100}%`,
    color: confettiColors[index % confettiColors.length],
    delay: `${(index % 10) * 0.12}s`,
    duration: `${2.5 + (index % 5) * 0.4}s`,
    rotation: `${360 + index * 25}deg`,
    size: `${6 + (index % 5) * 2}px`,
  })
)

function LevelUp({
  previousLevel,
  newLevel,
  totalScore,
  onClose,
}) {
  const buttonRef = useRef(null)

  // Focus the continue button and prevent background scrolling
  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    buttonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow

      if (previousFocus?.isConnected) {
        previousFocus.focus()
      }
    }
  }, [])

  // Close with Escape and keep keyboard focus inside
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }

      if (event.key === 'Tab') {
        event.preventDefault()
        buttonRef.current?.focus()
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [onClose])

  const milestone = (newLevel - 1) * 500

  const nextLevelXP = newLevel * 500

  const remainingXP = Math.max(
    0,
    nextLevelXP - totalScore
  )

  const progress = Math.min(
    100,
    Math.max(
      0,
      ((totalScore - milestone) / 500) * 100
    )
  )

  return (
    <div className="pq-levelup-overlay">

      {/* Confetti Celebration */}
      <div
        className="pq-levelup-confetti"
        aria-hidden="true"
      >
        {confettiPieces.map(piece => (

          <span
            key={piece.id}
            className="pq-levelup-confetti-piece"
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              width: piece.size,
              height: piece.size,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              '--pq-rotation': piece.rotation,
            }}
          />

        ))}
      </div>

      {/* Level Up Modal */}
      <div
        className="pq-levelup-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pq-levelup-title"
        aria-describedby="pq-levelup-description"
      >

        <div className="pq-levelup-decoration">
          ✦
        </div>

        {/* Animated Badge */}
        <div
          className="pq-levelup-badge-wrapper"
          aria-hidden="true"
        >

          <div className="pq-levelup-ring"></div>

          <div className="pq-levelup-ring outer"></div>

          <div className="pq-levelup-badge">
            ⚡
          </div>

          <span className="pq-levelup-star star-one">
            ✦
          </span>

          <span className="pq-levelup-star star-two">
            ✧
          </span>

          <span className="pq-levelup-star star-three">
            ✦
          </span>

        </div>

        <p className="pq-levelup-eyebrow">
          ✦ NEW MILESTONE UNLOCKED ✦
        </p>

        <h1 id="pq-levelup-title">
          LEVEL <span>UP!</span>
        </h1>

        <p
          id="pq-levelup-description"
          className="pq-levelup-subtitle"
        >
          Congratulations, player!
          Your quest just reached a new level.
        </p>

        {/* Level Progression */}
        <div className="pq-levelup-transition">

          <div className="pq-levelup-old">

            <p>PREVIOUS LEVEL</p>

            <strong>
              {String(previousLevel).padStart(2, '0')}
            </strong>

          </div>

          <div
            className="pq-levelup-arrow"
            aria-hidden="true"
          >
            →
          </div>

          <div className="pq-levelup-new">

            <p>NEW LEVEL</p>

            <strong>
              {String(newLevel).padStart(2, '0')}
            </strong>

          </div>

        </div>

        {/* Milestone */}
        <div className="pq-levelup-milestone">

          <span>🏆</span>

          <div>

            <strong>
              {milestone.toLocaleString()} XP
            </strong>

            <p>MILESTONE ACHIEVED</p>

          </div>

        </div>

        {/* Next Level Progress */}
        <div className="pq-levelup-progress">

          <div className="pq-levelup-progress-header">

            <span>
              NEXT LEVEL: {String(newLevel + 1).padStart(2, '0')}
            </span>

            <strong>
              {Math.floor(progress)}%
            </strong>

          </div>

          <div
            className="pq-levelup-progress-track"
            role="progressbar"
            aria-label="Progress towards next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.floor(progress)}
          >

            <div
              className="pq-levelup-progress-fill"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

          <p>
            {remainingXP.toLocaleString()} XP
            {' '}TO YOUR NEXT LEVEL
          </p>

        </div>

        <p className="pq-levelup-footer-text">
          KEEP PLAYING. KEEP LEVELING UP.
        </p>

        {/* Continue Button */}
        <button
          type="button"
          ref={buttonRef}
          className="pq-levelup-continue"
          onClick={onClose}
        >
          CONTINUE QUEST ↗
        </button>

      </div>

    </div>
  )
}

export default LevelUp
