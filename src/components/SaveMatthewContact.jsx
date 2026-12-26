import { Download } from 'lucide-react';
import { VCARD_PATH, VCARD_FILENAME } from '@/data/contact';

export default function SaveMatthewContact({ className = '', style = undefined, variant = 'solid' }) {
  const solid = variant === 'solid';
  return (
    <a
      href={VCARD_PATH}
      download={VCARD_FILENAME}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors ${className}`}
      style={
        style ||
        (solid
          ? { background: '#FFFFFF', color: '#081730' }
          : { border: '1px solid rgba(255,255,255,0.4)', color: '#FFFFFF', background: 'transparent' })
      }
    >
      <Download className="w-4 h-4" />
      Save Matthew&apos;s Contact
    </a>
  );
}
