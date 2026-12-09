import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Monitor,
  ScanLine,
  ShoppingBag,
  Smartphone,
  Tag,
  TrendingUp,
  User,
  UserPlus,
} from 'lucide-react';
import {
  INITIAL_MEMBER_POINTS,
  INITIAL_MEMBER_PROFILE,
  INITIAL_ORDERS,
  INITIAL_OWNED_VOUCHERS,
  INITIAL_POINT_ACTIVITIES,
  INITIAL_WARRANTIES,
  PRODUCTS,
  formatVND,
  getMemberTier,
  getTierDiscountRate,
} from './data/catalog';
import {
  CartItem,
  DeskAnalysisResult,
  MemberProfile,
  OrderRecord,
  OwnedVoucher,
  PointActivity,
  Product,
  TabId,
  VoucherTemplate,
  WarrantyRecord,
} from './types/app';
import { ExploreView } from './components/ExploreView';
import { DealsView } from './components/DealsView';
import { ClubView } from './components/ClubView';
import { AccountView } from './components/AccountView';
import { WorkspaceDoctorView } from './components/WorkspaceDoctorView';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { CartDrawer } from './components/CartDrawer';
import { MemberOnboarding } from './components/MemberOnboarding';

const STORAGE_KEYS = {
  member: 'nhp_club_member_v1',
  cart: 'nhp_club_cart_v1',
  points: 'nhp_club_points_v1',
  tierPoints: 'nhp_club_tier_points_v1',
  vouchers: 'nhp_club_vouchers_v1',
  activities: 'nhp_club_activities_v1',
  warranties: 'nhp_club_warranties_v1',
  orders: 'nhp_club_orders_v1',
  aiScanUsed: 'nhp_club_ai_scan_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DESKTOP_NAV_ITEMS: { id: TabId; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Khám phá', icon: Compass },
  { id: 'deals', label: 'Săn Deal', icon: Tag },
  { id: 'ai-doctor', label: 'AI Soi Bàn', icon: ScanLine },
  { id: 'club', label: 'VIP Club', icon: Award },
  { id: 'account', label: 'Tài khoản', icon: User },
];

const MOBILE_BOTTOM_TABS: { id: TabId; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Khám phá', icon: Compass },
  { id: 'deals', label: 'Săn Deal', icon: Tag },
  { id: 'club', label: 'VIP Club', icon: Award },
  { id: 'account', label: 'Tài khoản', icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('explore');
  const [mobileFrameMode, setMobileFrameMode] = useState<boolean>(false);

  const [memberProfile, setMemberProfile] = useState<MemberProfile>(() =>
    readStorage<MemberProfile>(STORAGE_KEYS.member, {
      ...INITIAL_MEMBER_PROFILE,
      hasCompletedOnboarding: false,
    })
  );
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !readStorage<MemberProfile>(STORAGE_KEYS.member, {
      ...INITIAL_MEMBER_PROFILE,
      hasCompletedOnboarding: false,
    }).hasCompletedOnboarding
  );

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [
      { productId: 'prostand-x1', variantId: 'anodized-silver', variantName: 'Bạc Titan', quantity: 1 },
    ])
  );
  const [points, setPoints] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.points, INITIAL_MEMBER_POINTS)
  );
  const [tierPoints, setTierPoints] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.tierPoints, INITIAL_MEMBER_POINTS)
  );
  const [ownedVouchers, setOwnedVouchers] = useState<OwnedVoucher[]>(() =>
    readStorage<OwnedVoucher[]>(STORAGE_KEYS.vouchers, INITIAL_OWNED_VOUCHERS)
  );
  const [pointActivities, setPointActivities] = useState<PointActivity[]>(() =>
    readStorage<PointActivity[]>(STORAGE_KEYS.activities, INITIAL_POINT_ACTIVITIES)
  );
  const [warranties, setWarranties] = useState<WarrantyRecord[]>(() =>
    readStorage<WarrantyRecord[]>(STORAGE_KEYS.warranties, INITIAL_WARRANTIES)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasUsedAiScan, setHasUsedAiScan] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.aiScanUsed, false)
  );
  const [lastDeskAnalysis, setLastDeskAnalysis] = useState<DeskAnalysisResult | null>(null);
  const [lastDeskPreviewUrl, setLastDeskPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.member, JSON.stringify(memberProfile));
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
      window.localStorage.setItem(STORAGE_KEYS.points, JSON.stringify(points));
      window.localStorage.setItem(STORAGE_KEYS.tierPoints, JSON.stringify(tierPoints));
      window.localStorage.setItem(STORAGE_KEYS.vouchers, JSON.stringify(ownedVouchers));
      window.localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(pointActivities));
      window.localStorage.setItem(STORAGE_KEYS.warranties, JSON.stringify(warranties));
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
      window.localStorage.setItem(STORAGE_KEYS.aiScanUsed, JSON.stringify(hasUsedAiScan));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [
    memberProfile,
    cart,
    points,
    tierPoints,
    ownedVouchers,
    pointActivities,
    warranties,
    orders,
    hasUsedAiScan,
  ]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const p = PRODUCTS.find((prod) => prod.id === item.productId);
      return sum + (p ? p.memberPrice * item.quantity : 0);
    }, 0);
  }, [cart]);

  const memberTier = getMemberTier(tierPoints);
  const tierDiscountPct = Math.round(getTierDiscountRate(memberTier) * 100);

  const handleAddToCart = (product: Product, variantId: string, variantName: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId: product.id, variantId, variantName, quantity: 1 }];
    });
    setToastMessage(`Đã thêm ${product.name} (${variantName}) vào giỏ`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0];
    handleAddToCart(product, defaultVariant.id, defaultVariant.name);
  };

  const handleUpdateQty = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variantId === variantId) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRedeemVoucher = (template: VoucherTemplate) => {
    if (points < template.pointsCost) {
      setToastMessage('Điểm hiện tại chưa đủ để đổi ưu đãi này');
      return;
    }

    const randomCode = `${template.codePrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = '09/12/2026';

    const newVoucher: OwnedVoucher = {
      id: `v-${Date.now()}`,
      code: randomCode,
      title: template.title,
      description: template.description,
      discountAmount: template.discountAmount,
      minOrderAmount: template.minOrderAmount,
      isShipping: template.isShipping,
      redeemedAt: today,
      used: false,
    };

    setPoints((p) => p - template.pointsCost);
    setOwnedVouchers((prev) => [newVoucher, ...prev]);
    setPointActivities((prev) => [
      {
        id: `pa-${Date.now()}`,
        label: `Đổi mã ${randomCode} (${template.title})`,
        date: today,
        delta: -template.pointsCost,
      },
      ...prev,
    ]);
    setToastMessage(`Đổi thành công mã ${randomCode} vào ví Voucher`);
  };

  const handleApplyVoucherToCart = (voucherId: string) => {
    setSelectedVoucherId(voucherId);
    setIsCartOpen(true);
  };

  const handleCompleteOrder: React.ComponentProps<typeof CartDrawer>['onCompleteOrder'] = ({
    customerName,
    phone,
    address,
    paymentMethod,
    subtotal,
    shippingFee,
    voucherDiscount,
    tierDiscount,
    total,
    pointsEarned,
  }) => {
    const orderId = `NHP-${Math.floor(2500 + Math.random() * 7000)}`;
    const today = '09/12/2026 · Vừa xong';

    const itemsSnapshot = cart
      .map((item) => {
        const p = PRODUCTS.find((prod) => prod.id === item.productId);
        if (!p) return null;
        return {
          productId: p.id,
          name: p.name,
          variantName: item.variantName,
          quantity: item.quantity,
          unitPrice: p.memberPrice,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const newOrder: OrderRecord = {
      id: orderId,
      createdAt: today,
      customerName,
      phone,
      address,
      paymentMethod,
      items: itemsSnapshot,
      subtotal,
      shippingFee,
      voucherDiscount,
      tierDiscount,
      total,
      pointsEarned,
      status: 'Đã xác nhận · Đang đóng gói',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setPoints((p) => p + pointsEarned);
    setTierPoints((tp) => tp + pointsEarned);
    setPointActivities((prev) => [
      {
        id: `pa-${Date.now()}`,
        label: `Thưởng đơn hàng #${orderId}`,
        date: '09/12/2026',
        delta: pointsEarned,
      },
      ...prev,
    ]);

    if (selectedVoucherId) {
      setOwnedVouchers((prev) =>
        prev.map((v) => (v.id === selectedVoucherId ? { ...v, used: true } : v))
      );
      setSelectedVoucherId(null);
    }

    setCart([]);
    setToastMessage(`Đơn #${orderId} đã xác nhận (+${pointsEarned} điểm)`);
    return newOrder;
  };

  const handleActivateWarranty = (serial: string, productName: string) => {
    if (warranties.some((w) => w.serial.toUpperCase() === serial.toUpperCase())) {
      return { ok: false, message: `Mã Serial ${serial} đã được kích hoạt trước đó.` };
    }
    const record: WarrantyRecord = {
      serial,
      productName,
      purchaseDate: '09/12/2026',
      expiryDate: '09/06/2028',
      durationMonths: 18,
      status: 'Đã kích hoạt mở rộng',
    };
    setWarranties((prev) => [record, ...prev]);
    setPoints((p) => p + 100);
    setTierPoints((tp) => tp + 100);
    setPointActivities((prev) => [
      {
        id: `pa-${Date.now()}`,
        label: `Kích hoạt bảo hành ${serial}`,
        date: '09/12/2026',
        delta: 100,
      },
      ...prev,
    ]);
    setToastMessage(`Kích hoạt bảo hành ${serial} (+100 điểm)`);
    return {
      ok: true,
      message: `Đã kích hoạt bảo hành 1 đổi 1 cho ${serial} và cộng +100 điểm.`,
    };
  };

  const handleAiAnalysisComplete = (result: DeskAnalysisResult, previewUrl: string) => {
    setLastDeskAnalysis(result);
    setLastDeskPreviewUrl(previewUrl);
    if (!hasUsedAiScan) {
      setHasUsedAiScan(true);
      setPoints((p) => p + 100);
      setTierPoints((tp) => tp + 100);
      setPointActivities((prev) => [
        {
          id: `pa-ai-${Date.now()}`,
          label: 'Thưởng +100 điểm lần đầu AI Soi Góc Làm Việc',
          date: '09/12/2026',
          delta: 100,
        },
        ...prev,
      ]);
      setToastMessage('Đã phân tích xong (+100 điểm thưởng lần đầu)');
    } else {
      setToastMessage('Đã cập nhật kết quả phân tích góc làm việc');
    }
  };

  const handleResetDemo = () => {
    setMemberProfile(INITIAL_MEMBER_PROFILE);
    setShowOnboarding(false);
    setCart([
      { productId: 'prostand-x1', variantId: 'anodized-silver', variantName: 'Bạc Titan', quantity: 1 },
    ]);
    setPoints(INITIAL_MEMBER_POINTS);
    setTierPoints(INITIAL_MEMBER_POINTS);
    setOwnedVouchers(INITIAL_OWNED_VOUCHERS);
    setPointActivities(INITIAL_POINT_ACTIVITIES);
    setWarranties(INITIAL_WARRANTIES);
    setOrders(INITIAL_ORDERS);
    setSelectedVoucherId(null);
    setHasUsedAiScan(false);
    setLastDeskAnalysis(null);
    setLastDeskPreviewUrl(null);
    setToastMessage('Đã khôi phục dữ liệu mẫu ban đầu');
  };

  const handleCompleteRegistration = ({
    fullName,
    phone,
    referralCode,
  }: {
    fullName: string;
    phone: string;
    referralCode?: string;
  }): MemberProfile => {
    const tail = phone.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
    const slug = fullName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z]/g, '')
      .toUpperCase()
      .slice(-4) || 'VIP';

    const newProfile: MemberProfile = {
      fullName,
      phone,
      memberCode: `NHP-${tail}-VIP`,
      myReferralCode: `${slug}${tail}`,
      referralCodeUsed: referralCode,
      joinedAt: '09/12/2026',
      hasCompletedOnboarding: true,
    };

    const bonusPoints = referralCode ? 100 : 0;
    const startingPoints = 300 + bonusPoints;

    const welcomeVoucher: OwnedVoucher = {
      id: `v-welcome-${Date.now()}`,
      code: `NHP50-${tail}`,
      title: 'Giảm 50.000₫ đơn đầu tiên',
      description: 'Quà mở thẻ thành viên mới · Đơn tối thiểu 400.000₫.',
      discountAmount: 50000,
      minOrderAmount: 400000,
      redeemedAt: '09/12/2026',
      used: false,
    };

    const newActivities: PointActivity[] = [
      {
        id: `pa-welcome-${Date.now()}`,
        label: 'Quà mở thẻ hội viên mới Nhà Phụ Kiện Club',
        date: '09/12/2026',
        delta: 300,
      },
    ];

    if (referralCode) {
      newActivities.unshift({
        id: `pa-ref-${Date.now()}`,
        label: `Thưởng nhập mã giới thiệu (${referralCode})`,
        date: '09/12/2026',
        delta: 100,
      });
    }

    setMemberProfile(newProfile);
    setPoints(startingPoints);
    setTierPoints(startingPoints);
    setOwnedVouchers([welcomeVoucher]);
    setPointActivities(newActivities);
    setWarranties([]);
    setOrders([]);
    setCart([]);
    setSelectedVoucherId(welcomeVoucher.id);
    setHasUsedAiScan(false);
    setLastDeskAnalysis(null);
    setLastDeskPreviewUrl(null);
    setActiveTab('explore');
    return newProfile;
  };

  const handleEnterDemoAccount = () => {
    handleResetDemo();
    setActiveTab('explore');
  };

  const renderActiveScreen = (isCompact: boolean) => {
    switch (activeTab) {
      case 'explore':
        return (
          <ExploreView
            points={points}
            tierPoints={tierPoints}
            hasUsedAiScan={hasUsedAiScan}
            isCompactViewport={isCompact}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
            onNavigateTab={setActiveTab}
          />
        );
      case 'deals':
        return (
          <DealsView
            isCompactViewport={isCompact}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        );
      case 'ai-doctor':
        return (
          <WorkspaceDoctorView
            hasUsedAiScan={hasUsedAiScan}
            isCompactViewport={isCompact}
            lastAnalysis={lastDeskAnalysis}
            lastPreviewUrl={lastDeskPreviewUrl}
            onBack={() => setActiveTab('explore')}
            onAnalysisComplete={handleAiAnalysisComplete}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        );
      case 'club':
        return (
          <ClubView
            memberProfile={memberProfile}
            points={points}
            tierPoints={tierPoints}
            ownedVouchers={ownedVouchers}
            pointActivities={pointActivities}
            isCompactViewport={isCompact}
            onRedeemVoucher={handleRedeemVoucher}
            onApplyVoucherToCart={handleApplyVoucherToCart}
          />
        );
      case 'account':
        return (
          <AccountView
            memberProfile={memberProfile}
            orders={orders}
            warranties={warranties}
            isCompactViewport={isCompact}
            onActivateWarranty={handleActivateWarranty}
            onResetDemo={handleResetDemo}
            onOpenOnboarding={() => setShowOnboarding(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#111827] flex flex-col">
      {/* Desktop 3-Zone Top Bar Contract (hidden on small screens; compact mobile header takes over) */}
      <header className="hidden lg:block sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="font-display text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 text-left"
          >
            Nhà Phụ Kiện
          </button>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav className="flex items-center gap-6" aria-label="Điều hướng chính">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#111827] border-[#111827]'
                      : 'text-[#6B7280] border-transparent hover:text-[#111827]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:bg-[#1F2937] active:scale-[0.98] transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Giỏ hàng</span>
              <span className="font-mono tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Studio Workspace Bar (below header) to switch between Full Responsive and 390px Mobile Prototype Frame */}
      <div className="hidden lg:block border-b border-black/[0.06] bg-[#F1F0EC]/70">
        <div className="max-w-6xl mx-auto px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="text-xs text-[#6B7280]">
            Bản mẫu tương tác nhaphukien.com ·{' '}
            <span className="text-[#111827] font-medium">Hạng {memberTier}</span> ·{' '}
            <span className="font-mono tabular-nums text-[#B45309] font-semibold">
              {new Intl.NumberFormat('vi-VN').format(points)} điểm
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOnboarding((v) => !v)}
              className={`min-h-[36px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                showOnboarding
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white text-[#111827] border-black/[0.08] hover:bg-[#F8F8F6]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showOnboarding ? 'Đang xem Tạo hội viên' : 'Trang Tạo hội viên'}</span>
            </button>

            <div className="flex items-center gap-1 p-1 bg-white border border-black/[0.08] rounded-xl">
              <button
                type="button"
                onClick={() => setMobileFrameMode(false)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  !mobileFrameMode
                    ? 'bg-[#111827] text-white'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Bố cục mở rộng</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileFrameMode(true)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  mobileFrameMode
                    ? 'bg-[#111827] text-white'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Khung Mobile 390px</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {mobileFrameMode ? (
        /* Desktop Interactive Mobile Prototype Mode (390px Phone + Side-by-Side Revenue Companion) */
        <main className="hidden lg:grid max-w-6xl w-full mx-auto px-6 py-8 grid-cols-[420px_1fr] gap-10 items-start flex-1">
          {/* 390px Inner Viewport Smartphone Frame (410px outer - 20px border = 390px) */}
          <div className="relative mx-auto w-[410px] h-[790px] rounded-[44px] bg-[#F8F8F6] border-[10px] border-[#111827] shadow-2xl overflow-hidden flex flex-col">
            {showOnboarding ? (
              <div className="flex-1 overflow-y-auto no-scrollbar">
                <MemberOnboarding
                  isCompactViewport={true}
                  onCompleteRegistration={handleCompleteRegistration}
                  onEnterDemoAccount={handleEnterDemoAccount}
                  onFinishToApp={() => setShowOnboarding(false)}
                />
              </div>
            ) : (
              <>
                {/* Internal Mobile Top App Bar (52px) */}
                <div className="h-[52px] px-4 bg-white/95 backdrop-blur-md border-b border-black/[0.08] flex items-center justify-between shrink-0 z-20">
                  <span className="font-display font-bold text-sm text-[#111827] whitespace-nowrap">
                    Nhà Phụ Kiện
                  </span>
                  <span className="text-xs font-medium text-[#6B7280] truncate">
                    {DESKTOP_NAV_ITEMS.find((n) => n.id === activeTab)?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    aria-label="Mở giỏ hàng"
                    className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center relative text-[#111827]"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {cartCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#111827] text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Scrollable Mobile App Body */}
                <div className="flex-1 overflow-y-auto px-4 pt-4 pb-20 no-scrollbar">
                  {renderActiveScreen(true)}
                </div>

                {/* Internal Fixed Bottom Tab Bar (62px) */}
                <nav
                  aria-label="Thanh điều hướng di động"
                  className="h-[62px] bg-white/95 backdrop-blur-md border-t border-black/[0.08] grid grid-cols-4 items-center shrink-0 z-20"
                >
                  {MOBILE_BOTTOM_TABS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                          active ? 'text-[#111827]' : 'text-[#6B7280] hover:text-[#111827]'
                        }`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                        <span className={`text-[10px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </nav>

                {/* Internal Modals & Drawers scoped to 390px phone frame */}
                <ProductDetailSheet
                  product={selectedProduct}
                  isCompactViewport={true}
                  onClose={() => setSelectedProduct(null)}
                  onAddToCart={handleAddToCart}
                />
                <CartDrawer
                  isOpen={isCartOpen}
                  isCompactViewport={true}
                  defaultName={memberProfile.fullName}
                  defaultPhone={memberProfile.phone}
                  cart={cart}
                  points={tierPoints}
                  ownedVouchers={ownedVouchers}
                  selectedVoucherId={selectedVoucherId}
                  onClose={() => setIsCartOpen(false)}
                  onUpdateQty={handleUpdateQty}
                  onQuickAddProduct={handleQuickAdd}
                  onSelectVoucher={setSelectedVoucherId}
                  onCompleteOrder={handleCompleteOrder}
                />
              </>
            )}
          </div>

          {/* Right Companion Panel: Revenue & Conversion Drivers Summary */}
          <aside className="space-y-5 sticky top-28">
            <div className="bg-white border border-black/[0.08] rounded-3xl p-6 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-[#1D4ED8]" />
                </div>
                <div>
                  <div className="text-xs text-[#6B7280]">Kiểm thử trực tiếp trên khung 390px</div>
                  <h2 className="font-display font-bold text-lg text-[#111827]">
                    Chỉ số tăng trưởng & Hành vi giỏ hàng
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-[#F8F8F6]">
                  <div className="text-xs text-[#6B7280]">Giá trị giỏ hiện tại</div>
                  <div className="font-mono tabular-nums text-xl font-bold text-[#111827] mt-1">
                    {formatVND(cartSubtotal)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8F8F6]">
                  <div className="text-xs text-[#6B7280]">Hạng & Chiết khấu</div>
                  <div className="font-display font-bold text-xl text-[#B45309] mt-1">
                    {memberTier} {tierDiscountPct > 0 ? `(-${tierDiscountPct}%)` : ''}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#6B7280] leading-relaxed">
                <p>
                  • <strong className="text-[#111827]">Tăng AOV</strong>: Khách dễ chọn Combo
                  Minimalist (-15%) thay vì mua lẻ 1 món nhờ bảng đối chiếu giá trực tiếp.
                </p>
                <p>
                  • <strong className="text-[#111827]">Kích thích mua thêm</strong>: Thanh tiến trình
                  Freeship 500.000₫ tự động gợi ý Bộ vệ sinh 155.000₫ hoặc Đệm kê tay 275.000₫.
                </p>
                <p>
                  • <strong className="text-[#111827]">Giữ chân quay lại</strong>: Điểm thưởng sau
                  mỗi đơn quy đổi trực tiếp thành Voucher giảm tiền mặt trong lần mua kế tiếp.
                </p>
              </div>

              <div className="pt-2 border-t border-black/[0.06] flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPoints((p) => p + 500);
                    setTierPoints((tp) => tp + 500);
                    setToastMessage('Đã cộng thử +500 điểm vào thẻ thành viên');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-xs font-semibold text-[#111827] transition-colors"
                >
                  + Cộng 500 điểm test lên hạng
                </button>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-semibold hover:bg-[#1F2937] transition-colors"
                >
                  Mở Giỏ hàng trong khung Mobile
                </button>
              </div>
            </div>
          </aside>
        </main>
      ) : null}

      {/* Responsive Native View (always used on mobile/tablet < 1024px, and on desktop when Mobile Frame is off) */}
      <div className={`${mobileFrameMode ? 'lg:hidden' : ''} flex-1 flex flex-col`}>
        {showOnboarding ? (
          <main className="flex-1 flex flex-col justify-center">
            <MemberOnboarding
              isCompactViewport={false}
              onCompleteRegistration={handleCompleteRegistration}
              onEnterDemoAccount={handleEnterDemoAccount}
              onFinishToApp={() => setShowOnboarding(false)}
            />
          </main>
        ) : (
          <>
            {/* Mobile Sticky Compact Header (< 1024px) */}
            <header className="lg:hidden sticky top-0 z-30 h-[54px] px-4 bg-white/95 backdrop-blur-md border-b border-black/[0.08] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveTab('explore')}
                className="font-display font-bold text-base text-[#111827] whitespace-nowrap shrink-0"
              >
                Nhà Phụ Kiện
              </button>

              <span className="text-xs font-medium text-[#6B7280] truncate">
                {DESKTOP_NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="Mở giỏ hàng"
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center relative text-[#111827]"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111827] text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </header>

            <main className="max-w-6xl w-full mx-auto px-4 md:px-6 pt-5 pb-24 lg:pb-12 flex-1">
              {renderActiveScreen(false)}
            </main>

            {/* Mobile Fixed Bottom Thumb-Zone Tab Bar (< 1024px, 64px height) */}
            <nav
              aria-label="Điều hướng ứng dụng"
              className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-black/[0.08] grid grid-cols-4 items-center"
            >
              {MOBILE_BOTTOM_TABS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      active ? 'text-[#111827]' : 'text-[#6B7280]'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                    <span className={`text-[10px] tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Fullscreen/Modal Product Detail & Cart Drawer */}
            <ProductDetailSheet
              product={selectedProduct}
              isCompactViewport={false}
              onClose={() => setSelectedProduct(null)}
              onAddToCart={handleAddToCart}
            />

            <CartDrawer
              isOpen={isCartOpen}
              isCompactViewport={false}
              defaultName={memberProfile.fullName}
              defaultPhone={memberProfile.phone}
              cart={cart}
              points={tierPoints}
              ownedVouchers={ownedVouchers}
              selectedVoucherId={selectedVoucherId}
              onClose={() => setIsCartOpen(false)}
              onUpdateQty={handleUpdateQty}
              onQuickAddProduct={handleQuickAdd}
              onSelectVoucher={setSelectedVoucherId}
              onCompleteOrder={handleCompleteOrder}
            />
          </>
        )}
      </div>

      {/* Non-blocking Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-medium shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[90vw] truncate"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
