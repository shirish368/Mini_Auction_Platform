import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { auctionService } from '../../services';
import { ROUTES } from '../../utils/constants';
import { Hero } from '../../components/landing/Hero';
import { FeaturedAuctions } from '../../components/landing/FeaturedAuctions';
import { HowItWorks } from '../../components/landing/HowItWorks';
import { CategoryGrid } from '../../components/landing/CategoryGrid';
import { TrustStats } from '../../components/landing/TrustStats';
import { CTABand } from '../../components/landing/CTABand';

export default function LandingPage() {
  const location = useLocation();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      auctionService.getFeatured(),
      auctionService.getCategories(),
      auctionService.getPlatformOverview(),
    ])
      .then(([featRes, catRes, ovRes]) => {
        if (!active) return;
        setFeatured(featRes.items || []);
        setCategories(catRes.items || []);
        setOverview(ovRes || null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (location.pathname === ROUTES.HOW_IT_WORKS) {
      const el = document.getElementById('how-it-works');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.pathname]);

  return (
    <>
      <Hero previewAuction={featured[0]} />
      <FeaturedAuctions auctions={featured} isLoading={isLoading} />
      <HowItWorks />
      <CategoryGrid categories={categories} />
      <TrustStats overview={overview} />
      <CTABand />
    </>
  );
}
