import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, CheckCircle2, Layers, RefreshCw, Clock, HelpCircle, ShieldCheck } from 'lucide-react';
import { AppState, STATUS_META } from '../types/unichoice';
import { computeAnalytics, formatDateVN, formatShortDateVN } from '../utils/storage';
import { FrequencyBarChart, SingleTrendChart } from '../components/Charts';

export const BehaviorPage: React.FC<{
  state: AppState;
  onUpdateOptionStartDate: (optionId: string, startDate: string) => void;
}> = ({ state, onUpdateOptionStartDate }) => {
  const [freqTab, setFreqTab] = useState<'week' | 'month'>('week');
  const [showDetails, setShowDetails] = useState(false);

  const a = computeAnalytics(state);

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

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-stone-900">Theo dõi hành vi</h2>
        <p className="mt-0.5 text-sm text-stone-600">
          Tổng hợp chỉ số định lượng và biểu hiện liên quan đến quá tải lựa chọn.
        </p>
      </div>

      {/* 5.6 Phân tích biểu hiện quá tải lựa chọn */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Compass className="h-4 w-4 text-orange-600" />
            5.6. Nhận diện biểu hiện quá tải lựa chọn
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
                Chi tiết chỉ số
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
                  Quá trình cân nhắc hiện ở trạng thái ổn định.
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  Tiếp tục ghi nhật ký định kỳ để theo dõi diễn biến tự tin và phân vân.
                </p>
              </div>
            </div>
          )}
        </div>

        {showDetails && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
            <div className="font-bold text-stone-900">Chi tiết bộ chỉ số đã sử dụng:</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 tabular-nums">
              <li>
                Đang cân nhắc/ưu tiên: <strong>{a.consideringCount}</strong> phương án ({a.uniqueUniversities} trường ·{' '}
                {a.uniqueMethods} phương thức).
              </li>
              <li>
                Thời gian theo dõi: <strong>{a.journeyDays} ngày</strong> (từ {formatDateVN(a.earliestDate)}).
              </li>
              <li>
                Đổi trạng thái: <strong>{a.totalStatusChanges} lần</strong> (ưu tiên: {a.priorityChanges} · quay lại từ
                đã loại: {a.returnedFromEliminated} · đổi sau chốt: {a.changedAfterDecided}).
              </li>
              <li>
                Phân vân: hiện tại <strong>{a.currentConfusion}/5</strong> · TB <strong>{a.avgConfusion}/5</strong>.
              </li>
              <li>
                Tự tin: hiện tại <strong>{a.currentConfidence}/5</strong> · TB <strong>{a.avgConfidence}/5</strong>.
              </li>
            </ul>
            <p className="mt-2.5 text-stone-500">
              Lưu ý: Nhận xét chỉ mang tính gợi ý tự phản ánh, không chẩn đoán tâm lý và không dựa trên một chỉ số đơn lẻ.
            </p>
          </div>
        )}
      </section>

      {/* 5.1 & 5.3 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <Layers className="h-4 w-4 text-amber-600" />
              5.1. Số phương án theo thời gian
            </h3>
            <span className="text-xs font-bold text-orange-700 tabular-nums">
              {a.consideringCount} phương án · {a.uniqueUniversities} trường · {a.uniqueMethods} PT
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
              5.3. Tần suất thay đổi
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

      {/* 5.4 & 5.5 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <HelpCircle className="h-4 w-4 text-orange-600" />
              5.4. Mức độ phân vân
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
              5.5. Mức độ tự tin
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

      {/* 5.2 Thời gian ra quyết định */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
            <Clock className="h-4 w-4 text-amber-600" />
            5.2. Thời gian ra quyết định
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
