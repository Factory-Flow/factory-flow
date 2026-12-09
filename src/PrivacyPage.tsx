import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';

const SUPPORT_EMAIL = 'support@factoryflow.io';

function SupportEmail() {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className="text-accent hover:text-accent-hover">
      {SUPPORT_EMAIL}
    </a>
  );
}

function Item({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-ink font-medium mb-1">{title}</p>
      <p>{children}</p>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink-2">
      <AppAppBar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="mb-12">
          <h1 className="text-2xl font-semibold text-ink mb-6">Factory Flow</h1>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mb-6">Privacy Policy</h2>

          <p className="text-sm text-ink-3 mb-6">Last updated December 9, 2026</p>

          <Link
            to="/"
            className="text-accent hover:text-accent-hover text-sm"
          >
            Return to Factory Flow
          </Link>
        </div>

        <div className="space-y-8 leading-relaxed">

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Who We Are and What This Covers</h3>
            <p>
              Factory Flow provides a manufacturing operations platform. This policy explains how we handle personal information when you visit our website, use the cloud-hosted Factory Flow platform, or use Factory Flow Gateway. For privacy questions, contact <SupportEmail />.
            </p>
            <p className="mt-3">
              If your organization runs a self-hosted deployment of Factory Flow, the data in that deployment stays on your organization's infrastructure and is not sent to us. Your organization is responsible for how that data is handled.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Our Role</h3>
            <p>
              We are responsible (as the "controller") for account, billing, website, and security information. For the data your organization puts into Factory Flow — such as machine and production data and information about its members — we act on your organization's behalf and under its instructions (as a "processor"). If you are a member of an organization, questions about that data may be best directed to your organization's administrator. A Data Processing Agreement is available to customers on request.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Information We Collect</h3>
            <div className="space-y-4">
              <Item title="Account information">
                Your name, email address, and password when you register. Passwords are stored using one-way hashing and cannot be read by us. If you enable two-factor authentication, we store the information needed to verify your codes.
              </Item>
              <Item title="Single sign-on">
                If you sign in with Google, GitHub, or Microsoft, we receive your name, email address, and an account identifier from that provider.
              </Item>
              <Item title="Organization data">
                Your organization's name, its members and their roles, and the machines, facilities, settings, and other resources your organization creates.
              </Item>
              <Item title="Machine and production data">
                Operational data reported by your equipment, such as part counts, cycle times, machine states, downtime, and performance metrics.
              </Item>
              <Item title="Factory Flow Gateway">
                When Gateway connects to the platform, we receive the gateway's name, software version, a device identifier, and the IP address it connects from. Connection settings and credentials for your industrial equipment are stored, encrypted, on the computer running Gateway and are not sent to us.
              </Item>
              <Item title="Security and activity information">
                IP addresses, browser and device information, an approximate location derived from your IP address, sign-in events, and an audit log of significant actions within your organization (who did what, and when). We also keep a record of the browsers you have signed in from, so we can email you when your account is used from a new one, and we email you after repeated failed sign-in attempts. We use this to keep accounts secure and to let your organization review activity.
              </Item>
              <Item title="Billing information">
                Payments are processed by Stripe. We store your Stripe customer identifier and a summary of your payment method (such as card brand and last four digits), but never full card details.
              </Item>
              <Item title="Communications">
                The content of messages you send to us, such as support requests.
              </Item>
              <Item title="Bot protection">
                Our sign-in, sign-up, and password reset forms use Cloudflare Turnstile to tell people apart from automated abuse. It runs automatically in the background, usually without showing anything, and checks signals such as your IP address and browser and device characteristics. Cloudflare processes this information to provide the check; see{' '}
                <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover">Cloudflare's Turnstile privacy addendum</a>.
              </Item>
              <Item title="Website and product analytics">
                With your consent, we use Google Analytics to understand how our website and platform are used, such as pages visited and features used. See our{' '}
                <Link to="/cookies" className="text-accent hover:text-accent-hover">Cookie Policy</Link>.
              </Item>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">How We Use Information</h3>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>To provide, maintain, and support the platform (to perform our contract with you)</li>
              <li>To process payments and manage subscriptions (to perform our contract with you)</li>
              <li>To send service emails such as verification codes, invitations, alerts, and billing notices (to perform our contract with you)</li>
              <li>To secure the platform, prevent abuse, and investigate incidents (our legitimate interests)</li>
              <li>To understand and improve how the platform is used (your consent, where analytics cookies are involved; otherwise our legitimate interests)</li>
              <li>To comply with legal obligations, such as tax and accounting requirements</li>
            </ul>
            <p className="mt-3">We do not sell your personal information or share it for advertising, and we do not use it to make automated decisions that have legal or similarly significant effects on you.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">How We Share Information</h3>
            <div className="space-y-4">
              <Item title="Service providers">
                We use trusted providers to run Factory Flow, including for cloud hosting and storage, content delivery and bot protection (Cloudflare), payment processing (Stripe), email delivery, error and performance monitoring, and analytics (Google Analytics). They may only use information to provide their services to us. A current list of sub-processors is available to customers on request.
              </Item>
              <Item title="Within your organization">
                Your name, email address, role, and audit log activity are visible to other members of your organization according to their permissions.
              </Item>
              <Item title="Legal requirements">
                We may disclose information where required by law or to protect the rights, property, or safety of Factory Flow, our users, or others.
              </Item>
              <Item title="Business transfers">
                If we are involved in a merger, acquisition, or sale of assets, information may be transferred as part of that transaction, subject to this policy.
              </Item>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">International Transfers</h3>
            <p>Our service providers may process information in countries other than your own. Where information from the European Economic Area, the United Kingdom, or Switzerland is transferred elsewhere, we rely on appropriate safeguards such as the European Commission's Standard Contractual Clauses.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Data Retention</h3>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Account and organization information is kept while your account or organization is active.</li>
              <li>Production time-series data is kept for your plan's data retention period, then deleted automatically.</li>
              <li>Audit logs are kept up to your plan's limits, with the oldest records removed first.</li>
              <li>Records of browsers you have signed in from are removed after a year without use, or when your account is deleted.</li>
              <li>When a subscription ends and is not renewed, the organization and its data are permanently deleted, normally within about 60 days. An organization deleted by its administrator is permanently removed after a 30-day grace period.</li>
              <li>Billing records are kept for as long as tax and accounting law requires.</li>
            </ul>
            <p className="mt-3">Deleted data may remain in backups for a limited period before it is overwritten.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Your Rights</h3>
            <p className="mb-3">
              Depending on where you live, you may have the right to access, correct, delete, or receive a copy of your personal information, to object to or restrict certain processing, and to withdraw consent at any time. To exercise these rights, contact <SupportEmail />. We may need to verify your identity, and we will respond within the time required by law. Where we hold the information on behalf of your organization, we may refer your request to it.
            </p>
            <p className="mb-3">
              You can update your profile and connected sign-in accounts in the platform, and change your cookie choices at any time using the Cookie settings link on our website or in the platform.
            </p>
            <p>If you are in the EEA or UK and are unhappy with how we handle your information, you may complain to your local data protection authority.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Security</h3>
            <p>
              We use technical and organizational measures designed to protect your information, including encryption in transit, access controls, and two-factor authentication. No system is completely secure. If you believe your account has been compromised, contact <SupportEmail /> immediately.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Children</h3>
            <p>Factory Flow is a business platform and is not directed at children. We do not knowingly collect personal information from anyone under 16.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Changes to This Policy</h3>
            <p>We may update this policy from time to time. We will update the date at the top of this page and, for material changes, notify account holders by email or in the platform before the changes take effect.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-ink mb-3">Contact</h3>
            <p>
              <SupportEmail />
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
