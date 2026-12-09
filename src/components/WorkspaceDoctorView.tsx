import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Camera,
  Check,
  Loader2,
  Plus,
  ScanLine,
  Sparkles,
  Upload,
} from 'lucide-react';
import { PRODUCTS, SAMPLE_DESK_PHOTOS, formatVND } from '../data/catalog';
import { DeskAnalysisResult, Product } from '../types/app';
import { ProductVisual } from './ProductVisual';

interface WorkspaceDoctorViewProps {
  hasUsedAiScan: boolean;
  isCompactViewport: boolean;
  lastAnalysis: DeskAnalysisResult | null;
  lastPreviewUrl: string | null;
  onBack: () => void;
  onAnalysisComplete: (result: DeskAnalysisResult, previewUrl: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

async function compressImageFileToBase64(
  blob: Blob
): Promise<{ base64: string; mimeType: string; previewDataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => reject(new Error('Ảnh không hợp lệ'));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không thể xử lý ảnh trên trình duyệt'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64 = compressedUrl.split(',')[1] ?? '';
        resolve({ base64, mimeType: 'image/jpeg', previewDataUrl: compressedUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(blob);
  });
}

export function WorkspaceDoctorView({
  hasUsedAiScan,
  isCompactViewport,
  lastAnalysis,
  lastPreviewUrl,
  onBack,
  onAnalysisComplete,
  onSelectProduct,
  onQuickAdd,
}: WorkspaceDoctorViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(lastPreviewUrl);
  const [pendingPayload, setPendingPayload] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runAnalysis = async (payload: {
    base64: string;
    mimeType: string;
    previewUrl: string;
  }) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/analyze-desk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể phân tích ảnh góc làm việc');
      }

      onAnalysisComplete(data as DeskAnalysisResult, payload.previewUrl);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Có lỗi xảy ra khi kết nối AI');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const prepared = await compressImageFileToBase64(file);
      const nextPayload = {
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        previewUrl: prepared.previewDataUrl,
      };
      setSelectedPreview(prepared.previewDataUrl);
      setPendingPayload(nextPayload);
      await runAnalysis(nextPayload);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể đọc ảnh vừa chọn');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectSample = async (sampleUrl: string) => {
    setErrorMsg(null);
    setSelectedPreview(sampleUrl);
    try {
      const res = await fetch(sampleUrl);
      if (!res.ok) throw new Error('Không tải được ảnh bàn mẫu');
      const blob = await res.blob();
      const prepared = await compressImageFileToBase64(blob);
      const nextPayload = {
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        previewUrl: sampleUrl,
      };
      setPendingPayload(nextPayload);
      await runAnalysis(nextPayload);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi xử lý ảnh mẫu');
    }
  };

  const recommendedCombo = lastAnalysis
    ? PRODUCTS.find((p) => p.id === lastAnalysis.recommendedComboId) ??
      PRODUCTS.find((p) => p.id === 'combo-minimalist')!
    : null;

  const recommendedItems = lastAnalysis
    ? lastAnalysis.recommendedProductIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Back */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[36px] -ml-2 px-2 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Khám phá</span>
          </button>
          <h1 className="font-display font-bold text-2xl text-[#111827]">
            AI Soi Góc Làm Việc
          </h1>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Chấm điểm công thái học, phát hiện lỗi ánh sáng & kê đơn Combo nâng cấp chuẩn gu.
          </p>
        </div>
      </div>

      {/* First-Scan +100 Points Incentive Banner */}
      <div className="bg-white border border-black/[0.08] rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#F8F8F6] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-[#B45309]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#111827]">
              {hasUsedAiScan
                ? 'Đã nhận thưởng +100 điểm lần đầu soi bàn'
                : 'Ưu đãi lần đầu: Tặng ngay +100 điểm vào thẻ VIP'}
            </div>
            <div className="text-[11px] text-[#6B7280]">
              {hasUsedAiScan
                ? 'Bạn có thể tải ảnh góc làm việc mới để AI kiểm tra lại bất kỳ lúc nào.'
                : 'Điểm được cộng tự động ngay khi AI hoàn tất phân tích ảnh đầu tiên.'}
            </div>
          </div>
        </div>
        <span className="font-mono tabular-nums text-xs font-semibold text-[#B45309] shrink-0">
          {hasUsedAiScan ? 'Đã nhận' : '+100 điểm'}
        </span>
      </div>

      {/* Photo Input + 3 Sample Desks */}
      <section className="bg-white border border-black/[0.08] rounded-3xl p-5 space-y-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div
          className={`grid gap-4 ${
            isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-[1.2fr_1fr]'
          }`}
        >
          {/* Preview / Upload Dropzone */}
          <div className="space-y-3">
            <div className="aspect-[4/3] w-full rounded-2xl bg-[#F8F8F6] border border-dashed border-black/15 overflow-hidden relative flex flex-col items-center justify-center">
              {selectedPreview ? (
                <>
                  <img
                    src={selectedPreview}
                    alt="Ảnh góc làm việc cần phân tích"
                    className="w-full h-full object-cover"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-white/85 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center">
                      <Loader2 className="w-7 h-7 text-[#111827] animate-spin" />
                      <div className="space-y-1">
                        <div className="font-display font-semibold text-sm text-[#111827]">
                          AI đang soi góc làm việc...
                        </div>
                        <div className="text-xs text-[#6B7280]">
                          Đang đo độ cao màn hình, ánh sáng bàn & bố cục phụ kiện
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.08] flex items-center justify-center mx-auto">
                    <ScanLine className="w-5 h-5 text-[#111827]" />
                  </div>
                  <div className="font-display font-semibold text-sm text-[#111827]">
                    Chụp hoặc tải ảnh bàn làm việc của bạn
                  </div>
                  <p className="text-xs text-[#6B7280] max-w-xs mx-auto">
                    Chụp toàn cảnh mặt bàn, laptop/màn hình để AI chẩn đoán chuẩn xác nhất.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[46px] flex-1 px-4 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1F2937] disabled:opacity-60 transition-all"
              >
                <Camera className="w-4 h-4" />
                <span>Chụp / Tải ảnh thật</span>
              </button>

              {pendingPayload && !isAnalyzing && (
                <button
                  type="button"
                  onClick={() => runAnalysis(pendingPayload)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-[#111827] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  <span>Phân tích lại</span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Quick Sample Desks */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#111827]">
              Hoặc chọn nhanh 1 ảnh bàn mẫu để test AI:
            </div>
            <div className="space-y-2.5">
              {SAMPLE_DESK_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleSelectSample(sample.image)}
                  className="w-full min-h-[64px] p-2.5 rounded-2xl border border-black/[0.08] bg-[#F8F8F6] hover:bg-[#F1F0EC] text-left flex items-center gap-3 transition-colors disabled:opacity-60"
                >
                  <img
                    src={sample.image}
                    alt={sample.title}
                    className="w-16 h-12 rounded-xl object-cover shrink-0 bg-white"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-semibold text-xs text-[#111827] truncate">
                      {sample.title}
                    </div>
                    <div className="text-[11px] text-[#6B7280] truncate">{sample.caption}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#1D4ED8] shrink-0">Soi ngay</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">Không thể hoàn tất phân tích AI</div>
              <div>{errorMsg}</div>
            </div>
          </div>
        )}
      </section>

      {/* AI Diagnostic Result & Prescription */}
      {lastAnalysis && !isAnalyzing && (
        <div className="space-y-5">
          {/* 1. Scoreboard */}
          <section className="bg-white border border-black/[0.08] rounded-3xl p-5 md:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="text-xs font-medium text-[#6B7280]">
                  Nhận diện không gian · {lastAnalysis.workspaceStyle}
                </div>
                <h2 className="font-display font-bold text-xl text-[#111827]">
                  Kết quả Chẩn đoán Góc Setup
                </h2>
                <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                  {lastAnalysis.summary}
                </p>
              </div>

              <div className="bg-[#F8F8F6] border border-black/[0.06] rounded-2xl px-4 py-3 text-center shrink-0">
                <div className="text-[11px] text-[#6B7280]">Điểm tổng thể</div>
                <div className="font-mono tabular-nums text-3xl font-bold text-[#111827]">
                  {lastAnalysis.overallScore}
                  <span className="text-sm font-medium text-[#6B7280]">/100</span>
                </div>
              </div>
            </div>

            <div className={`grid gap-3 ${isCompactViewport ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {[
                { label: 'Công thái học cổ & tay', score: lastAnalysis.ergonomicsScore },
                { label: 'Ánh sáng & chống chói', score: lastAnalysis.lightingScore },
                { label: 'Thẩm mỹ & gọn gàng', score: lastAnalysis.aestheticsScore },
              ].map((metric) => (
                <div key={metric.label} className="p-3.5 rounded-2xl bg-[#F8F8F6] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111827]">{metric.label}</span>
                    <span className="font-mono tabular-nums font-bold text-[#111827]">
                      {metric.score}/100
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#111827] transition-all duration-300"
                      style={{ width: `${metric.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Issues List */}
            <div className="space-y-2.5 pt-2 border-t border-black/[0.06]">
              <div className="text-xs font-semibold text-[#111827]">
                Các điểm cần khắc phục ({lastAnalysis.issues.length})
              </div>
              <div className="divide-y divide-black/[0.06]">
                {lastAnalysis.issues.map((issue, idx) => (
                  <div key={`${issue.area}-${idx}`} className="py-3 first:pt-1 last:pb-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827]">{issue.area}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          issue.severity === 'Cao'
                            ? 'text-red-700'
                            : issue.severity === 'Trung bình'
                            ? 'text-[#B45309]'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        Mức độ: {issue.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#111827] leading-relaxed">{issue.detail}</p>
                    <p className="text-[11px] text-[#6B7280]">Ảnh hưởng: {issue.impact}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. AI Recommended Combo Prescription */}
          {recommendedCombo && (
            <section className="bg-white border border-black/[0.08] rounded-3xl p-5 md:p-6 space-y-5">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Đơn nâng cấp đề xuất riêng cho góc làm việc này</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[#111827]">
                  {recommendedCombo.name}
                </h3>
                <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                  {lastAnalysis.recommendedReason}
                </p>
                <p className="text-xs font-medium text-[#1D4ED8]">
                  Phối màu khuyên dùng: {lastAnalysis.recommendedColorNote}
                </p>
              </div>

              <div
                className={`grid gap-4 items-center ${
                  isCompactViewport ? 'grid-cols-1' : 'grid-cols-[240px_1fr]'
                }`}
              >
                <ProductVisual product={recommendedCombo} className="aspect-[4/3] w-full rounded-2xl" />

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    {recommendedCombo.comboItems?.map((item) => (
                      <div key={item} className="flex items-center gap-2 text-xs text-[#111827]">
                        <Check className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-2xl font-bold text-[#111827]">
                      {formatVND(recommendedCombo.memberPrice)}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#6B7280] line-through">
                      {formatVND(recommendedCombo.retailPrice)}
                    </span>
                    <span className="text-xs font-semibold text-[#15803D]">
                      Tiết kiệm {formatVND(recommendedCombo.retailPrice - recommendedCombo.memberPrice)} (-15%)
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(recommendedCombo)}
                      className="min-h-[48px] flex-1 px-5 py-3 rounded-xl bg-[#111827] text-white text-xs font-semibold hover:bg-[#1F2937] active:scale-[0.98] transition-all whitespace-nowrap"
                    >
                      Mua trọn Combo nâng cấp (-15%)
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(recommendedCombo)}
                      className="min-h-[48px] px-4 py-3 rounded-xl bg-[#F8F8F6] hover:bg-[#F1F0EC] text-[#111827] text-xs font-semibold whitespace-nowrap"
                    >
                      Chi tiết
                    </button>
                  </div>
                </div>
              </div>

              {/* Individual Suggested Pieces */}
              {recommendedItems.length > 0 && (
                <div className="pt-4 border-t border-black/[0.06] space-y-3">
                  <div className="text-xs font-semibold text-[#111827]">
                    Hoặc chọn từng món lẻ phù hợp nhất:
                  </div>
                  <div
                    className={`grid gap-3 ${
                      isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'
                    }`}
                  >
                    {recommendedItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-[#F8F8F6] border border-black/[0.05] flex items-center justify-between gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="min-w-0 text-left flex-1"
                        >
                          <div className="font-display font-semibold text-xs text-[#111827] truncate">
                            {item.name}
                          </div>
                          <div className="font-mono tabular-nums text-xs text-[#6B7280] mt-0.5">
                            {formatVND(item.memberPrice)}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickAdd(item)}
                          aria-label={`Thêm ${item.name}`}
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-black/[0.08] flex items-center justify-center text-[#111827] hover:bg-[#111827] hover:text-white transition-colors shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
