import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  FREESHIP_THRESHOLD,
  PRODUCTS,
  STANDARD_SHIPPING_FEE,
  formatVND,
  getMemberTier,
  getTierDiscountRate,
} from '../data/catalog';
import { CartItem, OrderRecord, OwnedVoucher, Product } from '../types/app';

interface CartDrawerProps {
  isOpen: boolean;
  isCompactViewport: boolean;
  defaultName: string;
  defaultPhone: string;
  cart: CartItem[];
  points: number;
  ownedVouchers: OwnedVoucher[];
  selectedVoucherId: string | null;
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onQuickAddProduct: (product: Product) => void;
  onSelectVoucher: (voucherId: string | null) => void;
  onCompleteOrder: (payload: {
    customerName: string;
    phone: string;
    address: string;
    paymentMethod: 'COD' | 'VietQR';
    subtotal: number;
    shippingFee: number;
    voucherDiscount: number;
    tierDiscount: number;
    total: number;
    pointsEarned: number;
  }) => OrderRecord;
}

export function CartDrawer({
  isOpen,
  isCompactViewport,
  defaultName,
  defaultPhone,
  cart,
  points,
  ownedVouchers,
  selectedVoucherId,
  onClose,
  onUpdateQty,
  onQuickAddProduct,
  onSelectVoucher,
  onCompleteOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [address, setAddress] = useState('142 Nguyễn Đình Chiểu, Quận 3, TP.HCM');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VietQR'>('VietQR');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [formError, setFormError] = useState('');

  React.useEffect(() => {
    setCustomerName(defaultName);
    setPhone(defaultPhone);
  }, [defaultName, defaultPhone]);

  const tier = getMemberTier(points);
  const tierRate = getTierDiscountRate(tier);

  const enrichedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is CartItem & { product: Product } => x !== null);
  }, [cart]);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.memberPrice * item.quantity,
    0
  );

  const tierDiscount = Math.round(subtotal * tierRate);
  const unusedVouchers = ownedVouchers.filter((v) => !v.used);
  const activeVoucher = unusedVouchers.find((v) => v.id === selectedVoucherId) ?? null;
  const voucherValid = activeVoucher ? subtotal >= activeVoucher.minOrderAmount : false;

  const baseShippingFee =
    subtotal === 0 || tier === 'Titan CNC' || subtotal >= FREESHIP_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  let voucherDiscount = 0;
  let shippingFee = baseShippingFee;
  if (activeVoucher && voucherValid) {
    if (activeVoucher.isShipping) {
      shippingFee = 0;
      voucherDiscount = baseShippingFee;
    } else {
      voucherDiscount = Math.min(activeVoucher.discountAmount, subtotal - tierDiscount);
    }
  }

  const total = Math.max(
    0,
    subtotal - tierDiscount - (activeVoucher?.isShipping ? 0 : voucherDiscount) + shippingFee
  );
  const pointsToEarn = Math.max(1, Math.round(total / 1000));

  const missingForFreeship = Math.max(0, FREESHIP_THRESHOLD - subtotal);
  const freeshipProgress = Math.min(100, Math.round((subtotal / FREESHIP_THRESHOLD) * 100));

  const upsellProducts = useMemo(() => {
    const inCartIds = new Set(cart.map((c) => c.productId));
    return PRODUCTS.filter(
      (p) =>
        !inCartIds.has(p.id) &&
        (p.id === 'cnc-cleaning-kit' || p.id === 'walnut-wrist-rest' || p.id === 'deskmat-elite-xl')
    ).slice(0, 2);
  }, [cart]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (step === 'receipt') {
      setStep('cart');
      setLastOrder(null);
    }
    onClose();
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.');
      return;
    }
    setFormError('');
    const record = onCompleteOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      subtotal,
      shippingFee,
      voucherDiscount,
      tierDiscount,
      total,
      pointsEarned: pointsToEarn,
    });
    setLastOrder(record);
    setStep('receipt');
  };

  return (
    <div
      className={`${
        isCompactViewport ? 'absolute' : 'fixed'
      } inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng và thanh toán"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`h-full bg-white flex flex-col shadow-2xl border-l border-black/[0.08] ${
          isCompactViewport ? 'w-full' : 'w-full max-w-md'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-black/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Quay lại giỏ hàng"
                className="min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center rounded-xl text-[#111827] hover:bg-[#F8F8F6]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display font-bold text-base text-[#111827]">
              {step === 'cart' && `Giỏ hàng (${enrichedItems.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Xác nhận đặt hàng'}
              {step === 'receipt' && 'Đặt hàng thành công'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng giỏ hàng"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#6B7280] hover:text-[#111827] hover:bg-[#F8F8F6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Cart View */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Freeship Progress Tracker */}
              <div className="bg-[#F8F8F6] rounded-2xl p-3.5 border border-black/[0.05] space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#111827]">
                  <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                  {tier === 'Titan CNC' ? (
                    <span>Đặc quyền Titan CNC: Miễn phí vận chuyển mọi đơn</span>
                  ) : missingForFreeship === 0 && subtotal > 0 ? (
                    <span>Đã đạt mốc miễn phí vận chuyển toàn quốc</span>
                  ) : (
                    <span>
                      Thêm{' '}
                      <strong className="font-mono tabular-nums">
                        {formatVND(missingForFreeship)}
                      </strong>{' '}
                      để được Freeship
                    </span>
                  )}
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                    style={{ width: `${tier === 'Titan CNC' ? 100 : freeshipProgress}%` }}
                  />
                </div>
              </div>

              {enrichedItems.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F8F8F6] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-5 h-5 text-[#6B7280]" />
                  </div>
                  <div className="font-display font-semibold text-sm text-[#111827]">
                    Giỏ hàng của bạn đang trống
                  </div>
                  <p className="text-xs text-[#6B7280] max-w-xs mx-auto">
                    Chọn các gói Combo Setup hoặc phụ kiện CNC để hưởng giá hội viên và tích điểm đổi quà.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {enrichedItems.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-display font-semibold text-sm text-[#111827] truncate">
                          {item.product.name}
                        </div>
                        <div className="text-xs text-[#6B7280]">{item.variantName}</div>
                        <div className="font-mono tabular-nums text-xs font-semibold text-[#111827]">
                          {formatVND(item.product.memberPrice * item.quantity)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, -1)}
                          aria-label="Giảm số lượng"
                          className="min-w-[40px] min-h-[40px] rounded-xl border border-black/[0.08] flex items-center justify-center text-[#111827] hover:bg-[#F8F8F6]"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="w-3.5 h-3.5 text-[#6B7280]" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, 1)}
                          aria-label="Tăng số lượng"
                          className="min-w-[40px] min-h-[40px] rounded-xl border border-black/[0.08] flex items-center justify-center text-[#111827] hover:bg-[#F8F8F6]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Smart Revenue Upsell Block */}
              {upsellProducts.length > 0 && (
                <div className="pt-2 border-t border-black/[0.06] space-y-2.5">
                  <div className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>Gợi ý ghép nối đồng bộ góc làm việc</span>
                  </div>
                  <div className="space-y-2">
                    {upsellProducts.map((up) => (
                      <div
                        key={up.id}
                        className="p-3 rounded-xl bg-[#F8F8F6] border border-black/[0.05] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111827] truncate">
                            {up.name}
                          </div>
                          <div className="font-mono tabular-nums text-[11px] text-[#6B7280]">
                            {formatVND(up.memberPrice)} · +{up.pointsEarned} điểm
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAddProduct(up)}
                          className="min-h-[38px] px-3 rounded-lg bg-white border border-black/[0.08] text-xs font-semibold text-[#111827] hover:bg-[#111827] hover:text-white whitespace-nowrap shrink-0 transition-colors"
                        >
                          + Thêm
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Voucher Selector */}
              {enrichedItems.length > 0 && unusedVouchers.length > 0 && (
                <div className="pt-2 border-t border-black/[0.06] space-y-2">
                  <div className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Áp dụng Voucher từ ví</span>
                  </div>
                  <div className="space-y-1.5">
                    {unusedVouchers.map((v) => {
                      const eligible = subtotal >= v.minOrderAmount;
                      const selected = selectedVoucherId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={!eligible}
                          onClick={() => onSelectVoucher(selected ? null : v.id)}
                          className={`w-full min-h-[44px] p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                            selected
                              ? 'border-[#1D4ED8] bg-blue-50/60'
                              : eligible
                              ? 'border-black/[0.08] bg-white hover:bg-[#F8F8F6]'
                              : 'border-black/[0.05] bg-[#F8F8F6] opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#111827] truncate">
                              {v.title}
                            </div>
                            <div className="text-[11px] text-[#6B7280]">
                              {eligible
                                ? `Mã ${v.code}`
                                : `Chưa đạt đơn tối thiểu ${formatVND(v.minOrderAmount)}`}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#1D4ED8] shrink-0">
                            {selected ? 'Đang áp dụng' : eligible ? 'Chọn' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {enrichedItems.length > 0 && (
              <div className="p-5 border-t border-black/[0.08] bg-white space-y-3 shrink-0">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Tạm tính (giá hội viên)</span>
                    <span className="font-mono tabular-nums">{formatVND(subtotal)}</span>
                  </div>
                  {tierDiscount > 0 && (
                    <div className="flex justify-between text-[#B45309]">
                      <span>Đặc quyền Hạng {tier} ({Math.round(tierRate * 100)}%)</span>
                      <span className="font-mono tabular-nums">-{formatVND(tierDiscount)}</span>
                    </div>
                  )}
                  {voucherDiscount > 0 && (
                    <div className="flex justify-between text-[#1D4ED8]">
                      <span>Voucher thành viên</span>
                      <span className="font-mono tabular-nums">-{formatVND(voucherDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Vận chuyển</span>
                    <span className="font-mono tabular-nums">
                      {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-black/[0.06] flex justify-between items-baseline">
                    <span className="font-display font-bold text-sm text-[#111827]">Tổng thanh toán</span>
                    <span className="font-mono tabular-nums text-lg font-bold text-[#111827]">
                      {formatVND(total)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#B45309] text-right font-mono tabular-nums">
                    Nhận +{pointsToEarn} điểm thưởng sau đơn hàng
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold hover:bg-[#1F2937] active:scale-[0.98] transition-all"
                >
                  Tiến hành đặt hàng
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Verification Form */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1">
                    Họ và tên người nhận
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-xs font-mono text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1">
                    Địa chỉ giao hàng
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 bg-[#F8F8F6] border border-black/[0.08] rounded-xl text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#111827]">Phương thức thanh toán</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['VietQR', 'COD'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
                        paymentMethod === method
                          ? 'border-[#111827] bg-[#111827] text-white'
                          : 'border-black/[0.08] bg-white text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {method === 'VietQR' ? 'Chuyển khoản QR' : 'Thanh toán COD'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#F8F8F6] rounded-2xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#6B7280]">
                  <span>Số lượng sản phẩm</span>
                  <span className="font-mono tabular-nums">
                    {enrichedItems.reduce((s, i) => s + i.quantity, 0)} món
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#111827]">
                  <span>Thành tiền</span>
                  <span className="font-mono tabular-nums">{formatVND(total)}</span>
                </div>
                <div className="flex justify-between text-[#B45309]">
                  <span>Điểm thưởng nhận được</span>
                  <span className="font-mono tabular-nums font-semibold">+{pointsToEarn} điểm</span>
                </div>
              </div>

              {formError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
                  {formError}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-black/[0.08] bg-white shrink-0">
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold hover:bg-[#1F2937] active:scale-[0.98] transition-all"
              >
                Xác nhận đặt đơn ({formatVND(total)})
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmation Receipt */}
        {step === 'receipt' && lastOrder && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="font-mono text-xs font-semibold text-[#15803D]">
                  Đơn hàng #{lastOrder.id} · Đã xác nhận
                </div>
                <h3 className="font-display font-bold text-xl text-[#111827] mt-1">
                  Cảm ơn bạn đã nâng cấp góc làm việc
                </h3>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  Hệ thống đã cộng ngay{' '}
                  <strong className="text-[#B45309] font-mono">+{lastOrder.pointsEarned} điểm</strong>{' '}
                  vào thẻ thành viên của bạn.
                </p>
              </div>

              <div className="bg-[#F8F8F6] rounded-2xl p-4 space-y-2 text-xs border border-black/[0.05]">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Người nhận</span>
                  <span className="font-medium text-[#111827]">{lastOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Thanh toán</span>
                  <span className="font-medium text-[#111827]">{lastOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-black/[0.06]">
                  <span className="font-semibold text-[#111827]">Tổng cộng</span>
                  <span className="font-mono tabular-nums font-bold text-[#111827]">
                    {formatVND(lastOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#111827] text-white text-sm font-semibold hover:bg-[#1F2937] transition-colors"
            >
              Tiếp tục khám phá
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
