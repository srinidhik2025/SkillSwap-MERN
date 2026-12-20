# SkillSwap – Peer-to-Peer Skill Exchange Ecosystem

SkillSwap is a full-stack MERN web application that allows students to exchange skills with each other. Users can teach skills they know and learn new skills from other students without monetary transactions.

## Features

- User Registration and Login
- User Profile Management
- Profile Picture Upload
- Add and Manage Skills
- Explore Available Skills
- Peer-to-Peer Skill Matching
- Send and Manage Exchange Requests
- Exchange Session Management
- Real-Time Chat
- Notifications
- Reviews and Ratings
- Dashboard with Learning Statistics

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Socket.IO Client
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- BcryptJS
- Socket.IO
- Cloudinary
- Multer
- Helmet
- Express Rate Limit
- Zod

## Project Structure

```text
SkillSwap/
│
├── client/          # React frontend
│
├── server/          # Node.js backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   ├── tests/
│   └── utils/
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd SkillSwap
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the server folder and configure the required values:

- MongoDB connection string
- JWT secret
- Cloudinary credentials
- Frontend URL
- Backend port

Never share your actual credentials publicly.

### 5. Start the Backend

```bash
cd server
npm run dev
```

Backend runs at:

`http://localhost:8000`

### 6. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Production Build

To create the frontend production build:

```bash
cd client
npm run build
```

## Security

- Password hashing using BcryptJS
- JWT-based authentication
- Protected API routes
- Helmet security headers
- Rate limiting
- Environment variables for sensitive credentials

## Project Objective

The main objective of SkillSwap is to create a collaborative learning environment where students can share their knowledge, develop new skills, and learn from one another.

## Future Enhancements

- Advanced skill recommendation system
- Video-based learning sessions
- Improved analytics dashboard
- More personalized peer matching

## Developed As

Full-Stack MERN Stack Project

**Project Name:** SkillSwap – Peer-to-Peer Skill Exchange Ecosystem