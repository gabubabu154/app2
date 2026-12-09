import { useState } from 'react';
import { ArrowUpRight, Check, CheckCircle2, Copy, Gift, History, Ticket } from 'lucide-react';
import { VOUCHER_CATALOG, formatVND, getMemberTier, getTierDiscountRate } from '../data/catalog';
import { MemberProfile, OwnedVoucher, PointActivity, VoucherTemplate } from '../types/app';

interface ClubViewProps {
  memberProfile: MemberProfile;
  points: number;
  tierPoints: number;
  ownedVouchers: OwnedVoucher[];
  pointActivities: PointActivity[];
  isCompactViewport: boolean;
  onRedeemVoucher: (template: VoucherTemplate) => void;
  onApplyVoucherToCart: (voucherId: string) => void;
}

const TIER_BENEFITS = [
  {
    name: 'Bạc',
    range: '0 – 999 điểm',
    perks: 'Hoàn 1% điểm mỗi đơn · Đổi trả 7 ngày · Freeship từ 500.000₫',
  },
  {
    name: 'Vàng',
    range: '1.000 – 2.999 điểm',
    perks: 'Giảm tự động 3% · Hoàn 1.5% điểm · Ưu tiên bảo hành 1 đổi 1',
  },
  {
    name: 'Titan CNC',
    range: '3.000+ điểm',
    perks: 'Giảm tự động 5% · Freeship mọi đơn · Đặt trước bản CNC giới hạn',
  },
];

export function ClubView({
  memberProfile,
  points,
  tierPoints,
  ownedVouchers,
  pointActivities,
  isCompactViewport,
  onRedeemVoucher,
  onApplyVoucherToCart,
}: ClubViewProps) {
  const [copiedRef, setCopiedRef] = useState(false);
  const tier = getMemberTier(tierPoints);
  const tierRate = Math.round(getTierDiscountRate(tier) * 100);
  const nextGoal = tier === 'Bạc' ? 1000 : tier === 'Vàng' ? 3000 : 3000;
  const progressPercent = Math.min(100, Math.round((tierPoints / nextGoal) * 100));
  const pointsNeeded = Math.max(0, nextGoal - tierPoints);

  const unusedVouchers = ownedVouchers.filter((v) => !v.used);

  const handleCopyCode = () => {
    try {
      navigator.clipboard?.writeText(memberProfile.myReferralCode);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 1800);
  };

  return (
    <div className="space-y-7 pb-6">
      {/* 1. Digital VIP Membership Card */}
      <section className="rounded-3xl bg-white border border-black/[0.08] p-5 md:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#6B7280]">
              Thẻ Hội Viên · Nhà Phụ Kiện Club
            </div>
            <h1 className="font-display font-bold text-2xl text-[#111827] mt-1">
              {memberProfile.fullName}
            </h1>
            <div className="text-xs text-[#6B7280] mt-1 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#B45309]">Hạng {tier}</span>
              <span aria-hidden="true">·</span>
              <span>Mã thẻ: {memberProfile.memberCode}</span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-xs text-[#6B7280]">Điểm khả dụng</div>
            <div className="font-mono tabular-nums text-3xl font-bold text-[#111827] mt-0.5">
              {new Intl.NumberFormat('vi-VN').format(points)}
              <span className="text-sm font-medium text-[#6B7280] ml-1.5">điểm</span>
            </div>
          </div>
        </div>

        {/* Tier Progress Bar */}
        <div className="bg-[#F8F8F6] rounded-2xl p-4 space-y-2.5 border border-black/[0.05]">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-medium text-[#111827]">
              {tier === 'Titan CNC'
                ? 'Đã đạt hạng cao nhất Titan CNC'
                : `Còn ${new Intl.NumberFormat('vi-VN').format(pointsNeeded)} điểm để lên hạng ${
                    tier === 'Bạc' ? 'Vàng' : 'Titan CNC'
                  }`}
            </span>
            <span className="font-mono tabular-nums text-[#6B7280]">{progressPercent}%</span>
          </div>

          <div className="h-2 rounded-full bg-black/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B45309] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="text-[11px] text-[#6B7280] flex flex-wrap items-center justify-between gap-2">
            <span>
              Quyền lợi hiện tại:{' '}
              {tierRate > 0 ? `Giảm tự động ${tierRate}% đơn hàng` : 'Hoàn 1% điểm mỗi đơn'}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="font-mono text-[#111827] font-semibold inline-flex items-center gap-1 hover:text-[#1D4ED8]"
            >
              <span>Mã mời bạn: {memberProfile.myReferralCode}</span>
              {copiedRef ? (
                <Check className="w-3 h-3 text-[#15803D]" />
              ) : (
                <Copy className="w-3 h-3 text-[#6B7280]" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Owned Active Vouchers */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-[#111827]" />
            <h2 className="font-display font-bold text-lg text-[#111827]">
              Ví Voucher của bạn ({unusedVouchers.length})
            </h2>
          </div>
        </div>

        {unusedVouchers.length === 0 ? (
          <div className="bg-white border border-black/[0.08] rounded-2xl p-5 text-xs text-[#6B7280]">
            Bạn chưa có mã giảm giá khả dụng. Hãy đổi điểm ở danh sách bên dưới để sử dụng ngay khi thanh toán.
          </div>
        ) : (
          <div className={`grid gap-3 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {unusedVouchers.map((voucher) => (
              <div
                key={voucher.id}
                className="bg-white border border-black/[0.08] rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="font-mono text-xs font-semibold text-[#1D4ED8]">{voucher.code}</div>
                  <div className="font-display font-semibold text-sm text-[#111827] truncate">
                    {voucher.title}
                  </div>
                  <div className="text-xs text-[#6B7280]">{voucher.description}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyVoucherToCart(voucher.id)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#111827] text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
                >
                  <span>Dùng ngay</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Redeem Points for Vouchers */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-[#B45309]" />
          <h2 className="font-display font-bold text-lg text-[#111827]">Đổi điểm lấy ưu đãi</h2>
        </div>

        <div className={`grid gap-3 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
          {VOUCHER_CATALOG.map((item) => {
            const canRedeem = points >= item.pointsCost;
            return (
              <div
                key={item.id}
                className="bg-white border border-black/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#B45309] font-mono tabular-nums">
                      {new Intl.NumberFormat('vi-VN').format(item.pointsCost)} điểm
                    </span>
                    <span className="text-xs text-[#6B7280] font-mono tabular-nums">
                      Trị giá {formatVND(item.discountAmount)}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-[15px] text-[#111827]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6B7280] leading-relaxed">{item.description}</p>
                </div>

                <button
                  type="button"
                  disabled={!canRedeem}
                  onClick={() => onRedeemVoucher(item)}
                  className={`min-h-[44px] w-full px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    canRedeem
                      ? 'bg-[#111827] text-white hover:bg-[#1F2937] active:scale-[0.98]'
                      : 'bg-[#F1F0EC] text-[#6B7280] cursor-not-allowed'
                  }`}
                >
                  {canRedeem
                    ? `Đổi ngay (${new Intl.NumberFormat('vi-VN').format(item.pointsCost)} điểm)`
                    : `Cần thêm ${new Intl.NumberFormat('vi-VN').format(item.pointsCost - points)} điểm`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Tier Perks Breakdown & Activity */}
      <div className={`grid gap-4 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-[#111827]">
            Quyền lợi các hạng thành viên
          </h3>
          <div className="divide-y divide-black/[0.06]">
            {TIER_BENEFITS.map((t) => {
              const isCurrent = t.name === tier;
              return (
                <div key={t.name} className="py-3 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#111827]">
                      {isCurrent && <CheckCircle2 className="w-4 h-4 text-[#B45309]" />}
                      <span>Hạng {t.name}</span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#6B7280]">{t.range}</span>
                  </div>
                  <p className="text-xs text-[#6B7280] leading-relaxed">{t.perks}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#6B7280]" />
            <h3 className="font-display font-bold text-base text-[#111827]">Lịch sử điểm thưởng</h3>
          </div>
          <div className="divide-y divide-black/[0.06] max-h-60 overflow-y-auto pr-1">
            {pointActivities.map((act) => (
              <div key={act.id} className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#111827] truncate">{act.label}</div>
                  <div className="text-[11px] text-[#6B7280]">{act.date}</div>
                </div>
                <span
                  className={`font-mono tabular-nums text-xs font-semibold shrink-0 ${
                    act.delta >= 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                  }`}
                >
                  {act.delta >= 0 ? `+${act.delta}` : act.delta} điểm
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
