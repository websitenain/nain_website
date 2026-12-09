import { useEffect, useRef, useState } from 'react';
import './AgeGate.css';

const STORAGE_KEY = 'nain-age-confirmed';

function alreadyConfirmed() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'yes';
  } catch {
    return false;
  }
}

/**
 * "Ben je 18 of ouder?" on the first visit. The answer is remembered in localStorage.
 * The order form asks again with its own required checkbox, which is what the server checks.
 */
export default function AgeGate() {
  const [open, setOpen] = useState(() => !alreadyConfirmed());
  const [refused, setRefused] = useState(false);
  const yesRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    yesRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  function confirm() {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'yes');
    } catch {
      // Private mode: ask again next visit.
    }
    setOpen(false);
  }

  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="age-gate-panel">
        <p className="kicker">NAIN Spirits</p>
        <h2 id="age-gate-title" className="age-gate-title">Ben je 18 jaar of ouder?</h2>
        {refused ? (
          <p className="age-gate-text">
            Sorry, je moet minstens 18 jaar zijn om deze website te bezoeken.
          </p>
        ) : (
          <>
            <p className="age-gate-text">
              Deze website gaat over sterke drank. Bevestig dat je de wettelijke leeftijd hebt.
            </p>
            <div className="age-gate-actions">
              <button ref={yesRef} type="button" className="btn btn-primary" onClick={confirm}>
                Ja, ik ben 18+
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setRefused(true)}>
                Nee
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
