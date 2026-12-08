// Import React hooks for component state and side effects
import { useEffect, useState } from "react";
// Import Axios for making HTTP requests to the Express backend
import axios from "axios";
// Import React Router components for multi-page navigation
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

// Base URL for the backend workouts API
const API_URL = "http://localhost:5000/api/workouts";

// Dashboard page: shows workout form, summary stats, and logged workouts
function Dashboard() {
  // Store the list of workouts returned from the backend
  const [workouts, setWorkouts] = useState([]);
  // Store form input values for creating a new workout
  const [formData, setFormData] = useState({
    title: "",
    category: "strength",
    sets: 3,
    reps: 10,
    weight: 0,
    notes: "",
  });
  // Track loading and error states for better user feedback
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all workouts from the backend API
  const fetchWorkouts = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(API_URL);
      setWorkouts(response.data);
    } catch (err) {
      setError("Could not load workouts. Check that the backend and MongoDB are running.");
    } finally {
      setLoading(false);
    }
  };

  // Load workouts once when Dashboard mounts
  useEffect(() => {
    fetchWorkouts();
  }, []);

  // Update the matching field in formData as the user types
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit a new workout via POST and refresh the list
  const handleSubmit = async (e) => {
    e.preventDefault();
    // Prevent empty workout titles
    if (!formData.title.trim()) return;

    try {
      setError("");
      await axios.post(API_URL, {
        ...formData,
        sets: Number(formData.sets),
        reps: Number(formData.reps),
        weight: Number(formData.weight),
      });
      // Reset the form back to default values
      setFormData({
        title: "",
        category: "strength",
        sets: 3,
        reps: 10,
        weight: 0,
        notes: "",
      });
      // Reload workouts so the new entry appears immediately
      fetchWorkouts();
    } catch (err) {
      setError("Failed to save workout.");
    }
  };

  // Delete a workout by ID via DELETE and remove it from state
  const handleDelete = async (id) => {
    try {
      setError("");
      await axios.delete(`${API_URL}/${id}`);
      setWorkouts((prev) => prev.filter((workout) => workout._id !== id));
    } catch (err) {
      setError("Failed to delete workout.");
    }
  };

  return (
    <main style={{ maxWidth: "800px", margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Workout Tracker</h1>
      <p>Total logged sessions: {workouts.length}</p>

      {/* Form for logging a new workout */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem", marginBottom: "2rem" }}>
        <input
          type="text"
          name="title"
          placeholder="Exercise name (e.g., Squat, Deadlift, Run)"
          value={formData.title}
          onChange={handleChange}
          required
        />
        <select name="category" value={formData.category} onChange={handleChange}>
          <option value="strength">Strength</option>
          <option value="cardio">Cardio</option>
          <option value="mobility">Mobility</option>
        </select>
        <input
          type="number"
          name="sets"
          placeholder="Sets"
          value={formData.sets}
          onChange={handleChange}
          min="0"
        />
        <input
          type="number"
          name="reps"
          placeholder="Reps / Minutes"
          value={formData.reps}
          onChange={handleChange}
          min="0"
        />
        <input
          type="number"
          name="weight"
          placeholder="Weight (lbs)"
          value={formData.weight}
          onChange={handleChange}
          min="0"
        />
        <input
          type="text"
          name="notes"
          placeholder="Notes (optional)"
          value={formData.notes}
          onChange={handleChange}
        />
        <button type="submit">Add Workout</button>
      </form>

      {/* Show error message if an API request fails */}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {/* Show loading text while fetching data */}
      {loading ? (
        <p>Loading workouts...</p>
      ) : workouts.length === 0 ? (
        <p>No workouts logged yet. Add your first one above!</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.75rem" }}>
          {workouts.map((workout) => (
            <li
              key={workout._id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "1rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <strong>{workout.title}</strong> ({workout.category})
                <div>
                  {workout.sets} sets × {workout.reps} reps @ {workout.weight} lbs
                </div>
                {workout.notes && <small>{workout.notes}</small>}
              </div>
              <button type="button" onClick={() => handleDelete(workout._id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

// About page: explains the app and team structure for teammates/graders
function About() {
  return (
    <main style={{ maxWidth: "800px", margin: "2rem auto", padding: "0 1rem" }}>
      <h1>About This Project</h1>
      <p>
        Full-stack MERN fitness tracker built collaboratively with MongoDB, Express, React, and
        Node.js.
      </p>
    </main>
  );
}

// Root component setting up navigation bar and route views
export default function App() {
  return (
    <BrowserRouter>
      {/* Top navigation bar shared across pages */}
      <nav style={{ display: "flex", gap: "1rem", padding: "1rem", borderBottom: "1px solid #ddd" }}>
        <Link to="/">Dashboard</Link>
        <Link to="/about">About</Link>
      </nav>

      {/* Define which component renders for each URL path */}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}
