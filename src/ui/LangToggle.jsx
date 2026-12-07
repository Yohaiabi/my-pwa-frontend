import { useI18n } from "../i18n";

/** Two fixed segments; each language is named in its own script. */
function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang" role="group" aria-label={t("common.language")}>
      <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")} lang="en">
        EN
      </button>
      <button type="button" aria-pressed={lang === "he"} onClick={() => setLang("he")} lang="he">
        עב
      </button>
    </div>
  );
}

export default LangToggle;
