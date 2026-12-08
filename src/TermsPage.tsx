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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-xl font-semibold text-ink mb-3">{title}</h3>
      {children}
    </div>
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

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink-2">
      <AppAppBar />
      <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="mb-12">
          <h1 className="text-2xl font-semibold text-ink mb-6">Factory Flow</h1>

          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink mb-6">Terms of Service</h2>

          <p className="text-sm text-ink-3 mb-6">Last updated December 8, 2026</p>

          <Link
            to="/"
            className="text-accent hover:text-accent-hover text-sm"
          >
            Return to Factory Flow
          </Link>
        </div>

        <div className="space-y-8 leading-relaxed">

          <Section title="1. Acceptance of Terms">
            <p>By creating an account or using Factory Flow, you agree to these Terms of Service. If you use Factory Flow on behalf of an organization, you represent that you have authority to bind that organization, and "you" refers to that organization. If you have a signed order form or agreement with us, its terms take precedence where they conflict with these terms.</p>
          </Section>

          <Section title="2. The Service">
            <p>Factory Flow is a manufacturing operations platform for monitoring machines, tracking production, and analyzing operational data. It is available as a cloud-hosted service and as a self-hosted deployment. Factory Flow Gateway is companion software that connects to industrial equipment and data sources and sends machine data to the platform. Together with our documentation, these are the "Service". We may update and improve the Service over time.</p>
          </Section>

          <Section title="3. Accounts and Organizations">
            <p className="mb-3">You must provide accurate information when creating an account and keep your credentials secure. You are responsible for activity that occurs under your account.</p>
            <p>Resources and data in Factory Flow belong to an organization rather than to individual users. Organization administrators control who has access and what each member can do, and the organization is responsible for its members' use of the Service.</p>
          </Section>

          <Section title="4. Subscriptions and Billing">
            <div className="space-y-4">
              <Item title="Plans and limits">
                Each subscription plan includes the features and usage limits described on our website or in your order. If your usage exceeds your plan's limits — for example after a downgrade — resources over the limit may be restricted until usage is reduced or you upgrade. Restricting resources does not delete your data.
                We may change plan limits. If we materially reduce a limit that applies to your subscription, we will notify you by email at least 30 days in advance. The reduction will take effect at your first renewal after the notice period. Any signed order form or agreement takes precedence.
              </Item>
              <Item title="Payment and renewal">
                Subscriptions are billed in advance through our payment processor, Stripe, and renew automatically at the end of each billing period until cancelled. By subscribing, you authorize us to charge your payment method on a recurring basis.
              </Item>
              <Item title="Taxes">
                Prices exclude applicable taxes unless stated otherwise. You are responsible for taxes associated with your subscription, which we may collect where required by law.
              </Item>
              <Item title="Price changes">
                We may change our prices. We will give you at least 30 days' notice before a price change applies to your subscription, and it will take effect at your next renewal.
              </Item>
              <Item title="Failed payments">
                If a payment cannot be collected, we may suspend access to the Service until the outstanding balance is paid.
              </Item>
              <Item title="Cancellation and refunds">
                You may cancel at any time. Cancellation takes effect at the end of the current billing period, and you keep access until then. Fees are non-refundable except where required by law or stated in these terms.
              </Item>
              <Item title="Trials and beta features">
                We may offer free trials or features labeled as beta or preview. These are provided as-is, may change or be discontinued, and may be subject to additional limits.
              </Item>
            </div>
          </Section>

          <Section title="5. Software Licence">
            <p className="mb-3">For self-hosted deployments and Factory Flow Gateway, we grant you a limited, non-exclusive, non-transferable licence to install and use the software for your internal business purposes during your subscription or licence term, in accordance with these terms and your licence key. Licence keys are issued per installation, may not be shared or transferred, and may include an expiry date. Use beyond your licence terms is not permitted.</p>
            <p>The software includes open-source components that are licensed under their own terms, which are listed within the software.</p>
          </Section>

          <Section title="6. Factory Flow Gateway">
            <div className="space-y-4">
              <Item title="Your environment">
                Gateway runs on hardware and operating systems you provide and control. You are responsible for that computer, its network configuration, and its security. We do not guarantee that Gateway will be compatible with every hardware, operating system, or network environment.
              </Item>
              <Item title="Network connections and scanning">
                Gateway connects to industrial servers, controllers, and devices on your network, and can scan local network ranges to discover them. You are responsible for ensuring you are authorized to connect to and scan those networks and devices, and that the connections are correctly configured and secured.
              </Item>
              <Item title="Data conversions">
                Gateway can apply conversions you configure — such as scaling, unit conversion, value mapping, and rounding — before sending data to the platform. You are responsible for configuring these conversions and for verifying that the resulting values are correct.
              </Item>
              <Item title="Connectivity">
                Gateway needs a network connection to the platform to send data. Interruptions in your network, your internet connection, or the platform may cause gaps in reported data.
              </Item>
              <Item title="Read-only">
                Gateway reads data from your equipment. It does not send commands to, configure, or control connected equipment, and responsibility for operating your equipment remains with you.
              </Item>
            </div>
          </Section>

          <Section title="7. Your Data">
            <div className="space-y-4">
              <Item title="Ownership">
                You own the data you and your organization submit to the Service, including machine and production data ("Customer Data").
              </Item>
              <Item title="Our use of your data">
                You grant us a limited licence to host, process, and display Customer Data only as needed to provide, secure, and support the Service and as described in our{' '}
                <Link to="/privacy" className="text-accent hover:text-accent-hover">Privacy Policy</Link>.
              </Item>
              <Item title="Export">
                You can export your analytics data from within the platform at any time while your subscription is active.
              </Item>
              <Item title="Retention and deletion">
                Production data is kept for your plan's data retention period. After a subscription ends or an organization is deleted, Customer Data is permanently deleted as described in our Privacy Policy. Deleted data cannot be recovered.
              </Item>
            </div>
          </Section>

          <Section title="8. Acceptable Use">
            <p className="mb-2">You agree not to:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Use the Service to store or transmit unlawful, harmful, or abusive content</li>
              <li>Attempt to gain unauthorized access to the Service, another organization's data, or any account not your own</li>
              <li>Probe, scan, or test the vulnerability of the Service or its infrastructure, except as permitted under Section 9</li>
              <li>Attempt to access or extract credentials, API keys, tokens, source code, or database contents other than your own</li>
              <li>Interfere with or degrade the performance of the Service for other users</li>
              <li>Reverse-engineer, decompile, or attempt to extract the source code of the Service, except where the law expressly allows it</li>
              <li>Resell or sublicense access to the Service without our written consent</li>
              <li>Scrape or extract data by automated means beyond what our API and your plan allow</li>
            </ul>
            <p className="mt-3">API requests are subject to rate limits to keep the Service stable for everyone.</p>
          </Section>

          <Section title="9. Security Research and Responsible Disclosure">
            <p className="mb-3">We welcome good-faith security research. If you find a vulnerability, please report it to <SupportEmail /> before disclosing it publicly or to anyone else. Good-faith research means:</p>
            <ul className="list-disc list-inside space-y-1 pl-2 mb-3">
              <li>Testing only against your own account, organization, and infrastructure</li>
              <li>Avoiding service degradation, data destruction, or access to data beyond what is needed to demonstrate the issue</li>
              <li>Reporting promptly and not exploiting the issue beyond confirming it exists</li>
            </ul>
            <p>If your research follows this section, we will not pursue legal action against you for it and will work with you to resolve the issue. This does not authorize testing third-party services we use (such as Stripe or sign-in providers) or anything that breaks the law.</p>
          </Section>

          <Section title="10. Third-Party Services">
            <p>The Service works with third-party services such as Stripe for billing and Google, GitHub, and Microsoft for sign-in. Your use of those services is governed by their own terms. We are not responsible for third-party services, and their outages may affect your ability to sign in, pay, or use the Service.</p>
          </Section>

          <Section title="11. Confidentiality">
            <p>Each party will protect the other's non-public information that it receives in connection with the Service using reasonable care, and will use it only to perform under these terms. This does not apply to information that is public, already known, independently developed, or required to be disclosed by law.</p>
          </Section>

          <Section title="12. Intellectual Property and Feedback">
            <p className="mb-3">We own the Service, including its software, design, and trademarks. These terms do not grant you any rights in them except the limited rights expressly stated, and do not let you use our name or logo.</p>
            <p>If you send us feedback or suggestions, we may use them without obligation to you.</p>
          </Section>

          <Section title="13. Termination">
            <div className="space-y-4">
              <Item title="By you">
                You may stop using the Service at any time, cancel your subscription, or delete your organization from its settings or by contacting <SupportEmail />.
              </Item>
              <Item title="By us">
                We may suspend or terminate your access if you materially breach these terms, if your subscription lapses or licence expires, or where needed to protect the Service, other customers, or comply with law. We may also discontinue the Service or terminate your subscription for any other reason with at least 30 days' notice, in which case we will refund any prepaid fees for the unused period.
              </Item>
              <Item title="Effect of termination">
                When access ends, your right to use the Service stops. Where reasonably practicable, we will give you an opportunity to export your data first. Data is then deleted as described in our Privacy Policy. Sections that by their nature should survive termination — including Your Data, Confidentiality, Disclaimers, Limitation of Liability, and Indemnification — will survive.
              </Item>
            </div>
          </Section>

          <Section title="14. Disclaimers">
            <p className="mb-4">The Service is provided "as is" and "as available". To the extent permitted by law, we disclaim all implied warranties, including merchantability, fitness for a particular purpose, and non-infringement, and we do not warrant that the Service will be uninterrupted or error-free.</p>
            <div className="space-y-4">
              <Item title="Monitoring tool only">
                Factory Flow displays and analyzes data — it does not control equipment or direct production. All operational decisions, including those affecting equipment, worker safety, production, and compliance, remain your responsibility.
              </Item>
              <Item title="Data and metrics">
                Data in the Service comes from your equipment, integrations, and Gateway configuration, and metrics such as OEE, cycle times, and downtime are calculated from it. We do not guarantee the accuracy, completeness, or timeliness of that data or of any calculated metric, including where data is delayed, missing, or incorrectly reported or converted. You should verify important figures before relying on them.
              </Item>
              <Item title="Backups">
                You are responsible for exporting and keeping copies of any data that is important to your operations. We do not guarantee recovery of data that is deleted, corrupted, or lost.
              </Item>
              <Item title="Your systems">
                You are responsible for securing your accounts, devices, networks, the computer running Gateway, and any self-hosted installation. We are not responsible for incidents caused by compromised credentials or insecure or misconfigured systems on your side.
              </Item>
            </div>
          </Section>

          <Section title="15. Limitation of Liability">
            <p>To the maximum extent permitted by law, our total liability for any claim arising out of or relating to these terms or the Service will not exceed the amounts you paid us in the 12 months before the claim. Neither party is liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, revenue, production, or data. Nothing in these terms limits liability that cannot be limited by law.</p>
          </Section>

          <Section title="16. Indemnification">
            <p>You agree to defend, indemnify, and hold harmless Factory Flow and its officers, directors, employees, and agents from claims, damages, losses, and expenses (including reasonable legal fees) arising out of: (a) your use of the Service; (b) Customer Data; (c) your breach of these terms; or (d) your violation of any law or third-party right.</p>
          </Section>

          <Section title="17. Force Majeure">
            <p>Neither party is liable for delays or failures caused by circumstances beyond its reasonable control, such as failures of infrastructure or internet providers, natural disasters, power outages, cyberattacks, pandemics, or government action. Payment obligations are not excused.</p>
          </Section>

          <Section title="18. Changes to These Terms">
            <p>We may update these terms from time to time. For material changes, we will notify account holders by email or in the platform at least 30 days before they take effect. Continuing to use the Service after changes take effect means you accept them.</p>
          </Section>

          <Section title="19. Governing Law">
            <p>These terms are governed by the laws of the jurisdiction in which Factory Flow operates, without regard to conflict of law principles.</p>
          </Section>

          <Section title="20. General">
            <p>These terms, together with our Privacy Policy and any order form, are the entire agreement between you and us about the Service. If any provision is found unenforceable, the rest remain in effect. Failing to enforce a provision is not a waiver. You may not assign these terms without our consent; we may assign them in connection with a merger, acquisition, or sale of assets. You agree to comply with applicable export control and sanctions laws. We may send notices to the email address on your account.</p>
          </Section>

          <Section title="21. Contact">
            <p>For questions about these terms, contact <SupportEmail />.</p>
          </Section>

        </div>
      </main>
      <Footer />
    </div>
  );
}
