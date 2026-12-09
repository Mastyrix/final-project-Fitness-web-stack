# Nexus Gym

Nexus Gym is a workout and session tracker web application built with React, Vite, and Tailwind CSS.

## Features

- **Authentication & Demo Mode:** Sign up, log in with saved credentials, or jump straight in with one-click demo login.
- **Workout Management:** Create, edit, delete, search, and filter workouts across Strength, Cardio, and Mobility.
- **Dashboard Metrics:** Track total workouts, total volume, active minutes, and last-7-day sessions against a weekly goal.
- **Calendar View:** Browse workouts by month and day, inspect daily sessions, and log workouts directly on a selected date.
- **Settings Page:** Switch weight units (`lbs` / `kg`), adjust weekly goals and default categories, toggle workout notes, reset sample workouts, and log out.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS (`@tailwindcss/vite`), `lucide-react`
- **Current Persistence:** Browser `localStorage` for user accounts, active session, settings, and workouts
- **Backend / Database Files Present:** Node/Express and Mongoose files (`server/server.js`, `server/models/Workout.js`, `server/seed.js`)

## How to Start the Project

### Prerequisites

- **Node.js** and **npm** installed on your machine
- **VS Code** (or your preferred code editor) and a terminal

### 1. Open the Project and Install Dependencies

Open a terminal in the project root (`Final project`), move into the `client` directory, install the packages, and add `lucide-react` plus Tailwind CSS v4:

```bash
cd client
npm install
npm install lucide-react
npm install tailwindcss @tailwindcss/vite