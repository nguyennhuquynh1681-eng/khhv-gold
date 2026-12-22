import React, { useState } from 'react';
import {
  ClipboardCheck,
  RotateCcw,
  ArrowRight,
  History,
  Send,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  BEHAVIORAL_TEST_QUESTIONS,
  BehavioralTestResult,
  PageId,
  TEST_SCALE_LABELS,
} from '../types/unichoice';
import { formatDateVN, scoreBehavioralTest } from '../utils/storage';

export const BehaviorTestPage: React.FC<{
  testResults: BehavioralTestResult[];
  onSaveResult: (result: BehavioralTestResult) => void;
  onNavigate: (page: PageId) => void;
}> = ({ testResults, onSaveResult, onNavigate }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const sortedHistory = [...testResults].sort((a, b) => b.date.localeCompare(a.date));
  const latestResult = sortedHistory[0] || null;
  const answeredCount = Object.keys(answers).length;
  const totalCount = BEHAVIORAL_TEST_QUESTIONS.length;
  const progressPct = Math.round((answeredCount / totalCount) * 100);

  const handleSelectAnswer = (qId: string, val: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalCount) {
      setError(
        `Bạn mới trả lời ${answeredCount}/${totalCount} câu. Vui lòng hoàn thành đủ 10 câu để xem đánh giá quá tải.`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const result = scoreBehavioralTest(answers);
    onSaveResult(result);
    setAnswers({});
    onNavigate('profile');
  };

  const handleReset = () => {
    setAnswers({});
    setError('');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950/90 p-5 text-white shadow-md">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
            Mục 1 · Khảo sát hành vi lựa chọn
          </div>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">Test hành vi</h2>
          <p className="mt-0.5 text-sm text-stone-300">
            Trả lời nhanh 10 câu để lưu đáp án hành vi và chuyển sang bước điền Hồ sơ cá nhân.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-orange-600 px-4 py-2 text-xs font-extrabold text-stone-950 shadow-sm hover:bg-amber-100"
        >
          Sang bước Hồ sơ
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Thanh tóm tắt gọn lần test gần nhất (nếu có) */}
      {latestResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-stone-800 tabular-nums">
            <ClipboardCheck className="h-4 w-4 text-orange-700" />
            <span>
              Lần test gần nhất ({formatDateVN(latestResult.date)}):{' '}
              <strong className="text-orange-700">{latestResult.percentage}%</strong> —{' '}
              <strong>{latestResult.levelLabel}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1 font-bold text-orange-700 hover:underline"
          >
            <History className="h-3.5 w-3.5" />
            Lịch sử ({sortedHistory.length})
            {showHistory ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}

      {showHistory && sortedHistory.length > 0 && (
        <section className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="mb-2 text-xs font-bold text-stone-700">Lịch sử làm Test hành vi</div>
          <div className="divide-y divide-stone-100">
            {sortedHistory.slice(0, 6).map((res) => (
              <div key={res.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div>
                  <span className="font-bold text-stone-900">{res.levelLabel}</span>
                  <span className="ml-2 text-stone-500 tabular-nums">
                    {formatDateVN(res.date)} · {res.rawScore}/{res.maxScore} điểm
                  </span>
                </div>
                <span className="font-extrabold text-orange-700 tabular-nums">{res.percentage}%</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bảng 10 câu hỏi tinh gọn */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <div className="sticky top-14 z-10 -mx-5 -mt-5 rounded-t-2xl border-b border-stone-100 bg-white/95 px-5 py-3.5 backdrop-blur lg:top-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <ClipboardCheck className="h-4 w-4 text-orange-700" />
              Hoàn thành 10 câu (thang 1–5)
            </span>
            <span className="text-xs font-extrabold text-orange-700 tabular-nums">
              {answeredCount}/{totalCount} câu ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <div className="space-y-3.5">
          {BEHAVIORAL_TEST_QUESTIONS.map((q, idx) => {
            const selected = answers[q.id];
            return (
              <div
                key={q.id}
                className={`rounded-xl border p-4 transition-colors ${
                  selected ? 'border-amber-200 bg-amber-50/30' : 'border-stone-200 bg-stone-50/40'
                }`}
              >
                <div className="text-[11px] font-bold text-stone-500">
                  Câu {idx + 1}/10 · {q.dimensionLabel}
                </div>
                <p className="mt-1 text-sm font-semibold leading-snug text-stone-900">{q.text}</p>

                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const active = selected === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleSelectAnswer(q.id, num)}
                        className={`min-h-[54px] rounded-lg border px-2 py-1.5 text-center transition-colors last:col-span-2 sm:last:col-span-1 ${
                          active
                            ? 'border-orange-600 bg-orange-600 font-bold text-white shadow-sm'
                            : 'border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50'
                        }`}
                      >
                        <span className="block text-sm font-extrabold tabular-nums">{num}</span>
                        <span className="mt-0.5 block text-[11px] leading-tight">
                          {TEST_SCALE_LABELS[num]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Chọn lại
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-orange-600/25 hover:from-orange-700 hover:to-amber-600"
          >
            <Send className="h-4 w-4" />
            Nộp bài test & Sang điền Hồ sơ cá nhân
          </button>
        </div>
      </form>
    </div>
  );
};
