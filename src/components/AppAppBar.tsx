import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Sitemark from './Logo';
import PromoBanner from './PromoBanner';
import { trackSignupClick } from '../analytics';

type AppAppBarProps = {
  /** Optional back link pinned under the nav, so it stays visible while scrolling */
  backLink?: { to: string; label: string };
};

export default function AppAppBar({ backLink }: AppAppBarProps = {}) {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [supportDropdownOpen, setSupportDropdownOpen] = React.useState(false);
  const [supportDropdownPinned, setSupportDropdownPinned] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (supportDropdownPinned && !target.closest('.support-dropdown-container')) {
        setSupportDropdownPinned(false);
        setSupportDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [supportDropdownPinned]);

  // Mobile menu: close on Escape, and stop the page scrolling behind it while open.
  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  // Close the mobile menu if the window grows to the desktop layout.
  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setMobileMenuOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const scrollToSection = (id: string) => {
    const targetHash = `#${id}`;
    setMobileMenuOpen(false);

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
    <>
    {mobileMenuOpen && (
      <div
        className="fixed inset-0 z-40 md:hidden"
        onClick={() => setMobileMenuOpen(false)}
      />
    )}
    <div className="fixed top-0 left-0 right-0 z-50">
    <PromoBanner />
    <nav
      className={`relative z-10 transition-all duration-200 border-b ${isScrolled ? 'bg-canvas/85 backdrop-blur-lg border-line py-3' : 'bg-canvas border-transparent py-4'
        }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => scrollToSection("hero")}
          aria-label="Factory Flow, back to top"
          className="cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2"
        >
          <Sitemark />
        </button>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-1">
          <button
            onClick={() => scrollToSection("features")}
            className="text-sm text-ink-2 hover:text-ink transition-colors px-3 py-1.5 rounded-md hover:bg-surface cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("gateway")}
            className="text-sm text-ink-2 hover:text-ink transition-colors px-3 py-1.5 rounded-md hover:bg-surface cursor-pointer"
          >
            Gateway
          </button>
          <button
            onClick={() => scrollToSection("pricing")}
            className="text-sm text-ink-2 hover:text-ink transition-colors px-3 py-1.5 rounded-md hover:bg-surface cursor-pointer"
          >
            Pricing
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="text-sm text-ink-2 hover:text-ink transition-colors px-3 py-1.5 rounded-md hover:bg-surface cursor-pointer"
          >
            FAQ
          </button>
          <div
            className="relative support-dropdown-container"
            onMouseEnter={() => setSupportDropdownOpen(true)}
            onMouseLeave={() => {
              if (!supportDropdownPinned) {
                setSupportDropdownOpen(false);
              }
            }}
          >
            <button
              onClick={() => {
                setSupportDropdownPinned(!supportDropdownPinned);
                setSupportDropdownOpen(true);
              }}
              className="text-sm text-ink-2 hover:text-ink transition-colors px-3 py-1.5 rounded-md hover:bg-surface cursor-pointer flex items-center gap-1"
            >
              Resources
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${supportDropdownOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            {supportDropdownOpen && (
              <div className="absolute top-full left-0 pt-2 w-52">
                <div className="bg-canvas border border-line rounded-lg overflow-hidden shadow-lg">
                  <a href="https://docs.factoryflow.io" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-4 py-2.5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    Documentation
                  </a>
                  <a href="https://docs.factoryflow.io/api" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-4 py-2.5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                    API Documentation
                  </a>
                  <a href="https://status.factoryflow.io" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-4 py-2.5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    Status
                  </a>
                  <a href="mailto:support@factoryflow.io" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-4 py-2.5 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                    Contact
                  </a>
                </div>
              </div>
            )}
          </div>
          <div className="w-px h-4 bg-line mx-2" />
          <a
            href="https://demo.factoryflow.io/login?demo=1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-ink border border-line-strong px-3.5 py-1.5 rounded-lg font-medium hover:bg-surface transition-colors ml-1"
          >
            Try Demo
          </a>
          <a
            href="https://app.factoryflow.io/register"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSignupClick('navbar')}
            className="text-sm bg-accent text-white px-3.5 py-1.5 rounded-lg font-medium hover:bg-accent-hover transition-colors shadow-sm ml-1"
          >
            Start free trial
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-ink p-2 hover:bg-surface rounded-md transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-controls="mobile-menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          )}
        </button>
      </div>


      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="absolute top-full left-0 right-0 bg-canvas border-b border-line shadow-lg p-5 md:hidden flex flex-col gap-1 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain">
          <button
            onClick={() => scrollToSection("features")}
            className="text-left text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("gateway")}
            className="text-left text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors cursor-pointer"
          >
            Gateway
          </button>
          <button
            onClick={() => scrollToSection("pricing")}
            className="text-left text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors cursor-pointer"
          >
            Pricing
          </button>
          <button
            onClick={() => scrollToSection("faq")}
            className="text-left text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors cursor-pointer"
          >
            FAQ
          </button>
          <div className="support-dropdown-container">
            <button
              onClick={() => setSupportDropdownOpen(!supportDropdownOpen)}
              className="w-full text-left text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors cursor-pointer flex items-center justify-between"
            >
              Resources
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${supportDropdownOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            {supportDropdownOpen && (
              <div className="mt-1 ml-3 flex flex-col gap-1">
                <a href="https://docs.factoryflow.io" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                  Documentation
                </a>
                <a href="https://docs.factoryflow.io/api" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                  API Documentation
                </a>
                <a href="https://status.factoryflow.io" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  Status
                </a>
                <a href="mailto:support@factoryflow.io" className="flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-surface px-3 py-2 rounded-md transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                  Contact
                </a>
              </div>
            )}
          </div>
          <div className="h-px bg-line my-2" />
          <a
            href="https://demo.factoryflow.io/login?demo=1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink border border-line-strong px-4 py-2 rounded-lg font-medium text-center hover:bg-surface transition-colors"
          >
            Try Demo
          </a>
          <a
            href="https://app.factoryflow.io/register"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSignupClick('navbar_mobile')}
            className="bg-accent text-white px-4 py-2 rounded-lg font-medium text-center hover:bg-accent-hover transition-colors"
          >
            Start free trial
          </a>
        </div>
      )}
    </nav>
    {backLink && (
      <div
        className={`border-b border-line bg-canvas/85 backdrop-blur-lg ${isScrolled ? '' : 'border-t'}`}
      >
        <div className="max-w-6xl mx-auto px-6 py-2">
          <Link
            to={backLink.to}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink transition-colors group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            {backLink.label}
          </Link>
        </div>
      </div>
    )}
    </div>
    </>
  );
}
