// Import Mongoose to define the database schema and model
const mongoose = require("mongoose");

// Define the structure and validation rules for each workout document
const workoutSchema = new mongoose.Schema(
  {
    // Name of the exercise or workout session (e.g., "Bench Press" or "Upper Body")
    title: {
      type: String,
      required: true,
      trim: true,
    },
    // Category to help filter workouts (strength, cardio, mobility, etc.)
    category: {
      type: String,
      default: "strength",
      trim: true,
    },
    // Number of sets completed
    sets: {
      type: Number,
      default: 3,
      min: 0,
    },
    // Reps per set (or duration in minutes for cardio)
    reps: {
      type: Number,
      default: 10,
      min: 0,
    },
    // Duration of the workout session in minutes
    durationMin: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Weight used in pounds (or 0 for bodyweight/cardio)
    weight: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Optional notes for teammates or personal tracking
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    // Date the workout took place
    date: {
      type: Date,
      default: Date.now,
    },
  },
  // Automatically add createdAt and updatedAt timestamps
  { timestamps: true }
);

// Export the Workout model so routes and seed scripts can query/save workouts
module.exports = mongoose.model("Workout", workoutSchema);
