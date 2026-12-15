import { AuctionCard } from './AuctionCard';

export function RelatedAuctions({ auctions = [] }) {
  if (!auctions || auctions.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="type-h2">Related auctions</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {auctions.map((item) => (
          <AuctionCard key={item._id} auction={item} />
        ))}
      </div>
    </section>
  );
}
