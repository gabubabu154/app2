import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Package, RotateCcw, ShieldCheck, UserPlus } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { MemberProfile, OrderRecord, WarrantyRecord } from '../types/app';

interface AccountViewProps {
  memberProfile: MemberProfile;
  orders: OrderRecord[];
  warranties: WarrantyRecord[];
  isCompactViewport: boolean;
  onActivateWarranty: (serial: string, productName: string) => { ok: boolean; message: string };
  onResetDemo: () => void;
  onOpenOnboarding: () => void;
}

export function AccountView({
  memberProfile,
  orders,
  warranties,
  isCompactViewport,
  onActivateWarranty,
  onResetDemo,
  onOpenOnboarding,
}: AccountViewProps) {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(orders[0]?.id ?? null);
  const [serialInput, setSerialInput] = useState('');
  const [warrantyProduct, setWarrantyProduct] = useState('ScreenBar Aura · Xám Titan');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmitWarranty = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = serialInput.trim().toUpperCase();
    if (!trimmed) {
      setFeedback({ ok: false, message: 'Vui lòng nhập mã Serial in dưới đáy hộp sản phẩm.' });
      return;
    }
    const result = onActivateWarranty(trimmed, warrantyProduct);
    setFeedback(result);
    if (result.ok) {
      setSerialInput('');
    }
  };

  return (
    <div className="space-y-6 pb-6">
      <div>
        <div className="text-xs font-medium text-[#6B7280]">
          {memberProfile.fullName} · {memberProfile.phone} · {memberProfile.memberCode}
        </div>
        <h1 className="font-display font-bold text-2xl text-[#111827] mt-0.5">
          Đơn hàng & Bảo hành điện tử
        </h1>
      </div>

      <div className={`grid gap-5 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        {/* 1. Electronic Warranty Lookup & Activation */}
        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#111827]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#111827]">
                Kích hoạt bảo hành 1 đổi 1
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Nhập mã Serial sản phẩm để kích hoạt bảo hành 12–24 tháng và nhận thưởng +100 điểm.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitWarranty} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Dòng sản phẩm
              </label>
              <select
                value={warrantyProduct}
                onChange={(e) => setWarrantyProduct(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              >
                <option value="ScreenBar Aura · Xám Titan">ScreenBar Aura · Xám Titan (18 tháng)</option>
                <option value="ProStand X1 · Bạc Titan">ProStand X1 · Bạc Titan (24 tháng)</option>
                <option value="DeskMat Elite XL · Xám Đá">DeskMat Elite XL · Xám Đá (12 tháng)</option>
                <option value="MagStand Mini CNC · Bạc Titan">MagStand Mini CNC · Bạc Titan (18 tháng)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Mã Serial (ví dụ: NHP-AU-9921)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={serialInput}
                  onChange={(e) => setSerialInput(e.target.value)}
                  placeholder="NHP-AU-9921"
                  className="flex-1 min-h-[44px] px-3 py-2 bg-white border border-black/[0.08] rounded-xl text-xs font-mono uppercase text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
                >
                  Kích hoạt
                </button>
              </div>
            </div>

            {feedback && (
              <div
                className={`text-xs p-3 rounded-xl flex items-center gap-2 ${
                  feedback.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback.message}</span>
              </div>
            )}
          </form>

          {/* Active Warranty List */}
          <div className="pt-2 border-t border-black/[0.06] space-y-2.5">
            <div className="text-xs font-semibold text-[#111827]">
              Thiết bị đã kích hoạt ({warranties.length})
            </div>
            <div className="space-y-2">
              {warranties.map((w) => (
                <div
                  key={w.serial}
                  className="p-3 rounded-xl bg-[#F8F8F6] border border-black/[0.05] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#111827] truncate">
                      {w.productName}
                    </div>
                    <div className="text-[11px] font-mono text-[#6B7280] mt-0.5">
                      {w.serial} · Hết hạn {w.expiryDate}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[#15803D] whitespace-nowrap shrink-0">
                    {w.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Order History */}
        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5 text-[#111827]" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#111827]">
                  Lịch sử đơn hàng ({orders.length})
                </h2>
                <p className="text-xs text-[#6B7280]">Chạm vào đơn hàng để xem biên lai chi tiết</p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {orders.map((order) => {
              const isOpen = expandedOrderId === order.id;
              return (
                <div key={order.id} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => setExpandedOrderId(isOpen ? null : order.id)}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#111827]">
                          #{order.id}
                        </span>
                        <span className="text-[11px] text-[#6B7280] truncate">{order.status}</span>
                      </div>
                      <div className="text-[11px] text-[#6B7280] mt-0.5">{order.createdAt}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono tabular-nums text-sm font-semibold text-[#111827]">
                        {formatVND(order.total)}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#6B7280]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-2.5 p-3.5 rounded-xl bg-[#F8F8F6] space-y-2 text-xs">
                      <div className="space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                            <span className="text-[#111827]">
                              {item.quantity}× {item.name} ({item.variantName})
                            </span>
                            <span className="font-mono tabular-nums text-[#111827]">
                              {formatVND(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-black/[0.06] flex flex-wrap justify-between gap-2 text-[11px] text-[#6B7280]">
                        <span>
                          Giao tới: {order.customerName} · {order.address} ({order.paymentMethod})
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#B45309]">
                          +{order.pointsEarned} điểm đã cộng
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Prototype Reset & New Member Onboarding Trigger */}
      <section className="bg-white border border-black/[0.08] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#111827]">Tùy chọn bản mẫu tương tác</div>
          <div className="text-xs text-[#6B7280]">
            Thử lại luồng tạo thẻ hội viên khi tải app hoặc khôi phục tài khoản mẫu Hạng Vàng.
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[#1F2937] transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Tạo hội viên mới</span>
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-black/[0.12] bg-[#F8F8F6] hover:bg-[#F1F0EC] text-xs font-medium text-[#111827] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại dữ liệu mẫu</span>
          </button>
        </div>
      </section>
    </div>
  );
}
