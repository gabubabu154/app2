import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/catalog';
import { MemberProfile } from '../types/app';

interface MemberOnboardingProps {
  isCompactViewport: boolean;
  onCompleteRegistration: (payload: {
    fullName: string;
    phone: string;
    referralCode?: string;
  }) => MemberProfile;
  onEnterDemoAccount: () => void;
  onFinishToApp: () => void;
}

export function MemberOnboarding({
  isCompactViewport,
  onCompleteRegistration,
  onEnterDemoAccount,
  onFinishToApp,
}: MemberOnboardingProps) {
  const [step, setStep] = useState<'welcome' | 'form' | 'success'>('welcome');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [createdProfile, setCreatedProfile] = useState<MemberProfile | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const normalizedReferral = referralCode.trim().toUpperCase();
  const hasValidReferral = normalizedReferral.length >= 4;
  const welcomePoints = hasValidReferral ? 400 : 300;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanPhone = phone.replace(/\s+/g, '');

    if (cleanName.length < 2) {
      setError('Vui lòng nhập họ và tên đầy đủ của bạn.');
      return;
    }

    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      setError('Số điện thoại chưa đúng định dạng (ví dụ: 0908123456).');
      return;
    }

    if (referralCode.trim().length > 0 && referralCode.trim().length < 4) {
      setError('Mã giới thiệu cần ít nhất 4 ký tự hoặc để trống nếu không có.');
      return;
    }

    setError('');
    const profile = onCompleteRegistration({
      fullName: cleanName,
      phone: cleanPhone,
      referralCode: hasValidReferral ? normalizedReferral : undefined,
    });
    setCreatedProfile(profile);
    setStep('success');
  };

  const handleCopyReferral = () => {
    if (!createdProfile) return;
    try {
      navigator.clipboard?.writeText(createdProfile.myReferralCode);
    } catch {
      // Ignore clipboard permission errors in headless frames
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div
      className={`min-h-full bg-[#F8F8F6] flex flex-col justify-between ${
        isCompactViewport ? 'p-4' : 'p-4 md:p-8 max-w-5xl mx-auto w-full justify-center'
      }`}
    >
      {/* STEP 1: WELCOME SCREEN */}
      {step === 'welcome' && (
        <div
          className={`w-full bg-white border border-black/[0.08] rounded-3xl overflow-hidden shadow-sm ${
            isCompactViewport ? 'flex flex-col' : 'grid grid-cols-1 lg:grid-cols-2 items-stretch'
          }`}
        >
          {/* Visual Column */}
          <div className={`relative bg-[#111827] ${isCompactViewport ? 'h-48' : 'h-60 lg:h-auto'}`}>
            <img
              src={HERO_BANNER_IMAGE}
              alt="Nhà Phụ Kiện Club Workspace"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <div className="text-[11px] font-medium text-white/80">
                nhaphukien.com · Ứng dụng Thành viên
              </div>
              <div className="font-display font-bold text-lg leading-snug mt-0.5">
                Nhà Phụ Kiện Club
              </div>
            </div>
          </div>

          {/* Content & CTA Column */}
          <div className="p-5 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#B45309]">
                  Chào mừng lần đầu mở ứng dụng
                </div>
                <h1 className="font-display font-bold text-2xl text-[#111827] mt-1 text-balance leading-tight">
                  Tạo thẻ hội viên trong 15 giây, nhận quà ngay
                </h1>
                <p className="text-xs md:text-sm text-[#6B7280] mt-2 leading-relaxed">
                  Chỉ cần Họ tên và Số điện thoại để mở thẻ thành viên Nhà Phụ Kiện và tích điểm mọi đơn setup góc làm việc.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
                    <Gift className="w-4 h-4 text-[#B45309]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#111827]">
                      Tặng ngay 300 điểm + Voucher 50.000₫
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      Áp dụng trừ trực tiếp vào đơn hàng đầu tiên trên app.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#111827]">
                      Đặc quyền Combo Setup giảm 15%
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      Giá ưu đãi riêng cho hội viên & Freeship từ 500.000₫.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#111827]" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#111827]">
                      Bảo hành điện tử 1 đổi 1 tận nơi
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      Lưu lịch sử bảo hành 12–24 tháng theo số điện thoại.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
              >
                <span>Tạo thẻ hội viên ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onEnterDemoAccount}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
              >
                Xem nhanh bằng tài khoản mẫu (Hạng Vàng · 1.250 điểm)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: REGISTRATION FORM + LIVE CARD PREVIEW */}
      {step === 'form' && (
        <div
          className={`w-full bg-white border border-black/[0.08] rounded-3xl p-5 md:p-8 shadow-sm ${
            isCompactViewport ? 'space-y-5' : 'max-w-2xl mx-auto space-y-6'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('welcome')}
              className="min-h-[44px] min-w-[44px] -ml-2 px-2 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại</span>
            </button>
            <span className="text-xs font-mono text-[#6B7280]">Bước 2 / 2 · Tạo thẻ mới</span>
          </div>

          {/* Live Updating Member Card Preview */}
          <div className="rounded-2xl bg-[#111827] text-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-white/70">Thẻ Hội Viên · Nhà Phụ Kiện</div>
                <div className="font-display font-bold text-lg mt-0.5 truncate max-w-[220px]">
                  {fullName.trim() || 'Tên của bạn'}
                </div>
                <div className="font-mono text-xs text-white/75 mt-0.5">
                  {phone.trim() || '09xx xxx xxx'}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-amber-300 font-semibold">Hạng Bạc</div>
                <div className="font-mono tabular-nums text-xl font-bold mt-0.5">
                  +{welcomePoints}
                </div>
                <div className="text-[10px] text-white/70">điểm chào mừng</div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-amber-300" />
                Kèm Voucher giảm 50.000₫
              </span>
              <span className="font-mono">NHP-NEW-VIP</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="onboard-name" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Họ và tên *
              </label>
              <input
                id="onboard-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ví dụ: Trần Minh Anh"
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-base md:text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="onboard-phone" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Số điện thoại *
              </label>
              <input
                id="onboard-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0908 123 456"
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-base md:text-sm font-mono text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="onboard-ref" className="text-xs font-semibold text-[#111827]">
                  Mã giới thiệu bạn bè (không bắt buộc)
                </label>
                {hasValidReferral && (
                  <span className="text-[11px] font-semibold text-[#15803D]">
                    +100 điểm thưởng thêm
                  </span>
                )}
              </div>
              <div className="relative">
                <UserPlus className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="onboard-ref"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="Nhập mã (ví dụ: NHP2026)"
                  className="w-full min-h-[48px] pl-10 pr-3.5 py-2.5 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-base md:text-sm font-mono uppercase text-[#111827] placeholder:text-[#6B7280] placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Reward Breakdown */}
            <div className="bg-[#F8F8F6] rounded-2xl p-3.5 border border-black/[0.05] space-y-1.5 text-xs">
              <div className="font-semibold text-[#111827]">Quà nhận ngay khi hoàn tất:</div>
              <div className="flex items-center justify-between text-[#6B7280]">
                <span>Điểm chào mừng thành viên mới</span>
                <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                  +{welcomePoints} điểm
                </span>
              </div>
              <div className="flex items-center justify-between text-[#6B7280]">
                <span>Voucher đơn đầu từ 400.000₫</span>
                <span className="font-mono tabular-nums font-semibold text-[#1D4ED8]">
                  -50.000₫
                </span>
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold hover:bg-[#1F2937] active:scale-[0.98] transition-all"
            >
              Hoàn tất & Nhận quà chào mừng
            </button>
          </form>
        </div>
      )}

      {/* STEP 3: WELCOME SUCCESS & REFERRAL SHARE */}
      {step === 'success' && createdProfile && (
        <div
          className={`w-full bg-white border border-black/[0.08] rounded-3xl p-6 md:p-8 shadow-sm space-y-6 ${
            isCompactViewport ? '' : 'max-w-lg mx-auto'
          }`}
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-mono font-semibold text-[#15803D]">
                Kích hoạt thành công · {createdProfile.memberCode}
              </div>
              <h2 className="font-display font-bold text-2xl text-[#111827] mt-1">
                Chào mừng {createdProfile.fullName}!
              </h2>
              <p className="text-xs md:text-sm text-[#6B7280] mt-1 leading-relaxed">
                Tài khoản hội viên của bạn đã sẵn sàng với{' '}
                <strong className="text-[#B45309] font-mono">+{welcomePoints} điểm</strong> và{' '}
                <strong className="text-[#111827]">1 Voucher giảm 50.000₫</strong> trong ví.
              </p>
            </div>
          </div>

          <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-black/[0.05] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B7280] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#B45309]" />
                Mã giới thiệu riêng của bạn
              </span>
              <span className="text-[11px] text-[#6B7280]">Tặng bạn bè +100đ</span>
            </div>

            <div className="flex items-center justify-between gap-2 bg-white border border-black/[0.08] rounded-xl px-3.5 py-2.5">
              <span className="font-mono font-bold text-sm text-[#111827]">
                {createdProfile.myReferralCode}
              </span>
              <button
                type="button"
                onClick={handleCopyReferral}
                className="min-h-[36px] px-3 rounded-lg bg-[#F8F8F6] hover:bg-[#F1F0EC] text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onFinishToApp}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
          >
            <span>Vào khám phá & Dùng Voucher ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
