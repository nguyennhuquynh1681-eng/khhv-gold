import React, { useState } from 'react';
import {
  Plus,
  Search,
  History,
  ArrowLeftRight,
  Pencil,
  Trash2,
  Heart,
  Target,
  Lightbulb,
  Calendar,
  GraduationCap,
  BookOpenCheck,
  TrendingUp,
  Sparkles,
  Star,
  Info,
  ListChecks,
} from 'lucide-react';
import {
  ADMISSION_COMBOS,
  ADMISSION_METHODS,
  AcademicProfile,
  AdmissionOption,
  AppState,
  OptionStatus,
  STATUS_META,
  STRENGTH_OPTIONS,
  SUBJECT_LIST,
  SubjectKey,
} from '../types/unichoice';
import {
  calculateComboScore,
  evaluateOptionRecommendations,
  formatDateVN,
} from '../utils/storage';

type OptionsTab = 'list' | 'academic';

export const OptionsPage: React.FC<{
  state: AppState;
  onCreate: () => void;
  onEdit: (option: AdmissionOption) => void;
  onDelete: (option: AdmissionOption) => void;
  onChangeStatus: (option: AdmissionOption) => void;
  onViewHistory: (option: AdmissionOption) => void;
  onUpdateAcademicProfile: (ap: AcademicProfile) => void;
  onQuickStatusOption: (option: AdmissionOption, status: OptionStatus, reason: string) => void;
}> = ({
  state,
  onCreate,
  onEdit,
  onDelete,
  onChangeStatus,
  onViewHistory,
  onUpdateAcademicProfile,
  onQuickStatusOption,
}) => {
  const [activeTab, setActiveTab] = useState<OptionsTab>('list');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | OptionStatus>('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [showFormula, setShowFormula] = useState(false);

  const options = state.options;
  const ap = state.academicProfile;
  const recommendations = evaluateOptionRecommendations(state);
  const topRec = recommendations[0] || null;

  const q = search.trim().toLowerCase();
  const filtered = options.filter((o) => {
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    if (filterMethod !== 'all' && o.method !== filterMethod) return false;
    if (q && ![o.university, o.major, o.reason].some((f) => (f || '').toLowerCase().includes(q))) {
      return false;
    }
    return true;
  });

  const counts = {
    all: options.length,
    priority: options.filter((o) => o.status === 'priority').length,
    considering: options.filter((o) => o.status === 'considering').length,
    decided: options.filter((o) => o.status === 'decided').length,
    eliminated: options.filter((o) => o.status === 'eliminated').length,
  };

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Danh sách lựa chọn
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Quản lý trường/ngành theo trạng thái và đối chiếu với học bạ, sở trường của bạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('list')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'list'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              Phương án ({options.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('academic')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'academic'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Học bạ & Sở trường
            </button>
          </div>

          <button
            type="button"
            onClick={onCreate}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/25 hover:from-orange-700 hover:to-amber-600"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Thêm phương án
          </button>
        </div>
      </div>

      {activeTab === 'list' ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm trường hoặc ngành..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-orange-600 focus:outline-none"
              />
            </div>

            <select
              value={filterMethod}
              onChange={(e) => setFilterMethod(e.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 focus:border-orange-600 focus:outline-none"
            >
              <option value="all">Tất cả phương thức</option>
              {ADMISSION_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
            {(
              [
                ['all', `Tất cả (${counts.all})`],
                ['priority', `Ưu tiên (${counts.priority})`],
                ['considering', `Cân nhắc (${counts.considering})`],
                ['decided', `Đã chốt (${counts.decided})`],
                ['eliminated', `Đã loại (${counts.eliminated})`],
              ] as ['all' | OptionStatus, string][]
            ).map(([statusKey, label]) => (
              <button
                key={statusKey}
                type="button"
                onClick={() => setFilterStatus(statusKey)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                  filterStatus === statusKey
                    ? 'bg-amber-400 text-stone-950 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filtered.length ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filtered.map((opt) => {
                const st = STATUS_META[opt.status];
                const changeCount = Math.max(0, (opt.statusHistory || []).length - 1);
                return (
                  <div
                    key={opt.id}
                    className="flex flex-col justify-between gap-3.5 rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-amber-300"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-orange-700">{opt.university}</div>
                          <h3 className="mt-0.5 text-lg font-bold text-stone-900">{opt.major}</h3>
                        </div>
                        <span
                          className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-bold ${st.bgClass} ${st.textClass} ${st.borderClass}`}
                        >
                          {st.label}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-600 tabular-nums">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                          Tổ hợp {opt.combo || 'A01'} · Chuẩn {opt.benchmarkScore ?? 25}/30
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5 text-amber-700" />
                          {opt.method}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-stone-400" />
                          {formatDateVN(opt.startDate)}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-5 border-y border-stone-100 py-2 text-xs font-semibold tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-stone-800">
                          <Heart className="h-3.5 w-3.5 text-orange-600" />
                          Yêu thích: <strong>{opt.interest}/5</strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-stone-800">
                          <Target className="h-3.5 w-3.5 text-amber-600" />
                          Phù hợp: <strong>{opt.fit}/5</strong>
                        </span>
                      </div>

                      <div className="mt-3 flex items-start gap-2 text-sm text-stone-700">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <span>{opt.reason || 'Chưa ghi lý do quan tâm.'}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onChangeStatus(opt)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-500"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          Đổi trạng thái
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewHistory(opt)}
                          title="Xem lịch sử thay đổi"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 tabular-nums hover:bg-stone-50"
                        >
                          <History className="h-3.5 w-3.5" />
                          {changeCount}
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(opt)}
                          title="Chỉnh sửa phương án"
                          aria-label="Chỉnh sửa phương án"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(opt)}
                          title="Xóa phương án"
                          aria-label="Xóa phương án"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-12 text-center">
              <p className="text-sm text-stone-600">Không có phương án phù hợp.</p>
              <button
                type="button"
                onClick={onCreate}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" />
                Thêm phương án
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-5">
          {topRec && (
            <section className="rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-700">
                    <Sparkles className="h-4 w-4" />
                    LỰA CHỌN PHÙ HỢP NHẤT THEO HỌC BẠ & SỞ TRƯỜNG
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
                          `Đặt ưu tiên theo mức phù hợp học bạ & sở trường (${topRec.totalMatchScore}/100).`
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
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_1fr]">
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

          {recommendations.length > 0 && (
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-stone-900">
                  Gợi ý mức độ phù hợp theo học bạ & sở trường ({recommendations.length})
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
                  Điểm phù hợp (thang 100) gồm: Khớp tổ hợp mong muốn (25đ) + Đáp ứng học bạ so với ngưỡng tham khảo (30đ) + Trùng khớp sở trường (25đ) + Mức độ yêu thích & phù hợp năng lực (20đ).
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-900 text-xs font-bold text-amber-300">
                      <th className="px-4 py-3">Hạng</th>
                      <th className="px-4 py-3">Ngành & Trường</th>
                      <th className="px-4 py-3">Tổ hợp / Học bạ</th>
                      <th className="px-4 py-3">Khớp sở trường</th>
                      <th className="px-4 py-3">Độ phù hợp</th>
                      <th className="px-4 py-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {recommendations.map((rec, idx) => {
                      const st = STATUS_META[rec.option.status];
                      const isTop = idx === 0;
                      return (
                        <tr key={rec.option.id} className={isTop ? 'bg-amber-50/70' : 'hover:bg-stone-50'}>
                          <td className="px-4 py-3 font-extrabold tabular-nums">#{idx + 1}</td>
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
                            {rec.totalMatchScore}/100
                          </td>
                          <td className="px-4 py-3">
                            {rec.option.status !== 'decided' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onQuickStatusOption(
                                    rec.option,
                                    rec.option.status === 'priority' ? 'decided' : 'priority',
                                    `Cập nhật theo hồ sơ học bạ & sở trường (${rec.totalMatchScore}/100).`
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
      )}
    </div>
  );
};
