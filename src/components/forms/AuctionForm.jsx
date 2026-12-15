import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { CONDITION_LABELS } from '../../utils/constants';
import { formatINR } from '../../utils/formatCurrency';
import { toLocalDateTimeInput } from '../../utils/formatDate';
import { validateAuctionForm } from '../../utils/validators';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { Badge } from '../common/Badge';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { FormField } from './FormField';
import { ImageUploader } from './ImageUploader';

const INCREMENT_PRESETS = [100, 250, 500, 1000, 2500, 5000];

function defaultDates() {
  const start = new Date(Date.now() + 30 * 60 * 1000);
  const end = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return {
    startTime: toLocalDateTimeInput(start.toISOString()),
    endTime: toLocalDateTimeInput(end.toISOString()),
  };
}

export function AuctionForm({
  categories = [],
  initialValues = null,
  isEdit = false,
  isSubmitting = false,
  onSubmit,
  onCancel,
}) {
  const hasBids = Boolean(initialValues && initialValues.bidCount > 0);
  const isLive = initialValues?.status === 'live';
  const lockPricingAndSchedule = isEdit && (hasBids || isLive);

  const defaults = defaultDates();
  const [values, setValues] = useState(() => ({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || categories[0]?._id || '',
    condition: initialValues?.condition || 'like_new',
    startingPrice: initialValues?.startingPrice ? String(initialValues.startingPrice) : '15000',
    minIncrement: initialValues?.minIncrement ? String(initialValues.minIncrement) : '500',
    startTime: initialValues?.startTime ? toLocalDateTimeInput(initialValues.startTime) : defaults.startTime,
    endTime: initialValues?.endTime ? toLocalDateTimeInput(initialValues.endTime) : defaults.endTime,
    images: (initialValues?.images || []).map((url, idx) => ({
      id: `existing_${idx}`,
      previewUrl: url,
      existingUrl: url,
    })),
  }));

  const [errors, setErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);

  // Keep selected category in sync when categories arrive or change
  useEffect(() => {
    if (categories.length === 0) return;
    setValues((prev) => {
      if (categories.some((c) => c._id === prev.category)) return prev;
      return { ...prev, category: categories[0]._id };
    });
  }, [categories]);

  // Unsaved-changes warning on browser navigation/close
  useEffect(() => {
    if (!isDirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const updateField = (field, val) => {
    setIsDirty(true);
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateAuctionForm(values, { isEdit, hasBids: lockPricingAndSchedule });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsDirty(false);
    // Build FormData so backend integration works identically with multipart upload
    const formData = new FormData();
    formData.append('title', values.title.trim());
    formData.append('description', values.description.trim());
    formData.append('category', values.category);
    formData.append('condition', values.condition);
    formData.append('startingPrice', values.startingPrice);
    formData.append('minIncrement', values.minIncrement);
    formData.append('startTime', new Date(values.startTime).toISOString());
    formData.append('endTime', new Date(values.endTime).toISOString());

    for (const img of values.images) {
      if (img.file) {
        formData.append('images', img.file);
      } else if (img.existingUrl || img.previewUrl) {
        formData.append('imageUrls', img.existingUrl || img.previewUrl);
      }
    }

    onSubmit(formData, values);
  };

  const selectedCatName =
    categories.find((c) => c._id === values.category)?.name || 'Category';
  const coverPreview = values.images[0]?.previewUrl || '';

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Form Column */}
      <form onSubmit={handleSubmit} noValidate className="xl:col-span-2 space-y-6">
        {lockPricingAndSchedule && (
          <div className="flex items-start gap-2.5 rounded-card border border-warning/30 bg-warning-tint p-4 text-xs font-medium text-warning">
            <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              This auction is already live or has active bids. Pricing, category, and schedule fields
              are locked to protect bidders.
            </p>
          </div>
        )}

        {/* Section 1: Basics */}
        <section className="rounded-card border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display text-base font-bold text-ink">1. Product basics</h2>

          <FormField
            id="auction-title"
            label="Product name"
            required
            error={errors.title}
            hint={`${values.title.length}/100 characters`}
          >
            <Input
              id="auction-title"
              maxLength={100}
              placeholder="e.g. Apple MacBook Pro 14 M3 Pro (2023)"
              value={values.title}
              hasError={Boolean(errors.title)}
              onChange={(e) => updateField('title', e.target.value)}
            />
          </FormField>

          <FormField
            id="auction-desc"
            label="Description"
            required
            error={errors.description}
            hint={`${values.description.length}/2000 characters (minimum 30)`}
          >
            <Textarea
              id="auction-desc"
              rows={5}
              maxLength={2000}
              placeholder="Describe condition, accessories, warranty, provenance, and shipping notes..."
              value={values.description}
              hasError={Boolean(errors.description)}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="auction-cat" label="Category" required error={errors.category}>
              <Select
                id="auction-cat"
                disabled={lockPricingAndSchedule || categories.length === 0}
                value={values.category}
                hasError={Boolean(errors.category)}
                onChange={(e) => updateField('category', e.target.value)}
              >
                {categories.length === 0 ? (
                  <option value="">No categories available</option>
                ) : (
                  <>
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </>
                )}
              </Select>
            </FormField>

            <FormField id="auction-cond" label="Condition" required error={errors.condition}>
              <Select
                id="auction-cond"
                value={values.condition}
                hasError={Boolean(errors.condition)}
                onChange={(e) => updateField('condition', e.target.value)}
              >
                {Object.entries(CONDITION_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        </section>

        {/* Section 2: Pricing */}
        <section className="rounded-card border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display text-base font-bold text-ink">2. Pricing</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="auction-start-price"
              label="Starting price (INR)"
              required
              error={errors.startingPrice}
              hint="Minimum ₹100"
            >
              <Input
                id="auction-start-price"
                type="number"
                min={100}
                disabled={lockPricingAndSchedule}
                value={values.startingPrice}
                hasError={Boolean(errors.startingPrice)}
                onChange={(e) => updateField('startingPrice', e.target.value)}
                leftAdornment={<span className="text-sm font-bold text-ink">₹</span>}
              />
            </FormField>

            <FormField
              id="auction-min-inc"
              label="Minimum bid increment (INR)"
              required
              error={errors.minIncrement}
              hint="Minimum ₹10"
            >
              <Input
                id="auction-min-inc"
                type="number"
                min={10}
                disabled={lockPricingAndSchedule}
                value={values.minIncrement}
                hasError={Boolean(errors.minIncrement)}
                onChange={(e) => updateField('minIncrement', e.target.value)}
                leftAdornment={<span className="text-sm font-bold text-ink">₹</span>}
              />
            </FormField>
          </div>

          {!lockPricingAndSchedule && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted">Quick increment:</span>
              {INCREMENT_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => updateField('minIncrement', String(amt))}
                  className="rounded-full border border-line bg-bg px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors tabular-nums"
                >
                  {formatINR(amt)}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Schedule */}
        <section className="rounded-card border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display text-base font-bold text-ink">3. Schedule</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="auction-start-time"
              label="Auction start date & time"
              required
              error={errors.startTime}
            >
              <Input
                id="auction-start-time"
                type="datetime-local"
                disabled={lockPricingAndSchedule}
                value={values.startTime}
                hasError={Boolean(errors.startTime)}
                onChange={(e) => updateField('startTime', e.target.value)}
              />
            </FormField>

            <FormField
              id="auction-end-time"
              label="Auction end date & time"
              required
              error={errors.endTime}
              hint="Duration: 1 hour to 30 days"
            >
              <Input
                id="auction-end-time"
                type="datetime-local"
                disabled={lockPricingAndSchedule}
                value={values.endTime}
                hasError={Boolean(errors.endTime)}
                onChange={(e) => updateField('endTime', e.target.value)}
              />
            </FormField>
          </div>
        </section>

        {/* Section 4: Images */}
        <section className="rounded-card border border-line bg-surface p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display text-base font-bold text-ink">4. Product images</h2>
          <ImageUploader
            images={values.images}
            onChange={(nextImgs) => updateField('images', nextImgs)}
            error={errors.images}
          />
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
            {isEdit ? 'Save Changes' : 'Submit for Approval'}
          </Button>
        </div>
      </form>

      {/* Live Preview Card */}
      <aside className="hidden xl:block">
        <div className="sticky top-24 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Live listing preview
          </p>
          <div className="rounded-card border border-line bg-surface overflow-hidden shadow-card">
            <div className="relative aspect-[4/3] bg-bg">
              <ImageWithFallback
                src={coverPreview}
                alt={values.title || 'Preview'}
                className="h-full w-full"
              />
              <div className="absolute left-3 top-3">
                <Badge tone="warning">Pending approval</Badge>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="brand">{selectedCatName}</Badge>
                <span className="text-xs font-medium text-muted">
                  {CONDITION_LABELS[values.condition] || 'Good'}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-ink line-clamp-2 min-h-[44px]">
                {values.title || 'Your product title appears here'}
              </h3>
              <div className="border-t border-line pt-3 flex items-baseline justify-between">
                <div>
                  <p className="text-[11px] text-muted">Starting price</p>
                  <p className="font-display text-lg font-extrabold text-ink tabular-nums">
                    {formatINR(Number(values.startingPrice) || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-muted">Min increment</p>
                  <p className="text-xs font-semibold text-ink tabular-nums">
                    +{formatINR(Number(values.minIncrement) || 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
