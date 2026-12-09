import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { AppState, MOET_ADMISSION_METHODS } from '../types/unichoice';
import {
  MOET_THREE_YEAR_ROADMAP,
  ScoreCommitmentRecord,
  buildAdmissionStrategyAnalysis,
  buildCareerMap,
  buildScoreCommitmentDraft,
  loadCommitmentForAccount,
  saveCommitmentForAccount,
} from '../utils/strategyAnalytics';
import { formatDateVN, todayISO } from '../utils/storage';

type CommitmentMetricKey = 'gpa12Target' | 'thptTarget' | 'hsaTarget' | 'tsaTarget' | 'certTarget';

const COMMITMENT_METRICS: { key: CommitmentMetricKey; label: string; hint: string }[] = [
  { key: 'gpa12Target', label: 'GPA Lớp 12', hint: 'Mục tiêu trung bình cả năm lớp 12' },
  { key: 'thptTarget', label: 'Điểm TN THPT', hint: 'Tổng điểm 3 môn tổ hợp chính' },
  { key: 'hsaTarget', label: 'Mốc HSA', hint: 'Thang 150 (nếu thi ĐGNL ĐHQG)' },
  { key: 'tsaTarget', label: 'Mốc TSA', hint: 'Thang 100 (nếu thi ĐGTD Bách khoa)' },
  { key: 'certTarget', label: 'Chứng chỉ / NN', hint: 'IELTS / SAT / Ngoại ngữ quy đổi' },
];

export const AdmissionStrategyPanel: React.FC<{
  accountId: string;
  state: AppState;
  onApplyRecommendedMethods: (codes: string[]) => void;
  onAddCustomMethod: (label: string) => void;
  onRemoveCustomMethod: (label: string) => void;
  onNotify: (msg: string) => void;
}> = ({
  accountId,
  state,
  onApplyRecommendedMethods,
  onAddCustomMethod,
  onRemoveCustomMethod,
  onNotify,
}) => {
  const analysis = buildAdmissionStrategyAnalysis(state);
  const careerMap = buildCareerMap(state);
  const customMethods = state.customAdmissionMethods || [];

  const saved = loadCommitmentForAccount(accountId);
  const initialCodes =
    saved?.acceptedMethodCodes?.length
      ? saved.acceptedMethodCodes
      : analysis.recommendedMethods.map((m) => m.code);

  const [selectedCodes, setSelectedCodes] = useState<string[]>(initialCodes);
  const [commitment, setCommitment] = useState<ScoreCommitmentRecord | null>(saved);
  const [draftTargets, setDraftTargets] = useState<ScoreCommitmentRecord['targets']>(
    saved?.targets || buildScoreCommitmentDraft(state, initialCodes)
  );
  const [customMethodInput, setCustomMethodInput] = useState('');

  // Drill-down sub-views thay cho ô dài
  const [activeRoadmapIdx, setActiveRoadmapIdx] = useState<number | null>(null);
  const [activeMethodCode, setActiveMethodCode] = useState<string | null>(null);
  const [activeCommitmentMetric, setActiveCommitmentMetric] = useState<CommitmentMetricKey | null>(
    null
  );
  const [activeCareerId, setActiveCareerId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCareerId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCareerId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCareerId]);

  useEffect(() => {
    const existing = loadCommitmentForAccount(accountId);
    const nextCodes =
      existing?.acceptedMethodCodes?.length
        ? existing.acceptedMethodCodes
        : buildAdmissionStrategyAnalysis(state).recommendedMethods.map((m) => m.code);
    setSelectedCodes(nextCodes);
    setCommitment(existing);
    setDraftTargets(existing?.targets || buildScoreCommitmentDraft(state, nextCodes));
    setActiveMethodCode(null);
    setActiveCareerId(null);
  }, [accountId]);

  const totalPickedCount = selectedCodes.length + customMethods.length;

  const togglePickedMethod = (code: string) => {
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length + customMethods.length >= 5) {
        onNotify('Theo quy chế Bộ GD&ĐT hiện hành, không nên chọn vượt quá 5 phương thức.');
        return prev;
      }
      return [...prev, code];
    });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customMethodInput.trim();
    if (!cleaned) return;
    onAddCustomMethod(cleaned);
    setCustomMethodInput('');
  };

  const handleAcceptStrategy = () => {
    if (totalPickedCount === 0) {
      onNotify('Vui lòng chọn hoặc tự nhập ít nhất 1 phương thức xét tuyển để lập cam kết.');
      return;
    }
    const nextTargets = buildScoreCommitmentDraft(state, selectedCodes);
    const nextRecord: ScoreCommitmentRecord = {
      accountId,
      acceptedMethodCodes: selectedCodes,
      acceptedAt: todayISO(),
      signed: commitment?.signed || false,
      targets: commitment ? { ...nextTargets, ...commitment.targets } : nextTargets,
    };
    setDraftTargets(nextRecord.targets);
    setCommitment(nextRecord);
    saveCommitmentForAccount(nextRecord);
    onApplyRecommendedMethods(selectedCodes);
    onNotify('Đã chấp nhận phương án xét tuyển năm 2027 và cập nhật Bản cam kết điểm số.');
  };

  const handleSignCommitment = (e: React.FormEvent) => {
    e.preventDefault();
    const record: ScoreCommitmentRecord = {
      accountId,
      acceptedMethodCodes: selectedCodes,
      acceptedAt: todayISO(),
      signed: true,
      targets: draftTargets,
    };
    setCommitment(record);
    saveCommitmentForAccount(record);
    onNotify('Đã xác nhận ký Bản cam kết điểm số mục tiêu!');
  };

  const activeMethodDetail = activeMethodCode
    ? analysis.recommendedMethods.find((m) => m.code === activeMethodCode) || null
    : null;
  const activeCareerDetail = activeCareerId
    ? careerMap.find((c) => c.id === activeCareerId) || null
    : null;

  return (
    <div className="space-y-5">
      {/* 1. Phân tích hồ sơ & Đề xuất phương án (Năm hiện hành 2027) */}
      <section className="rounded-2xl border border-amber-300 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orange-700">
              <GraduationCap className="h-4 w-4" />
              CHIẾN LƯỢC 1 · LỘ TRÌNH 2027 (HIỆN HÀNH) & ĐỀ XUẤT PHƯƠNG ÁN
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-stone-900">
              Quy định Bộ GD&ĐT 3 năm gần nhất (Hiện hành: Năm 2027)
            </h3>
            <p className="mt-0.5 text-xs text-stone-600">{analysis.mockTrendText}</p>
          </div>

          {analysis.keyHighlights.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {analysis.keyHighlights.map((hl) => (
                <span
                  key={hl}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-stone-900 tabular-nums"
                >
                  {hl}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3 ô lộ trình (CSS selectors 1, 2, 3) - gọn gàng, bấm vào xem chi tiết */}
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {MOET_THREE_YEAR_ROADMAP.map((yr, idx) => {
            const isOpen = activeRoadmapIdx === idx;
            return (
              <div
                key={yr.period}
                onClick={() => setActiveRoadmapIdx(isOpen ? null : idx)}
                className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                  idx === 0
                    ? 'border-orange-400 bg-orange-50/60'
                    : 'border-stone-200 bg-stone-50/70 hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-stone-600">{yr.period}</span>
                  {idx === 0 && (
                    <span className="rounded bg-orange-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      Đang áp dụng
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-orange-700 tabular-nums">
                  {yr.limitLabel}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                  {isOpen ? yr.detail : `${yr.detail.slice(0, 72)}...`}
                </p>
              </div>
            );
          })}
        </div>

        {/* Nhận định gọn */}
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 px-3.5 py-2.5 text-xs text-stone-800">
          <strong className="text-orange-800">Nhận định năm 2027 ({state.profile.fullName}): </strong>
          {analysis.overloadWarning}
        </div>

        {/* Ô chọn phương thức bớt rườm rà + bấm vào xem chi tiết chỉ số */}
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-stone-900">
              Chọn phương thức xét tuyển (khuyến nghị ≤ 3 PT cho năm 2027)
            </h4>
            <span className="text-xs font-bold text-orange-700 tabular-nums">
              Đã chọn: {totalPickedCount}/5 phương thức
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {analysis.recommendedMethods.map((rec) => {
              const checked = selectedCodes.includes(rec.code);
              const isInspecting = activeMethodCode === rec.code;
              return (
                <div
                  key={rec.code}
                  className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition-colors ${
                    checked
                      ? 'border-orange-500 bg-orange-50/40'
                      : 'border-stone-200 bg-white hover:border-amber-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-orange-700 tabular-nums">
                        {rec.role} · Mã {rec.code}
                      </span>
                      <span className="text-xs font-extrabold text-stone-900 tabular-nums">
                        {rec.matchScore}%
                      </span>
                    </div>
                    <h5 className="mt-1 text-sm font-bold text-stone-900">{rec.shortName}</h5>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveMethodCode(isInspecting ? null : rec.code)}
                      className="text-[11px] font-bold text-stone-600 hover:text-orange-700"
                    >
                      {isInspecting ? 'Đóng phân tích' : 'Xem lý do phù hợp →'}
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePickedMethod(rec.code)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                        checked
                          ? 'bg-orange-600 text-white hover:bg-orange-700'
                          : 'border border-stone-300 bg-white text-stone-800 hover:bg-amber-50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {checked ? 'Đã chọn' : 'Chọn'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mục con chi tiết khi bấm vào phương thức */}
          {activeMethodDetail && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-stone-900">
                  Chi tiết chỉ số: Mã {activeMethodDetail.code} — {activeMethodDetail.name}
                </strong>
                <button
                  type="button"
                  onClick={() => setActiveMethodCode(null)}
                  className="text-stone-500 hover:text-stone-900"
                  aria-label="Đóng chi tiết phương thức"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1.5 leading-relaxed text-stone-700">{activeMethodDetail.reason}</p>
            </div>
          )}

          {/* Ô tự nhập phương thức xét tuyển tùy ý học sinh */}
          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3">
            <form onSubmit={handleAddCustom} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={customMethodInput}
                onChange={(e) => setCustomMethodInput(e.target.value)}
                placeholder="Tự nhập phương thức xét tuyển tùy ý (VD: Xét học bạ + phỏng vấn, Xét chứng chỉ A-Level...)"
                className="min-w-[220px] flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-orange-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!customMethodInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-stone-800 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm tự nhập
              </button>
            </form>

            {customMethods.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {customMethods.map((cm) => (
                  <span
                    key={cm}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-xs font-bold text-teal-900"
                  >
                    {cm}
                    <button
                      type="button"
                      onClick={() => onRemoveCustomMethod(cm)}
                      aria-label={`Xóa ${cm}`}
                      className="text-teal-700 hover:text-rose-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-stone-500">
              Đồng bộ {totalPickedCount} phương thức vào hồ sơ 2027 và khởi tạo cam kết điểm số.
            </span>
            <button
              type="button"
              onClick={handleAcceptStrategy}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
            >
              <FileCheck2 className="h-4 w-4" />
              Chấp nhận phương án ({totalPickedCount} PT)
            </button>
          </div>
        </div>
      </section>

      {/* 2. Bản cam kết điểm số - dạng ô chỉ số gọn, bấm vào để chỉnh chi tiết */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-800">
              <ShieldCheck className="h-4 w-4" />
              CHIẾN LƯỢC 2 · BẢN CAM KẾT ĐIỂM SỐ (NĂM 2027)
            </div>
            <h3 className="mt-0.5 text-base font-extrabold text-stone-900">
              Bấm vào từng chỉ số để điều chỉnh mục tiêu cam kết
            </h3>
          </div>

          {commitment?.signed ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Đã ký ({formatDateVN(commitment.acceptedAt)})
            </span>
          ) : (
            <span className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
              Chờ xác nhận ký cam kết
            </span>
          )}
        </div>

        <form onSubmit={handleSignCommitment} className="mt-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {COMMITMENT_METRICS.map((m) => {
              const isSelected = activeCommitmentMetric === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveCommitmentMetric(isSelected ? null : m.key)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-orange-500 bg-orange-50/60'
                      : 'border-stone-200 bg-amber-50/20 hover:border-amber-300'
                  }`}
                >
                  <span className="text-[11px] font-bold text-stone-500">{m.label}</span>
                  <span className="mt-1 text-sm font-extrabold text-stone-900 tabular-nums">
                    {draftTargets[m.key]}
                  </span>
                  <span className="mt-1 text-[10px] font-bold text-orange-700">
                    {isSelected ? 'Đang chỉnh ↓' : 'Bấm để sửa'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ô con chỉnh sửa chi tiết chỉ số vừa bấm */}
          {activeCommitmentMetric && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/50 p-3.5">
              {COMMITMENT_METRICS.filter((m) => m.key === activeCommitmentMetric).map((m) => (
                <div key={m.key} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-stone-900">{m.label}</div>
                    <div className="text-[11px] text-stone-600">{m.hint}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={draftTargets[m.key]}
                      onChange={(e) =>
                        setDraftTargets((prev) => ({ ...prev, [m.key]: e.target.value }))
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-900 focus:border-orange-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveCommitmentMetric(null)}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
                    >
                      Xong
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-xs">
            <span className="text-stone-700">
              <strong>Theo đuổi ({totalPickedCount} PT): </strong>
              {[
                ...selectedCodes.map((code) => {
                  const found = MOET_ADMISSION_METHODS.find((x) => x.code === code);
                  return found ? `Mã ${found.code}` : code;
                }),
                ...customMethods,
              ].join(' · ') || 'Chưa chọn'}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-extrabold text-amber-300 hover:bg-stone-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              {commitment?.signed ? 'Cập nhật cam kết' : 'Ký cam kết điểm số'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. Bản đồ nghề nghiệp (CSS selector 1) - Tên ngành nghề gọn ở góc, bấm vào hiện chi tiết chính giữa màn hình */}
      <section className="overflow-hidden rounded-2xl border border-amber-400/50 bg-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-950 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                Chiến lược 3 · Bản đồ nghề nghiệp
              </div>
              <h3 className="text-sm font-extrabold text-white sm:text-base">
                Chọn tên ngành nghề để xem chi tiết chỉ số xu thế & mức lương
              </h3>
            </div>
          </div>
          <span className="rounded-lg border border-amber-400/40 bg-stone-900 px-2.5 py-1 text-[11px] font-bold text-amber-300 tabular-nums">
            {careerMap.length} ngành mục tiêu
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-12">
          {/* Góc danh mục tên các ngành nghề */}
          <div className="space-y-1.5 rounded-xl border border-stone-200 bg-[#faf7f0] p-3 lg:col-span-5">
            <div className="px-1 pb-1 text-[11px] font-extrabold uppercase tracking-wide text-stone-500">
              Danh mục ngành nghề (bấm để mở)
            </div>
            {careerMap.map((item) => {
              const isActive = activeCareerId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCareerId(item.id)}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? 'border-amber-400 bg-stone-950 text-white shadow-sm'
                      : 'border-stone-200 bg-white text-stone-900 hover:border-amber-400 hover:bg-amber-50/70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Briefcase
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-amber-400' : 'text-orange-600'
                      }`}
                    />
                    <span className="truncate text-xs font-extrabold">{item.field}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      isActive
                        ? 'bg-amber-400 text-stone-950'
                        : 'border border-amber-300 bg-amber-50 text-orange-800'
                    }`}
                  >
                    {item.fitScore}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Khung tóm tắt nhanh cạnh góc danh mục */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-gradient-to-br from-amber-50/50 via-white to-stone-50 p-4 lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md bg-stone-950 px-2.5 py-1 text-[11px] font-extrabold text-amber-300">
                <TrendingUp className="h-3.5 w-3.5" />
                Tổng quan định hướng 2027
              </div>
              <h4 className="mt-2.5 text-base font-extrabold text-stone-950">
                Đối chiếu nhanh triển vọng thu nhập & độ hợp hồ sơ
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Bấm vào bất kỳ tên ngành nghề nào ở danh sách bên cạnh để mở bảng phân tích chuyên
                sâu ngay chính giữa màn hình (xu thế thị trường, mức lương 3 chặng, thế mạnh trùng
                khớp và vị trí việc làm).
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {careerMap.slice(0, 2).map((top) => (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => setActiveCareerId(top.id)}
                    className="rounded-xl border border-amber-300/80 bg-white p-3 text-left transition-all hover:border-orange-500 hover:shadow-xs"
                  >
                    <div className="text-[10px] font-bold text-stone-500">{top.sourceLabel}</div>
                    <div className="mt-0.5 truncate text-xs font-extrabold text-stone-950">
                      {top.field}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums">
                      <span className="font-bold text-orange-700">{top.salarySenior}</span>
                      <span className="font-extrabold text-stone-900">Hợp {top.fitScore}%</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {careerMap[0] && (
              <div className="mt-4 flex items-center justify-between border-t border-stone-200/80 pt-3">
                <span className="text-[11px] font-medium text-stone-500">
                  Cập nhật tự động từ Hồ sơ định hướng & Nguyện vọng
                </span>
                <button
                  type="button"
                  onClick={() => setActiveCareerId(careerMap[0].id)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-700 hover:underline"
                >
                  Xem ngành nổi bật nhất <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cửa sổ chi tiết ngành nghề bật lên chính giữa màn hình */}
      {activeCareerDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-xs"
          onClick={() => setActiveCareerId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-amber-400 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header cửa sổ chính giữa */}
            <div className="flex flex-wrap items-start justify-between gap-3 bg-stone-950 px-5 py-4 text-white">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold text-amber-400">
                  <span>{activeCareerDetail.sourceLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Hợp hồ sơ {activeCareerDetail.fitScore}%</span>
                </div>
                <h4 className="mt-1 flex items-center gap-2 text-lg font-extrabold text-white sm:text-xl">
                  <Briefcase className="h-5 w-5 shrink-0 text-amber-400" />
                  {activeCareerDetail.field}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setActiveCareerId(null)}
                aria-label="Đóng chi tiết ngành nghề"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-stone-900 text-amber-300 hover:bg-amber-400 hover:text-stone-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Thanh chuyển nhanh giữa các ngành ngay trong cửa sổ */}
            {careerMap.length > 1 && (
              <div className="flex flex-wrap gap-1.5 border-b border-stone-200 bg-[#faf7f0] px-5 py-2.5">
                {careerMap.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCareerId(c.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      c.id === activeCareerDetail.id
                        ? 'bg-stone-950 text-amber-300'
                        : 'border border-stone-300 bg-white text-stone-700 hover:border-amber-400'
                    }`}
                  >
                    {c.field}
                  </button>
                ))}
              </div>
            )}

            {/* 4 mục con chi tiết từng chỉ số */}
            <div className="grid grid-cols-1 gap-3.5 p-5 md:grid-cols-2">
              {/* Chỉ số 1: Xu thế thị trường */}
              <div className="rounded-xl border border-amber-300 bg-amber-50/45 p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-orange-700">
                  <TrendingUp className="h-4 w-4" />
                  CHỈ SỐ 1 · XU THẾ THỊ TRƯỜNG
                </div>
                <div className="mt-1.5 text-sm font-extrabold text-stone-950">
                  {activeCareerDetail.trendTag}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-stone-700">
                  {activeCareerDetail.trendOutlook}
                </p>
              </div>

              {/* Chỉ số 2: Mức thu nhập 3 chặng */}
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <div className="text-xs font-extrabold text-stone-900">
                  CHỈ SỐ 2 · MỨC THU NHẬP THAM KHẢO
                </div>
                <div className="mt-2.5 space-y-2">
                  {[
                    {
                      label: '0–2 năm',
                      text: activeCareerDetail.salaryFresh,
                      width: activeCareerDetail.salaryBarFresh,
                      color: 'bg-amber-400',
                    },
                    {
                      label: '3–5 năm',
                      text: activeCareerDetail.salaryMid,
                      width: activeCareerDetail.salaryBarMid,
                      color: 'bg-orange-500',
                    },
                    {
                      label: '>5 năm',
                      text: activeCareerDetail.salarySenior,
                      width: activeCareerDetail.salaryBarSenior,
                      color: 'bg-stone-950',
                    },
                  ].map((tier) => (
                    <div key={tier.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="font-semibold text-stone-600">{tier.label}</span>
                        <span className="font-extrabold text-stone-950">{tier.text}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                        <div
                          className={`h-full rounded-full ${tier.color}`}
                          style={{ width: `${tier.width}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chỉ số 3: Độ khớp hồ sơ */}
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs font-extrabold text-stone-900">
                  <span className="inline-flex items-center gap-1.5 text-orange-700">
                    <Sparkles className="h-4 w-4" />
                    CHỈ SỐ 3 · ĐỘ KHỚP HỒ SƠ
                  </span>
                  <span className="rounded-md bg-stone-950 px-2 py-0.5 text-xs font-extrabold text-amber-300 tabular-nums">
                    {activeCareerDetail.fitScore}%
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-stone-700">
                  {activeCareerDetail.matchedTraits.length > 0 ? (
                    <>
                      Thế mạnh trùng khớp:{' '}
                      <strong className="text-stone-950">
                        {activeCareerDetail.matchedTraits.join(', ')}
                      </strong>
                    </>
                  ) : (
                    'Chưa ghi nhận thế mạnh khớp trực tiếp — bạn có thể bổ sung thêm thế mạnh ở mục Hồ sơ.'
                  )}
                </p>
              </div>

              {/* Chỉ số 4: Vị trí việc làm */}
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="text-xs font-extrabold text-stone-900">
                  CHỈ SỐ 4 · VỊ TRÍ VIỆC LÀM TIÊU BIỂU
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeCareerDetail.roles.map((r) => (
                    <span
                      key={r}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-stone-900"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-stone-200 bg-[#faf7f0] px-5 py-3">
              <button
                type="button"
                onClick={() => setActiveCareerId(null)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-950 px-4 py-2 text-xs font-extrabold text-amber-300 hover:bg-stone-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Đóng bảng chi tiết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
