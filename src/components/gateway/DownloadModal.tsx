import { useCallback, useEffect, useRef, useState, type ReactNode, type SVGProps } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2, Check } from 'lucide-react';
import { AppleIcon, WindowsIcon, LinuxIcon } from './PlatformIcons';

function GatewayMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 222 222" fill="currentColor" {...props}>
      <rect x="41.5" y="-41.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(97.5 -41.5) rotate(90)" />
      <rect x="0" width="56" height="139" rx="17.52" ry="17.52" transform="translate(56 139) rotate(180)" />
      <rect x="83" y="83" width="56" height="56" rx="17.52" ry="17.52" transform="translate(222 222) rotate(180)" />
      <path d="m73.52,56h-17.52v17.52c0-9.64,7.88-17.52,17.52-17.52Z" />
      <rect x="124.5" y="124.5" width="56" height="139" rx="17.52" ry="17.52" transform="translate(-41.5 346.5) rotate(-90)" />
      <rect x="166" y="83" width="56" height="139" rx="17.52" ry="17.52" />
      <path d="m148.48,166h17.52v-17.52c0,9.64-7.88,17.52-17.52,17.52Z" />
    </svg>
  );
}

export type Platform = 'win' | 'mac-arm64' | 'mac-x64' | 'linux';
type TopPlatform = 'win' | 'mac' | 'linux';

const TOP_PLATFORMS: { value: TopPlatform; label: string; icon: ReactNode }[] = [
  { value: 'win', label: 'Windows', icon: <WindowsIcon className="w-5 h-5" /> },
  { value: 'mac', label: 'macOS', icon: <AppleIcon className="w-5 h-5" /> },
  { value: 'linux', label: 'Linux', icon: <LinuxIcon className="w-5 h-5" /> },
];

const MAC_VARIANTS: { value: Platform; label: string }[] = [
  { value: 'mac-arm64', label: 'Apple Silicon (arm64)' },
  { value: 'mac-x64', label: 'Intel (x64)' },
];

function toTopPlatform(platform: Platform): TopPlatform {
  return platform === 'mac-arm64' || platform === 'mac-x64' ? 'mac' : platform;
}

const DOWNLOAD_API_URL = import.meta.env.VITE_DOWNLOAD_API_URL || 'https://downloads.factoryflow.io';
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const REQUEST_ERROR = 'Something went wrong. Please try again.';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          appearance: 'interaction-only';
          size: 'normal' | 'compact';
          callback: (token: string) => void;
          'error-callback'?: () => void;
          'expired-callback'?: () => void;
        }
      ) => string;
      remove: (widgetId?: string) => void;
    };
  }
}

let turnstileScript: Promise<void> | undefined;

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  turnstileScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      reject(new Error('Turnstile failed to load'));
    };
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.onload = () => window.turnstile ? resolve() : fail();
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    turnstileScript = undefined;
    throw error;
  });
  return turnstileScript;
}

type Status = 'idle' | 'submitting' | 'success' | 'error';

interface DownloadModalProps {
  open: boolean;
  onClose: () => void;
  initialPlatform: Platform;
}

export default function DownloadModal({ open, onClose, initialPlatform }: DownloadModalProps) {
  const [visible, setVisible] = useState(false);
  const [platform, setPlatform] = useState<Platform>(initialPlatform);
  const [email, setEmail] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [verificationFailed, setVerificationFailed] = useState(false);
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const turnstileRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    setPlatform(initialPlatform);
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
  }, [open, initialPlatform]);

  useEffect(() => {
    if (!open || !TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    let widgetId: string | undefined;
    const fail = () => {
      if (cancelled) return;
      setTurnstileToken('');
      setVerificationFailed(true);
    };

    loadTurnstileScript().then(() => {
      const container = turnstileRef.current;
      if (cancelled || !container || !window.turnstile) return;
      widgetId = window.turnstile.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        size: container.clientWidth < 300 ? 'compact' : 'normal',
        callback: (token) => {
          if (cancelled) return;
          setTurnstileToken(token);
          setVerificationFailed(false);
        },
        'error-callback': fail,
        'expired-callback': () => {
          if (!cancelled) setTurnstileToken('');
        },
      });
    }).catch(fail);
    return () => {
      cancelled = true;
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [open, verificationAttempt]);

  const handleClose = useCallback(() => {
    if (closeTimer.current !== undefined) return;
    requestRef.current?.abort();
    setVisible(false);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      setStatus('idle');
      setErrorMessage('');
      setEmail('');
      setTurnstileToken('');
      setVerificationFailed(false);
      onClose();
    }, 200);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, handleClose]);

  useEffect(() => () => {
    requestRef.current?.abort();
    if (closeTimer.current !== undefined) window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  function selectTopPlatform(value: TopPlatform) {
    if (value === 'mac') {
      setPlatform((prev) => (prev === 'mac-arm64' || prev === 'mac-x64' ? prev : 'mac-arm64'));
    } else {
      setPlatform(value);
    }
  }

  function retryVerification() {
    setTurnstileToken('');
    setVerificationFailed(false);
    setVerificationAttempt((attempt) => attempt + 1);
  }

  function showRequestError(message = REQUEST_ERROR) {
    setStatus('error');
    setErrorMessage(message);
    retryVerification();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !turnstileToken || requestRef.current || closeTimer.current !== undefined) return;

    const request = new AbortController();
    requestRef.current = request;
    setStatus('submitting');
    setErrorMessage('');

    try {
      const res = await fetch(`${DOWNLOAD_API_URL}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, platform, turnstileToken }),
        signal: request.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (request.signal.aborted) return;
      if (!res.ok) {
        showRequestError(typeof data?.error === 'string' && data.error ? data.error : REQUEST_ERROR);
        return;
      }
      setStatus('success');
    } catch {
      if (!request.signal.aborted) showRequestError();
    } finally {
      if (requestRef.current === request) requestRef.current = undefined;
    }
  }

  if (!open) return null;

  const topPlatform = toTopPlatform(platform);
  const verifying = Boolean(TURNSTILE_SITE_KEY && !turnstileToken && !verificationFailed);
  const busy = verifying || status === 'submitting';
  const submitLabel = status === 'submitting' ? 'Sending…' : verifying ? 'Verifying…' : 'Send me the download link';

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-6 transition-all duration-200 ${
        visible ? 'bg-ink/50 backdrop-blur-sm' : 'bg-transparent backdrop-blur-none'
      }`}
      onClick={handleClose}
    >
      <div
        className={`relative max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-line bg-canvas p-6 shadow-2xl transition-all duration-200 ${
          visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-ink-3 hover:text-ink transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {status === 'success' ? (
          <div className="py-1">
            <div className="w-11 h-11 rounded-xl bg-run/10 border border-run/20 flex items-center justify-center mb-4">
              <Check className="w-5 h-5 text-run" strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-semibold text-ink mb-2">Check your email</h3>
            <p className="text-sm text-ink-2 leading-relaxed">
              We sent a download link to <span className="font-medium text-ink">{email}</span>. It expires in an hour.
            </p>
          </div>
        ) : (
          <>
            <div className="w-11 h-11 rounded-xl bg-accent-soft flex items-center justify-center mb-4">
              <GatewayMark className="w-5 h-5 text-accent" />
            </div>
            <h3 className="text-lg font-semibold text-ink mb-1 pr-6">
              Download Factory Flow{' '}
              Gateway
            </h3>
            <p className="text-sm text-ink-2 leading-relaxed mb-5">
              We'll send you a one-time download link.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                {TOP_PLATFORMS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => selectTopPlatform(p.value)}
                    aria-pressed={topPlatform === p.value}
                    className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      topPlatform === p.value
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-canvas text-ink-2 hover:bg-surface hover:text-ink'
                    }`}
                  >
                    {p.icon}
                    {p.label}
                  </button>
                ))}
              </div>

              {topPlatform === 'mac' && (
                <div className="grid grid-cols-2 gap-2">
                  {MAC_VARIANTS.map((v) => (
                    <button
                      key={v.value}
                      type="button"
                      onClick={() => setPlatform(v.value)}
                      aria-pressed={platform === v.value}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        platform === v.value
                          ? 'border-accent bg-accent-soft text-accent'
                          : 'border-line bg-canvas text-ink-2 hover:bg-surface hover:text-ink'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              )}

              <input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line-strong bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
              />

              {status === 'error' && <p role="alert" className="text-xs text-fault">{errorMessage}</p>}

              {verificationFailed && (
                <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
                  <p role="alert" className="text-fault">Verification couldn’t finish.</p>
                  <button type="button" onClick={retryVerification} className="cursor-pointer font-medium text-accent underline hover:text-accent-hover">
                    Retry verification
                  </button>
                </div>
              )}

              <div>
                {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}
                <button
                  type="submit"
                  disabled={!email || !turnstileToken || busy}
                  aria-busy={busy}
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-colors text-base cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {busy && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin motion-reduce:animate-none" />}
                  {submitLabel}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
