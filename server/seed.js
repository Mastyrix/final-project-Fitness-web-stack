// Load environment variables from server/.env
require("dotenv").config();
// Import Mongoose to connect to MongoDB
const mongoose = require("mongoose");
// Import the Workout model
const Workout = require("./models/Workout");

// Sample workouts so teammates can test GET/POST/DELETE right away
const sampleWorkouts = [
  {
    title: "Barbell Bench Press",
    category: "strength",
    sets: 4,
    reps: 8,
    weight: 135,
    notes: "Focused on controlled descent",
  },
  {
    title: "Incline Dumbbell Press",
    category: "strength",
    sets: 3,
    reps: 10,
    weight: 50,
    notes: "Steady tempo on final set",
  },
  {
    title: "Incline Treadmill Walk",
    category: "cardio",
    sets: 1,
    reps: 25,
    weight: 0,
    notes: "25-minute steady-state cooldown/conditioning",
  },
];

// Async function to connect, reset sample data, and disconnect cleanly
const seedDatabase = async () => {
  try {
    // Connect to MongoDB using MONGO_URI from .env
    await mongoose.connect(process.env.MONGO_URI);
    // Clear existing documents so running seed.js twice does not duplicate data
    await Workout.deleteMany({});
    // Insert the sample workout records
    await Workout.insertMany(sampleWorkouts);
    console.log("Sample workouts seeded successfully.");
  } catch (error) {
    console.error("Error seeding database:", error.message);
  } finally {
    // Close the database connection so the script exits
    await mongoose.connection.close();
  }
};

// Run the seed function
seedDatabase();
