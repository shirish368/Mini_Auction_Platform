import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { Modal } from '../common/Modal';

export function ImageGallery({ images = [], title = 'Auction item' }) {
  const safeImages = images.length > 0 ? images : [''];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prev = () => setActiveIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  const next = () => setActiveIndex((i) => (i + 1) % safeImages.length);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  };

  return (
    <div className="space-y-3" onKeyDown={handleKeyDown}>
      {/* Main Image */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <ImageWithFallback
          src={safeImages[activeIndex]}
          alt={`${title} — image ${activeIndex + 1}`}
          className="h-full w-full"
        />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-size image lightbox"
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-control bg-surface/90 text-ink shadow-card backdrop-blur-sm hover:bg-surface transition-colors"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card hover:bg-surface transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card hover:bg-surface transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={cn(
                'relative h-16 w-20 shrink-0 overflow-hidden rounded-control border-2 transition-all',
                idx === activeIndex
                  ? 'border-brand ring-2 ring-brand/20'
                  : 'border-line opacity-75 hover:opacity-100'
              )}
            >
              <ImageWithFallback src={src} alt={`${title} thumbnail ${idx + 1}`} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${title} (${activeIndex + 1} / ${safeImages.length})`}
        size="xl"
      >
        <div className="relative flex flex-col items-center gap-4">
          <div className="relative w-full overflow-hidden rounded-control bg-bg">
            <ImageWithFallback
              src={safeImages[activeIndex]}
              alt={`${title} enlarged`}
              className="mx-auto max-h-[65vh] w-full object-contain"
            />
          </div>
          {safeImages.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                className="inline-flex h-10 items-center gap-1 rounded-control border border-line bg-surface px-3 text-xs font-semibold hover:bg-bg"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex h-10 items-center gap-1 rounded-control border border-line bg-surface px-3 text-xs font-semibold hover:bg-bg"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
