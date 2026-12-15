import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Star, Trash2, UploadCloud } from 'lucide-react';
import { cn } from '../../utils/cn';
import { ImageWithFallback } from '../common/ImageWithFallback';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 5;

export function ImageUploader({ images = [], onChange, error }) {
  const inputRef = useRef(null);
  const createdUrlsRef = useRef([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    return () => {
      // Cleanup object URLs created in this uploader
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current = [];
    };
  }, []);

  const processFiles = (fileList) => {
    setUploadError('');
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = MAX_FILES - images.length;
    if (remainingSlots <= 0) {
      setUploadError(`You can upload up to ${MAX_FILES} images.`);
      return;
    }

    const accepted = [];
    const errors = [];

    for (const file of incoming.slice(0, remainingSlots)) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: only JPG, PNG, and WebP are allowed.`);
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        errors.push(`${file.name}: exceeds 5 MB limit.`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.push(previewUrl);
      accepted.push({
        id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl,
        name: file.name,
      });
    }

    if (incoming.length > remainingSlots) {
      errors.push(`Only ${MAX_FILES} images max are allowed.`);
    }

    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
    if (accepted.length > 0) {
      onChange([...images, ...accepted]);
    }
  };

  const handleRemove = (idx) => {
    const target = images[idx];
    if (target?.file && target.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(images.filter((_, i) => i !== idx));
  };

  const handleSetCover = (idx) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    copy.unshift(picked);
    onChange(copy);
  };

  const displayError = uploadError || error;

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          processFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-4 py-7 text-center transition-colors',
          dragOver
            ? 'border-brand bg-brand-tint/50'
            : displayError
              ? 'border-danger/50 bg-danger-tint/20'
              : 'border-line bg-bg/50 hover:border-brand/50 hover:bg-brand-tint/20'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-tint text-brand">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-2.5 text-sm font-semibold text-ink">
          Drop images here, or <span className="text-brand">browse files</span>
        </p>
        <p className="mt-1 text-xs text-muted">
          Up to 5 images (JPG, PNG, WebP · max 5 MB each). First image is the cover.
        </p>
      </div>

      {displayError && <p className="text-xs font-medium text-danger">{displayError}</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {images.map((img, idx) => {
            const src = typeof img === 'string' ? img : img.previewUrl;
            const isCover = idx === 0;
            return (
              <div
                key={typeof img === 'string' ? `${img}-${idx}` : img.id}
                className={cn(
                  'group relative aspect-square overflow-hidden rounded-control border bg-surface',
                  isCover ? 'border-brand ring-2 ring-brand/20' : 'border-line'
                )}
              >
                <ImageWithFallback src={src} alt={`Upload preview ${idx + 1}`} className="h-full w-full" />

                {isCover && (
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                    <Star className="h-2.5 w-2.5 fill-current" /> Cover
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink/75 px-2 py-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  {!isCover ? (
                    <button
                      type="button"
                      onClick={() => handleSetCover(idx)}
                      className="text-[11px] font-semibold text-white hover:underline"
                    >
                      Set cover
                    </button>
                  ) : (
                    <span className="text-[10px] text-white/80 flex items-center gap-1">
                      <ImagePlus className="h-3 w-3" /> Main
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    aria-label={`Remove image ${idx + 1}`}
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-white hover:bg-danger transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
