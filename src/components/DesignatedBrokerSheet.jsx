import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import DesignatedBrokerScreen from '@/components/DesignatedBrokerScreen';
import { PAPER } from '@/lib/brand';

export default function DesignatedBrokerSheet({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-8" role="presentation">
      <button
        type="button"
        className="absolute inset-0 backdrop-blur-[10px]"
        style={{ background: 'rgba(12,35,64,0.42)' }}
        aria-label="Close designated broker screen"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="designated-broker-title"
        className="relative z-10 w-full max-w-[460px] max-h-[94vh] overflow-y-auto rounded-t-[28px] md:max-w-[480px] md:rounded-[24px]"
        style={{
          background: PAPER,
          boxShadow: '0 32px 80px rgba(12,35,64,0.28), 0 2px 10px rgba(12,35,64,0.08)',
        }}
      >
        <DesignatedBrokerScreen variant="sheet" onClose={onClose} />
      </div>
    </div>,
    document.body,
  );
}
