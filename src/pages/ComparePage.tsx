import React, { useState } from 'react';
import {
  Info,
  CheckSquare,
  SlidersHorizontal,
  ThumbsUp,
  ThumbsDown,
  StickyNote,
  Award,
  BookOpenCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  ADMISSION_COMBOS,
  AcademicProfile,
  AdmissionOption,
  AppState,
  CRITERIA_LIST,
  CriteriaKey,
  OptionStatus,
  SCALE_LABELS,
  STATUS_META,
  STRENGTH_OPTIONS,
  SUBJECT_LIST,
  SubjectKey,
} from '../types/unichoice';
import { calculateComboScore, evaluateOptionRecommendations } from '../utils/storage';

type CompareTab = 'profile' | 'matrix';

export const ComparePage: React.FC<{
  state: AppState;
  initialTab?: CompareTab;
  onUpdateAcademicProfile: (ap: AcademicProfile) => void;
  onQuickStatusOption: (option: AdmissionOption, status: OptionStatus, reason: string) => void;
  onToggleCompareOption: (id: string) => void;
  onUpdateWeight: (key: CriteriaKey, weight: number) => void;
  onUpdateCustomLabel: (label: string) => void;
  onUpdateOptionScore: (optionId: string, key: CriteriaKey, score: number) => void;
  onUpdateOptionText: (optionId: string, field: 'pros' | 'cons' | 'compareNote', value: string) => void;
}> = ({
  state,
  initialTab = 'profile',
  onUpdateAcademicProfile,
  onQuickStatusOption,
  onToggleCompareOption,
  onUpdateWeight,
  onUpdateCustomLabel,
  onUpdateOptionScore,
  onUpdateOptionText,
}) => {
  const [activeTab, setActiveTab] = useState<CompareTab>(initialTab);
  const [showFormula, setShowFormula] = useState(false);

  const ap = state.academicProfile;
  const recommendations = evaluateOptionRecommendations(state);
  const topRec = recommendations[0] || null;

  const handleSubjectScore = (key: SubjectKey, rawVal: string) => {
    const parsed = parseFloat(rawVal);
    const clamped = Number.isNaN(parsed) ? 0 : Math.min(10, Math.max(0, Number(parsed.toFixed(1))));
    onUpdateAcademicProfile({
      ...ap,
      scores: { ...ap.scores, [key]: clamped },
    });
  };

  const toggleCombo = (code: string) => {
    const exists = ap.desiredCombos.includes(code);
    onUpdateAcademicProfile({
      ...ap,
      desiredCombos: exists
        ? ap.desiredCombos.filter((c) => c !== code)
        : [...ap.desiredCombos, code],
    });
  };

  const toggleStrength = (tag: string) => {
    const exists = ap.strengths.includes(tag);
    onUpdateAcademicProfile({
      ...ap,
      strengths: exists ? ap.strengths.filter((s) => s !== tag) : [...ap.strengths, tag],
    });
  };

  const validSelectedIds = state.selectedCompareIds.filter((id) =>
    state.options.some((o) => o.id === id)
  );
  const selectedOptions: AdmissionOption[] = validSelectedIds
    .map((id) => state.options.find((o) => o.id === id))
    .filter((o): o is AdmissionOption => Boolean(o));

  const weights = state.criteriaConfig.weights;
  const totalWeight = CRITERIA_LIST.reduce((sum, c) => sum + (Number(weights[c.key]) || 0), 0);

  const calcWeightedScore = (opt: AdmissionOption): string => {
    if (!totalWeight) return '0.0';
    const sum = CRITERIA_LIST.reduce((acc, c) => {
      const sc = Number(
        opt.scores?.[c.key] ?? (c.key === 'interest' ? opt.interest : c.key === 'fit' ? opt.fit : 3)
      );
      const w = Number(weights[c.key]) || 0;
      return acc + sc * w;
    }, 0);
    return ((sum / (totalWeight * 5)) * 100).toFixed(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Phân tích & Gợi ý lựa chọn
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Nhập điểm học bạ, sở trường, tổ hợp mong muốn để tìm phương án phù hợp nhất.
          </p>
        </div>

        <div className="inline-flex gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
              activeTab === 'profile'
                ? 'bg-amber-400 text-stone-950 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Học bạ & Gợi ý
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('matrix')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
              activeTab === 'matrix'
                ? 'bg-amber-400 text-stone-950 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Bảng so sánh tiêu chí
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <div className="space-y-5">
          {/* Gợi ý lựa chọn tốt nhất hiện tại */}
          {topRec ? (
            <section className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-700">
                    <Sparkles className="h-4 w-4" />
                    LỰA CHỌN PHÙ HỢP NHẤT THEO HỒ SƠ HIỆN TẠI
                  </div>
                  <h3 className="mt-1 text-xl font-extrabold text-stone-900">
                    {topRec.option.major} · {topRec.option.university}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-700 tabular-nums">
                    <span>
                      Tổ hợp {topRec.option.combo}:{' '}
                      <strong className="text-orange-700">{topRec.comboScore}/30</strong> (Chuẩn tham khảo:{' '}
                      {topRec.option.benchmarkScore}/30)
                    </span>
                    <span>
                      Khớp tổ hợp:{' '}
                      <strong className={topRec.comboMatched ? 'text-emerald-700' : 'text-stone-600'}>
                        {topRec.comboMatched ? 'Có' : 'Chưa chọn'}
                      </strong>
                    </span>
                    {topRec.matchedStrengths.length > 0 && (
                      <span>Sở trường trùng khớp: {topRec.matchedStrengths.join(', ')}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-orange-300 bg-white px-4 py-2 text-center shadow-sm">
                    <div className="text-[11px] font-bold text-stone-500">Độ phù hợp</div>
                    <div className="text-2xl font-extrabold text-orange-600 tabular-nums">
                      {topRec.totalMatchScore}
                      <span className="text-xs font-semibold text-stone-500">/100</span>
                    </div>
                  </div>
                  {topRec.option.status !== 'priority' && topRec.option.status !== 'decided' && (
                    <button
                      type="button"
                      onClick={() =>
                        onQuickStatusOption(
                          topRec.option,
                          'priority',
                          `Đạt mức phù hợp cao nhất (${topRec.totalMatchScore}/100) theo điểm học bạ và sở trường.`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-700"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Đặt ưu tiên
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-8 text-center text-sm text-stone-600">
              Hãy thêm ít nhất 1 phương án chưa bị loại bỏ trong Danh sách lựa chọn để hệ thống phân tích gợi ý.
            </div>
          )}

          {/* Nhập điểm học bạ + tổ hợp + sở trường */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
            {/* Điểm học bạ 9 môn */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <BookOpenCheck className="h-4 w-4 text-orange-600" />
                  Điểm trung bình học bạ (Thang 10)
                </h3>
                <span className="text-xs text-stone-500">Tự động tính điểm tổ hợp</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {SUBJECT_LIST.map((subj) => (
                  <label
                    key={subj.key}
                    className="flex flex-col rounded-xl border border-stone-200 bg-amber-50/40 p-2.5 focus-within:border-orange-500 focus-within:bg-white"
                  >
                    <span className="text-xs font-bold text-stone-700">{subj.label}</span>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={10}
                      value={ap.scores[subj.key]}
                      onChange={(e) => handleSubjectScore(subj.key, e.target.value)}
                      className="mt-1 w-full bg-transparent text-base font-extrabold text-stone-900 tabular-nums focus:outline-none"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-4 border-t border-stone-100 pt-3">
                <div className="mb-2 text-xs font-bold text-stone-600">
                  Tổng điểm 3 môn theo các tổ hợp (Thang 30)
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ADMISSION_COMBOS.map((combo) => {
                    const total = calculateComboScore(ap.scores, combo.code);
                    const isDesired = ap.desiredCombos.includes(combo.code);
                    return (
                      <div
                        key={combo.code}
                        className={`rounded-xl border px-2.5 py-2 text-xs tabular-nums ${
                          isDesired
                            ? 'border-amber-400 bg-amber-100/70 text-stone-950'
                            : 'border-stone-200 bg-stone-50 text-stone-700'
                        }`}
                      >
                        <div className="font-bold">{combo.code}</div>
                        <div className="mt-0.5 text-sm font-extrabold text-orange-700">{total}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Tổ hợp mong muốn & Sở trường */}
            <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <TrendingUp className="h-4 w-4 text-amber-600" />
                  Tổ hợp xét tuyển mong muốn
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ADMISSION_COMBOS.map((combo) => {
                    const active = ap.desiredCombos.includes(combo.code);
                    return (
                      <button
                        key={combo.code}
                        type="button"
                        onClick={() => toggleCombo(combo.code)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-orange-600 bg-orange-600 text-white shadow-sm'
                            : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-400'
                        }`}
                      >
                        {combo.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-stone-100 pt-4">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <Sparkles className="h-4 w-4 text-orange-600" />
                  Sở trường cá nhân
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {STRENGTH_OPTIONS.map((tag) => {
                    const active = ap.strengths.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleStrength(tag)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-amber-500 bg-amber-400 font-bold text-stone-950 shadow-sm'
                            : 'border-stone-200 bg-white text-stone-700 hover:bg-amber-50'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <label className="mb-1 block text-xs font-bold text-stone-600">
                    Sở trường khác (tự nhập)
                  </label>
                  <input
                    type="text"
                    value={ap.customStrength}
                    onChange={(e) =>
                      onUpdateAcademicProfile({ ...ap, customStrength: e.target.value })
                    }
                    placeholder="Ví dụ: Thuyết trình, Tin học văn phòng, Giải toán nhanh..."
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs focus:border-orange-600 focus:outline-none"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Bảng xếp hạng các phương án phù hợp */}
          {recommendations.length > 0 && (
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">
                  Xếp hạng mức độ phù hợp các phương án ({recommendations.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:underline"
                >
                  <Info className="h-3.5 w-3.5" />
                  {showFormula ? 'Ẩn cách tính' : 'Xem cách tính'}
                </button>
              </div>

              {showFormula && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-stone-700">
                  Điểm phù hợp (thang 100) gồm 4 thành phần minh bạch: <strong>Khớp tổ hợp mong muốn (25đ)</strong> +{' '}
                  <strong>Đáp ứng điểm học bạ so với ngưỡng chuẩn tham khảo (30đ)</strong> +{' '}
                  <strong>Trùng khớp sở trường cá nhân (25đ)</strong> +{' '}
                  <strong>Đánh giá theo trọng số tiêu chí của bạn (20đ)</strong>. Hệ thống chỉ gợi ý để bạn cân nhắc dễ
                  dàng hơn, không tự quyết định thay bạn.
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-amber-300">
                      <th className="px-4 py-3">Hạng</th>
                      <th className="px-4 py-3">Ngành & Trường</th>
                      <th className="px-4 py-3">Tổ hợp / Điểm học bạ</th>
                      <th className="px-4 py-3">Khớp sở trường</th>
                      <th className="px-4 py-3">Điểm phù hợp</th>
                      <th className="px-4 py-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {recommendations.map((rec, idx) => {
                      const st = STATUS_META[rec.option.status];
                      const isTop = idx === 0;
                      return (
                        <tr key={rec.option.id} className={isTop ? 'bg-amber-50/70' : 'hover:bg-stone-50'}>
                          <td className="px-4 py-3 font-extrabold tabular-nums">
                            <span
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs ${
                                isTop
                                  ? 'bg-orange-600 text-white'
                                  : 'bg-stone-100 text-stone-700'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-stone-900">{rec.option.major}</div>
                            <div className="text-xs text-stone-600">
                              {rec.option.university} ·{' '}
                              <span className={`font-semibold ${st.textClass}`}>{st.label}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs tabular-nums">
                            <div className="font-bold text-stone-900">
                              {rec.option.combo}: {rec.comboScore}/30
                            </div>
                            <div
                              className={
                                rec.scoreGap >= 0 ? 'font-semibold text-emerald-700' : 'text-orange-700'
                              }
                            >
                              {rec.scoreGap >= 0
                                ? `Vượt chuẩn +${rec.scoreGap}`
                                : `Chênh ${rec.scoreGap} so với ${rec.option.benchmarkScore}`}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-stone-700">
                            {rec.matchedStrengths.length
                              ? rec.matchedStrengths.join(', ')
                              : 'Chưa trùng trực tiếp'}
                          </td>
                          <td className="px-4 py-3 font-extrabold text-orange-700 tabular-nums">
                            <span className="text-lg">{rec.totalMatchScore}</span>
                            <span className="text-xs font-normal text-stone-500">/100</span>
                          </td>
                          <td className="px-4 py-3">
                            {rec.option.status !== 'decided' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onQuickStatusOption(
                                    rec.option,
                                    rec.option.status === 'priority' ? 'decided' : 'priority',
                                    `Cập nhật theo kết quả phân tích học bạ & sở trường (${rec.totalMatchScore}/100).`
                                  )
                                }
                                className="whitespace-nowrap rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-500"
                              >
                                {rec.option.status === 'priority' ? 'Chốt chọn' : 'Ưu tiên'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      ) : state.options.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-12 text-center text-sm text-stone-600">
          Chưa có phương án nào trong danh sách để so sánh.
        </div>
      ) : (
        <div className="space-y-5">
          {/* 1. Chọn phương án */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <CheckSquare className="h-4 w-4 text-orange-600" />
              1. Chọn phương án so sánh
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {state.options.map((opt) => {
                const checked = validSelectedIds.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
                      checked
                        ? 'border-orange-500 bg-amber-100 text-stone-950'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-amber-50/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCompareOption(opt.id)}
                      className="h-4 w-4 rounded border-stone-300 accent-orange-600"
                    />
                    <span>
                      <strong className="font-bold">{opt.major}</strong> · {opt.university}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 2. Trọng số tiêu chí */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <SlidersHorizontal className="h-4 w-4 text-amber-600" />
                2. Trọng số tiêu chí (1–5)
              </h3>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-stone-600">Tiêu chí riêng:</label>
                <input
                  type="text"
                  value={state.criteriaConfig.customLabel}
                  onChange={(e) => onUpdateCustomLabel(e.target.value)}
                  className="w-60 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs focus:border-orange-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {CRITERIA_LIST.map((c) => {
                const label = c.key === 'custom' ? state.criteriaConfig.customLabel || c.label : c.label;
                const w = Number(weights[c.key]) || 1;
                return (
                  <div key={c.key} className="rounded-xl border border-stone-200 bg-amber-50/40 p-3">
                    <div className="mb-1.5 text-xs font-bold text-stone-800">{label}</div>
                    <select
                      value={w}
                      onChange={(e) => onUpdateWeight(c.key, Number(e.target.value))}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 focus:border-orange-600 focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} – {SCALE_LABELS[n]}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Bảng so sánh */}
          {selectedOptions.length >= 2 ? (
            <>
              <section className="rounded-2xl border border-stone-200 bg-white p-5">
                <h3 className="mb-4 text-base font-bold text-stone-900">3. Bảng đối chiếu chi tiết</h3>
                <div className="overflow-x-auto rounded-xl border border-stone-200">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-900 text-white">
                        <th className="min-w-[200px] px-4 py-3 text-xs font-bold text-amber-300">
                          Tiêu chí
                        </th>
                        {selectedOptions.map((o) => {
                          const st = STATUS_META[o.status];
                          return (
                            <th key={o.id} className="min-w-[205px] px-4 py-3 align-top">
                              <div className="text-xs font-semibold text-amber-300">{o.university}</div>
                              <div className="mt-0.5 text-sm font-bold text-white">{o.major}</div>
                              <div className="mt-1 text-xs font-medium text-stone-300">{st.label}</div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      <tr>
                        <td className="px-4 py-3 font-semibold text-stone-800">Phương thức & Tổ hợp</td>
                        {selectedOptions.map((o) => (
                          <td key={o.id} className="px-4 py-3 text-xs text-stone-700">
                            <div className="font-bold text-orange-700">Tổ hợp {o.combo || 'A01'}</div>
                            <div>{o.method}</div>
                          </td>
                        ))}
                      </tr>

                      {CRITERIA_LIST.map((c) => {
                        const label =
                          c.key === 'custom' ? state.criteriaConfig.customLabel || c.label : c.label;
                        const w = Number(weights[c.key]) || 1;
                        return (
                          <tr key={c.key}>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-stone-800">{label}</div>
                              <div className="text-xs font-semibold text-orange-700 tabular-nums">
                                Trọng số: {w}/5
                              </div>
                            </td>
                            {selectedOptions.map((o) => {
                              const val = Number(
                                o.scores?.[c.key] ??
                                  (c.key === 'interest' ? o.interest : c.key === 'fit' ? o.fit : 3)
                              );
                              return (
                                <td key={o.id} className="px-4 py-3">
                                  <select
                                    value={val}
                                    onChange={(e) =>
                                      onUpdateOptionScore(o.id, c.key, Number(e.target.value))
                                    }
                                    className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium tabular-nums focus:border-orange-600 focus:outline-none"
                                  >
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <option key={n} value={n}>
                                        {n}/5 – {SCALE_LABELS[n]}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}

                      <tr>
                        <td className="px-4 py-3 font-semibold text-stone-800">
                          <span className="inline-flex items-center gap-1.5">
                            <ThumbsUp className="h-4 w-4 text-teal-700" />
                            Ưu điểm
                          </span>
                        </td>
                        {selectedOptions.map((o) => (
                          <td key={o.id} className="px-4 py-3">
                            <textarea
                              rows={2}
                              value={o.pros}
                              onChange={(e) => onUpdateOptionText(o.id, 'pros', e.target.value)}
                              placeholder="Ưu điểm..."
                              className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs focus:border-orange-600 focus:outline-none"
                            />
                          </td>
                        ))}
                      </tr>

                      <tr>
                        <td className="px-4 py-3 font-semibold text-stone-800">
                          <span className="inline-flex items-center gap-1.5">
                            <ThumbsDown className="h-4 w-4 text-orange-600" />
                            Hạn chế
                          </span>
                        </td>
                        {selectedOptions.map((o) => (
                          <td key={o.id} className="px-4 py-3">
                            <textarea
                              rows={2}
                              value={o.cons}
                              onChange={(e) => onUpdateOptionText(o.id, 'cons', e.target.value)}
                              placeholder="Hạn chế..."
                              className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs focus:border-orange-600 focus:outline-none"
                            />
                          </td>
                        ))}
                      </tr>

                      <tr>
                        <td className="px-4 py-3 font-semibold text-stone-800">
                          <span className="inline-flex items-center gap-1.5">
                            <StickyNote className="h-4 w-4 text-amber-600" />
                            Ghi chú
                          </span>
                        </td>
                        {selectedOptions.map((o) => (
                          <td key={o.id} className="px-4 py-3">
                            <textarea
                              rows={2}
                              value={o.compareNote}
                              onChange={(e) => onUpdateOptionText(o.id, 'compareNote', e.target.value)}
                              placeholder="Ghi chú..."
                              className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs focus:border-orange-600 focus:outline-none"
                            />
                          </td>
                        ))}
                      </tr>

                      <tr className="bg-amber-50">
                        <td className="px-4 py-3.5 font-bold text-stone-900">Điểm tham khảo (100)</td>
                        {selectedOptions.map((o) => (
                          <td key={o.id} className="px-4 py-3.5 tabular-nums">
                            <span className="text-xl font-bold text-orange-700">
                              {calcWeightedScore(o)}
                            </span>
                            <span className="text-xs text-stone-500"> / 100</span>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 text-xs leading-relaxed text-stone-700">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-orange-700" />
                <div>
                  <strong className="text-stone-900">Cách tính: </strong>
                  [Tổng (Điểm tiêu chí × Trọng số) / (Tổng trọng số × 5)] × 100. Hệ thống{' '}
                  <strong className="text-stone-900">không chọn ngành thay bạn</strong>.
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-10 text-center text-sm text-stone-600">
              Hãy chọn ít nhất <strong>2 phương án</strong> để hiển thị bảng đối chiếu.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
