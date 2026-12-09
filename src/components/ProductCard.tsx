import { Plus } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { Product } from '../types/app';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  compact?: boolean;
}

export function ProductCard({ product, onSelect, onQuickAdd, compact = false }: ProductCardProps) {
  const discountPercent = Math.round(
    ((product.retailPrice - product.memberPrice) / product.retailPrice) * 100
  );

  return (
    <article className="group bg-white border border-black/[0.08] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/[0.04]">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-inset"
      >
        <ProductVisual
          product={product}
          className={compact ? 'aspect-[4/3] w-full' : 'aspect-[4/3] w-full'}
        />
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left space-y-1.5 focus-visible:outline-none"
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B7280] truncate">
            <span>{product.isCombo ? 'Combo Setup' : product.material}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B45309] font-semibold">-{discountPercent}% hội viên</span>
          </div>

          <h3 className="font-display font-semibold text-[15px] leading-snug text-[#111827] line-clamp-1">
            {product.name}
          </h3>

          <p className="text-[13px] text-[#6B7280] line-clamp-2 leading-relaxed">
            {product.subtitle}
          </p>
        </button>

        <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono tabular-nums text-[15px] font-semibold text-[#111827] leading-tight">
              {formatVND(product.memberPrice)}
            </div>
            <div className="font-mono tabular-nums text-[11px] text-[#6B7280] line-through">
              {formatVND(product.retailPrice)}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(product);
            }}
            aria-label={`Thêm ${product.name} vào giỏ`}
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#111827] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[#1F2937] active:scale-[0.97] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm</span>
          </button>
        </div>
      </div>
    </article>
  );
}
