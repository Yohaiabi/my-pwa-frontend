import { useState, useRef, useEffect } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { authApi, getErrorMessage } from "../api";
import { useI18n } from "../i18n";
import LangToggle from "../ui/LangToggle";
import { Logo } from "../ui/icons";
import "./Auth.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// --- Email regex for client-side validation (same rule as the server) ---
const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-]{2,}$/;

// Pure validators: return the i18n key of the problem, or "" when valid.
// Keeping them pure lets submit handlers use the result immediately instead
// of reading state that only updates on the next render.
const getEmailError = (value) => {
  if (!value) return "auth.err.emailRequired";
  if (!emailRegex.test(value)) return "auth.err.emailInvalid";
  return "";
};

const getPasswordError = (value) => {
  if (!value) return "auth.err.passRequired";
  if (value.length < 8) return "auth.err.passShort";
  if (!/\d/.test(value) || !/[a-zA-Z]/.test(value)) return "auth.err.passMix";
  return "";
};

function Auth({ onLoginSuccess, isReachable, isServerWaking, notice }) {
  const { t, lang } = useI18n();

  // State for the form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Messages. Validation errors are kept as i18n keys so they follow the language.
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // Google draws its button at a fixed pixel width: follow the form's width.
  const googleBox = useRef(null);
  const [googleWidth, setGoogleWidth] = useState(300);
  useEffect(() => {
    if (!googleBox.current || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) =>
      setGoogleWidth(Math.max(200, Math.min(400, Math.floor(entry.contentRect.width)))),
    );
    observer.observe(googleBox.current);
    return () => observer.disconnect();
  }, []);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // --- Loading State ---
  const [isLoading, setIsLoading] = useState(false);
  const [loadingKey, setLoadingKey] = useState("auth.loggingIn");

  // A timer to track long waits (for cold starts)
  const coldStartTimer = useRef(null);

  // --- Cleanup effect for timers ---
  useEffect(() => {
    return () => {
      clearTimeout(coldStartTimer.current);
    };
  }, []);

  const clearMessages = () => {
    setMessage("");
    setError("");
    setEmailError("");
    setPasswordError("");
  };

  // Runs both validators, shows their messages, and reports whether the form is valid.
  const validateForm = () => {
    const emailKey = getEmailError(email);
    const passwordKey = getPasswordError(password);
    setEmailError(emailKey);
    setPasswordError(passwordKey);
    return !emailKey && !passwordKey;
  };

  // Shared wrapper: loading state and the cold-start message.
  const run = async (loadingTextKey, request, onSuccess, failKey) => {
    clearMessages();
    setIsLoading(true);
    setLoadingKey(loadingTextKey);
    coldStartTimer.current = setTimeout(() => {
      setLoadingKey("auth.wakingWait");
    }, 3000);
    try {
      onSuccess(await request());
    } catch (err) {
      setMessage("");
      setError(getErrorMessage(err, t(failKey)));
    } finally {
      clearTimeout(coldStartTimer.current);
      setIsLoading(false);
    }
  };

  const guard = () => {
    if (!isReachable) {
      setError(t("auth.err.network"));
      return false;
    }
    return validateForm();
  };

  // --- Register ---
  const handleRegister = (e) => {
    e.preventDefault();
    if (!guard()) return;
    run(
      "auth.registering",
      () => authApi.register(email, password),
      () => setMessage(t("auth.registered")),
      "auth.err.register",
    );
  };

  // --- Login (form submit, so Enter logs in) ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (!guard()) return;
    run(
      "auth.loggingIn",
      () => authApi.login(email, password),
      (response) => onLoginSuccess(response.data.access_token),
      "auth.err.login",
    );
  };

  // --- Sign in with Google: the button gives us a Google ID token, the API
  // verifies it and answers with our own JWT, like a normal login.
  const handleGoogleSuccess = ({ credential }) => {
    if (!isReachable) {
      setError(t("auth.err.network"));
      return;
    }
    run(
      "auth.googleIn",
      () => authApi.google(credential),
      (response) => onLoginSuccess(response.data.access_token),
      "auth.err.google",
    );
  };

  const isDisabled = isLoading || isServerWaking || !isReachable;

  return (
    <div className="screen auth-screen">
      <div className="auth-top">
        <LangToggle />
      </div>

      <main className="auth-main">
        <div className="auth-brand">
          <Logo size={72} />
          <h1>Chalk</h1>
          <p>{t("auth.tagline")}</p>
        </div>

        <form className="auth-form" onSubmit={handleLogin} noValidate>
          {notice && !isLoading && (
            <p className="msg msg-info" role="status">{t("session.expired")}</p>
          )}

          <div className="auth-field">
            <label htmlFor="email">{t("auth.email")}</label>
            <input
              className="field"
              type="email"
              id="email"
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setEmailError(getEmailError(e.target.value));
              }}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "email-error" : undefined}
              disabled={isDisabled}
            />
            {emailError && <p className="auth-hint" id="email-error">{t(emailError)}</p>}
          </div>

          <div className="auth-field">
            <label htmlFor="password">{t("auth.password")}</label>
            <input
              className="field"
              type="password"
              id="password"
              dir="ltr"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
                setPasswordError(getPasswordError(e.target.value));
              }}
              placeholder={t("auth.passwordPh")}
              autoComplete="current-password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "password-error" : undefined}
              disabled={isDisabled}
            />
            {passwordError && <p className="auth-hint" id="password-error">{t(passwordError)}</p>}
          </div>

          <div className="auth-actions">
            <button type="submit" className="btn btn-primary" disabled={isDisabled}>
              {t("auth.login")}
            </button>
            <button type="button" className="btn btn-steel" onClick={handleRegister} disabled={isDisabled}>
              {t("auth.register")}
            </button>
          </div>

          {GOOGLE_CLIENT_ID && (
            <>
              <div className="auth-divider">{t("auth.or")}</div>
              <div className="google-button" ref={googleBox}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError(t("auth.err.google"))}
                  theme="filled_black"
                  shape="rectangular"
                  size="large"
                  text="continue_with"
                  locale={lang}
                  width={googleWidth}
                />
              </div>
            </>
          )}

          <div className="auth-status" aria-live="polite">
            {isLoading && <p className="msg msg-info">{t(loadingKey)}</p>}
            {!isLoading && !isServerWaking && message && <p className="msg msg-ok">{message}</p>}
            {!isLoading && !isServerWaking && error && <p className="msg msg-error">{error}</p>}
          </div>
        </form>
      </main>
    </div>
  );
}

export default Auth;
