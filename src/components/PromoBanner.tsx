import { useState } from 'react';
import { X } from 'lucide-react';
import { trackSignupClick } from '../analytics';
import { TRIAL_DAYS } from '../trial';

const STORAGE_KEY = 'ff-promo-dismissed';

function readDismissed() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Early-access offer bar shown above the navigation. Dismissing hides it for the rest of the visit. */
export default function PromoBanner() {
  const [dismissed, setDismissed] = useState(readDismissed);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* storage unavailable — just hide for now */
    }
  };

  return (
    <div className="relative bg-accent text-white">
      <div className="max-w-6xl mx-auto px-10 py-2 text-center text-sm">
        <span className="font-semibold">Early access:</span>{' '}
        <span className="hidden sm:inline">try any plan free for {TRIAL_DAYS} days, then get 50% off your subscription for life.</span>
        <span className="sm:hidden">{TRIAL_DAYS} days free, then 50% off for life.</span>{' '}
        <a
          href="https://app.factoryflow.io/register"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackSignupClick('promo_banner')}
          className="font-semibold underline underline-offset-2 decoration-white/50 hover:decoration-white whitespace-nowrap"
        >
          Start free trial →
        </a>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss offer"
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
