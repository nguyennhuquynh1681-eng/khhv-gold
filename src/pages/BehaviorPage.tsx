import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  CheckCircle2,
  Layers,
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Copy,
  LifeBuoy,
  ClipboardCheck,
  FileText,
  Activity,
  GraduationCap,
  Bot,
  Sparkles,
} from 'lucide-react';
import {
  AppState,
  BehavioralDimensionKey,
  PageId,
  STATUS_META,
} from '../types/unichoice';
import {
  buildConsultationSummaryText,
  computeAnalytics,
  formatDateVN,
  formatShortDateVN,
} from '../utils/storage';
import { ConfidenceConfusionChart, FrequencyBarChart, SingleTrendChart } from '../components/Charts';
import { ReportPage } from './ReportPage';

const DIMENSION_META: { key: BehavioralDimensionKey; label: string }[] = [
  { key: 'infoLoad', label: 'Quá tải thông tin' },
  { key: 'paralysis', label: 'Trì hoãn quyết định' },
  { key: 'regret', label: 'Dao động / FOMO' },
  { key: 'stress', label: 'Căng thẳng tinh thần' },
];

export const BehaviorPage: React.FC<{
  state: AppState;
  activeTab: 'assessment' | 'report';
  onTabChange: (tab: 'assessment' | 'report') => void;
  onUpdateOptionStartDate: (optionId: string, startDate: string) => void;
  onNavigate: (page: PageId) => void;
  onOpenDeepAnalysis: (tab: 'strategy' | 'advisor') => void;
  onNotify: (msg: string) => void;
}> = ({
  state,
  activeTab,
  onTabChange,
  onUpdateOptionStartDate,
  onNavigate,
  onOpenDeepAnalysis,
  onNotify,
}) => {
  const [chartTab, setChartTab] = useState<'mood' | 'options' | 'changes'>('mood');
  const [freqTab, setFreqTab] = useState<'week' | 'month'>('week');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeCompId, setActiveCompId] = useState<string | null>(null);

  const a = computeAnalytics(state);
  const ov = a.overloadAssessment;

  const optionTrendPoints = a.activeOptionsSeries.map((pt) => ({
    label: formatShortDateVN(pt.date),
    fullLabel: `Ngày ${formatDateVN(pt.date)}`,
    value: pt.count,
  }));

  const handleCopySummary = async () => {
    const text = buildConsultationSummaryText(state);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Đã sao chép phiếu tóm tắt để gửi thầy cô hoặc gia đình.');
    } catch {
      onNotify('Không thể sao chép tự động. Bạn có thể xem chi tiết trong tab Báo cáo nghiên cứu.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/60 bg-gradient-to-r from-stone-950 via-amber-950/90 to-stone-900 p-5 text-white shadow-md">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
            Mục 4 · Nhận diện quá tải & báo cáo
          </div>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">
            Đánh giá quá tải & Báo cáo
          </h2>
          <p className="mt-0.5 text-sm text-stone-300">
            Nhận diện mức độ quá tải lựa chọn, đề xuất hỗ trợ và tổng hợp báo cáo nghiên cứu.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <div className="inline-flex gap-1 rounded-xl border border-amber-400/30 bg-stone-900 p-1">
            <button
              type="button"
              onClick={() => onTabChange('assessment')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'assessment'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Đánh giá quá tải
            </button>
            <button
              type="button"
              onClick={() => onTabChange('report')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'report'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Báo cáo nghiên cứu
            </button>
          </div>

          {activeTab === 'assessment' && (
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/50 bg-stone-900 px-3.5 py-2 text-xs font-extrabold text-amber-300 transition-colors hover:bg-amber-400 hover:text-stone-950"
            >
              <Copy className="h-3.5 w-3.5" />
              Sao chép phiếu hỗ trợ
            </button>
          )}
        </div>
      </div>

      {activeTab === 'report' ? (
        <ReportPage state={state} onNotify={onNotify} embedded />
      ) : (
        <div className="space-y-5">
          {/* Kết quả chính từ thuật toán nhận diện quá tải */}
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
                  KẾT QUẢ NHẬN DIỆN QUÁ TẢI · {state.profile.fullName} ({state.profile.grade})
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-stone-900">{ov.levelLabel}</h3>
                <p className="mt-1 text-sm font-semibold text-stone-800">{ov.headline}</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{ov.explanation}</p>
              </div>

              <div className="rounded-2xl border border-amber-300 bg-white px-5 py-3 text-center shadow-sm">
                <div className="text-[11px] font-bold text-stone-500">Chỉ số quá tải</div>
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

            {/* Tóm tắt Test hành vi gần nhất */}
            {a.latestTestResult ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-white/95 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <ClipboardCheck className="h-4 w-4 text-orange-600" />
                    <span className="font-bold text-stone-900">
                      Test hành vi ({formatDateVN(a.latestTestResult.date)}):{' '}
                      <strong className="text-orange-700">{a.latestTestResult.percentage}%</strong> —{' '}
                      {a.latestTestResult.levelLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('test')}
                    className="text-xs font-bold text-orange-700 hover:underline"
                  >
                    Làm lại Test hành vi
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {DIMENSION_META.map((dim) => {
                    const pct = a.latestTestResult!.dimensions[dim.key];
                    return (
                      <div key={dim.key}>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="font-medium text-stone-700">{dim.label}</span>
                          <span className="font-bold text-stone-900 tabular-nums">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 65 ? 'bg-orange-600' : pct >= 40 ? 'bg-amber-400' : 'bg-teal-600'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 px-4 py-3 text-xs">
                <span className="font-medium text-stone-700">
                  Bạn chưa làm bài Test hành vi — làm nhanh 10 câu để tăng độ chính xác đánh giá.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('test')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 font-bold text-white hover:bg-orange-700"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Làm Test hành vi ngay
                </button>
              </div>
            )}

            {/* 4 chỉ số tổng quan gọn */}
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Phương án mở</span>
                  <Layers className="h-3.5 w-3.5 text-orange-600" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-stone-900 tabular-nums">
                  {a.consideringCount}{' '}
                  <span className="text-xs font-medium text-stone-500">
                    (Ưu tiên {a.priorityCount})
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Phương thức quan tâm</span>
                  <GraduationCap className="h-3.5 w-3.5 text-amber-600" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-stone-900 tabular-nums">
                  {a.interestedMethodsCount}{' '}
                  <span className="text-xs font-medium text-stone-500">mã Bộ GD&ĐT</span>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Dao động trạng thái</span>
                  <RefreshCw className="h-3.5 w-3.5 text-orange-600" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-stone-900 tabular-nums">
                  {a.totalStatusChanges} lần{' '}
                  <span className="text-xs font-medium text-stone-500">
                    (Quay lại {a.returnedFromEliminated})
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Tự tin / Phân vân</span>
                  <Clock className="h-3.5 w-3.5 text-teal-700" />
                </div>
                <div className="mt-1 text-lg font-extrabold text-stone-900 tabular-nums">
                  {a.currentConfidence || '—'}/5{' '}
                  <span className="text-xs font-medium text-stone-500">
                    · PV {a.currentConfusion || '—'}/5
                  </span>
                </div>
              </div>
            </div>

            {/* 5 thành phần chấm điểm thuật toán (thu gọn, bấm vào để xem chi tiết từng chỉ số) */}
            <div className="mt-4 border-t border-stone-200/80 pt-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {ov.components.map((comp) => {
                  const pct = Math.round((comp.score / comp.maxScore) * 100);
                  const isActive = activeCompId === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setActiveCompId(isActive ? null : comp.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        isActive
                          ? 'border-orange-500 bg-orange-50/60'
                          : 'border-stone-200 bg-white hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-bold text-stone-800">{comp.label}</span>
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
                      <div className="mt-1.5 text-[10px] font-bold text-orange-700">
                        {isActive ? 'Đang xem ↓' : 'Bấm xem chi tiết'}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeCompId && (
                <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50/60 px-3.5 py-2.5 text-xs text-stone-800">
                  {ov.components
                    .filter((c) => c.id === activeCompId)
                    .map((c) => (
                      <div key={c.id} className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-stone-900">
                            {c.label} ({c.score}/{c.maxScore} điểm):{' '}
                          </strong>
                          <span>{c.detail}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveCompId(null)}
                          className="text-[11px] font-bold text-orange-700 hover:underline"
                        >
                          Thu gọn
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </section>

          {/* Gói hành động & kết nối hỗ trợ */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <LifeBuoy className="h-4 w-4 text-orange-600" />
                Đề xuất hỗ trợ phù hợp cho bạn
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenDeepAnalysis('strategy')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-stone-950 px-4 py-2 text-xs font-extrabold text-amber-300 shadow-sm transition-colors hover:bg-stone-900 hover:text-amber-200"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Khám phá phân tích chuyên sâu
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange('report')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:underline"
                >
                  Mở Báo cáo nghiên cứu <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* 2 phương án mặc định luôn hiển thị dẫn trực tiếp tới trang con */}
              <div className="flex flex-col justify-between gap-2.5 rounded-xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-4 shadow-xs">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-stone-950">
                      <GraduationCap className="h-4 w-4 text-orange-600" />
                      Tham khảo chiến lược xét tuyển
                    </h4>
                    <span className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-stone-950">
                      Năm 2027
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-700">
                    Phân tích hồ sơ theo lộ trình Bộ GD&ĐT 3 năm gần nhất, lập Bản cam kết điểm số
                    mục tiêu và xem Bản đồ nghề nghiệp (xu thế & mức lương).
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenDeepAnalysis('strategy')}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-700 hover:underline"
                  >
                    Tham khảo chiến lược xét tuyển
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2.5 rounded-xl border-2 border-stone-900 bg-stone-950 p-4 text-white shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-amber-300">
                      <Bot className="h-4 w-4 text-amber-400" />
                      Gặp gỡ chuyên gia tư vấn ảo
                    </h4>
                    <span className="rounded bg-gradient-to-r from-amber-400 to-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-stone-950">
                      Phòng tư vấn AI
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-300">
                    Trò chuyện trực tiếp với trợ lý AI đóng vai chuyên gia tư vấn đầu ngành — tự đọc
                    hồ sơ sẵn có để giải đáp băn khoăn và đưa ra nhận định sát nhất.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenDeepAnalysis('advisor')}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300 hover:underline"
                  >
                    Gặp gỡ chuyên gia tư vấn ảo
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {ov.supportActions.map((act) => (
                <div
                  key={act.id}
                  className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 ${
                    act.priority === 'urgent'
                      ? 'border-orange-300 bg-orange-50/40'
                      : 'border-stone-200 bg-stone-50/60'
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
          </section>

          {/* Khu vực biểu đồ gộp tab gọn gàng */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-stone-900">Biểu đồ diễn biến theo thời gian</h3>
              <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
                {(
                  [
                    ['mood', 'Tự tin & Phân vân'],
                    ['options', 'Số phương án'],
                    ['changes', 'Tần suất đổi'],
                  ] as ['mood' | 'options' | 'changes', string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setChartTab(k)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                      chartTab === k
                        ? 'bg-amber-400 text-stone-950 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {chartTab === 'mood' && <ConfidenceConfusionChart journals={a.sortedJournals} height={240} />}

            {chartTab === 'options' && (
              <SingleTrendChart
                points={optionTrendPoints}
                color="#d97706"
                metricLabel="Số phương án"
                suffix=" phương án"
              />
            )}

            {chartTab === 'changes' && (
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-stone-600 tabular-nums">
                    Tổng: <strong>{a.totalStatusChanges} lần</strong> · Quay lại từ loại bỏ:{' '}
                    <strong>{a.returnedFromEliminated}</strong>
                  </span>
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
                <FrequencyBarChart
                  entries={freqTab === 'week' ? a.changesByWeek : a.changesByMonth}
                  color="#ea580c"
                />
              </div>
            )}
          </section>

          {/* Chi tiết tín hiệu & bảng thời gian cân nhắc (thu gọn mặc định cho đỡ rối) */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-orange-600" />
                <h3 className="text-base font-bold text-stone-900">
                  Chi tiết tín hiệu ({a.signals.length}) & Thời gian cân nhắc
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-stone-800 hover:bg-amber-100"
              >
                {showAdvanced ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Thu gọn chi tiết
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Xem chi tiết phân tích
                  </>
                )}
              </button>
            </div>

            {showAdvanced && (
              <div className="mt-4 space-y-5 border-t border-stone-100 pt-4">
                <div className="space-y-2.5">
                  {a.signals.length ? (
                    a.signals.map((sig) => (
                      <div
                        key={sig.id}
                        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5"
                      >
                        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
                        <div>
                          <p className="text-sm font-semibold text-stone-900">{sig.message}</p>
                          <p className="mt-0.5 text-xs text-stone-600 tabular-nums">
                            Cơ sở: {sig.indicator}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <p className="text-xs font-semibold text-stone-800">
                        Chưa ghi nhận tín hiệu bất thường nào. Tiếp tục theo dõi định kỳ.
                      </p>
                    </div>
                  )}
                </div>

                {a.optionDurations.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-stone-200">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-amber-300">
                          <th className="px-4 py-2.5">Ngành & Trường</th>
                          <th className="px-4 py-2.5">Trạng thái</th>
                          <th className="px-4 py-2.5">Thời gian</th>
                          <th className="px-4 py-2.5">Ngày bắt đầu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200">
                        {a.optionDurations.map((d) => {
                          const st = STATUS_META[d.status];
                          return (
                            <tr key={d.id} className="hover:bg-amber-50/40">
                              <td className="px-4 py-2.5">
                                <div className="font-semibold text-stone-900">{d.title}</div>
                                <div className="text-xs text-stone-500">{d.university}</div>
                              </td>
                              <td className="px-4 py-2.5">
                                <span className={`text-xs font-bold ${st.textClass}`}>{st.label}</span>
                              </td>
                              <td className="px-4 py-2.5 font-bold text-orange-700 tabular-nums">
                                {d.days} ngày
                              </td>
                              <td className="px-4 py-2.5">
                                <input
                                  type="date"
                                  value={d.startDate}
                                  onChange={(e) =>
                                    e.target.value && onUpdateOptionStartDate(d.id, e.target.value)
                                  }
                                  className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs tabular-nums focus:border-orange-600 focus:outline-none"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
