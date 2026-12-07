import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { exercisesApi, getErrorMessage } from "../api";
import { useI18n } from "../i18n";
import LangToggle from "../ui/LangToggle";
import Stepper from "../ui/Stepper";
import UnitToggle from "../ui/UnitToggle";
import { WEIGHT_STEP, inOtherUnit, otherUnit } from "../ui/format";
import { ChevronBack, Check, Minus, Plus, Play } from "../ui/icons";
import { useConfirm } from "../ui/Confirm";
import "./ExerciseDetailsPage.css";

const WEIGHT_MAX = 999.99;

function ExerciseDetailsPage({ isReachable, isServerWaking }) {
  const { t } = useI18n();
  const { planId, exerciseId } = useParams();
  const confirm = useConfirm();

  // --- State ---
  const [exerciseName, setExerciseName] = useState("");
  const [originalData, setOriginalData] = useState(null); // Track original fetch for dirty check
  const [formData, setFormData] = useState({
    sets: "",
    reps: "",
    weight: "",
    weight_unit: "kg",
    video_url: "",
    notes: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState(""); // replaces the form
  const [error, setError] = useState(""); // shown under the form (save failures)
  const [saved, setSaved] = useState(false);
  // Bumped on every +/- so the plate replays its quarter turn.
  const [turn, setTurn] = useState(0);

  // --- Fetch data on mount ---
  useEffect(() => {
    const fetchExerciseDetails = async () => {
      setIsLoading(true);
      setLoadError("");
      try {
        const response = await exercisesApi.get(planId, exerciseId);
        setExerciseName(response.data.name);

        const fetchedData = {
          // If the DB returns 0 (default), set it to empty string so the input is clear
          sets: response.data.sets === 0 ? "" : response.data.sets,
          reps: response.data.reps === 0 ? "" : response.data.reps,
          weight: response.data.weight === 0 ? "" : response.data.weight,
          weight_unit: response.data.weight_unit === "lb" ? "lb" : "kg",
          video_url: response.data.video_url,
          notes: response.data.notes,
        };

        setFormData(fetchedData);
        setOriginalData(fetchedData); // Save copy to detect changes
      } catch (err) {
        console.error("Error fetching exercise details:", err);
        // A 401 is handled globally (api.js logs the user out).
        if (err.response?.status === 404) {
          setLoadError(t("ex.notFound"));
        } else {
          setLoadError(getErrorMessage(err, t("ex.err.load")));
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (isReachable || isServerWaking) {
      fetchExerciseDetails();
    } else {
      setLoadError(t("ex.err.offline"));
      setIsLoading(false);
    }
    // `t` is left out on purpose: switching language must not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, exerciseId, isReachable, isServerWaking]);

  const setField = (name, value) => {
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    setSaved(false);
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const stepWeight = (dir) => {
    const current = formData.weight === "" ? 0 : Number(formData.weight);
    const next = Math.min(WEIGHT_MAX, Math.max(0, Math.round((current + dir * WEIGHT_STEP[formData.weight_unit]) * 100) / 100));
    setField("weight", next === 0 ? "" : next);
    setTurn((n) => n + dir);
  };

  const handleReset = async () => {
    if (await confirm(t("ex.confirmReset"), t("ex.reset"))) {
      setFormData((prev) => ({ sets: "", reps: "", weight: "", weight_unit: prev.weight_unit, video_url: "", notes: "" }));
      setSaved(false);
    }
  };

  // --- Dirty State & Disable Logic ---
  const isDirty =
    originalData && JSON.stringify(formData) !== JSON.stringify(originalData);
  const isDisabled = isLoading || isSaving || isServerWaking || !isReachable;
  const isSaveDisabled = isDisabled || !isDirty;

  const handleSave = async (e) => {
    e.preventDefault();

    if (!isReachable) {
      setError(t("ex.err.saveOffline"));
      return;
    }

    setIsSaving(true);
    setError("");
    setSaved(false);

    // Prepare data: convert empty strings to 0 for the database
    const payload = {
      ...formData,
      sets: formData.sets === "" ? 0 : Number(formData.sets),
      reps: formData.reps === "" ? 0 : Number(formData.reps),
      weight: formData.weight === "" ? 0 : Number(formData.weight),
    };

    try {
      await exercisesApi.update(planId, exerciseId, payload);
      setSaved(true);
      setOriginalData(formData); // Not dirty anymore
    } catch (err) {
      console.error("Error saving exercise:", err);
      // Server-side validation errors (400) carry a readable message.
      setError(getErrorMessage(err, t("ex.err.save")));
    } finally {
      setIsSaving(false);
    }
  };

  const weightNumber = formData.weight === "" ? 0 : Number(formData.weight);
  const hasVideo = /^https?:\/\//i.test(formData.video_url);
  const showForm = !isLoading && !loadError;

  return (
    <form className="screen" onSubmit={handleSave} noValidate>
      <header className="bar">
        <div className="bar-top">
          <Link to={`/plan/${planId}`} className="bar-link">
            <ChevronBack />
            <span>{t("ex.back")}</span>
          </Link>
          <div className="bar-tools">
            <LangToggle />
          </div>
        </div>
        <h1 className="bar-title">
          <bdi>{isLoading ? t("common.loading") : loadError ? t("ex.errorTitle") : exerciseName}</bdi>
        </h1>
      </header>

      <main className="screen-body">
        {isLoading && (
          <div aria-busy="true" aria-label={t("common.loading")}>
            <div className="skeleton-row ex-skeleton" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        )}

        {!isLoading && loadError && <p className="msg msg-error" role="alert">{loadError}</p>}

        {showForm && (
          <div className="ex">
            <section className="ex-weight" aria-label={t("plan.weight")}>
              <button type="button" className="ex-step" onClick={() => stepWeight(-1)}
                disabled={isDisabled || weightNumber <= 0}
                aria-label={t("stepper.less", { label: t("plan.weight") })}>
                <Minus />
              </button>

              <label className="ex-plate" htmlFor="weight">
                <span className="ex-plate-ring" style={{ "--turn": `${turn * 22.5}deg` }} aria-hidden="true" />
                <input
                  className="ex-plate-input"
                  type="number"
                  inputMode="decimal"
                  id="weight"
                  name="weight"
                  min="0"
                  max={WEIGHT_MAX}
                  step="0.25"
                  placeholder="–"
                  value={formData.weight}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
                <span className="plate-unit">{t(`common.${formData.weight_unit}`)}</span>
              </label>

              <button type="button" className="ex-step" onClick={() => stepWeight(1)}
                disabled={isDisabled || weightNumber >= WEIGHT_MAX}
                aria-label={t("stepper.more", { label: t("plan.weight") })}>
                <Plus />
              </button>
            </section>

            <div className="unit-row ex-unit">
              <span className="unit-equiv" aria-live="polite">
                {weightNumber > 0 && (
                  <>
                    ≈ <span className="num">{inOtherUnit(weightNumber, formData.weight_unit)}</span>{" "}
                    {t(`common.${otherUnit(formData.weight_unit)}`)}
                  </>
                )}
              </span>
              <UnitToggle value={formData.weight_unit} disabled={isDisabled}
                onChange={(u) => setField("weight_unit", u)} />
            </div>

            <div className="ex-pair">
              <Stepper id="sets" label={t("plan.sets")} max={100} value={formData.sets}
                disabled={isDisabled} onChange={(v) => setField("sets", v)} />
              <Stepper id="reps" label={t("plan.reps")} max={1000} value={formData.reps}
                disabled={isDisabled} onChange={(v) => setField("reps", v)} />
            </div>

            <div className="ex-field">
              <label htmlFor="notes">{t("ex.notes")}</label>
              <textarea
                className="field"
                id="notes"
                name="notes"
                dir={formData.notes ? "auto" : undefined}
                rows="4"
                maxLength={2000}
                placeholder={t("ex.notesPh")}
                value={formData.notes}
                onChange={handleChange}
                disabled={isDisabled}
              />
            </div>

            <div className="ex-field">
              <label htmlFor="video_url">{t("ex.video")}</label>
              <div className="ex-video">
                <input
                  className="field"
                  type="url"
                  inputMode="url"
                  dir="ltr"
                  id="video_url"
                  name="video_url"
                  maxLength={500}
                  placeholder="https://youtube.com/…"
                  value={formData.video_url}
                  onChange={handleChange}
                  disabled={isDisabled}
                />
                {hasVideo && (
                  <a className="btn btn-steel" href={formData.video_url} target="_blank" rel="noopener noreferrer">
                    <Play />
                    {t("ex.watch")}
                  </a>
                )}
              </div>
            </div>

            <div aria-live="polite">
              {error && <p className="msg msg-error msg-toast" role="alert">{error}</p>}
            </div>
          </div>
        )}
      </main>

      {showForm && (
        <div className="dock">
          <button type="button" className="btn btn-steel" onClick={handleReset} disabled={isDisabled}>
            {t("ex.reset")}
          </button>
          <button type="submit" className="btn btn-primary ex-save" disabled={isSaveDisabled}>
            {isSaving ? t("ex.saving") : saved && !isDirty ? <><Check />{t("ex.saved")}</> : t("ex.save")}
          </button>
        </div>
      )}
    </form>
  );
}

export default ExerciseDetailsPage;
