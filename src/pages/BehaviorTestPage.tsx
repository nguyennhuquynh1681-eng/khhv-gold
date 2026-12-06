import React, { useState } from 'react';
import {
  ClipboardCheck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  History,
  ShieldCheck,
} from 'lucide-react';
import {
  BEHAVIORAL_TEST_QUESTIONS,
  BehavioralDimensionKey,
  BehavioralTestResult,
  PageId,
  TEST_SCALE_LABELS,
} from '../types/unichoice';
import { formatDateVN, scoreBehavioralTest } from '../utils/storage';

const DIMENSION_META: { key: BehavioralDimensionKey; label: string }[] = [
  { key: 'infoLoad', label: 'Quá tải thông tin & phương thức' },
  { key: 'paralysis', label: 'Trì hoãn & tê liệt quyết định' },
  { key: 'regret', label: 'Dao động & sợ bỏ lỡ' },
  { key: 'stress', label: 'Căng thẳng & mệt mỏi tinh thần' },
];

export const BehaviorTestPage: React.FC<{
  testResults: BehavioralTestResult[];
  onSaveResult: (result: BehavioralTestResult) => void;
  onNavigate: (page: PageId) => void;
}> = ({ testResults, onSaveResult, onNavigate }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [justSubmitted, setJustSubmitted] = useState<BehavioralTestResult | null>(null);
  const [error, setError] = useState('');

  const sortedHistory = [...testResults].sort((a, b) => b.date.localeCompare(a.date));
  const displayedResult = justSubmitted || sortedHistory[0] || null;
  const answeredCount = Object.keys(answers).length;
  const totalCount = BEHAVIORAL_TEST_QUESTIONS.length;

  const handleSelectAnswer = (qId: string, val: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalCount) {
      setError(`Bạn mới trả lời ${answeredCount}/${totalCount} câu. Vui lòng hoàn thành đủ 10 câu hỏi.`);
      return;
    }
    const result = scoreBehavioralTest(answers);
    onSaveResult(result);
    setJustSubmitted(result);
  };

  const handleReset = () => {
    setAnswers({});
    setJustSubmitted(null);
    setError('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">Test hành vi</h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Đo lường mức độ choáng ngợp thông tin, trì hoãn quyết định và căng thẳng khi chọn trường/phương thức.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('behavior')}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-300 bg-white px-4 py-2 text-xs font-bold text-orange-800 hover:bg-orange-50"
        >
          Xem phân tích quá tải tổng hợp
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Bảng câu hỏi trắc nghiệm hành vi */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <ClipboardCheck className="h-4 w-4 text-orange-600" />
              Bảng tự đánh giá 10 câu (2 phút)
            </h3>
            <span className="text-xs font-bold text-orange-700 tabular-nums">
              Đã trả lời {answeredCount}/{totalCount}
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-600 transition-all duration-200"
              style={{ width: `${Math.round((answeredCount / totalCount) * 100)}%` }}
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div className="space-y-4">
            {BEHAVIORAL_TEST_QUESTIONS.map((q, idx) => {
              const selected = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-stone-200 bg-amber-50/20 p-4"
                >
                  <div className="text-xs font-semibold text-stone-500">
                    Câu {idx + 1}/10 · {q.dimensionLabel}
                  </div>
                  <p className="mt-1 text-sm font-semibold leading-snug text-stone-900">
                    {q.text}
                  </p>

                  <div className="mt-3 grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const active = selected === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleSelectAnswer(q.id, num)}
                          className={`min-h-[52px] rounded-lg border px-1.5 py-2 text-center transition-colors ${
                            active
                              ? 'border-orange-600 bg-orange-600 font-bold text-white shadow-sm'
                              : 'border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50'
                          }`}
                        >
                          <span className="block text-sm font-extrabold tabular-nums">{num}</span>
                          <span className="mt-0.5 block text-[10px] leading-tight">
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm mới lựa chọn
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/20 hover:from-orange-700 hover:to-amber-600"
            >
              <CheckCircle2 className="h-4 w-4" />
              Chấm điểm & Cập nhật nhận diện
            </button>
          </div>
        </form>

        {/* Kết quả & Lịch sử Test hành vi */}
        <div className="space-y-5">
          {displayedResult ? (
            <section
              className={`rounded-2xl border p-5 ${
                displayedResult.level === 'high' || displayedResult.level === 'moderate'
                  ? 'border-orange-400 bg-gradient-to-br from-amber-50 via-white to-orange-50'
                  : 'border-stone-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-stone-500 tabular-nums">
                    Kết quả ngày {formatDateVN(displayedResult.date)}
                  </div>
                  <h3 className="mt-0.5 text-lg font-extrabold text-stone-900">
                    {displayedResult.levelLabel}
                  </h3>
                </div>
                <div className="rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-center shadow-sm">
                  <div className="text-[11px] font-semibold text-stone-500">Mức quá tải</div>
                  <div className="text-2xl font-extrabold text-orange-700 tabular-nums">
                    {displayedResult.percentage}%
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-xl border border-stone-200 bg-white/90 p-3 text-xs leading-relaxed text-stone-700">
                {displayedResult.level === 'high' || displayedResult.level === 'moderate' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                )}
                <span>{displayedResult.summary}</span>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-bold text-stone-800">4 khía cạnh hành vi</div>
                {DIMENSION_META.map((dim) => {
                  const pct = displayedResult.dimensions[dim.key];
                  return (
                    <div key={dim.key}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-stone-700">{dim.label}</span>
                        <span className="font-bold text-stone-900 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 65
                              ? 'bg-orange-600'
                              : pct >= 40
                              ? 'bg-amber-400'
                              : 'bg-teal-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-stone-200 pt-3">
                <div className="text-xs font-bold text-stone-900">Gợi ý hỗ trợ cho bạn</div>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-stone-700">
                  {displayedResult.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed border-amber-300 bg-white p-6 text-center">
              <ClipboardCheck className="mx-auto h-8 w-8 text-orange-500" />
              <h3 className="mt-2 text-base font-bold text-stone-900">Chưa có kết quả Test</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Hoàn thành 10 câu hỏi bên cạnh để thuật toán nhận diện quá tải cập nhật điểm tâm lý thực tế của bạn.
              </p>
            </section>
          )}

          {/* Lịch sử các lần test */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-900">
              <History className="h-4 w-4 text-amber-600" />
              Lịch sử làm Test ({sortedHistory.length})
            </h3>
            {sortedHistory.length ? (
              <div className="divide-y divide-stone-100">
                {sortedHistory.slice(0, 6).map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setJustSubmitted(res)}
                    className="flex w-full items-center justify-between gap-2 py-2.5 text-left hover:bg-amber-50/40"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-900">{res.levelLabel}</div>
                      <div className="text-[11px] text-stone-500 tabular-nums">
                        {formatDateVN(res.date)} · {res.rawScore}/{res.maxScore} điểm
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-orange-700 tabular-nums">
                      {res.percentage}%
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500">Chưa có lần kiểm tra nào được lưu.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
