import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { plansApi, getErrorMessage } from "../api";
import { useI18n } from "../i18n";
import LangToggle from "../ui/LangToggle";
import { useConfirm } from "../ui/Confirm";
import { ChevronForward, LogOut, Trash, Logo } from "../ui/icons";
import "./Home.css";

function Home({ isReachable, isServerWaking, onLogout }) {
  const { t } = useI18n();
  const confirm = useConfirm();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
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
        setError(getErrorMessage(err, t("home.err.load")));
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if the server might be reachable
    if (isReachable || isServerWaking) {
      fetchWorkoutPlans();
    } else {
      setError(t("home.err.offline"));
      setIsLoading(false);
    }
    // `t` is left out on purpose: switching language must not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReachable, isServerWaking]);

  const handleDeleteAllPlans = async () => {
    if (!(await confirm(t("home.confirmDeleteAll"), t("common.delete")))) return;
    if (!isReachable) return setError(t("home.err.unreachable"));

    setError("");
    try {
      await plansApi.removeAll();
      setWorkoutPlans([]);
    } catch (err) {
      setError(getErrorMessage(err, t("home.err.deleteAll")));
    }
  };

  const handleAddPlan = async (e) => {
    e.preventDefault();

    if (!isReachable) {
      setError(t("home.err.unreachable"));
      return;
    }
    if (!newPlanName.trim()) {
      setError(t("home.err.nameRequired"));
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
      setError(getErrorMessage(err, t("home.err.add")));
    }
  };

  const handleDeletePlan = async (planId) => {
    if (!(await confirm(t("home.confirmDelete"), t("common.delete")))) return;
    if (!isReachable) {
      setError(t("home.err.unreachable"));
      return;
    }

    setError("");
    // Functional updater: two quick deletes must not resurrect a plan.
    const removeFromList = () =>
      setWorkoutPlans((prevPlans) => prevPlans.filter((plan) => plan.id !== planId));

    try {
      await plansApi.remove(planId);
      removeFromList();
    } catch (err) {
      console.error("Error deleting plan:", err);
      if (err.response?.status === 404) {
        setError(t("home.err.gone"));
        removeFromList(); // Sync UI with the server
      } else {
        setError(getErrorMessage(err, t("home.err.delete")));
      }
    }
  };

  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="screen">
      <header className="bar">
        <div className="bar-top">
          <span className="home-brand">
            <Logo size={32} />
            Chalk
          </span>
          <div className="bar-tools">
            <LangToggle />
            <button type="button" className="icon-btn" onClick={onLogout}
              aria-label={t("home.logout")} title={t("home.logout")}>
              <LogOut />
            </button>
          </div>
        </div>
        <h1 className="bar-title">{t("home.title")}</h1>
      </header>

      <main className="screen-body">
        {isLoading ? (
          <div aria-busy="true" aria-label={t("common.loading")}>
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        ) : (
          <>
            {workoutPlans.length === 0 && !error && (
              <div className="empty">
                <div className="plate" style={{ "--size": "96px", "--ring": "4px" }} aria-hidden="true">
                  <span className="plate-kg">0</span>
                </div>
                <h2>{t("home.empty.title")}</h2>
                <p>{t("home.empty.body")}</p>
              </div>
            )}

            <ul className="plan-list">
              {workoutPlans.map((plan, index) => (
                <li key={plan.id} className="plan-row">
                  <Link to={`/plan/${plan.id}`} className="plan-link">
                    <span className="plan-index num">{String(index + 1).padStart(2, "0")}</span>
                    <span className="plan-name"><bdi>{plan.name}</bdi></span>
                    <ChevronForward />
                  </Link>
                  <button type="button" className="icon-btn is-danger"
                    onClick={() => handleDeletePlan(plan.id)} disabled={isDisabled}
                    aria-label={t("home.deletePlan", { name: plan.name })}>
                    <Trash />
                  </button>
                </li>
              ))}
            </ul>

            {error && <p className="msg msg-error msg-toast" role="alert">{error}</p>}

            {workoutPlans.length > 1 && (
              <div className="plan-danger">
                <button type="button" className="btn btn-quiet" onClick={handleDeleteAllPlans}
                  disabled={isDisabled}>
                  {t("home.deleteAll")}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <form onSubmit={handleAddPlan} className="dock">
        <input
          className="field"
          type="text"
          dir={newPlanName ? "auto" : undefined}
          value={newPlanName}
          onChange={(e) => {
            setNewPlanName(e.target.value);
            if (error) setError("");
          }}
          placeholder={t("home.addPh")}
          aria-label={t("home.addPh")}
          maxLength={100}
          enterKeyHint="done"
          disabled={isDisabled}
        />
        <button type="submit" className="btn btn-primary" disabled={isDisabled}>
          {t("home.add")}
        </button>
      </form>
    </div>
  );
}
export default Home;
