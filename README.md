
# 🎮 PIXEL QUEST

### Level Up. Play More.

PIXEL QUEST is a full-stack, cyberpunk-inspired gaming
platform featuring interactive mini-games, player
authentication, XP-based progression, personal records,
and a global leaderboard.

Built with the MERN stack, PIXEL QUEST combines modern
web development with an engaging arcade experience.

---

## 🚀 Live Demo

- [🎮 Play PIXEL QUEST](https://pixel-quest-psi-one.vercel.app/)
- [⚙️ Backend API](https://pixel-quest-api.onrender.com)
- [💚 API Health Check](https://pixel-quest-api.onrender.com/api/health)

Note: The backend is hosted on Render's free tier.
Initial requests may take longer due to cold starts.
---

## ✨ Features

- Cyberpunk-inspired responsive user interface
- Four interactive arcade games
- Secure player registration and login
- JWT-based authentication
- Guest gameplay
- XP reward system
- Automatic player level progression
- Personalized player dashboard
- XP progress tracking
- Personal best scores
- Filterable game history
- Global leaderboard
- MongoDB database integration
- Automatic statistics updates after gameplay
- Backend security middleware

---

## 🕹️ Available Games

| Game | Description | Maximum XP |
| --- | --- | --- |
| Number Guess | Guess the secret number | 100 |
| Memory Match | Find matching card pairs | 200 |
| Reaction Test | Test your reaction speed | 150 |
| Rock Paper Scissors | Challenge the computer | 50 |

Players advance one level for every 500 XP earned.

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Fetch API

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Bcrypt.js

### Security

- Helmet
- Express Rate Limit
- CORS
- Environment variables
- Input validation
- Protected API routes

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Nodemon
- npm

### Deployment

- Vercel — Frontend
- Render — Backend
- MongoDB Atlas — Database

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Player] --> B[React Frontend]
    B -->|REST API Requests| C[Express Backend]
    C --> D[Security Middleware]
    D --> E[Authentication and Controllers]
    E --> F[Mongoose]
    F --> G[(MongoDB Atlas)]
    G --> F
    F --> E
    E -->|JSON Response| B
```

---

## 📁 Project Structure

```text
pixel-quest/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth.jsx
│   │   │   ├── Leaderboard.jsx
│   │   │   ├── GameHistory.jsx
│   │   │   ├── PersonalBests.jsx
│   │   │   └── XPGuide.jsx
│   │   ├── utils/
│   │   │   └── scoreService.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── NumberGuess.jsx
│   │   ├── MemoryMatch.jsx
│   │   ├── ReactionTest.jsx
│   │   └── RockPaperScissors.jsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── scoreController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── rateLimiter.js
│   ├── models/
│   │   ├── User.js
│   │   └── Score.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── scoreRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md
```

---

## ⚙️ Local Installation

### Prerequisites

- Node.js compatible with the project's Vite version
- npm
- Git
- MongoDB Atlas account

### 1. Clone the repository

Clone this repository using GitHub's Code button,
then open the pixel-quest project directory.

### 2. Install backend dependencies

```bash
cd server
npm ci
```

Create a `.env` file using `.env.example` as a template.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
TRUST_PROXY=0
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

### 3. Install frontend dependencies

Open another terminal from the project root.

```bash
cd client
npm ci
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

---

## 📡 API Documentation

### General Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | / | Public |
| GET | /api/health | Public |
| GET | /api/games | Public |

### Authentication Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Protected |

### Score Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/scores | Protected |
| GET | /api/scores/me | Protected |
| GET | /api/scores/personal-bests | Protected |
| GET | /api/scores/leaderboard | Public |

Protected endpoints require a valid JWT:

```http
Authorization: Bearer YOUR_TOKEN
```

---

## 🏆 XP Reward System

### Number Guess

| Attempts | XP |
| --- | --- |
| 1–5 | 100 |
| 6–10 | 75 |
| 11–15 | 50 |
| 16 or more | 25 |

### Memory Match

| Moves | XP |
| --- | --- |
| 12 or fewer | 200 |
| 13–20 | 150 |
| 21–30 | 100 |
| 31 or more | 50 |

### Reaction Test

| Reaction Time | XP |
| --- | --- |
| Below 200 ms | 150 |
| 200–299 ms | 100 |
| 300–399 ms | 75 |
| 400 ms or more | 25 |

### Rock Paper Scissors

| Result | XP |
| --- | --- |
| Win | 50 |
| Draw | 10 |
| Loss | 0 |

### Player Level Formula

```javascript
level = Math.floor(totalXP / 500) + 1
```

---

## 🔐 Security Features

- Password hashing using Bcrypt
- JWT authentication and authorization
- Protected player-specific endpoints
- Helmet HTTP security headers
- Configurable CORS policy
- API rate limiting
- Authentication rate limiting
- Score submission rate limiting
- Request body size restrictions
- Strict XP reward validation
- Duplicate score submission prevention
- Atomic score and player statistics updates
- Environment variable protection

### Known Limitations

Gameplay runs on the client side. Although the backend
validates XP values and prevents duplicate submissions,
it does not independently verify every gameplay action.

The platform is designed as a portfolio and educational
project rather than a cheat-proof competitive gaming
service.

---

## 🧪 Production Build

```bash
cd client
npm run build
```

Preview the production build:

```bash
npm run preview
```

Configure the backend CORS policy to allow the preview
origin when testing authenticated features.

---


## 🔮 Future Enhancements

- Additional arcade games
- Multiplayer gameplay
- Achievement badges
- Custom player avatars
- Server-authoritative gameplay verification
- Seasonal leaderboards
- Automated integration testing

---

## 📚 Learning Outcomes

This project demonstrates practical experience with:

- Full-stack MERN development
- React component architecture
- REST API development
- Database modeling
- User authentication
- State management
- MongoDB aggregation
- Database transactions
- Responsive web design
- Backend security
- Environment configuration
- Production build preparation

---

## 👨‍💻 Author

Developed as a full-stack web development portfolio project.

---

## ⭐ Support

If you like this project, consider giving the repository
a star on GitHub.

---

**PIXEL QUEST — Built for players. Powered by curiosity.**
