const daysAgoLabel = (days) => {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const minsAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();

export const PLATFORM_STATS = {
  landing: {
    totalAuctionsHeld: 14820,
    registeredUsers: 48650,
    totalBidValueINR: 184500000,
    completionRate: 98.4,
  },
  series: {
    auctionsPerDay: [
      { date: daysAgoLabel(6), count: 14 },
      { date: daysAgoLabel(5), count: 19 },
      { date: daysAgoLabel(4), count: 16 },
      { date: daysAgoLabel(3), count: 23 },
      { date: daysAgoLabel(2), count: 28 },
      { date: daysAgoLabel(1), count: 25 },
      { date: daysAgoLabel(0), count: 31 },
    ],
    bidVolumePerDay: [
      { date: daysAgoLabel(6), count: 142, gmv: 1120000 },
      { date: daysAgoLabel(5), count: 186, gmv: 1490000 },
      { date: daysAgoLabel(4), count: 171, gmv: 1380000 },
      { date: daysAgoLabel(3), count: 224, gmv: 1950000 },
      { date: daysAgoLabel(2), count: 263, gmv: 2310000 },
      { date: daysAgoLabel(1), count: 249, gmv: 2140000 },
      { date: daysAgoLabel(0), count: 298, gmv: 2680000 },
    ],
    signupsPerDay: [
      { date: daysAgoLabel(6), count: 22 },
      { date: daysAgoLabel(5), count: 31 },
      { date: daysAgoLabel(4), count: 27 },
      { date: daysAgoLabel(3), count: 39 },
      { date: daysAgoLabel(2), count: 44 },
      { date: daysAgoLabel(1), count: 37 },
      { date: daysAgoLabel(0), count: 51 },
    ],
  },
  activity: [
    {
      _id: 'act_1',
      type: 'bid',
      message: 'Riya Kapoor placed ₹79,000 on iPhone 15 Pro 256GB Natural Titanium',
      createdAt: minsAgo(14),
    },
    {
      _id: 'act_2',
      type: 'listing',
      message: 'Harshvardhan Singh submitted 2020 Volkswagen Polo GT TSI for approval',
      createdAt: hoursAgo(2),
    },
    {
      _id: 'act_3',
      type: 'listing',
      message: 'Vikramaditya Nair submitted Technics SL-1200MK7 Turntable for approval',
      createdAt: hoursAgo(3),
    },
    {
      _id: 'act_4',
      type: 'signup',
      message: 'Sanya Mirza-Khan joined BidX as a verified buyer from Jaipur',
      createdAt: hoursAgo(5),
    },
    {
      _id: 'act_5',
      type: 'auction_end',
      message: 'Leica M6 TTL 0.72 Rangefinder closed at ₹1,70,000 (8 bids)',
      createdAt: hoursAgo(22),
    },
  ],
};
