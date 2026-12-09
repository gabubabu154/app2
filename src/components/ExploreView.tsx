import { ArrowRight, Award, ScanLine, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { HERO_BANNER_IMAGE, PRODUCTS, formatVND, getMemberTier, getTierDiscountRate } from '../data/catalog';
import { Product, TabId } from '../types/app';
import { ProductCard } from './ProductCard';

interface ExploreViewProps {
  points: number;
  tierPoints: number;
  hasUsedAiScan: boolean;
  isCompactViewport: boolean;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function ExploreView({
  points,
  tierPoints,
  hasUsedAiScan,
  isCompactViewport,
  onSelectProduct,
  onQuickAdd,
  onNavigateTab,
}: ExploreViewProps) {
  const tier = getMemberTier(tierPoints);
  const tierRate = Math.round(getTierDiscountRate(tier) * 100);
  const featuredProducts = PRODUCTS.filter((p) => p.featured);
  const comboLead = PRODUCTS.find((p) => p.id === 'combo-minimalist')!;

  return (
    <div className="space-y-8 pb-6">
      {/* 1. Storefront Hero */}
      <section className="relative rounded-3xl overflow-hidden bg-[#111827] border border-black/[0.08]">
        <div className={isCompactViewport ? 'h-[300px]' : 'h-[320px] md:h-[400px]'}>
          <img
            src={HERO_BANNER_IMAGE}
            alt="Góc làm việc tối giản Nhà Phụ Kiện"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 md:p-8 flex flex-col gap-3">
          <div className="text-xs font-medium text-white/80 tracking-wide">
            nhaphukien.com · Bộ sưu tập Hội viên 2026
          </div>

          <h1
            className={`font-display font-bold text-white leading-tight text-balance ${
              isCompactViewport ? 'text-2xl' : 'text-2xl md:text-4xl max-w-2xl'
            }`}
          >
            Setup góc làm việc tinh gọn. Tích điểm mỗi đơn hàng.
          </h1>

          <p
            className={`text-white/85 leading-relaxed ${
              isCompactViewport ? 'text-[13px]' : 'text-sm md:text-[15px] max-w-xl'
            }`}
          >
            Tiết kiệm 15% khi nâng cấp trọn bộ Combo Minimalist cùng ưu đãi Freeship đơn từ 500.000₫.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectProduct(comboLead)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-[#111827] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:bg-[#F8F8F6] active:scale-[0.98] transition-all"
            >
              <span>Xem Combo Tiết Kiệm 15%</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('deals')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-white text-sm font-medium inline-flex items-center whitespace-nowrap shrink-0 hover:bg-white/25 transition-colors"
            >
              Khám phá Deal Hội viên
            </button>
          </div>
        </div>
      </section>

      {/* Member Quick Summary Strip */}
      <section className="bg-white border border-black/[0.08] rounded-2xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F8F8F6] border border-black/[0.06] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-[#B45309]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[#6B7280] flex items-center gap-1.5">
              <span>Hội viên Hạng {tier}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                {new Intl.NumberFormat('vi-VN').format(points)} điểm
              </span>
            </div>
            <div className="font-display font-semibold text-[15px] text-[#111827] truncate">
              {tierRate > 0
                ? `Đang áp dụng giảm thêm ${tierRate}% trên giá hội viên`
                : 'Tích lũy 1.000 điểm để mở khóa chiết khấu Vàng'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('club')}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-[#111827] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Đổi Voucher ngay</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Prominent AI Workspace Doctor Feature CTA */}
      <section className="bg-white border border-[#1D4ED8]/20 rounded-3xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#111827] text-white flex items-center justify-center shrink-0">
            <ScanLine className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="font-semibold text-[#1D4ED8] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Soi Ảnh Bàn Làm Việc</span>
              </span>
              {!hasUsedAiScan && (
                <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                  · +100 điểm lần đầu
                </span>
              )}
            </div>
            <h2 className="font-display font-bold text-lg md:text-xl text-[#111827] leading-snug">
              Chấm điểm góc làm việc & gợi ý Combo nâng cấp bằng AI
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed max-w-xl">
              Chụp ảnh góc setup thật hoặc chọn 1 trong 3 bàn mẫu để AI phát hiện lỗi công thái học, ánh sáng và kê đơn chuẩn gu.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('ai-doctor')}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 active:scale-[0.98] transition-all"
        >
          <span>Soi góc làm việc ngay</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#6B7280]">Lựa chọn chủ lực</div>
            <h2 className="font-display font-bold text-xl md:text-2xl text-[#111827]">
              Thiết bị & Combo nổi bật
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('deals')}
            className="min-h-[44px] px-3 text-sm font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`grid gap-4 ${
            isCompactViewport ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
              compact={isCompactViewport}
            />
          ))}
        </div>
      </section>

      {/* 3. Craftsmanship & Guarantee */}
      <section className="bg-white border border-black/[0.08] rounded-2xl p-5 md:p-6">
        <div
          className={`grid gap-5 ${
            isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#111827]" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[#111827]">
                Bảo hành 1 đổi 1 tận nơi
              </h3>
              <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Từ 12 đến 24 tháng cho toàn bộ giá đỡ CNC và đèn màn hình, đổi trả miễn phí trong 7 ngày.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-[#111827]" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[#111827]">
                Freeship đơn từ {formatVND(500000)}
              </h3>
              <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Giao hàng toàn quốc đóng gói chống sốc tiêu chuẩn, kiểm tra hàng trước khi thanh toán.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-[#B45309]" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-[#111827]">
                Tích điểm nâng hạng VIP
              </h3>
              <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                Hoàn điểm trực tiếp trên từng đơn hàng để quy đổi thành mã giảm giá tiền mặt tức thì.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
