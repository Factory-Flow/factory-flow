import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { COOKIE_SETTINGS_OPEN_EVENT, initAnalytics, readConsent, storeConsent, trackPageview } from '../analytics';

export default function CookieConsentToast() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (readConsent() === null) {
      setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener(COOKIE_SETTINGS_OPEN_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_OPEN_EVENT, reopen);
  }, []);

  const handleAccept = () => {
    storeConsent('accepted');
    setOpen(false);
    // Analytics was held back until now, so record the page the visitor is on.
    if (initAnalytics()) {
      trackPageview(location.pathname + location.search);
    }
  };

  const handleDecline = () => {
    storeConsent('declined');
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-6">
      <div className="bg-canvas border border-line p-5 rounded-xl shadow-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 text-sm">
          <p className="font-semibold text-ink mb-1">We use cookies</p>
          <p className="text-ink-2 text-sm leading-relaxed">
            We use analytics cookies to understand how the site is used. See our{' '}
            <a href="/cookies" className="text-accent hover:text-accent-hover underline underline-offset-2 transition-colors">cookie policy</a>.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleDecline}
            className="px-4 py-2 border border-line-strong text-ink font-medium rounded-lg hover:bg-surface transition-colors whitespace-nowrap text-sm cursor-pointer"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            className="px-5 py-2 bg-accent text-white font-medium rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap text-sm cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
