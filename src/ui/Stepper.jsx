import { Minus, Plus } from "./icons";
import { useI18n } from "../i18n";

/**
 * Number field with big minus/plus targets for chalked fingers.
 * `value` is a number or "" (empty). Stepping from empty starts at `step`.
 */
function Stepper({ label, value, onChange, step = 1, min = 0, max, disabled, id }) {
  const { t } = useI18n();
  const current = value === "" || value == null ? 0 : Number(value);
  const clamp = (n) => {
    const rounded = Math.round(n * 100) / 100;
    return Math.max(min, max == null ? rounded : Math.min(max, rounded));
  };
  const bump = (dir) => onChange(clamp(current + dir * step));

  return (
    <div className="stepper">
      <label className="stepper-label" htmlFor={id}>{label}</label>
      <div className="stepper-row">
        <button type="button" onClick={() => bump(-1)} disabled={disabled || current <= min}
          aria-label={t("stepper.less", { label })}>
          <Minus />
        </button>
        <input
          id={id}
          className="stepper-input"
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value ?? ""}
          placeholder="–"
          disabled={disabled}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
        <button type="button" onClick={() => bump(1)} disabled={disabled || (max != null && current >= max)}
          aria-label={t("stepper.more", { label })}>
          <Plus />
        </button>
      </div>
    </div>
  );
}

export default Stepper;
