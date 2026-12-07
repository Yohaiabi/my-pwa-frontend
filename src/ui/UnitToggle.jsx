import { useI18n } from "../i18n";
import { UNITS } from "./format";

/** kg / lb for one exercise. The number stays as typed; only its unit changes. */
function UnitToggle({ value, onChange, disabled }) {
  const { t } = useI18n();
  return (
    <div className="lang unit" role="group" aria-label={t("common.unit")}>
      {UNITS.map((unit) => (
        <button key={unit} type="button" aria-pressed={value === unit} disabled={disabled}
          onClick={() => value !== unit && onChange(unit)}>
          {t(`common.${unit}`)}
        </button>
      ))}
    </div>
  );
}

export default UnitToggle;
