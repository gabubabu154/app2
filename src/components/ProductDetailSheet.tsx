import { useEffect, useState } from 'react';
import { Award, Check, ShieldCheck, X } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { Product } from '../types/app';
import { ProductVisual } from './ProductVisual';

interface ProductDetailSheetProps {
  product: Product | null;
  isCompactViewport: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, variantId: string, variantName: string) => void;
}

export function ProductDetailSheet({
  product,
  isCompactViewport,
  onClose,
  onAddToCart,
}: ProductDetailSheetProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  useEffect(() => {
    if (product && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
    }
  }, [product]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const savings = product.retailPrice - product.memberPrice;

  return (
    <div
      className={`${
        isCompactViewport ? 'absolute' : 'fixed'
      } inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full bg-white border border-black/[0.08] shadow-2xl flex flex-col overflow-hidden ${
          isCompactViewport
            ? 'max-h-[88%] rounded-t-3xl'
            : 'max-h-[90vh] md:max-w-2xl rounded-t-3xl md:rounded-3xl'
        }`}
      >
        {/* Drag Handle & Close Header */}
        <div className="px-5 pt-3 pb-2 flex items-center justify-between border-b border-black/[0.06] shrink-0">
          <div className="w-10" />
          <div className="w-10 h-1.5 bg-black/15 rounded-full md:hidden" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-mono text-[#6B7280]">{product.sku}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết sản phẩm"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-5 space-y-5">
          <ProductVisual product={product} className="aspect-[4/3] w-full rounded-2xl" />

          <div className="space-y-2">
            <div className="text-xs text-[#6B7280] flex flex-wrap items-center gap-1.5">
              <span>{product.material}</span>
              <span aria-hidden="true">·</span>
              <span>Bảo hành {product.warrantyMonths} tháng</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#B45309] font-semibold">+{product.pointsEarned} điểm</span>
            </div>

            <h2 className="font-display font-bold text-xl md:text-2xl text-[#111827]">
              {product.name}
            </h2>
            <p className="text-sm text-[#6B7280] leading-relaxed">{product.subtitle}</p>

            <div className="pt-1 flex items-baseline gap-3">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#111827]">
                {formatVND(product.memberPrice)}
              </span>
              <span className="font-mono tabular-nums text-sm text-[#6B7280] line-through">
                {formatVND(product.retailPrice)}
              </span>
              <span className="text-xs font-semibold text-[#15803D]">
                Tiết kiệm {formatVND(savings)}
              </span>
            </div>
          </div>

          {/* Variant Selector */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#111827]">
              Phiên bản hoàn thiện:{' '}
              <span className="font-normal text-[#6B7280]">{activeVariant.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-all ${
                      selected
                        ? 'border-[#111827] bg-[#F8F8F6] text-[#111827] font-semibold'
                        : 'border-black/[0.08] bg-white text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: variant.hex }}
                    />
                    <span>{variant.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Combo Included Items */}
          {product.comboItems && product.comboItems.length > 0 && (
            <div className="bg-[#F8F8F6] rounded-2xl p-4 space-y-2 border border-black/[0.05]">
              <div className="text-xs font-semibold text-[#111827]">Thành phần trong Combo</div>
              {product.comboItems.map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs text-[#111827]">
                  <Check className="w-3.5 h-3.5 text-[#1D4ED8] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          )}

          {/* Specs */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#111827]">Thông số & Quyền lợi</div>
            <ul className="space-y-1.5">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2 text-xs text-[#6B7280]">
                  <Check className="w-3.5 h-3.5 text-[#111827] mt-0.5 shrink-0" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-4 pt-1 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#111827]" />
              1 đổi 1 tận nơi {product.warrantyMonths} tháng
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#B45309]" />
              Đổi trả miễn phí 7 ngày
            </span>
          </div>
        </div>

        {/* Sticky Bottom Buy Bar */}
        <div className="p-4 border-t border-black/[0.08] bg-white shrink-0">
          <button
            type="button"
            onClick={() => {
              onAddToCart(product, activeVariant.id, activeVariant.name);
              onClose();
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold flex items-center justify-between gap-2 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
          >
            <span>Thêm vào giỏ hàng</span>
            <span className="font-mono tabular-nums">{formatVND(product.memberPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
