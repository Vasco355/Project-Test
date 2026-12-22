import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { NavPageKey } from '../types/idea';
import { ParallaxBanner } from './ParallaxBanner';

const BANNER_IMAGE = '/src/assets/images/ideas_banner_bg_1797945761016.jpg';

interface SectionPageProps {
  page: Exclude<NavPageKey, 'ideas'>;
  onNavigateIdeas: () => void;
}

const SECTION_META: Record<
  Exclude<NavPageKey, 'ideas'>,
  { title: string; subtitle: string; intro: string }
> = {
  work: {
    title: 'Work',
    subtitle: 'Digital products and campaigns built for measurable growth',
    intro:
      'We partner with enterprises and fast-growing brands across Southeast Asia to design, engineer, and scale web platforms, mobile apps, and integrated digital experiences.',
  },
  about: {
    title: 'About',
    subtitle: 'A digital agency blending strategy, design, and engineering',
    intro:
      'Founded to bridge creative storytelling with reliable software craftsmanship, our teams collaborate closely from discovery workshops through launch and continuous optimization.',
  },
  services: {
    title: 'Services',
    subtitle: 'End-to-end capabilities across product and marketing',
    intro:
      'Every engagement is structured around clear business objectives, uniting product strategy, UX design, modern frontend and backend engineering, and performance analytics.',
  },
  careers: {
    title: 'Careers',
    subtitle: 'Build meaningful digital products alongside curious minds',
    intro:
      'We look for engineers, designers, strategists, and writers who care about craft, clarity, and collaborative problem-solving.',
  },
  contact: {
    title: 'Contact',
    subtitle: 'Start a conversation about your next initiative',
    intro:
      'Share your goals, timeline, or project brief and our team will respond with practical next steps.',
  },
};

export function SectionPages({ page, onNavigateIdeas }: SectionPageProps) {
  const meta = SECTION_META[page];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Please fill in your name, email address, and project message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
  };

  return (
    <>
      <ParallaxBanner
        title={meta.title}
        subtitle={meta.subtitle}
        imageUrl={BANNER_IMAGE}
        imageAlt={`${meta.title} section background`}
      />

      <section className="mx-auto max-w-[1200px] px-6 md:px-8 pt-12 md:pt-16 pb-20 md:pb-24">
        <div className="max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F242B]">
            {meta.subtitle}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-slate-600">{meta.intro}</p>
        </div>

        {page === 'services' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                index: '01.',
                heading: 'Digital Strategy & Research',
                body: 'Product discovery, customer journey mapping, and roadmap prioritization grounded in real user behavior.',
              },
              {
                index: '02.',
                heading: 'Interface & Experience Design',
                body: 'Scalable design systems, interactive prototypes, and accessible responsive interfaces built for conversion.',
              },
              {
                index: '03.',
                heading: 'Web & Mobile Engineering',
                body: 'Modern full-stack web platforms, headless CMS integrations, APIs, and native/cross-platform mobile apps.',
              },
            ].map((service) => (
              <div
                key={service.index}
                className="rounded-lg border border-slate-200 bg-white p-7"
              >
                <p className="text-sm font-semibold text-[#FF6600] tabular-nums">
                  {service.index}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[#1F242B]">
                  {service.heading}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  {service.body}
                </p>
              </div>
            ))}
          </div>
        )}

        {page === 'work' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                client: 'Enterprise Retail Platform',
                summary: 'Omnichannel storefront architecture unifying inventory, promotions, and mobile checkout across web and app.',
              },
              {
                client: 'Financial Services Portal',
                summary: 'Self-service customer dashboard streamlining onboarding, policy tracking, and document verification.',
              },
            ].map((item) => (
              <div
                key={item.client}
                className="rounded-lg border border-slate-200 bg-white p-7"
              >
                <h3 className="text-lg font-semibold text-[#1F242B]">{item.client}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        )}

        {page === 'about' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-200 pt-10">
            <div>
              <h3 className="text-base font-semibold text-[#1F242B]">Jakarta</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Primary strategy, product design, and enterprise engineering studio.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#1F242B]">Bandung</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Creative technology and mobile engineering collaboration hub.
              </p>
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#1F242B]">Yogyakarta</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Platform engineering, quality assurance, and content operations team.
              </p>
            </div>
          </div>
        )}

        {page === 'careers' && (
          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            {[
              { role: 'Frontend Engineer (React / TypeScript)', location: 'Jakarta · Hybrid' },
              { role: 'UI/UX Product Designer', location: 'Bandung · Hybrid' },
              { role: 'Backend Engineer (Node.js / Laravel)', location: 'Yogyakarta · Remote' },
            ].map((opening) => (
              <div
                key={opening.role}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-5"
              >
                <span className="text-[16px] font-medium text-[#1F242B]">{opening.role}</span>
                <span className="text-sm text-slate-500">{opening.location}</span>
              </div>
            ))}
          </div>
        )}

        {page === 'contact' && (
          <div className="mt-10 max-w-xl">
            {submitted ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                <div className="flex items-center gap-2.5 font-semibold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  <span>Message received</span>
                </div>
                <p className="mt-2 text-sm text-emerald-800">
                  Thank you, {name}. Your inquiry has been noted for our team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-4 text-sm font-medium text-[#FF6600] hover:underline cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#1F242B]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-4 text-[15px] text-[#1F242B] focus:border-[#FF6600] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#1F242B]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-4 text-[15px] text-[#1F242B] focus:border-[#FF6600] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20"
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#1F242B]">
                    Project brief
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-[#1F242B] focus:border-[#FF6600] focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20"
                  />
                </div>
                {formError && (
                  <p role="alert" className="text-sm font-medium text-red-600">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-lg bg-[#FF6600] px-6 text-sm font-medium text-white hover:bg-[#E55B00] transition-colors cursor-pointer"
                >
                  Send message
                </button>
              </form>
            )}
          </div>
        )}

        <div className="mt-12">
          <button
            type="button"
            onClick={onNavigateIdeas}
            className="inline-flex items-center gap-2 text-[15px] font-medium text-[#FF6600] hover:text-[#E55B00] transition-colors cursor-pointer"
          >
            <span>Browse all Ideas</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}
