import { Link } from 'react-router-dom';
import { openCookieSettings } from './analytics';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';

const CATEGORIES = [
  {
    name: 'Essential',
    examples: 'Sign-in session, "Remember me", security tokens, bot protection on sign-in forms, and recognising browsers you have signed in from (for new sign-in alerts)',
    duration: 'Session, or up to 400 days for "Remember me" and sign-in alerts',
    consent: 'Always on',
  },
  {
    name: 'Preferences',
    examples: 'Theme, sidebar state, and other interface settings',
    duration: 'Up to 1 year',
    consent: 'Always on',
  },
  {
    name: 'Analytics',
    examples: 'Google Analytics (_ga, _ga_*) to understand how our website and platform are used',
    duration: 'Up to 2 years',
    consent: 'Only with your consent',
  },
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink-2">
      <AppAppBar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="mb-12">
          <h1 className="text-2xl font-semibold text-ink mb-6">Factory Flow</h1>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mb-6">Cookie Policy</h2>

          <p className="text-sm text-ink-3 mb-6">Last updated December 9, 2026</p>

          <Link to="/" className="text-accent hover:text-accent-hover text-sm">
            Return to Factory Flow
          </Link>
        </div>

        <div className="space-y-8 leading-relaxed">

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">About This Policy</h3>
            <p>
              This policy explains how Factory Flow uses cookies and similar technologies, such as browser
              storage, on our website (factoryflow.io) and in the Factory Flow platform. Cookies are small
              text files stored on your device that help a site work and remember your choices.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Cookies We Use</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className="text-left py-2 pr-4 text-ink-3 font-medium">Category</th>
                    <th className="text-left py-2 pr-4 text-ink-3 font-medium">What it's used for</th>
                    <th className="text-left py-2 pr-4 text-ink-3 font-medium">Duration</th>
                    <th className="text-left py-2 text-ink-3 font-medium">Consent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {CATEGORIES.map((category) => (
                    <tr key={category.name}>
                      <td className="py-3 pr-4 text-ink font-medium align-top">{category.name}</td>
                      <td className="py-3 pr-4 text-ink-2 align-top">{category.examples}</td>
                      <td className="py-3 pr-4 text-ink-2 align-top">{category.duration}</td>
                      <td className="py-3 text-ink-2 align-top">{category.consent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4">
              We also use your browser's local and session storage to remember your cookie choice, interface
              preferences, and which notices you have dismissed. This information stays on your device.
            </p>
            <p className="mt-3">
              We do not use advertising or cross-site tracking cookies, and analytics data is not used for advertising.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Third-Party Cookies</h3>
            <p className="mb-3">
              Google Analytics is provided by Google, which processes this data in accordance with{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-accent-hover"
              >
                Google's Privacy Policy
              </a>
              .
            </p>
            <p>
              If you sign in with Google, Microsoft, or GitHub, or when bot protection runs on our sign-in forms,
              those providers may set their own cookies, which are governed by their own policies.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Managing Your Choices</h3>
            <ul className="list-disc list-inside space-y-2 pl-2">
              <li>
                <span className="text-ink font-medium">Cookie settings</span> — You can accept or decline
                analytics cookies when you first visit, and change your choice at any time using{' '}
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="text-accent hover:text-accent-hover cursor-pointer"
                >
                  Cookie settings
                </button>{' '}
                (also linked in our website footer and in the platform's sidebar).
              </li>
              <li>
                <span className="text-ink font-medium">Browser settings</span> — Most browsers let you block
                or delete cookies. Blocking essential cookies will prevent you from signing in.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Changes to This Policy</h3>
            <p>
              We may update this policy when the cookies we use change. The date at the top of this page shows
              when it was last revised.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Contact</h3>
            <p>
              Questions about this policy? Email{' '}
              <a href="mailto:support@factoryflow.io" className="text-accent hover:text-accent-hover">
                support@factoryflow.io
              </a>
              . See also our <Link to="/privacy" className="text-accent hover:text-accent-hover">Privacy Policy</Link>.
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
