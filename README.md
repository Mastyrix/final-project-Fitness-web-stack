# Nexus Gym

Nexus Gym is a workout and session tracker built with React, Vite, Express, and MongoDB.

## Features

- Workout logging, editing, deletion, search, and category filtering
- Dashboard metrics and calendar view
- Settings for weight units, weekly goals, default category, and workout notes
- Shared workout records stored in MongoDB

## Shared Data

Workouts are stored by the backend API in MongoDB. Every frontend connected to the same API and database sees the same workouts.

Account registration, login state, and preferences are still stored in each browser's `localStorage`; they are not shared across devices and are not server-side authentication. Existing workouts saved in `localStorage` are not automatically imported into MongoDB.

## Local Development

Prerequisites: Node.js and npm, plus an Atlas database user and connection string.

1. Install backend dependencies and configure the database:

   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   ```

   Edit `server/.env` and set `MONGO_URI` to the connection string for your Atlas cluster. URL-encode special characters in the database username or password. Keep `.env` private; it is ignored by Git.

2. Start the API:

   ```powershell
   npm start
   ```

   The API listens on `http://localhost:5000`.

3. In a second terminal, install and start the frontend:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal. During development, Vite forwards `/api` requests to the local backend.

## Running on Other Computers

`localhost` always refers to the computer running the browser. For other developers to share the same MongoDB workouts, they must either run the backend with the same database connection string and have their server's outbound IP allowed in Atlas, or use a deployed backend. For a separately hosted frontend, set `VITE_API_URL` to the backend's public origin (without `/api`).

Do not commit database credentials. For a public deployment, add server-side authentication and authorization before exposing the shared workout API.
