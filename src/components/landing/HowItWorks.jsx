import { Compass, Gavel, Trophy, UserPlus } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Register in seconds',
    description: 'Create a free buyer or seller account with instant verification and clear role controls.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Explore curated auctions',
    description: 'Filter verified listings by category, budget in INR, condition, and closing time.',
  },
  {
    step: '03',
    icon: Gavel,
    title: 'Place competitive bids',
    description: 'Bid with transparent minimum increments and receive instant outbid notifications.',
  },
  {
    step: '04',
    icon: Trophy,
    title: 'Win & settle securely',
    description: 'The highest valid bidder when the timer hits zero wins with full bid history proof.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-line bg-surface py-16 lg:py-20 scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">How It Works</p>
          <h2 className="type-h1 mt-1">Four transparent steps from discovery to winning</h2>
          <p className="mt-2 text-sm text-muted">
            Built for speed, clarity, and fairness—whether you are bidding on one rare item or selling dozens.
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Desktop connecting line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-line"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-card border border-line bg-bg/50 p-6 transition-shadow hover:shadow-card"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-control bg-brand text-white shadow-card">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-extrabold text-line tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
