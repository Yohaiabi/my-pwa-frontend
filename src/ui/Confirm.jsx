import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";

const ConfirmContext = createContext(() => Promise.resolve(false));

/** `const confirm = useConfirm(); if (await confirm(question, actionLabel)) ...` */
// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => useContext(ConfirmContext);

/** A sheet above the dock that asks before anything is deleted. */
export function ConfirmProvider({ children }) {
  const { t } = useI18n();
  const [ask, setAsk] = useState(null);
  const dialogRef = useRef(null);

  const confirm = useCallback(
    (message, action) => new Promise((resolve) => setAsk({ message, action, resolve })),
    [],
  );

  useEffect(() => {
    if (ask && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [ask]);

  const answer = (value) => {
    ask?.resolve(value);
    setAsk(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {ask && (
        <dialog
          ref={dialogRef}
          className="sheet"
          aria-labelledby="sheet-question"
          onCancel={(e) => {
            e.preventDefault();
            answer(false);
          }}
          onClick={(e) => e.target === dialogRef.current && answer(false)}
        >
          <div className="sheet-body">
            <p id="sheet-question" className="sheet-question">{ask.message}</p>
            <div className="sheet-actions">
              <button type="button" className="btn btn-steel" onClick={() => answer(false)}>
                {t("common.cancel")}
              </button>
              <button type="button" className="btn btn-danger" onClick={() => answer(true)}>
                {ask.action}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </ConfirmContext.Provider>
  );
}
