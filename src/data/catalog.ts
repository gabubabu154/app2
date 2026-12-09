import {
  MemberProfile,
  OrderRecord,
  OwnedVoucher,
  PointActivity,
  Product,
  VoucherTemplate,
  WarrantyRecord,
} from '../types/app';

export const INITIAL_MEMBER_PROFILE: MemberProfile = {
  fullName: 'Nguyễn Thành Nam',
  phone: '0908123456',
  memberCode: 'NHP-8821-VIP',
  myReferralCode: 'NAM8821',
  joinedAt: '20/11/2026',
  hasCompletedOnboarding: true,
};

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_minimalist_workspace_1796802976234.jpg';

export const SAMPLE_DESK_PHOTOS = [
  {
    id: 'sample-laptop',
    title: 'Góc Laptop bàn gỗ',
    caption: 'Đặt phẳng chưa có giá đỡ',
    image: '/src/assets/images/sample_desk_laptop_low_1796806170252.jpg',
  },
  {
    id: 'sample-night',
    title: 'Bàn làm việc ban đêm',
    caption: 'Thiếu đèn màn hình & thảm',
    image: '/src/assets/images/sample_desk_night_glare_1796806170212.jpg',
  },
  {
    id: 'sample-minimal',
    title: 'Góc màn hình rời',
    caption: 'Cần tối ưu công thái học',
    image: '/src/assets/images/sample_desk_minimal_upgrade_1796806170297.jpg',
  },
];

export const FREESHIP_THRESHOLD = 500000;
export const STANDARD_SHIPPING_FEE = 30000;

export const PRODUCTS: Product[] = [
  {
    id: 'combo-minimalist',
    sku: 'NHP-CMB-01',
    name: 'Combo Minimalist Setup',
    subtitle: 'ProStand X1 + ScreenBar Aura + DeskMat Elite XL',
    category: 'combo',
    isCombo: true,
    comboItems: [
      'Giá đỡ Laptop ProStand X1 (Nhôm CNC 360°)',
      'Đèn treo màn hình ScreenBar Aura',
      'Thảm trải bàn DeskMat Elite XL (90×40cm)',
    ],
    retailPrice: 2570000,
    memberPrice: 2180000,
    warrantyMonths: 24,
    material: 'Nhôm CNC 6061 & Da Vegan',
    image: '/src/assets/images/product_combo_setup_1796802980233.jpg',
    variants: [
      { id: 'silver-stone', name: 'Bạc Titan · Xám Đá', hex: '#D1D5DB' },
      { id: 'space-charcoal', name: 'Xám Không Gian · Than', hex: '#4B5563' },
    ],
    specs: [
      'Tiết kiệm 390.000₫ (15%) so với mua lẻ từng món',
      'Tặng kèm gói bảo hành 1 đổi 1 tận nơi 24 tháng',
      'Đồng bộ màu sắc và chuẩn công thái học góc nhìn 18°–25°',
    ],
    highlightNote: 'Tiết kiệm 15%',
    pointsEarned: 218,
    featured: true,
  },
  {
    id: 'prostand-x1',
    sku: 'NHP-STD-X1',
    name: 'ProStand X1',
    subtitle: 'Giá đỡ Laptop nhôm nguyên khối CNC xoay 360°',
    category: 'stand',
    retailPrice: 890000,
    memberPrice: 790000,
    warrantyMonths: 24,
    material: 'Hợp kim nhôm 6061-T6',
    image: '/src/assets/images/product_prostand_x1_1796802977160.jpg',
    variants: [
      { id: 'anodized-silver', name: 'Bạc Titan', hex: '#D4D4D8' },
      { id: 'space-grey', name: 'Xám Không Gian', hex: '#52525B' },
      { id: 'matte-black', name: 'Đen Nhám', hex: '#18181B' },
    ],
    specs: [
      'Gia công CNC nguyên khối chịu tải tới 10kg',
      'Đế xoay 360° cơ học chính xác, giảm mỏi cổ vai gáy',
      'Khe thoáng tản nhiệt mở rộng, tương thích laptop 11"–17"',
    ],
    highlightNote: 'Bán chạy nhất',
    pointsEarned: 79,
    featured: true,
  },
  {
    id: 'screenbar-aura',
    sku: 'NHP-LGT-AU',
    name: 'ScreenBar Aura',
    subtitle: 'Đèn treo màn hình quang học chống chói bảo vệ mắt',
    category: 'lighting',
    retailPrice: 1190000,
    memberPrice: 1050000,
    warrantyMonths: 18,
    material: 'Nhôm Anodized nhám',
    image: '/src/assets/images/product_screenbar_aura_1796802978126.jpg',
    variants: [
      { id: 'matte-titanium', name: 'Xám Titan', hex: '#3F3F46' },
      { id: 'obsidian', name: 'Đen Nhám', hex: '#111827' },
    ],
    specs: [
      'Thấu kính bất đối xứng không hắt sáng lên màn hình',
      'Chỉ số hoàn màu Ra > 95, điều chỉnh nhiệt màu 2700K–6500K',
      'Cảm biến chạm vô cấp trên thân đèn, cấp nguồn USB-C',
    ],
    highlightNote: 'Ưu đãi Hội viên',
    pointsEarned: 105,
    featured: true,
  },
  {
    id: 'deskmat-elite-xl',
    sku: 'NHP-MAT-XL',
    name: 'DeskMat Elite XL',
    subtitle: 'Thảm trải bàn da Vegan chống thấm siêu rộng 90×40cm',
    category: 'lighting',
    retailPrice: 490000,
    memberPrice: 420000,
    warrantyMonths: 12,
    material: 'Da Vegan & Đế nỉ chống trượt',
    image: '/src/assets/images/product_deskmat_elite_1796802977110.jpg',
    variants: [
      { id: 'pebble-stone', name: 'Xám Đá', hex: '#A8A29E' },
      { id: 'charcoal-ink', name: 'Đen Than', hex: '#27272A' },
    ],
    specs: [
      'Bề mặt mịn tối ưu cảm biến chuột quang học & laser',
      'Chống thấm nước và cà phê, lau sạch trong một lần chạm',
      'Đường chỉ bo viền chìm không cấn cổ tay khi gõ phím lâu',
    ],
    highlightNote: 'Gần mốc Freeship',
    pointsEarned: 42,
    featured: true,
  },
  {
    id: 'combo-dev-pro',
    sku: 'NHP-CMB-02',
    name: 'Combo Lập Trình Viên Pro',
    subtitle: 'ProStand X1 + ScreenBar Aura + Kê tay Walnut + Bộ vệ sinh',
    category: 'combo',
    isCombo: true,
    comboItems: [
      'ProStand X1 (Nhôm CNC xoay 360°)',
      'Đèn treo màn hình ScreenBar Aura',
      'Kê tay công thái học Walnut Rest',
      'Bộ vệ sinh thiết bị CNC 7-trong-1',
    ],
    retailPrice: 2940000,
    memberPrice: 2490000,
    warrantyMonths: 24,
    material: 'Nhôm CNC & Gỗ Óc Chó',
    image: '/src/assets/images/hero_minimalist_workspace_1796802976234.jpg',
    variants: [
      { id: 'silver-walnut', name: 'Bạc Titan · Óc Chó', hex: '#785A40' },
      { id: 'dark-walnut', name: 'Đen Nhám · Óc Chó', hex: '#292524' },
    ],
    specs: [
      'Tiết kiệm 450.000₫ (15%) khi mua trọn bộ chuyên sâu',
      'Miễn phí vận chuyển toàn quốc & tích gấp đôi điểm với hạng Vàng',
      'Hỗ trợ bảo hành 1 đổi 1 tận nơi 24 tháng cho toàn bộ phụ kiện cứng',
    ],
    highlightNote: 'Tiết kiệm 15%',
    pointsEarned: 249,
  },
  {
    id: 'walnut-wrist-rest',
    sku: 'NHP-ERG-WR',
    name: 'Walnut Wrist Rest 75%',
    subtitle: 'Đệm kê tay bàn phím cơ gỗ Óc Chó tự nhiên bo cạnh 8°',
    category: 'stand',
    retailPrice: 320000,
    memberPrice: 275000,
    warrantyMonths: 12,
    material: 'Gỗ Óc Chó Bắc Mỹ',
    svgIllustration: 'wrist-rest',
    variants: [
      { id: 'natural-walnut', name: 'Óc Chó Tự Nhiên', hex: '#6B4423' },
      { id: 'smoked-oak', name: 'Sồi Hun Khói', hex: '#3F2E21' },
    ],
    specs: [
      'Độ nghiêng công thái học 8° giữ cổ tay thẳng hàng tự nhiên',
      'Phủ dầu thực vật an toàn, không bong tróc mồ hôi tay',
      'Đế silicon 4 góc bám chắc trên mặt thảm da và gỗ',
    ],
    highlightNote: 'Ghép bàn phím 75%',
    pointsEarned: 28,
  },
  {
    id: 'cnc-cleaning-kit',
    sku: 'NHP-CAR-07',
    name: 'Bộ vệ sinh CNC 7-trong-1',
    subtitle: 'Cọ phủi bàn phím, đầu làm sạch AirPods & dung dịch màn hình',
    category: 'care',
    retailPrice: 185000,
    memberPrice: 155000,
    warrantyMonths: 12,
    material: 'Vỏ nhôm nhám & Microfiber',
    svgIllustration: 'cleaning-kit',
    variants: [
      { id: 'chalk-silver', name: 'Bạc Sáng', hex: '#E4E4E7' },
      { id: 'graphite', name: 'Than Chì', hex: '#3F3F46' },
    ],
    specs: [
      'Tích hợp kẹp gắp keycap, chổi mật độ cao và khăn sợi siêu mịn',
      'Dung dịch phủ chống tĩnh điện an toàn cho màn hình Retina/OLED',
      'Kích thước bỏ túi nhỏ gọn chuẩn EDC',
    ],
    highlightNote: 'Mua kèm Freeship',
    pointsEarned: 16,
  },
  {
    id: 'magstand-mini',
    sku: 'NHP-STD-MG',
    name: 'MagStand Mini CNC',
    subtitle: 'Giá đỡ điện thoại từ tính để bàn gấp gọn hợp kim nhôm',
    category: 'stand',
    retailPrice: 360000,
    memberPrice: 310000,
    warrantyMonths: 18,
    material: 'Nhôm CNC & Nam châm N52',
    svgIllustration: 'phone-stand',
    variants: [
      { id: 'silver', name: 'Bạc Titan', hex: '#D4D4D8' },
      { id: 'space-grey', name: 'Xám Không Gian', hex: '#52525B' },
    ],
    specs: [
      'Vòng nam châm N52 tương thích MagSafe xoay ngang/dọc mượt mà',
      'Khớp bản lề thép giữ góc nghiêng ổn định khi thao tác chạm',
      'Gấp phẳng dày chỉ 7mm dễ dàng mang theo',
    ],
    highlightNote: 'Tối ưu góc làm việc',
    pointsEarned: 31,
  },
];

export const VOUCHER_CATALOG: VoucherTemplate[] = [
  {
    id: 'v-50k',
    codePrefix: 'NHP50',
    title: 'Giảm 50.000₫ đơn phụ kiện',
    description: 'Áp dụng cho mọi sản phẩm lẻ và combo từ 400.000₫.',
    discountAmount: 50000,
    minOrderAmount: 400000,
    pointsCost: 500,
  },
  {
    id: 'v-120k',
    codePrefix: 'NHP120',
    title: 'Giảm 120.000₫ đơn Setup',
    description: 'Tối ưu cho đơn từ 900.000₫ (cộng dồn giá hội viên).',
    discountAmount: 120000,
    minOrderAmount: 900000,
    pointsCost: 1000,
  },
  {
    id: 'v-250k',
    codePrefix: 'NHP250',
    title: 'Giảm 250.000₫ Combo Pro',
    description: 'Ưu đãi đặc quyền cho đơn nâng cấp góc làm việc từ 1.800.000₫.',
    discountAmount: 250000,
    minOrderAmount: 1800000,
    pointsCost: 1800,
  },
  {
    id: 'v-ship',
    codePrefix: 'NHPSHIP',
    title: 'Miễn phí giao nhanh nội thành',
    description: 'Miễn 30.000₫ phí vận chuyển cho mọi đơn hàng.',
    discountAmount: 30000,
    minOrderAmount: 0,
    pointsCost: 300,
    isShipping: true,
  },
];

export const INITIAL_MEMBER_POINTS = 1250;

export const INITIAL_OWNED_VOUCHERS: OwnedVoucher[] = [
  {
    id: 'owned-init-1',
    code: 'NHP50-GOLD01',
    title: 'Giảm 50.000₫ đơn phụ kiện',
    description: 'Quà chào mừng Hội viên Vàng · Đơn tối thiểu 400.000₫.',
    discountAmount: 50000,
    minOrderAmount: 400000,
    redeemedAt: '05/12/2026',
    used: false,
  },
];

export const INITIAL_POINT_ACTIVITIES: PointActivity[] = [
  {
    id: 'pa-1',
    label: 'Thưởng đơn hàng #NHP-2409-8821 (ProStand X1 + DeskMat)',
    date: '02/12/2026',
    delta: 121,
  },
  {
    id: 'pa-2',
    label: 'Thưởng kích hoạt bảo hành điện tử ProStand X1',
    date: '02/12/2026',
    delta: 150,
  },
  {
    id: 'pa-3',
    label: 'Điểm tích lũy thăng hạng Vàng (Lũy kế quý 4)',
    date: '20/11/2026',
    delta: 979,
  },
];

export const INITIAL_WARRANTIES: WarrantyRecord[] = [
  {
    serial: 'NHP-X1-882190',
    productName: 'ProStand X1 · Bạc Titan',
    purchaseDate: '02/12/2026',
    expiryDate: '02/12/2028',
    durationMonths: 24,
    status: 'Đang bảo hành 1 đổi 1',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'NHP-2409-8821',
    createdAt: '02/12/2026 · 14:20',
    customerName: 'Nguyễn Thành Nam',
    phone: '0908 123 456',
    address: 'Quận 3, TP. Hồ Chí Minh',
    paymentMethod: 'VietQR',
    items: [
      {
        productId: 'prostand-x1',
        name: 'ProStand X1',
        variantName: 'Bạc Titan',
        quantity: 1,
        unitPrice: 790000,
      },
      {
        productId: 'deskmat-elite-xl',
        name: 'DeskMat Elite XL',
        variantName: 'Xám Đá',
        quantity: 1,
        unitPrice: 420000,
      },
    ],
    subtotal: 1210000,
    shippingFee: 0,
    voucherDiscount: 0,
    tierDiscount: 0,
    total: 1210000,
    pointsEarned: 121,
    status: 'Đã hoàn thành',
  },
];

export function formatVND(value: number): string {
  return new Intl.NumberFormat('vi-VN').format(value) + '₫';
}

export function getMemberTier(points: number): 'Bạc' | 'Vàng' | 'Titan CNC' {
  if (points >= 3000) return 'Titan CNC';
  if (points >= 1000) return 'Vàng';
  return 'Bạc';
}

export function getTierDiscountRate(tier: 'Bạc' | 'Vàng' | 'Titan CNC'): number {
  if (tier === 'Titan CNC') return 0.05;
  if (tier === 'Vàng') return 0.03;
  return 0;
}
