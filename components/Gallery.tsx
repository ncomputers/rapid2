'use client';

import { useState } from 'react';
import Img from '@/components/Img';

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="space-y-3">
      <div className="aspect-square rounded-2xl border border-surface-line bg-white p-6">
        <Img src={images[i]} alt={alt} fetchPriority="high" className="w-full h-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.slice(0, 8).map((src, n) => (
            <button
              key={src}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show photo ${n + 1}`}
              aria-current={n === i}
              className={`shrink-0 w-16 h-16 rounded-lg border bg-white p-1 ${n === i ? 'border-primary ring-2 ring-primary/20' : 'border-surface-line'}`}
            >
              <Img src={src} alt="" loading="lazy" className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
