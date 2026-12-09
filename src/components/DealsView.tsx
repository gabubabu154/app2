import { useMemo, useState } from 'react';
import { Check, Search, Sparkles, X } from 'lucide-react';
import { PRODUCTS, formatVND } from '../data/catalog';
import { Product, ProductCategory } from '../types/app';
import { ProductCard } from './ProductCard';

interface DealsViewProps {
  isCompactViewport: boolean;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'combo', label: 'Combo Setup (-15%)' },
  { id: 'stand', label: 'Giá đỡ & Kê tay' },
  { id: 'lighting', label: 'Đèn & Thảm bàn' },
  { id: 'care', label: 'Vệ sinh & Bảo vệ' },
];

export function DealsView({ isCompactViewport, onSelectProduct, onQuickAdd }: DealsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  const featuredCombo = PRODUCTS.find((p) => p.id === 'combo-minimalist')!;

  return (
    <div className="space-y-6 pb-6">
      {/* Header & Search */}
      <div className="space-y-4">
        <div>
          <div className="text-xs font-medium text-[#6B7280]">Đặc quyền giá Hội viên · Tiết kiệm tới 450.000₫</div>
          <h1 className="font-display font-bold text-2xl text-[#111827] mt-0.5">
            Săn Deal & Combo Setup
          </h1>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm ProStand X1, ScreenBar, Combo..."
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-white border border-black/[0.08] rounded-xl text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa tìm kiếm"
              className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#6B7280] hover:text-[#111827]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'bg-white border border-black/[0.08] text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Revenue-Boosting Combo Spotlight (shown when not searching and in all/combo) */}
      {!searchQuery && (selectedCategory === 'all' || selectedCategory === 'combo') && (
        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Gói nâng cấp bán chạy nhất · Giảm thẳng 15%</span>
              </div>
              <h2 className="font-display font-bold text-lg text-[#111827] mt-1">
                {featuredCombo.name}
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Mua trọn bộ tiết kiệm {formatVND(featuredCombo.retailPrice - featuredCombo.memberPrice)} và nhận ngay +{featuredCombo.pointsEarned} điểm thưởng
              </p>
            </div>

            <div className="text-right">
              <div className="font-mono tabular-nums text-lg font-bold text-[#111827]">
                {formatVND(featuredCombo.memberPrice)}
              </div>
              <div className="font-mono tabular-nums text-xs text-[#6B7280] line-through">
                Mua lẻ: {formatVND(featuredCombo.retailPrice)}
              </div>
            </div>
          </div>

          <div className="grid gap-2 pt-2 border-t border-black/[0.06]">
            {featuredCombo.comboItems?.map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs text-[#111827]">
                <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onQuickAdd(featuredCombo)}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-semibold whitespace-nowrap hover:bg-[#1F2937] active:scale-[0.98] transition-all"
            >
              Thêm trọn Combo vào giỏ
            </button>
            <button
              type="button"
              onClick={() => onSelectProduct(featuredCombo)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-[#111827] text-xs font-medium whitespace-nowrap transition-colors"
            >
              Xem thông số
            </button>
          </div>
        </section>
      )}

      {/* Filtered Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-black/[0.08] rounded-2xl p-8 text-center space-y-2">
          <div className="font-display font-semibold text-base text-[#111827]">
            Không tìm thấy sản phẩm phù hợp
          </div>
          <p className="text-xs text-[#6B7280]">
            Thử từ khóa khác hoặc chọn lại danh mục "Tất cả".
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="min-h-[44px] mt-2 px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-medium"
          >
            Hiển thị tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            isCompactViewport ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
              compact={isCompactViewport}
            />
          ))}
        </div>
      )}
    </div>
  );
}
