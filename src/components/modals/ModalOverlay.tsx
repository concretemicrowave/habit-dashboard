'use client';

import { useEffect, useRef } from 'react';

interface ModalOverlayProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function ModalOverlay({ open, onClose, children }: ModalOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 flex items-center justify-center z-[1000] transition-all duration-200 ${
        open ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
      }`}
      style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        className={`transition-all duration-200 ${
          open ? 'translate-y-0 scale-100' : 'translate-y-5 scale-95'
        }`}
        style={{
          background: 'var(--card)',
          borderRadius: 'var(--radius)',
          padding: '36px',
          width: '90%',
          maxWidth: '500px',
          boxShadow: 'var(--shadow-hover)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        {children}
      </div>
    </div>
  );
}
