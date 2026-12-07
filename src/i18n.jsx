/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";

/**
 * Tiny i18n layer: two languages, flat keys, {name} interpolation.
 * The chosen language is persisted and drives <html lang dir>, so the whole
 * layout (written with CSS logical properties) flips for Hebrew.
 */
const LANG_KEY = "lang";

const en = {
  "banner.waking": "Waking the server. This can take up to a minute.",
  "banner.offline.title": "No connection",
  "banner.offline.body": "Check your internet. The app reconnects on its own.",
  "session.expired": "Your session expired. Log in again.",
  "common.loading": "Loading…",
  "common.kg": "kg",
  "common.lb": "lb",
  "common.unit": "Weight unit",
  "common.language": "Language",
  "common.cancel": "Cancel",
  "common.delete": "Delete",

  "auth.tagline": "Your lifts, one glance away.",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.passwordPh": "Your password",
  "auth.login": "Log in",
  "auth.register": "Create account",
  "auth.or": "or",
  "auth.loggingIn": "Logging in…",
  "auth.registering": "Creating your account…",
  "auth.googleIn": "Signing in with Google…",
  "auth.wakingWait": "Waking the server, hang on…",
  "auth.registered": "Account created. You can log in now.",
  "auth.err.emailRequired": "Enter your email.",
  "auth.err.emailInvalid": "That email doesn't look right.",
  "auth.err.passRequired": "Enter a password.",
  "auth.err.passShort": "Use at least 8 characters.",
  "auth.err.passMix": "Use both letters and numbers.",
  "auth.err.network": "No connection. Check your network and try again.",
  "auth.err.login": "Login failed. Try again in a moment.",
  "auth.err.register": "Couldn't create the account. Try again in a moment.",
  "auth.err.google": "Google sign-in failed. Try again.",

  "home.title": "Plans",
  "home.logout": "Log out",
  "home.empty.title": "No plans yet",
  "home.empty.body": "Name your first plan below, for example Push, Pull or Legs.",
  "home.addPh": "New plan name",
  "home.add": "Add",
  "home.deleteAll": "Delete all plans",
  "home.deletePlan": "Delete plan {name}",
  "home.confirmDelete": "Delete this plan and its exercises?",
  "home.confirmDeleteAll": "Delete ALL your plans? This cannot be undone.",
  "home.err.load": "Couldn't load your plans. Pull down or try again.",
  "home.err.offline": "You're offline, so plans can't load.",
  "home.err.add": "Couldn't add the plan. Try again.",
  "home.err.nameRequired": "Give the plan a name first.",
  "home.err.delete": "Couldn't delete the plan. Try again.",
  "home.err.deleteAll": "Couldn't delete the plans. Try again.",
  "home.err.gone": "That plan was already deleted.",
  "home.err.unreachable": "The server isn't reachable right now.",

  "plan.back": "Plans",
  "ex.back": "Plan",
  "plan.fallbackTitle": "Workout plan",
  "plan.count.one": "1 exercise",
  "plan.count.many": "{n} exercises",
  "plan.clearAll": "Clear all",
  "plan.confirmClear": "Remove every exercise from this plan?",
  "plan.confirmRemove": "Remove this exercise from the plan?",
  "plan.empty.title": "Empty plan",
  "plan.empty.body": "Add your first exercise below. New ones land at the top.",
  "plan.addPh": "Add exercise",
  "plan.add": "Add",
  "plan.sets": "Sets",
  "plan.reps": "Reps",
  "plan.weight": "Weight",
  "plan.setsReps": "sets × reps",
  "plan.edit": "All details",
  "plan.remove": "Remove",
  "plan.removeNamed": "Remove {name}",
  "plan.video": "Watch video",
  "plan.saving": "Saving…",
  "plan.saved": "Saved",
  "plan.drag": "Drag to reorder {name}",
  "plan.err.load": "Couldn't load this plan.",
  "plan.err.order": "Couldn't save the new order.",
  "plan.err.add": "Couldn't add the exercise. Try again.",
  "plan.err.nameRequired": "Give the exercise a name first.",
  "plan.err.remove": "Couldn't remove the exercise. Try again.",
  "plan.err.clear": "Couldn't clear the plan. Try again.",
  "plan.err.save": "Couldn't save that change. Try again.",

  "ex.video": "Video link",
  "ex.watch": "Watch",
  "ex.notes": "Notes",
  "ex.notesPh": "Cues, setup, how it felt…",
  "ex.reset": "Reset",
  "ex.save": "Save",
  "ex.saving": "Saving…",
  "ex.saved": "Saved",
  "ex.confirmReset": "Clear every field of this exercise?",
  "ex.notFound": "This exercise doesn't exist anymore.",
  "ex.err.load": "Couldn't load this exercise.",
  "ex.err.offline": "You're offline, so this can't load.",
  "ex.err.save": "Couldn't save. Try again.",
  "ex.err.saveOffline": "You're offline. Changes can't be saved yet.",
  "ex.errorTitle": "Something went wrong",
  "stepper.less": "Less {label}",
  "stepper.more": "More {label}",
};

const he = {
  "banner.waking": "השרת מתעורר. זה יכול לקחת עד דקה.",
  "banner.offline.title": "אין חיבור",
  "banner.offline.body": "בדוק את החיבור לאינטרנט. האפליקציה תתחבר מחדש לבד.",
  "session.expired": "פג תוקף החיבור. התחבר שוב.",
  "common.loading": "טוען…",
  "common.kg": "ק״ג",
  "common.lb": "ליב׳",
  "common.unit": "יחידת משקל",
  "common.language": "שפה",
  "common.cancel": "ביטול",
  "common.delete": "מחיקה",

  "auth.tagline": "המשקלים שלך, במבט אחד.",
  "auth.email": "אימייל",
  "auth.password": "סיסמה",
  "auth.passwordPh": "הסיסמה שלך",
  "auth.login": "התחברות",
  "auth.register": "יצירת חשבון",
  "auth.or": "או",
  "auth.loggingIn": "מתחבר…",
  "auth.registering": "יוצר חשבון…",
  "auth.googleIn": "מתחבר עם גוגל…",
  "auth.wakingWait": "השרת מתעורר, רגע…",
  "auth.registered": "החשבון נוצר. אפשר להתחבר.",
  "auth.err.emailRequired": "הזן אימייל.",
  "auth.err.emailInvalid": "כתובת האימייל לא נראית תקינה.",
  "auth.err.passRequired": "הזן סיסמה.",
  "auth.err.passShort": "לפחות 8 תווים.",
  "auth.err.passMix": "שלב אותיות ומספרים.",
  "auth.err.network": "אין חיבור. בדוק את הרשת ונסה שוב.",
  "auth.err.login": "ההתחברות נכשלה. נסה שוב בעוד רגע.",
  "auth.err.register": "לא הצלחנו ליצור את החשבון. נסה שוב בעוד רגע.",
  "auth.err.google": "הכניסה עם גוגל נכשלה. נסה שוב.",

  "home.title": "תוכניות",
  "home.logout": "התנתקות",
  "home.empty.title": "אין עדיין תוכניות",
  "home.empty.body": "תן שם לתוכנית הראשונה למטה, למשל דחיפה, משיכה או רגליים.",
  "home.addPh": "שם תוכנית חדשה",
  "home.add": "הוספה",
  "home.deleteAll": "מחיקת כל התוכניות",
  "home.deletePlan": "מחיקת התוכנית {name}",
  "home.confirmDelete": "למחוק את התוכנית ואת התרגילים שבה?",
  "home.confirmDeleteAll": "למחוק את כל התוכניות? אי אפשר לבטל את זה.",
  "home.err.load": "לא הצלחנו לטעון את התוכניות. נסה שוב.",
  "home.err.offline": "אין חיבור, ולכן אי אפשר לטעון תוכניות.",
  "home.err.add": "לא הצלחנו להוסיף את התוכנית. נסה שוב.",
  "home.err.nameRequired": "קודם תן שם לתוכנית.",
  "home.err.delete": "לא הצלחנו למחוק את התוכנית. נסה שוב.",
  "home.err.deleteAll": "לא הצלחנו למחוק את התוכניות. נסה שוב.",
  "home.err.gone": "התוכנית הזאת כבר נמחקה.",
  "home.err.unreachable": "אין כרגע גישה לשרת.",

  "plan.back": "תוכניות",
  "ex.back": "תוכנית",
  "plan.fallbackTitle": "תוכנית אימון",
  "plan.count.one": "תרגיל אחד",
  "plan.count.many": "{n} תרגילים",
  "plan.clearAll": "ניקוי הכל",
  "plan.confirmClear": "להסיר את כל התרגילים מהתוכנית?",
  "plan.confirmRemove": "להסיר את התרגיל מהתוכנית?",
  "plan.empty.title": "התוכנית ריקה",
  "plan.empty.body": "הוסף תרגיל ראשון למטה. תרגיל חדש נכנס לראש הרשימה.",
  "plan.addPh": "הוספת תרגיל",
  "plan.add": "הוספה",
  "plan.sets": "סטים",
  "plan.reps": "חזרות",
  "plan.weight": "משקל",
  "plan.setsReps": "סטים × חזרות",
  "plan.edit": "כל הפרטים",
  "plan.remove": "הסרה",
  "plan.removeNamed": "הסרת {name}",
  "plan.video": "צפייה בסרטון",
  "plan.saving": "שומר…",
  "plan.saved": "נשמר",
  "plan.drag": "גרירה לשינוי המיקום של {name}",
  "plan.err.load": "לא הצלחנו לטעון את התוכנית.",
  "plan.err.order": "לא הצלחנו לשמור את הסדר החדש.",
  "plan.err.add": "לא הצלחנו להוסיף את התרגיל. נסה שוב.",
  "plan.err.nameRequired": "קודם תן שם לתרגיל.",
  "plan.err.remove": "לא הצלחנו להסיר את התרגיל. נסה שוב.",
  "plan.err.clear": "לא הצלחנו לנקות את התוכנית. נסה שוב.",
  "plan.err.save": "השינוי לא נשמר. נסה שוב.",

  "ex.video": "קישור לסרטון",
  "ex.watch": "צפייה",
  "ex.notes": "הערות",
  "ex.notesPh": "דגשים, כיוונון, איך זה הרגיש…",
  "ex.reset": "איפוס",
  "ex.save": "שמירה",
  "ex.saving": "שומר…",
  "ex.saved": "נשמר",
  "ex.confirmReset": "לנקות את כל השדות של התרגיל?",
  "ex.notFound": "התרגיל הזה כבר לא קיים.",
  "ex.err.load": "לא הצלחנו לטעון את התרגיל.",
  "ex.err.offline": "אין חיבור, ולכן אי אפשר לטעון.",
  "ex.err.save": "השמירה נכשלה. נסה שוב.",
  "ex.err.saveOffline": "אין חיבור. עדיין אי אפשר לשמור שינויים.",
  "ex.errorTitle": "משהו השתבש",
  "stepper.less": "פחות {label}",
  "stepper.more": "יותר {label}",
};

const DICTS = { en, he };

const detectLang = () => {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === "en" || saved === "he") return saved;
  return (navigator.language || "").toLowerCase().startsWith("he") ? "he" : "en";
};

const I18nContext = createContext({ lang: "en", setLang: () => {}, t: (k) => k });

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo(() => {
    const dict = DICTS[lang];
    const t = (key, vars) => {
      let text = dict[key] ?? en[key] ?? key;
      if (vars) {
        for (const [name, val] of Object.entries(vars)) {
          text = text.replace(`{${name}}`, val);
        }
      }
      return text;
    };
    const setLang = (next) => {
      localStorage.setItem(LANG_KEY, next);
      setLangState(next);
    };
    return { lang, setLang, t };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
