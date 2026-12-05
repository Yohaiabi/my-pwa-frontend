import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { plansApi, getErrorMessage } from "../api";
import "./Home.css";

// Pass onLogout from App.jsx
function Home({ isReachable, isServerWaking, onLogout }) {
  // --- State for loading/error ---
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Start in loading state

  // --- State for workout plans ---
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [newPlanName, setNewPlanName] = useState("");

  // --- Fetch workout plans when the component mounts ---
  useEffect(() => {
    const fetchWorkoutPlans = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await plansApi.list();
        setWorkoutPlans(response.data);
      } catch (err) {
        // A 401 is handled globally (api.js logs the user out).
        console.error("Error fetching workout plans:", err);
        setError(
          getErrorMessage(err, "Failed to load workout plans. Please try again."),
        );
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if the server might be reachable
    if (isReachable || isServerWaking) {
      fetchWorkoutPlans();
    } else {
      setError("Cannot load plans. You are offline.");
      setIsLoading(false);
    }
  }, [isReachable, isServerWaking]); // Re-run if reachability changes

  // --- Function to handle Deleting all workout plans ---
  const handleDeleteAllPlans = async () => {
    if (
      !window.confirm(
        "WARNING: Are you sure you want to delete ALL your workout plans? This cannot be undone.",
      )
    )
      return;
    if (!isReachable) return setError("Server unreachable.");

    setError("");
    try {
      await plansApi.removeAll();
      setWorkoutPlans([]);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete all plans."));
    }
  };

  // --- Function to handle adding a new workout plan ---
  const handleAddPlan = async (e) => {
    e.preventDefault();

    if (!isReachable) {
      setError("Cannot add plan while offline or server is waking up.");
      return;
    }
    if (!newPlanName.trim()) {
      setError("Plan name cannot be empty.");
      return;
    }

    setError("");
    try {
      const response = await plansApi.create(newPlanName.trim());
      // Append to end, as the API sorts by created_at
      setWorkoutPlans((prevPlans) => [...prevPlans, response.data]);
      setNewPlanName("");
    } catch (err) {
      console.error("Error adding plan:", err);
      setError(getErrorMessage(err, "Failed to add plan. Please try again."));
    }
  };

  // --- Function to handle deleting a workout plan ---
  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) {
      return;
    }
    if (!isReachable) {
      setError("Cannot delete plan while offline or server is waking up.");
      return;
    }

    setError("");
    // Functional updater: two quick deletes must not resurrect a plan.
    const removeFromList = () =>
      setWorkoutPlans((prevPlans) =>
        prevPlans.filter((plan) => plan.id !== planId),
      );

    try {
      await plansApi.remove(planId);
      removeFromList();
    } catch (err) {
      console.error("Error deleting plan:", err);
      if (err.response?.status === 404) {
        setError("Plan not found or already deleted.");
        removeFromList(); // Sync UI with the server
      } else {
        setError(getErrorMessage(err, "Failed to delete plan. Please try again."));
      }
    }
  };

  // Determine if the form should be disabled
  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="home-container">
      <div className="header">
        <h1>LiftLog Dashboard</h1>
        <button
          onClick={onLogout}
          className="logout-button"
          disabled={isDisabled}
        >
          Logout
        </button>
      </div>
      {/* --- Workout Plans section --- */}
      <div className="exercises-section">
        <h2>Your Workout Plans</h2>
        {isLoading ? (
          <p>Loading plans...</p>
        ) : (
          <>
            <ul>
              {workoutPlans.length === 0 && !error ? (
                <p>You haven't added any plans yet.</p>
              ) : (
                workoutPlans.map((plan) => (
                  <li key={plan.id}>
                    <Link to={`/plan/${plan.id}`} className="plan-link" dir="auto">
                      {plan.name}
                    </Link>
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="delete-button"
                      disabled={isDisabled}
                    >
                      Delete
                    </button>
                  </li>
                ))
              )}
            </ul>
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleAddPlan} className="add-exercise-form">
              <input
                type="text"
                dir="auto"
                value={newPlanName}
                onChange={(e) => setNewPlanName(e.target.value)}
                placeholder="New plan name (e.g., 'Workout A')"
                disabled={isDisabled}
              />
              <button type="submit" disabled={isDisabled}>
                Add Plan
              </button>
            </form>
            {workoutPlans.length > 0 && (
              <button
                onClick={handleDeleteAllPlans}
                className="clear-all-button"
                disabled={isDisabled}
              >
                Delete All Plans
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export default Home;
