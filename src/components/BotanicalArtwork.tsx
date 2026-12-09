import {useState} from 'react';
import {Sprout} from 'lucide-react';
import type {Product} from '../types';

export function BotanicalArtwork({
  variant = 'basil',
  title,
}: {
  variant?: Product['svgVariant'];
  title: string;
}) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFECE5] dark:bg-[#1B261F] p-6 select-none">
      {variant === 'eggs' && (
        <svg viewBox="0 0 180 135" className="w-36 h-28" aria-label={title}>
          <ellipse cx="90" cy="112" rx="64" ry="12" fill="#D6D0C4" opacity="0.7" />
          <path d="M52 104 C44 82, 54 46, 68 46 C82 46, 92 82, 84 104 Z" fill="#C48F65" stroke="#8C5D3B" strokeWidth="2" />
          <path d="M88 106 C80 80, 92 38, 108 38 C124 38, 134 80, 124 106 Z" fill="#E8DCC8" stroke="#A69780" strokeWidth="2" />
          <path d="M114 102 C108 82, 118 52, 130 52 C142 52, 148 82, 140 102 Z" fill="#8FB399" stroke="#4F775D" strokeWidth="2" />
        </svg>
      )}
      {variant === 'sourdough' && (
        <svg viewBox="0 0 180 135" className="w-36 h-28" aria-label={title}>
          <ellipse cx="90" cy="112" rx="68" ry="11" fill="#D6D0C4" opacity="0.7" />
          <path d="M32 98 C32 54, 148 54, 148 98 C148 108, 32 108, 32 98 Z" fill="#C68B49" stroke="#7E5222" strokeWidth="2.5" />
          <path d="M58 67 Q90 54 122 67" fill="none" stroke="#F5E6CC" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 79 Q90 70 112 79" fill="none" stroke="#F5E6CC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      {(variant === 'basil' || variant === 'oliveoil' || !variant) && (
        <svg viewBox="0 0 180 135" className="w-36 h-28" aria-label={title}>
          <ellipse cx="90" cy="112" rx="58" ry="10" fill="#D6D0C4" opacity="0.7" />
          <path d="M90 106 L90 42" stroke="#1B4332" strokeWidth="3" strokeLinecap="round" />
          <path d="M90 88 C62 84, 50 62, 62 50 C76 48, 88 68, 90 88 Z" fill="#2D6A4F" />
          <path d="M90 78 C118 74, 130 52, 118 40 C104 38, 92 58, 90 78 Z" fill="#40916C" />
          <path d="M90 52 C74 34, 82 20, 90 18 C98 20, 106 34, 90 52 Z" fill="#52B788" />
        </svg>
      )}
      <span className="mt-2 text-xs font-medium tracking-wide text-[#57534E] dark:text-[#A8A29E] truncate max-w-full">
        {title}
      </span>
    </div>
  );
}

export function ProductMedia({product, className = ''}: {product: Product; className?: string}) {
  const [errored, setErrored] = useState(false);

  if (product.imageUrl && !errored) {
    return (
      <img
        src={product.imageUrl}
        alt={product.title}
        referrerPolicy="no-referrer"
        onError={() => setErrored(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (product.svgVariant) {
    return <BotanicalArtwork variant={product.svgVariant} title={product.title} />;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFECE5] dark:bg-[#1B261F] p-6 text-[#1B4332] dark:text-[#52B788]">
      <Sprout className="w-10 h-10 mb-2 opacity-80" />
      <span className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E] text-center">{product.title}</span>
    </div>
  );
}
