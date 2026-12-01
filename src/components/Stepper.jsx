import { useState } from 'react';
import './Stepper.css';

/** − [n] + quantity control. Adapted from the club site's Verkoop Stepper. */
export default function Stepper({ label, quantity, max, onChange }) {
  const [draft, setDraft] = useState(null); // text while the visitor is typing

  return (
    <div className="stepper" role="group" aria-label={`Aantal ${label}`}>
      <button
        type="button"
        className="stepper-btn"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 0}
        aria-label={`Eén ${label} minder`}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
      </button>
      <input
        className="stepper-input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={`Aantal ${label}`}
        value={draft ?? String(quantity)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, '').slice(0, 3);
          if (text === '') {
            setDraft('');
            return;
          }
          const n = Math.min(Number(text), max);
          setDraft(String(n));
          onChange(n);
        }}
        onBlur={() => {
          if (draft === '') onChange(0);
          setDraft(null);
        }}
      />
      <button
        type="button"
        className="stepper-btn"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        aria-label={`Eén ${label} meer`}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
      </button>
    </div>
  );
}
