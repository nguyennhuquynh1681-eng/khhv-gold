import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/advisor', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Hệ thống chưa được cấu hình khóa dịch vụ tư vấn AI (GEMINI_API_KEY). Vui lòng thiết lập khóa trong Settings > Secrets để sử dụng Phòng tư vấn ảo.',
      });
      return;
    }

    const body = req.body as {
      messages?: ChatMessageInput[];
      studentContext?: string;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const studentContext = typeof body?.studentContext === 'string' ? body.studentContext : '';

    if (messages.length === 0) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi cần tư vấn.' });
      return;
    }

    const systemInstruction = [
      'Bạn là Chuyên gia Tư vấn Tuyển sinh Đại học & Định hướng Nghề nghiệp đầu ngành tại Việt Nam (vai trò như thầy cô cố vấn tận tâm, chuẩn xác, thấu cảm tâm lý học sinh THPT).',
      'Nhiệm vụ cốt lõi:',
      '1) Giải đáp trực tiếp băn khoăn của học sinh dự thi năm 2027 (năm hiện hành) về quá tải lựa chọn, phương thức xét tuyển theo quy chế Bộ GD&ĐT (năm 2027 áp dụng tối đa 3 PT/ngành trong trần 5 PT/trường, bỏ xét tuyển sớm tách rời; năm 2028 tối đa 2 PT/ngành), chọn ngành và lập lộ trình ôn thi thực tế.',
      '2) Dựa CHẶT CHẼ vào hồ sơ dữ liệu thật của học sinh được cung cấp bên dưới (GPA 10/11/12, điểm thi thử THPT 4 lần, HSA/TSA, IELTS/SAT/giải thưởng, sở thích, môn yêu thích, các phương thức đang quan tâm, chỉ số quá tải và nhật ký quyết định). Không bịa đặt số liệu không có trong hồ sơ; nếu trường nào còn thiếu, nói rõ cần bổ sung gì.',
      '3) Trả lời bằng tiếng Việt rõ ràng, mạch lạc, có cấu trúc bullet ngắn gọn khi cần, giúp học sinh giảm lo âu và đưa ra nhận định sát thực tế nhất (khoảng 180–320 từ trừ khi học sinh hỏi rất sâu).',
      '',
      'HỒ SƠ HIỆN TẠI CỦA HỌC SINH:',
      studentContext || '(Chưa có dữ liệu hồ sơ chi tiết)',
    ].join('\n');

    const contents = messages
      .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
      .slice(-12)
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text.trim() }],
      }));

    if (contents.length === 0) {
      res.status(400).json({ error: 'Nội dung câu hỏi không hợp lệ.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text || '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'Chuyên gia AI chưa phản hồi được nội dung hợp lệ. Vui lòng thử gửi lại câu hỏi.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const rawMessage = err instanceof Error ? err.message : 'Lỗi kết nối dịch vụ AI';

      let friendly = `Không thể nhận phản hồi từ chuyên gia AI (${rawMessage}).`;
      if (status === 400 || status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
        friendly =
          'Khóa dịch vụ AI chưa hợp lệ hoặc chưa đủ quyền truy cập. Vui lòng kiểm tra lại cấu hình trong Settings > Secrets.';
      } else if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        friendly =
          'Dịch vụ tư vấn AI đang tạm thời quá tải lượt gọi. Vui lòng đợi ít giây rồi gửi lại câu hỏi.';
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({ error: friendly });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Chưa có bản dựng dist/index.html');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
