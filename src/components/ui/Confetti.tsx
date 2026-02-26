'use client';

import { useEffect } from 'react';

const COLORS = ['#0D9488', '#8b5cf6', '#f59e0b', '#ef4444', '#3b82f6'];

export function Confetti() {
  useEffect(() => {
    const pieces: HTMLDivElement[] = [];

    for (let i = 0; i < 50; i++) {
      const delay = i * 30;
      const timeout = setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'confetti';
        el.style.left = Math.random() * 100 + 'vw';
        el.style.top = '-10px';
        el.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
        el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        el.style.width = (Math.random() * 8 + 6) + 'px';
        el.style.height = (Math.random() * 8 + 6) + 'px';
        document.body.appendChild(el);
        pieces.push(el);

        const animation = el.animate(
          [
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(100vh) rotate(${Math.random() * 720}deg)`, opacity: 0 },
          ],
          {
            duration: Math.random() * 2000 + 2000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }
        );

        animation.onfinish = () => el.remove();
      }, delay);

      // Store timeout for cleanup
      pieces.push(timeout as unknown as HTMLDivElement);
    }

    return () => {
      pieces.forEach(p => {
        if (p instanceof HTMLDivElement) p.remove();
        else clearTimeout(p as unknown as ReturnType<typeof setTimeout>);
      });
    };
  }, []);

  return null;
}
