
import { useState, useId } from 'react'
import './XPGuide.css'

const rewardData = {
  'number-guess': {
    title: 'Number Guess',
    description: 'Guess the number in fewer attempts.',
    rewards: [
      { label: '🎯 1–5 attempts', xp: 100 },
      { label: '🔥 6–10 attempts', xp: 75 },
      { label: '⚡ 11–15 attempts', xp: 50 },
      { label: '💪 16+ attempts', xp: 25 },
    ],
  },

  'memory-match': {
    title: 'Memory Match',
    description: 'Match all eight pairs in fewer moves.',
    rewards: [
      { label: '🧠 8–12 moves', xp: 200 },
      { label: '🔥 13–20 moves', xp: 150 },
      { label: '⚡ 21–30 moves', xp: 100 },
      { label: '💪 31+ moves', xp: 50 },
    ],
  },

  'reaction-test': {
    title: 'Reaction Test',
    description: 'React as quickly as possible.',
    rewards: [
      { label: '🔥 Under 200 ms', xp: 150 },
      { label: '⚡ 200–299 ms', xp: 100 },
      { label: '🎯 300–399 ms', xp: 75 },
      { label: '💪 400+ ms', xp: 25 },
      { label: '❌ Clicked too early', xp: 0 },
    ],
  },

  'rock-paper-scissors': {
    title: 'Rock Paper Scissors',
    description: 'Challenge the computer and earn XP.',
    rewards: [
      { label: '🏆 Win a round', xp: 50 },
      { label: '🤝 Draw a round', xp: 10 },
      { label: '💀 Lose a round', xp: 0 },
    ],
  },
}

function XPGuide({ game }) {
  const [expanded, setExpanded] = useState(false)

  const contentId = useId()

  const data = rewardData[game]

  if (!data) return null

  const maxXP = Math.max(
    ...data.rewards.map(reward => reward.xp)
  )

  return (
    <div className="pq-xp-guide">

      {/* Expandable Header */}
      <button
        type="button"
        className="pq-xpg-toggle"
        onClick={() => setExpanded(prev => !prev)}
        aria-expanded={expanded}
        aria-controls={contentId}
      >

        <div className="pq-xpg-heading">

          <span className="pq-xpg-icon">
            ⚡
          </span>

          <div>
            <strong>XP REWARDS GUIDE</strong>

            <small>
              Earn up to {maxXP} XP
            </small>
          </div>

        </div>

        <span
          className={`pq-xpg-arrow ${
            expanded ? 'expanded' : ''
          }`}
          aria-hidden="true"
        >
          ⌄
        </span>

      </button>

      {/* Rewards Content */}
      <div
        id={contentId}
        className="pq-xpg-content"
        hidden={!expanded}
      >

        <p className="pq-xpg-description">
          {data.description}
        </p>

        <div className="pq-xpg-rewards">

          {data.rewards.map(reward => (

            <div
              className="pq-xpg-row"
              key={reward.label}
            >

              <div className="pq-xpg-info">

                <span>{reward.label}</span>

                <strong
                  className={
                    reward.xp === 0
                      ? 'pq-xpg-zero'
                      : ''
                  }
                >
                  +{reward.xp} XP
                </strong>

              </div>

              <div className="pq-xpg-track">

                <div
                  className="pq-xpg-fill"
                  style={{
                    width: `${
                      (reward.xp / maxXP) * 100
                    }%`,
                  }}
                />

              </div>

            </div>

          ))}

        </div>

        {/* Level Information */}
        <div className="pq-xpg-footer">

          <p>
            ⚡ Every 500 XP unlocks a new player level.
          </p>

          <small>
            Login to permanently save your rewards
            and climb the global leaderboard.
          </small>

        </div>

      </div>

    </div>
  )
}

export default XPGuide
