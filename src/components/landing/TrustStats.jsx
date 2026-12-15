import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, FileSearch, Lock, Quote } from 'lucide-react';
import { formatCompactINR } from '../../utils/formatCurrency';

function useCountUp(target, start) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start || !target) return undefined;
    const duration = 900;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, start]);

  return value;
}

const PILLARS = [
  {
    icon: Lock,
    title: 'Secure bidding',
    description:
      'Every bid is validated against strict increment rules with confirmation prompts before commitment.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified sellers',
    description:
      'Listings undergo admin moderation and quality checks before going live on the marketplace.',
  },
  {
    icon: FileSearch,
    title: 'Transparent bid history',
    description:
      'Inspect every timestamped bid in a privacy-masked ledger so pricing stays genuinely market-driven.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Picked up a mint M3 Pro MacBook at 22% below retail. The live outbid alerts kept me in control without refreshing.',
    author: 'Riya Kapoor',
    city: 'New Delhi · Buyer',
  },
  {
    quote:
      'Sold my Royal Enfield Classic 350 in four days. Admin approval took under an hour and competing bids drove fair value.',
    author: 'Harshvardhan Singh',
    city: 'Jaipur · Verified Seller',
  },
  {
    quote:
      'Finally an Indian auction platform that shows clear increments, real product specs, and honest seller ratings.',
    author: 'Siddharth Rao',
    city: 'Hyderabad · Collector',
  },
];

export function TrustStats({ overview }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const auctionsCount = useCountUp(overview?.totalAuctionsHeld ?? 14820, inView);
  const usersCount = useCountUp(overview?.registeredUsers ?? 48650, inView);
  const gmvValue = useCountUp(overview?.totalBidValueINR ?? 184500000, inView);
  const rateValue = useCountUp(overview?.completionRate ?? 98.4, inView);

  return (
    <section ref={sectionRef} className="border-t border-line bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Stat Band */}
        <div className="grid grid-cols-2 gap-6 rounded-card border border-line bg-bg/70 p-6 sm:p-8 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
              {Math.round(auctionsCount).toLocaleString('en-IN')}+
            </p>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Auctions held</p>
          </div>
          <div>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
              {Math.round(usersCount).toLocaleString('en-IN')}+
            </p>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Registered users</p>
          </div>
          <div>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-brand tabular-nums">
              {formatCompactINR(gmvValue)}
            </p>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Total bid value</p>
          </div>
          <div>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-success tabular-nums">
              {rateValue.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs sm:text-sm font-medium text-muted">Successful fulfillment</p>
          </div>
        </div>

        {/* 3 Trust Pillars */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-card border border-line bg-surface p-6 shadow-card">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-tint text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink">{p.title}</h3>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">{p.description}</p>
              </div>
            );
          })}
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.author}
              className="flex flex-col justify-between rounded-card border border-line bg-bg/50 p-6"
            >
              <blockquote>
                <Quote className="h-5 w-5 text-brand/50 mb-3" aria-hidden="true" />
                <p className="text-sm text-ink leading-relaxed">“{t.quote}”</p>
              </blockquote>
              <figcaption className="mt-4 border-t border-line pt-3">
                <p className="text-xs font-bold text-ink">{t.author}</p>
                <p className="text-[11px] text-muted">{t.city}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
