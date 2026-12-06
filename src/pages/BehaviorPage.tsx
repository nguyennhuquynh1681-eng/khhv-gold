import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  CheckCircle2,
  Layers,
  RefreshCw,
  Clock,
  HelpCircle,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Copy,
  LifeBuoy,
} from 'lucide-react';
import { AppState, PageId, STATUS_META } from '../types/unichoice';
import {
  buildConsultationSummaryText,
  computeAnalytics,
  formatDateVN,
  formatShortDateVN,
} from '../utils/storage';
import { FrequencyBarChart, SingleTrendChart } from '../components/Charts';

export const BehaviorPage: React.FC<{
  state: AppState;
  onUpdateOptionStartDate: (optionId: string, startDate: string) => void;
  onNavigate: (page: PageId) => void;
  onNotify: (msg: string) => void;
}> = ({ state, onUpdateOptionStartDate, onNavigate, onNotify }) => {
  const [freqTab, setFreqTab] = useState<'week' | 'month'>('week');
  const [showDetails, setShowDetails] = useState(false);

  const a = computeAnalytics(state);
  const ov = a.overloadAssessment;

  const optionTrendPoints = a.activeOptionsSeries.map((pt) => ({
    label: formatShortDateVN(pt.date),
    fullLabel: `Ngày ${formatDateVN(pt.date)}`,
    value: pt.count,
  }));

  const confusionPoints = a.sortedJournals.map((j) => ({
    label: formatShortDateVN(j.date),
    fullLabel: `${formatDateVN(j.date)} · ${j.title}`,
    value: Number(j.confusion),
  }));

  const confidencePoints = a.sortedJournals.map((j) => ({
    label: formatShortDateVN(j.date),
    fullLabel: `${formatDateVN(j.date)} · ${j.title}`,
    value: Number(j.confidence),
  }));

  const handleCopySummary = async () => {
    const text = buildConsultationSummaryText(state);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Đã sao chép phiếu tóm tắt để gửi thầy cô hoặc gia đình.');
    } catch {
      onNotify('Không thể sao chép tự động. Bạn có thể xem chi tiết trong Báo cáo nghiên cứu.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Nhận diện quá tải lựa chọn
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Thuật toán chấm điểm đa yếu tố nhằm phát hiện sớm quá tải và đề xuất hướng hỗ trợ kịp thời.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-800 hover:bg-amber-50"
        >
          <Copy className="h-3.5 w-3.5 text-orange-600" />
          Sao chép phiếu nhờ hỗ trợ
        </button>
      </div>

      {/* Kết quả thuật toán nhận diện quá tải */}
      <section
        className={`rounded-2xl border-2 p-5 ${
          ov.needsSupport
            ? 'border-orange-500 bg-gradient-to-br from-orange-50 via-white to-amber-50'
            : 'border-amber-300 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-extrabold text-orange-700">
              {ov.needsSupport ? (
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-teal-700" />
              )}
              KẾT QUẢ THUẬT TOÁN NHẬN DIỆN QUÁ TẢI
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-stone-900">{ov.levelLabel}</h3>
            <p className="mt-1 text-sm font-semibold text-stone-800">{ov.headline}</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">{ov.explanation}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-amber-300 bg-white px-5 py-3 text-center shadow-sm">
              <div className="text-[11px] font-bold text-stone-500">Điểm quá tải</div>
              <div
                className={`text-3xl font-extrabold tabular-nums ${
                  ov.needsSupport ? 'text-orange-700' : 'text-stone-900'
                }`}
              >
                {ov.score}
                <span className="text-sm font-semibold text-stone-500">/100</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 thành phần chấm điểm của thuật toán */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-stone-200/80 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          {ov.components.map((comp) => {
            const pct = Math.round((comp.score / comp.maxScore) * 100);
            return (
              <div key={comp.id} className="rounded-xl border border-stone-200 bg-white p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-stone-800">{comp.label}</span>
                  <span className="shrink-0 font-extrabold text-orange-700 tabular-nums">
                    {comp.score}/{comp.maxScore}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 70 ? 'bg-orange-600' : pct >= 45 ? 'bg-amber-400' : 'bg-teal-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] leading-snug text-stone-500">{comp.detail}</div>
              </div>
            );
          })}
        </div>

        {/* Gói hành động hỗ trợ */}
        <div className="mt-5 border-t border-stone-200/80 pt-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-900">
            <LifeBuoy className="h-4 w-4 text-orange-600" />
            Gợi ý hành động & kết nối hỗ trợ
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {ov.supportActions.map((act) => (
              <div
                key={act.id}
                className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 ${
                  act.priority === 'urgent'
                    ? 'border-orange-300 bg-white'
                    : 'border-stone-200 bg-stone-50/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-stone-900">{act.title}</h4>
                    <span
                      className={`text-[11px] font-extrabold ${
                        act.priority === 'urgent'
                          ? 'text-orange-700'
                          : act.priority === 'recommended'
                          ? 'text-amber-700'
                          : 'text-teal-700'
                      }`}
                    >
                      {act.priority === 'urgent'
                        ? 'Ưu tiên cao'
                        : act.priority === 'recommended'
                        ? 'Khuyến nghị'
                        : 'Duy trì'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">{act.description}</p>
                </div>

                {act.targetPage && act.actionLabel && (
                  <div>
                    <button
                      type="button"
                      onClick={() => onNavigate(act.targetPage!)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:underline"
                    >
                      {act.actionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chi tiết các tín hiệu hành vi */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Compass className="h-4 w-4 text-orange-600" />
            Tín hiệu hành vi cụ thể đã phát hiện
          </h3>
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-stone-800 hover:bg-amber-100"
          >
            {showDetails ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Ẩn chỉ số
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Chi tiết công thức
              </>
            )}
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {a.signals.length ? (
            a.signals.map((sig) => (
              <div
                key={sig.id}
                className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4"
              >
                <Compass className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" />
                <div>
                  <p className="text-sm font-semibold text-stone-900">{sig.message}</p>
                  <p className="mt-1 text-xs text-stone-600 tabular-nums">Cơ sở: {sig.indicator}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="text-sm font-semibold text-stone-900">
                  Chưa ghi nhận tín hiệu bất thường nào.
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  Tiếp tục ghi nhật ký định kỳ và thực hiện Test hành vi để theo dõi sự ổn định.
                </p>
              </div>
            </div>
          )}
        </div>

        {showDetails && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <div className="font-bold text-stone-900">Minh bạch thuật toán nhận diện quá tải (Thang 100):</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 tabular-nums">
              <li>
                Phân tán phương án & phương thức (tối đa 25đ): dựa trên số phương án đang mở ({a.consideringCount}), số trường ({a.uniqueUniversities}) và số phương thức xét tuyển ({Math.max(a.interestedMethodsCount, a.uniqueMethods)}).
              </li>
              <li>
                Dao động & do dự (tối đa 20đ): tính từ {a.totalStatusChanges} lần đổi trạng thái, {a.returnedFromEliminated} lần quay lại từ phương án đã loại, {a.changedAfterDecided} lần đổi sau chốt.
              </li>
              <li>
                Gánh nặng tâm lý Nhật ký (tối đa 25đ): phân vân hiện tại {a.currentConfusion}/5 (TB {a.avgConfusion}/5) kết hợp mức tự tin hiện tại {a.currentConfidence}/5.
              </li>
              <li>
                Áp lực thời gian cân nhắc (tối đa 10đ): {a.totalThinkingMinutes} phút suy nghĩ trong {a.journeyDays} ngày khi chưa chốt được lựa chọn.
              </li>
              <li>
                Kết quả Test hành vi (tối đa 20đ): {a.latestTestResult ? `${a.latestTestResult.percentage}%` : 'Chưa làm bài Test (tạm quy đổi từ 4 nhóm hành vi trên)'}.
              </li>
            </ul>
            <p className="mt-2.5 text-stone-500">
              Lưu ý: Kết quả là công cụ sàng lọc hành vi phục vụ nghiên cứu và tự nhận thức, giúp bạn chủ động tìm hỗ trợ định hướng khi cần.
            </p>
          </div>
        )}
      </section>

      {/* Biểu đồ hành vi theo thời gian */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <Layers className="h-4 w-4 text-amber-600" />
              Số phương án theo thời gian
            </h3>
            <span className="text-xs font-bold text-orange-700 tabular-nums">
              {a.consideringCount} phương án · {a.uniqueUniversities} trường · {a.interestedMethodsCount} PT chọn
            </span>
          </div>
          <div className="mt-3">
            <SingleTrendChart
              points={optionTrendPoints}
              color="#d97706"
              metricLabel="Số phương án"
              suffix=" phương án"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <RefreshCw className="h-4 w-4 text-orange-600" />
              Tần suất thay đổi trạng thái
            </h3>
            <div className="inline-flex gap-1 rounded-lg border border-stone-200 bg-stone-100 p-0.5">
              <button
                type="button"
                onClick={() => setFreqTab('week')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  freqTab === 'week' ? 'bg-amber-400 text-stone-950 shadow-sm' : 'text-stone-600'
                }`}
              >
                Tuần
              </button>
              <button
                type="button"
                onClick={() => setFreqTab('month')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                  freqTab === 'month' ? 'bg-amber-400 text-stone-950 shadow-sm' : 'text-stone-600'
                }`}
              >
                Tháng
              </button>
            </div>
          </div>
          <p className="mt-1 mb-2 text-xs text-stone-600 tabular-nums">
            Tổng: <strong>{a.totalStatusChanges} lần</strong> · Quay lại từ loại bỏ:{' '}
            <strong>{a.returnedFromEliminated}</strong>
          </p>
          <FrequencyBarChart
            entries={freqTab === 'week' ? a.changesByWeek : a.changesByMonth}
            color="#ea580c"
          />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <HelpCircle className="h-4 w-4 text-orange-600" />
              Diễn biến mức độ phân vân
            </h3>
            <span className="text-xs font-bold text-orange-700 tabular-nums">TB: {a.avgConfusion}/5</span>
          </div>
          <SingleTrendChart
            points={confusionPoints}
            color="#ea580c"
            metricLabel="Phân vân"
            suffix="/5"
            fixedRange={[1, 5]}
          />
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Diễn biến mức độ tự tin
            </h3>
            <span className="text-xs font-bold text-teal-800 tabular-nums">TB: {a.avgConfidence}/5</span>
          </div>
          <SingleTrendChart
            points={confidencePoints}
            color="#0f766e"
            metricLabel="Tự tin"
            suffix="/5"
            fixedRange={[1, 5]}
          />
        </section>
      </div>

      {/* Thời gian cân nhắc từng phương án */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Clock className="h-4 w-4 text-amber-600" />
            Thời gian cân nhắc từng phương án
          </h3>
          <span className="text-xs font-medium text-stone-600 tabular-nums">
            {a.avgDecidedDays !== null ? (
              <>
                TB hoàn thành: <strong className="text-stone-900">{a.avgDecidedDays} ngày</strong>
              </>
            ) : (
              'Chưa có phương án chốt'
            )}
          </span>
        </div>

        {a.optionDurations.length ? (
          <div className="overflow-x-auto rounded-xl border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-amber-300">
                  <th className="px-4 py-3">Ngành & Trường</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Bắt đầu</th>
                  <th className="px-4 py-3">Chốt</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3">Chỉnh ngày bắt đầu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {a.optionDurations.map((d) => {
                  const st = STATUS_META[d.status];
                  return (
                    <tr key={d.id} className="hover:bg-amber-50/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-stone-900">{d.title}</div>
                        <div className="text-xs text-stone-500">{d.university}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold ${st.textClass}`}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-700 tabular-nums">
                        {formatDateVN(d.startDate)}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-700 tabular-nums">
                        {d.endDate ? formatDateVN(d.endDate) : '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-orange-700 tabular-nums">{d.days} ngày</td>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={d.startDate}
                          onChange={(e) => e.target.value && onUpdateOptionStartDate(d.id, e.target.value)}
                          className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs tabular-nums focus:border-orange-600 focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-stone-500">Chưa có phương án nào.</p>
        )}
      </section>
    </div>
  );
};
