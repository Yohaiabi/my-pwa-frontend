import React from "react";
import { useParams, Link } from "react-router-dom";
import "./WorkoutPlanPage.css";

function WorkoutPlanPage({ isReachable, isServerWaking }) {
  const { planId } = useParams();

  return (
    <div className="plan-page-container">
      <div className="plan-page-header">
        <Link to="/" className="back-button">
          &larr; Back to Plans
        </Link>
        <h1>Workout Plan (ID: {planId})</h1>
      </div>

      <div className="plan-details-section">
        <p>Details for plan {planId} will go here.</p>
      </div>
    </div>
  );
}

export default WorkoutPlanPage;
