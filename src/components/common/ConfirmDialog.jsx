import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Textarea } from './Textarea';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Provide a short reason...',
}) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setReasonError('');
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setReasonError('Please enter a reason before continuing.');
      return;
    }
    onConfirm?.(reason.trim());
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? undefined : onClose}
      title={title}
      size="sm"
      closeOnOverlay={!isLoading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={handleConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}
      {requireReason && (
        <div className="mt-4 space-y-1.5">
          <label className="block text-xs font-semibold text-ink">
            {reasonLabel} <span className="text-danger">*</span>
          </label>
          <Textarea
            rows={3}
            value={reason}
            hasError={Boolean(reasonError)}
            onChange={(e) => {
              setReason(e.target.value);
              if (reasonError) setReasonError('');
            }}
            placeholder={reasonPlaceholder}
          />
          {reasonError && <p className="text-xs text-danger font-medium">{reasonError}</p>}
        </div>
      )}
    </Modal>
  );
}
