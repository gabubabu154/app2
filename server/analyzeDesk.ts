import { GoogleGenAI, Type } from '@google/genai';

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

const VALID_PRODUCT_IDS = new Set([
  'combo-minimalist',
  'combo-dev-pro',
  'prostand-x1',
  'screenbar-aura',
  'deskmat-elite-xl',
  'walnut-wrist-rest',
  'cnc-cleaning-kit',
  'magstand-mini',
]);

const CATALOG_PROMPT_CONTEXT = `
Danh mục sản phẩm chính hãng của Nhà Phụ Kiện (nhaphukien.com):
1. combo-minimalist: Combo Minimalist Setup (ProStand X1 + ScreenBar Aura + DeskMat Elite XL) - Giảm 15%, phù hợp bàn cần nâng cấp toàn diện cả cổ vai gáy, ánh sáng và mặt bàn.
2. combo-dev-pro: Combo Lập Trình Viên Pro (ProStand X1 + ScreenBar Aura + Walnut Wrist Rest 75% + Bộ vệ sinh CNC 7-trong-1) - Giảm 15%, phù hợp góc có bàn phím cơ hoặc làm việc cường độ cao.
3. prostand-x1: ProStand X1 - Giá đỡ Laptop nhôm nguyên khối CNC xoay 360°, nâng cao màn hình laptop bảo vệ đốt sống cổ và tản nhiệt.
4. screenbar-aura: ScreenBar Aura - Đèn treo màn hình chống chói bảo vệ mắt (2700K-6500K), giải quyết góc làm việc thiếu sáng hoặc tương phản gắt ban đêm.
5. deskmat-elite-xl: DeskMat Elite XL - Thảm da Vegan chống thấm siêu rộng 90x40cm, bảo vệ mặt bàn, gom gọn không gian phím chuột.
6. walnut-wrist-rest: Walnut Wrist Rest 75% - Đệm kê tay bàn phím cơ gỗ Óc Chó bo cạnh 8°, chống mỏi cổ tay.
7. cnc-cleaning-kit: Bộ vệ sinh thiết bị CNC 7-trong-1 - Làm sạch bàn phím, màn hình, tai nghe.
8. magstand-mini: MagStand Mini CNC - Giá đỡ điện thoại từ tính để bàn gấp gọn, giúp bàn gọn gàng hơn.
`;

export class ApiServiceError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function analyzeDeskImage(
  imageBase64: string,
  mimeType: string
): Promise<DeskAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ApiServiceError(
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
      500
    );
  }

  const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowedMimes.has(mimeType)) {
    throw new ApiServiceError('Định dạng ảnh chưa hỗ trợ. Vui lòng chọn ảnh JPG, PNG hoặc WebP.', 400);
  }

  if (!imageBase64 || imageBase64.length < 100) {
    throw new ApiServiceError('Dữ liệu ảnh không hợp lệ hoặc bị trống.', 400);
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const promptText = `Bạn là chuyên gia công thái học và thiết kế góc làm việc tối giản cao cấp của Nhà Phụ Kiện (nhaphukien.com).
Hãy quan sát kỹ bức ảnh góc làm việc này (bàn, laptop/màn hình, đèn, thảm lót, dây cáp, bàn phím, điện thoại) và trả về kết quả đánh giá trung thực bằng tiếng Việt tự nhiên, sắc sảo.

${CATALOG_PROMPT_CONTEXT}

Yêu cầu:
- Chấm điểm thực tế 0-100 dựa trên ảnh (không chấm khống 95-100 nếu ảnh thiếu giá đỡ laptop, thiếu đèn bàn hoặc lộn xộn).
- Chỉ ra 2 đến 4 lỗi hoặc điểm chưa tối ưu cụ thể nhìn thấy được trong ảnh (ví dụ: laptop đặt phẳng thấp hơn tầm mắt, thiếu đèn chiếu sáng vùng bàn phím, không có thảm lót bảo vệ mặt bàn, điện thoại đặt ngang lộn xộn...).
- Đề xuất 1 combo chủ lực ("combo-minimalist" hoặc "combo-dev-pro") và 2-3 ID sản phẩm cụ thể từ danh sách trên thực sự giải quyết các lỗi vừa phát hiện.
- Gợi ý màu sắc phụ kiện (Bạc Titan / Xám Không Gian / Đen Nhám / Xám Đá) phù hợp với chất liệu và màu bàn trong ảnh.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          {
            text: promptText,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: 'Điểm tổng thể góc làm việc từ 0 đến 100' },
            ergonomicsScore: { type: Type.INTEGER, description: 'Điểm công thái học cổ vai gáy & cổ tay 0-100' },
            lightingScore: { type: Type.INTEGER, description: 'Điểm ánh sáng & chống chói mắt 0-100' },
            aestheticsScore: { type: Type.INTEGER, description: 'Điểm thẩm mỹ, gọn gàng & đồng bộ bề mặt 0-100' },
            workspaceStyle: { type: Type.STRING, description: 'Mô tả ngắn phong cách góc làm việc hiện tại' },
            summary: { type: Type.STRING, description: 'Nhận xét tổng quan 2 câu ngắn gọn bằng tiếng Việt' },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING, description: 'Khu vực vấn đề, vd: Tư thế màn hình, Ánh sáng, Mặt bàn' },
                  severity: { type: Type.STRING, description: 'Một trong 3 giá trị: Cao, Trung bình, Nhẹ' },
                  detail: { type: Type.STRING, description: 'Mô tả vấn đề quan sát thấy trong ảnh' },
                  impact: { type: Type.STRING, description: 'Tác động sức khỏe hoặc hiệu suất làm việc' },
                },
                required: ['area', 'severity', 'detail', 'impact'],
              },
            },
            recommendedComboId: {
              type: Type.STRING,
              description: 'Chọn combo-minimalist hoặc combo-dev-pro',
            },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Danh sách 2 đến 3 ID sản phẩm phù hợp nhất từ catalog',
            },
            recommendedReason: {
              type: Type.STRING,
              description: 'Giải thích vì sao bộ sản phẩm này giải quyết đúng lỗi trong ảnh',
            },
            recommendedColorNote: {
              type: Type.STRING,
              description: 'Gợi ý phối màu nhôm CNC & thảm da hợp với mặt bàn trong ảnh',
            },
          },
          required: [
            'overallScore',
            'ergonomicsScore',
            'lightingScore',
            'aestheticsScore',
            'workspaceStyle',
            'summary',
            'issues',
            'recommendedComboId',
            'recommendedProductIds',
            'recommendedReason',
            'recommendedColorNote',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new ApiServiceError('AI không trả về dữ liệu phân tích. Vui lòng thử lại.', 502);
    }

    const parsed = JSON.parse(rawText) as DeskAnalysisResult;

    const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 60)));
    const safeCombo =
      parsed.recommendedComboId === 'combo-dev-pro' ? 'combo-dev-pro' : 'combo-minimalist';
    const safeProducts = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds.filter((id) => VALID_PRODUCT_IDS.has(id) && !id.startsWith('combo-'))
      : ['prostand-x1', 'screenbar-aura', 'deskmat-elite-xl'];

    const normalizedProducts =
      safeProducts.length > 0 ? safeProducts.slice(0, 3) : ['prostand-x1', 'screenbar-aura', 'deskmat-elite-xl'];

    const normalizedIssues: DeskIssue[] = Array.isArray(parsed.issues)
      ? parsed.issues.slice(0, 4).map((iss) => ({
          area: String(iss.area || 'Góc làm việc'),
          severity:
            iss.severity === 'Cao' || iss.severity === 'Trung bình' || iss.severity === 'Nhẹ'
              ? iss.severity
              : 'Trung bình',
          detail: String(iss.detail || ''),
          impact: String(iss.impact || ''),
        }))
      : [];

    return {
      overallScore: clamp(parsed.overallScore),
      ergonomicsScore: clamp(parsed.ergonomicsScore),
      lightingScore: clamp(parsed.lightingScore),
      aestheticsScore: clamp(parsed.aestheticsScore),
      workspaceStyle: String(parsed.workspaceStyle || 'Góc làm việc cá nhân'),
      summary: String(parsed.summary || ''),
      issues: normalizedIssues,
      recommendedComboId: safeCombo,
      recommendedProductIds: normalizedProducts,
      recommendedReason: String(parsed.recommendedReason || ''),
      recommendedColorNote: String(parsed.recommendedColorNote || ''),
    };
  } catch (err: unknown) {
    if (err instanceof ApiServiceError) {
      throw err;
    }
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
      throw new ApiServiceError(
        'API Key Gemini chưa hợp lệ hoặc thiếu quyền. Vui lòng kiểm tra Settings > Secrets.',
        403
      );
    }
    if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      throw new ApiServiceError(
        'Hệ thống AI đang tạm quá tải lượt gọi. Vui lòng thử lại sau ít giây.',
        429
      );
    }
    throw new ApiServiceError(`Không thể phân tích ảnh lúc này: ${msg}`, 500);
  }
}
