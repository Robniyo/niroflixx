import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// The "verify you are human" box from Cloudflare Turnstile.

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('Turnstile failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export type TurnstileHandle = { reset: () => void };

type Props = {
  siteKey: string;
  onToken: (token: string) => void;
  onProblem?: (message: string) => void;
};

const Turnstile = forwardRef<TurnstileHandle, Props>(function Turnstile({ siteKey, onToken, onProblem }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  // keep the latest callbacks without re-drawing the box
  const onTokenRef = useRef(onToken);
  const onProblemRef = useRef(onProblem);
  onTokenRef.current = onToken;
  onProblemRef.current = onProblem;

  useImperativeHandle(ref, () => ({
    reset: () => {
      onTokenRef.current('');
      if (window.turnstile && widgetId.current !== undefined) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(box.current, {
          sitekey: siteKey,
          theme: 'light',
          size: 'flexible',
          callback: (token: string) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(''),
          'error-callback': () => {
            onTokenRef.current('');
            onProblemRef.current?.('The human check had a problem. Please reload the page and try again.');
          },
        });
      })
      .catch(() => {
        onProblemRef.current?.('We could not load the human check. Please reload the page, or try another network.');
      });

    return () => {
      cancelled = true;
      if (window.turnstile && widgetId.current !== undefined) {
        try { window.turnstile.remove(widgetId.current); } catch { /* already gone */ }
      }
      widgetId.current = undefined;
    };
  }, [siteKey]);

  return <div ref={box} className="min-h-[65px]" />;
});

export default Turnstile;