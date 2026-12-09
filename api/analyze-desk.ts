import { analyzeDeskImage, ApiServiceError } from '../server/analyzeDesk.ts';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const { imageBase64, mimeType } = req.body ?? {};
    const result = await analyzeDeskImage(String(imageBase64 ?? ''), String(mimeType ?? 'image/jpeg'));
    res.status(200).json(result);
  } catch (err: unknown) {
    if (err instanceof ApiServiceError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Lỗi máy chủ không xác định';
    res.status(500).json({ error: message });
  }
}
