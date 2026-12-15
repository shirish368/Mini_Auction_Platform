import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { ROUTES } from '../../utils/constants';
import { PageHeader } from '../../components/common/PageHeader';
import { Spinner } from '../../components/common/Spinner';
import { ErrorState } from '../../components/common/ErrorState';
import { AuctionForm } from '../../components/forms/AuctionForm';

export default function AddAuctionPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoadingCats(true);
    setError(null);
    try {
      const res = await auctionService.getCategories();
      setCategories(res.items || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingCats(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      await auctionService.createAuction(formData);
      toast.success('Submitted for admin approval!');
      navigate(ROUTES.SELLER_LISTINGS);
    } catch (err) {
      toast.error(err?.message || 'Failed to create auction listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add New Auction"
        description="Fill in product details, pricing rules, and photos. New listings go through quick admin approval."
      />

      {loadingCats ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load categories"
          message={error?.message || 'Could not reach the marketplace server. Make sure the backend is running.'}
          onRetry={loadCategories}
        />
      ) : (
        <AuctionForm
          categories={categories}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.SELLER_LISTINGS)}
        />
      )}
    </div>
  );
}
