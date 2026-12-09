import { useState } from 'react';
import { Laptop } from 'lucide-react';
import { Product } from '../types/app';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F0EC] ${className}`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#F1F0EC] flex flex-col items-center justify-center p-4 ${className}`}
    >
      {product.svgIllustration === 'wrist-rest' && (
        <svg
          viewBox="0 0 240 160"
          className="w-4/5 h-4/5 text-[#111827]"
          fill="none"
          aria-hidden="true"
        >
          <rect x="24" y="62" width="192" height="44" rx="8" fill="#E5DFD5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M24 72C24 66.4772 28.4772 62 34 62H206C211.523 62 216 66.4772 216 72V78H24V72Z" fill="#785A40" fillOpacity="0.18" />
          <line x1="42" y1="84" x2="198" y2="84" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M24 118H216" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
          <text x="120" y="136" textAnchor="middle" fill="#6B7280" fontSize="10" fontFamily="JetBrains Mono, monospace">
            8° ERGONOMIC SLOPE · 320MM
          </text>
        </svg>
      )}

      {product.svgIllustration === 'cleaning-kit' && (
        <svg
          viewBox="0 0 240 160"
          className="w-4/5 h-4/5 text-[#111827]"
          fill="none"
          aria-hidden="true"
        >
          <rect x="64" y="34" width="38" height="86" rx="6" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <rect x="70" y="42" width="26" height="22" rx="3" fill="#111827" fillOpacity="0.08" />
          <rect x="122" y="42" width="18" height="78" rx="9" fill="#E4E4E7" stroke="currentColor" strokeWidth="1.5" />
          <path d="M124 42L126 24H136L138 42" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="164" cy="92" r="18" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="164" cy="92" r="7" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
          <text x="120" y="142" textAnchor="middle" fill="#6B7280" fontSize="10" fontFamily="JetBrains Mono, monospace">
            7-IN-1 ANODIZED CARE KIT
          </text>
        </svg>
      )}

      {product.svgIllustration === 'phone-stand' && (
        <svg
          viewBox="0 0 240 160"
          className="w-4/5 h-4/5 text-[#111827]"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="120" cy="118" rx="46" ry="10" fill="#E4E4E7" stroke="currentColor" strokeWidth="1.5" />
          <path d="M112 114L124 68" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="92" y="28" width="56" height="56" rx="28" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="56" r="16" stroke="#1D4ED8" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="120" cy="56" r="5" fill="#111827" />
          <text x="120" y="144" textAnchor="middle" fill="#6B7280" fontSize="10" fontFamily="JetBrains Mono, monospace">
            N52 MAGNETIC · FOLDABLE 7MM
          </text>
        </svg>
      )}

      {!product.svgIllustration && (
        <div className="flex flex-col items-center gap-2 text-center">
          <Laptop className="w-8 h-8 text-[#6B7280]" strokeWidth={1.5} />
          <span className="text-xs font-medium text-[#6B7280]">{product.name}</span>
        </div>
      )}
    </div>
  );
}
