import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AppState } from '../types/unichoice';
import { computeAnalytics } from '../utils/storage';
import {
  buildAdmissionStrategyAnalysis,
  buildAdvisorStudentContext,
} from '../utils/strategyAnalytics';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  time: string;
}

const ADVISOR_CHAT_KEY = 'antamtuyensinh_advisor_chat_v1';

const QUICK_PROMPTS: string[] = [
  'Dựa trên hồ sơ hiện tại, tôi nên chốt tối đa mấy phương thức xét tuyển để giảm áp lực?',
  'Nhìn vào điểm GPA, 4 lần thi thử và HSA/TSA của tôi, phương thức nào đang có lợi thế nhất?',
  'Tôi đang bị phân vân giữa các ngành/nguyện vọng hiện có, thầy/cô cho tôi nhận định sát nhất?',
  'Xây dựng giúp tôi kế hoạch ôn tập và chốt nguyện vọng trong 30 ngày tới để hết quá tải.',
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function loadChatHistory(accountId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(ADVISOR_CHAT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, ChatMessage[]>;
    return Array.isArray(parsed[accountId]) ? parsed[accountId] : [];
  } catch {
    return [];
  }
}

function saveChatHistory(accountId: string, messages: ChatMessage[]): void {
  try {
    const raw = localStorage.getItem(ADVISOR_CHAT_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, ChatMessage[]>) : {};
    map[accountId] = messages.slice(-40);
    localStorage.setItem(ADVISOR_CHAT_KEY, JSON.stringify(map));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt bị giới hạn
  }
}

export const VirtualAdvisorRoom: React.FC<{
  accountId: string;
  state: AppState;
  onNotify: (msg: string, isError?: boolean) => void;
}> = ({ accountId, state, onNotify }) => {
  const analytics = computeAnalytics(state);
  const ov = analytics.overloadAssessment;
  const strategy = buildAdmissionStrategyAnalysis(state);
  const ap = state.academicProfile;

  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory(accountId));
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(loadChatHistory(accountId));
    setErrorBanner(null);
  }, [accountId]);

  useEffect(() => {
    saveChatHistory(accountId, messages);
  }, [accountId, messages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, loading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setErrorBanner(null);
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: trimmed,
      time: formatTimeNow(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          studentContext: buildAdvisorStudentContext(state),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errMsg =
          data.error ||
          `Máy chủ tư vấn phản hồi mã lỗi ${response.status}. Vui lòng thử lại sau.`;
        setErrorBanner(errMsg);
        onNotify(errMsg, true);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        text: data.reply,
        time: formatTimeNow(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errMsg =
        'Không thể kết nối đến Phòng tư vấn ảo trên máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.';
      setErrorBanner(errMsg);
      onNotify(errMsg, true);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSession = () => {
    setMessages([]);
    setErrorBanner(null);
    saveChatHistory(accountId, []);
    onNotify('Đã làm mới cuộc trò chuyện tư vấn.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-4">
      {/* Thẻ tóm tắt hồ sơ kết nối tự động (không yêu cầu nhập lại) */}
      <section className="rounded-2xl border border-amber-300 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-amber-300">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-stone-900">
                Hồ sơ đã kết nối tự động với Chuyên gia AI
              </h3>
              <p className="text-xs text-stone-600">
                {state.profile.fullName} ({state.profile.grade}) · Chuyên gia đọc trực tiếp dữ liệu
                hiện tại của bạn, không cần nhập lại.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetSession}
            disabled={loading || messages.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Làm mới phiên tư vấn
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg border border-stone-200 bg-amber-50/60 px-2.5 py-1 font-bold text-stone-900 tabular-nums">
            Quá tải: {ov.score}/100 ({ov.levelLabel})
          </span>
          <span className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-semibold text-stone-800 tabular-nums">
            GPA TB: {strategy.avgGpa !== null ? `${strategy.avgGpa}/10` : 'Chưa nhập'}
          </span>
          <span className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-semibold text-stone-800 tabular-nums">
            Thi thử cao nhất: {strategy.bestMock !== null ? `${strategy.bestMock}/30` : 'Chưa nhập'}
          </span>
          {(ap.competencyScores.hsa !== null || ap.competencyScores.tsa !== null) && (
            <span className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-semibold text-stone-800 tabular-nums">
              {ap.competencyScores.hsa !== null ? `HSA ${ap.competencyScores.hsa}` : ''}
              {ap.competencyScores.hsa !== null && ap.competencyScores.tsa !== null ? ' · ' : ''}
              {ap.competencyScores.tsa !== null ? `TSA ${ap.competencyScores.tsa}` : ''}
            </span>
          )}
          {ap.certificates.ielts && (
            <span className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-semibold text-stone-800">
              IELTS {ap.certificates.ielts}
            </span>
          )}
          <span className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 font-bold text-orange-800 tabular-nums">
            Phương thức quan tâm:{' '}
            {(state.interestedMethodCodes || []).length +
              (state.customAdmissionMethods || []).length}{' '}
            PT
          </span>
        </div>
      </section>

      {/* Khung Phòng tư vấn ảo */}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-stone-200 bg-stone-900 px-5 py-3.5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-amber-300">
                Phòng tư vấn ảo · Cố vấn Tuyển sinh đầu ngành
              </div>
              <div className="text-xs text-stone-300">
                Giải đáp thắc mắc & đưa ra nhận định khách quan dựa trên hồ sơ thật của bạn
              </div>
            </div>
          </div>
        </div>

        {/* Gợi ý câu hỏi nhanh */}
        <div className="border-b border-stone-100 bg-amber-50/40 px-4 py-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-stone-600">
            <Sparkles className="h-3.5 w-3.5 text-orange-600" />
            Câu hỏi gợi ý để bắt đầu nhanh:
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(q)}
                className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-left text-xs font-semibold text-stone-800 transition-colors hover:border-orange-500 hover:bg-amber-50 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Luồng hội thoại */}
        <div className="max-h-[440px] min-h-[280px] space-y-3 overflow-y-auto bg-[#fffbf2]/60 p-4">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 text-sm leading-relaxed text-stone-700">
              <div className="font-extrabold text-stone-900">
                Chào {state.profile.fullName}, thầy/cô đã xem qua hồ sơ của em!
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Hiện tại chỉ số quá tải của em đang ở mức{' '}
                <strong className="text-orange-700">
                  {ov.score}/100 ({ov.levelLabel})
                </strong>{' '}
                với{' '}
                <strong className="text-stone-900">
                  {(state.interestedMethodCodes || []).length} phương thức xét tuyển
                </strong>{' '}
                đang quan tâm. Em hãy chọn một câu hỏi gợi ý phía trên hoặc nhập bất kỳ băn khoăn nào
                về chọn trường, chọn phương thức theo quy chế Bộ GD&ĐT hay áp lực ôn thi bên dưới
                nhé.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-stone-900 text-amber-50'
                      : 'border border-amber-200 bg-white text-stone-800'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-75">
                    <span className="font-bold">
                      {msg.role === 'user' ? state.profile.fullName : 'Chuyên gia Tư vấn AI'}
                    </span>
                    <span className="tabular-nums">{msg.time}</span>
                  </div>
                  <div className="whitespace-pre-wrap text-xs sm:text-sm">{msg.text}</div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-white px-4 py-3 text-xs font-semibold text-stone-700 shadow-xs">
                <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                Chuyên gia đang đối chiếu hồ sơ và phân tích câu trả lời...
              </div>
            </div>
          )}

          {errorBanner && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <div className="font-bold">Không thể hoàn tất lượt tư vấn</div>
                <p className="mt-0.5 leading-relaxed">{errorBanner}</p>
              </div>
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Ô nhập câu hỏi */}
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2.5 border-t border-stone-200 bg-white p-3.5"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="Nhập băn khoăn của bạn (ví dụ: Với điểm thi thử và IELTS hiện tại, tôi có nên bỏ bớt phương thức không?)..."
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 text-xs font-extrabold text-white shadow-sm hover:from-orange-700 hover:to-amber-600 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Gửi câu hỏi
          </button>
        </form>
      </section>
    </div>
  );
};
