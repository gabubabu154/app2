export type TabId = 'explore' | 'deals' | 'ai-doctor' | 'club' | 'account';

export type ProductCategory = 'all' | 'combo' | 'stand' | 'lighting' | 'care';

export type MemberTier = 'Bạc' | 'Vàng' | 'Titan CNC';

export interface DeskIssue {
  area: string;
  severity: 'Cao' | 'Trung bình' | 'Nhẹ';
  detail: string;
  impact: string;
}

export interface DeskAnalysisResult {
  overallScore: number;
  ergonomicsScore: number;
  lightingScore: number;
  aestheticsScore: number;
  workspaceStyle: string;
  summary: string;
  issues: DeskIssue[];
  recommendedComboId: string;
  recommendedProductIds: string[];
  recommendedReason: string;
  recommendedColorNote: string;
}

export interface MemberProfile {
  fullName: string;
  phone: string;
  memberCode: string;
  myReferralCode: string;
  referralCodeUsed?: string;
  joinedAt: string;
  hasCompletedOnboarding: boolean;
}

export interface ProductVariant {
  id: string;
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  isCombo?: boolean;
  comboItems?: string[];
  retailPrice: number;
  memberPrice: number;
  warrantyMonths: number;
  material: string;
  image?: string;
  svgIllustration?: 'wrist-rest' | 'cleaning-kit' | 'phone-stand';
  variants: ProductVariant[];
  specs: string[];
  highlightNote: string;
  pointsEarned: number;
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantName: string;
  quantity: number;
}

export interface VoucherTemplate {
  id: string;
  codePrefix: string;
  title: string;
  description: string;
  discountAmount: number;
  minOrderAmount: number;
  pointsCost: number;
  isShipping?: boolean;
}

export interface OwnedVoucher {
  id: string;
  code: string;
  title: string;
  description: string;
  discountAmount: number;
  minOrderAmount: number;
  isShipping?: boolean;
  redeemedAt: string;
  used: boolean;
}

export interface PointActivity {
  id: string;
  label: string;
  date: string;
  delta: number;
}

export interface WarrantyRecord {
  serial: string;
  productName: string;
  purchaseDate: string;
  expiryDate: string;
  durationMonths: number;
  status: 'Đang bảo hành 1 đổi 1' | 'Đã kích hoạt mở rộng';
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'COD' | 'VietQR';
  items: {
    productId: string;
    name: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  shippingFee: number;
  voucherDiscount: number;
  tierDiscount: number;
  total: number;
  pointsEarned: number;
  status: 'Đã xác nhận · Đang đóng gói' | 'Đang giao hàng' | 'Đã hoàn thành';
}
