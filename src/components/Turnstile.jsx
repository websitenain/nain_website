import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// Cloudflare's always-pass test key, so the form also works in local development.
const DEV_SITE_KEY = '1x00000000000000000000AA';
export const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY || (import.meta.env.DEV ? DEV_SITE_KEY : '');

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('TURNSTILE_LOAD_FAILED')));
      script.onerror = () => {
        scriptPromise = null;
        script.remove();
        reject(new Error('TURNSTILE_LOAD_FAILED'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Cloudflare Turnstile bot check. Stays invisible unless Cloudflare wants the visitor to
 * click. `onToken` gets the token, or null once it expired or failed; a token can be used
 * for one submit only, so call `ref.current.reset()` after each attempt.
 */
const Turnstile = forwardRef(function Turnstile({ action, onToken, onError, className }, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onTokenRef = useRef(onToken);
  const onErrorRef = useRef(onError);
  onTokenRef.current = onToken;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) {
      onErrorRef.current?.('NOT_CONFIGURED');
      return undefined;
    }

    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          theme: 'auto',
          appearance: 'interaction-only',
          language: 'nl',
          'refresh-expired': 'auto',
          callback: (token) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(null),
          'error-callback': () => {
            onTokenRef.current?.(null);
            onErrorRef.current?.('CHALLENGE_FAILED');
          },
        });
      })
      .catch(() => {
        if (!cancelled) onErrorRef.current?.('LOAD_FAILED');
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current != null) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action]);

  useImperativeHandle(ref, () => ({
    reset() {
      onTokenRef.current?.(null);
      if (widgetIdRef.current != null) window.turnstile?.reset(widgetIdRef.current);
    },
  }), []);

  return <div ref={containerRef} className={className} />;
});

export default Turnstile;
