import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { auctionService } from '../../services';
import { useToast } from '../../hooks/useToast';
import { ROUTES } from '../../utils/constants';
import { PageHeader } from '../../components/common/PageHeader';
import { Spinner } from '../../components/common/Spinner';
import { ErrorState } from '../../components/common/ErrorState';
import { AuctionForm } from '../../components/forms/AuctionForm';

export default function EditAuctionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [categories, setCategories] = useState([]);
  const [auction, setAuction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([auctionService.getCategories(), auctionService.getById(id)])
      .then(([catRes, aucRes]) => {
        if (!active) return;
        setCategories(catRes.items || []);
        setAuction(aucRes.auction);
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      await auctionService.updateAuction(id, formData);
      toast.success('Listing updated.');
      navigate(ROUTES.SELLER_LISTINGS);
    } catch (err) {
      toast.error(err?.message || 'Unable to update listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !auction) {
    return <ErrorState message={error?.message || 'Listing not found.'} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Listing"
        description="Update product copy or details. Rejected listings are automatically resubmitted for review."
      />

      <AuctionForm
        categories={categories}
        initialValues={auction}
        isEdit
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(ROUTES.SELLER_LISTINGS)}
      />
    </div>
  );
}
