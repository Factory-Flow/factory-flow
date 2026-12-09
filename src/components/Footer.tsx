import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { openCookieSettings } from '../analytics';
import CookieConsentToast from './CookieConsentToast';
import SitemarkIcon from './Logo';
import { Container, buttonClass } from './ui';
import { SHOW_ABOUT, SHOW_BLOG, SHOW_COMPARISONS } from '../featureFlags';

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.slice(1);
    const section = document.getElementById(targetId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.pathname, location.hash]);

  const scrollToSection = (id: string) => {
    const targetHash = `#${id}`;
    if (location.pathname !== '/') {
      navigate({ pathname: '/', hash: targetHash });
      return;
    }
    if (location.hash !== targetHash) {
      navigate({ pathname: '/', hash: targetHash });
    }
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="bg-surface border-t border-line py-16">
      <Container>
        <div className="flex flex-col md:flex-row justify-between gap-12 md:gap-16 mb-12">
          <div className="max-w-xs">
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              aria-label="Factory Flow, back to top"
              className="cursor-pointer flex items-center gap-2 mb-4 hover:opacity-80 transition-opacity rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2"
            >
              <SitemarkIcon />
            </button>
            <p className="text-ink-2 text-sm leading-relaxed">
              Production Monitoring. Simplified.
            </p>
            <a
              href="https://app.factoryflow.io"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('secondary', 'sm', 'group mt-5')}
            >
              Sign in
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:flex sm:flex-wrap sm:gap-16 md:gap-24">
            <div>
              <h4 className="font-semibold text-ink text-sm mb-4">Product</h4>
              <ul className="space-y-3 text-sm">
                <li><button onClick={() => scrollToSection("features")} className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Features</button></li>
                <li><button onClick={() => scrollToSection("pricing")} className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Pricing</button></li>
                <li><button onClick={() => scrollToSection("faq")} className="text-ink-2 hover:text-ink transition-colors cursor-pointer">FAQ</button></li>
                {SHOW_COMPARISONS && (
                  <li><a href="/compare" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Compare</a></li>
                )}
                <li><a href="https://demo.factoryflow.io/login?demo=1" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Demo</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-4">Resources</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="https://docs.factoryflow.io" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Documentation</a></li>
                <li><a href="https://docs.factoryflow.io/api" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">API Documentation</a></li>
                <li><a href="https://status.factoryflow.io" target="_blank" rel="noopener noreferrer" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Status</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-4">Company</h4>
              <ul className="space-y-3 text-sm">
                {SHOW_ABOUT && (
                  <li><a href="/about" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">About</a></li>
                )}
                {SHOW_BLOG && (
                  <li><a href="/blog" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Blog</a></li>
                )}
                <li><a href="mailto:support@factoryflow.io" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-ink text-sm mb-4">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="/terms" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Terms</a></li>
                <li><a href="/privacy" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Privacy</a></li>
                <li><a href="/cookies" className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Cookies</a></li>
                <li><button type="button" onClick={openCookieSettings} className="text-ink-2 hover:text-ink transition-colors cursor-pointer">Cookie settings</button></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-3 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} Factory Flow. All rights reserved.
          </p>
          <p>
            Proudly Canadian <span aria-hidden="true">🇨🇦</span>
          </p>
        </div>
      </Container>
      <CookieConsentToast />
    </footer>
  );
}
