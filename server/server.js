// Load variables from server/.env into process.env
require("dotenv").config();
// Import Express to create the backend web server and REST endpoints
const express = require("express");
// Import Mongoose to connect to MongoDB and interact with models
const mongoose = require("mongoose");
// Import CORS so the Vite React frontend can call this API from another port
const cors = require("cors");
// Import the Workout model
const Workout = require("./models/Workout");

// Initialize the Express application
const app = express();
// Read PORT from .env or fall back to 5000
const PORT = process.env.PORT || 5000;

// Allow cross-origin requests from the frontend
app.use(cors());
// Parse incoming JSON request bodies (req.body)
app.use(express.json());

const toWorkoutResponse = (workout) => {
  const category = (workout.category || "strength").toLowerCase();
  return {
    id: workout._id.toString(),
    title: workout.title,
    category: category.charAt(0).toUpperCase() + category.slice(1),
    sets: workout.sets,
    reps: workout.reps,
    weightLbs: workout.weight ?? 0,
    durationMin: workout.durationMin ?? 0,
    date: new Date(workout.date).toISOString().slice(0, 10),
    notes: workout.notes || "",
  };
};

const toWorkoutDocument = (workout) => ({
  title: workout.title,
  category: workout.category,
  sets: workout.sets,
  reps: workout.reps,
  weight: workout.weightLbs,
  durationMin: workout.durationMin,
  date: workout.date,
  notes: workout.notes,
});

// Health-check route to verify the server is running
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Fitness tracker API is running" });
});

// GET all workouts sorted by newest first
app.get("/api/workouts", async (req, res) => {
  try {
    const workouts = await Workout.find().sort({ date: -1, createdAt: -1 });
    res.json(workouts.map(toWorkoutResponse));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch workouts", error: error.message });
  }
});

// POST a new workout to MongoDB
app.post("/api/workouts", async (req, res) => {
  try {
    const newWorkout = await Workout.create(toWorkoutDocument(req.body));
    res.status(201).json(toWorkoutResponse(newWorkout));
  } catch (error) {
    res.status(400).json({ message: "Failed to create workout", error: error.message });
  }
});

// UPDATE a workout by its MongoDB _id
app.put("/api/workouts/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid workout ID" });
  }

  try {
    const updatedWorkout = await Workout.findByIdAndUpdate(
      req.params.id,
      toWorkoutDocument(req.body),
      { new: true, runValidators: true }
    );
    if (!updatedWorkout) {
      return res.status(404).json({ message: "Workout not found" });
    }
    res.json(toWorkoutResponse(updatedWorkout));
  } catch (error) {
    res.status(400).json({ message: "Failed to update workout", error: error.message });
  }
});

// DELETE a workout by its MongoDB _id
app.delete("/api/workouts/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid workout ID" });
  }

  try {
    const deletedWorkout = await Workout.findByIdAndDelete(req.params.id);
    if (!deletedWorkout) {
      return res.status(404).json({ message: "Workout not found" });
    }
    res.json({ message: "Workout deleted", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: "Invalid workout ID", error: error.message });
  }
});

// Connect to MongoDB first, then start listening for HTTP requests
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
