import * as React from 'react';
import { Section, SectionHeader } from './ui';
import { TRIAL_DAYS } from '../trial';

export default function FAQ() {
  const [expanded, setExpanded] = React.useState<string[]>([]);

  const togglePanel = (panel: string) => {
    setExpanded(prev =>
      prev.includes(panel) ? prev.filter(p => p !== panel) : [...prev, panel]
    );
  };

  const faqs = [
    {
      id: 'setup-time',
      question: 'How long does setup take?',
      answer: [
        'Most teams have their first machines showing live data within a few days. Installing the Gateway and mapping data takes minutes — most of the time goes into getting network access and IT approval on site.',
        'If you’d like help planning a rollout, email support@factoryflow.io.',
      ],
    },
    {
      id: 'data-needed',
      question: 'What data do I need to get started?',
      answer:
        'Just a part counter. Factory Flow works out cycle time, production counts, downtime and OEE from a single count signal per machine. A running total counter from your PLC works best, but any count signal will do — including sensor pulses or MQTT messages through Factory Flow Gateway, or counts sent straight to the Factory Flow API. You can add more signals, like bad-part counts, whenever you’re ready.',
    },
    {
      id: 'gateway-required',
      question: 'Do I need Factory Flow Gateway?',
      answer:
        'No. The Gateway is the easiest way to connect machines and systems without writing code, and it’s included with the Pro and Enterprise plans. If you’d rather build your own integration, or already have systems collecting data, you can send data straight to the Factory Flow API — available on every plan.',
    },
    {
      id: 'hardware',
      question: 'Do I need to install new hardware or sensors?',
      answer:
        'Usually not. Factory Flow Gateway reads data from the PLCs, CNC controllers, brokers and databases you already have, and runs on an existing computer with macOS, Windows or Linux.',
    },
    {
      id: 'read-only',
      question: 'Can Factory Flow change anything on my machines?',
      answer:
        'No. Factory Flow Gateway is read-only — it never writes to your PLCs, controllers or machines, and database connections are read-only too. It can’t start, stop or change anything on the plant floor.',
    },
    {
      id: 'firewall',
      question: 'Do I need to open any firewall ports?',
      answer:
        'No. The Gateway only makes outbound connections, encrypted with TLS. Nothing connects in to your network, so you don’t need to open inbound ports — and the Gateway can run on an isolated machine network.',
    },
    {
      id: 'outages',
      question: 'What happens if our internet connection goes down?',
      answer:
        'The Gateway keeps collecting data and stores it locally. Once the connection is back, it sends everything it collected, so there are no gaps in your production history.',
    },
    {
      id: 'free-trial',
      question: 'Is there a free trial?',
      answer: [
        `Yes. Every plan starts with a ${TRIAL_DAYS}-day free trial. You add a card at checkout, but you aren’t charged until the trial ends, and you can cancel any time before then to pay nothing.`,
        'You can switch plans during your trial, for example from Basic to Pro, and the trial carries over. The free trial is available once per person, for organizations that haven’t had a subscription before.',
      ],
    },
    {
      id: 'panel3',
      question: 'Can I cancel anytime?',
      answer: 'Yes. You can cancel your Factory Flow subscription at any time with no penalty. If you cancel during your free trial, you won’t be charged at all. Otherwise you keep access until the end of the billing period you’ve paid for.'
    },
    {
      id: 'data-after-cancel',
      question: 'What happens to my data if I cancel or delete my organization?',
      answer: [
        'If you cancel, your data is kept for 30 days after your subscription ends. Choose a plan in that time and your organization is restored. Production history still follows your plan’s retention period. After that, your organization is scheduled for deletion, and an admin can still restore it for another 30 days before it’s permanently erased. We email your admins before each step.',
        'If an admin deletes your organization, it can be restored for 30 days. After that, your machines, production history and all other data are permanently erased. Backup copies are overwritten shortly after.',
        'Self-hosted installations keep your data on your own servers and are never deleted by us.'
      ]
    },
    {
      id: 'panel4',
      question: 'Where is my data stored?',
      answer: ['Factory Flow stores customer data in secure, managed PostgreSQL databases hosted in the cloud. All data is transmitted over encrypted connections and protected using industry-standard security and backup practices.', 'If your organization has specific data residency, security, or on-premise requirements, please contact us to discuss available deployment options.']
    }
  ];

  return (
    <Section id="faq">
      <SectionHeader eyebrow="FAQ" title="Frequently asked questions" />

      <div className="max-w-3xl mx-auto divide-y divide-line border-y border-line">
        {faqs.map((faq) => {
          const open = expanded.includes(faq.id);
          return (
            <div key={faq.id}>
              <button
                onClick={() => togglePanel(faq.id)}
                aria-expanded={open}
                className="w-full flex items-center justify-between py-5 text-left cursor-pointer group"
              >
                <span className="font-medium text-ink text-base group-hover:text-accent transition-colors">{faq.question}</span>
                <svg
                  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={`text-ink-3 flex-shrink-0 ml-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>

              {/* grid-rows animates to the answer's real height, so long answers never get clipped */}
              <div className={`grid transition-all duration-200 ease-in-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="pb-5 pr-4 sm:pr-10 text-ink-2 text-base leading-relaxed space-y-3">
                    {Array.isArray(faq.answer) ? faq.answer.map((para, i) => <p key={i}>{para}</p>) : faq.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
