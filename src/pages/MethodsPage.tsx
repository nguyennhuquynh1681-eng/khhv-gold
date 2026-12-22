import React, { useState } from 'react';
import {
  Search,
  BookMarked,
  Check,
  Plus,
  AlertTriangle,
  ShieldCheck,
  Info,
  ArrowRight,
  GraduationCap,
  BookOpen,
  ChevronDown,
  ChevronUp,
  NotebookPen,
} from 'lucide-react';
import {
  ADMISSION_METHODS,
  JournalEntry,
  MOET_ADMISSION_METHODS,
  MOET_REGULATION_HIGHLIGHTS,
  MethodCategory,
  PageId,
} from '../types/unichoice';
import { HandbookEntry } from '../types/network';
import { JournalPage } from './JournalPage';

type MethodFilter = 'all' | 'selected' | MethodCategory;

export const MethodsPage: React.FC<{
  activeTab: 'methods' | 'journal';
  onTabChange: (tab: 'methods' | 'journal') => void;
  interestedMethodCodes: string[];
  customAdmissionMethods: string[];
  onToggleMethod: (code: string) => void;
  onAddCustomMethod: (label: string) => void;
  onRemoveCustomMethod: (label: string) => void;
  journals: JournalEntry[];
  relatedHandbookEntries?: HandbookEntry[];
  onOpenHandbook?: (majorGroup?: string, entryId?: string) => void;
  onCreateJournal: (defaultMethod?: string) => void;
  onEditJournal: (entry: JournalEntry) => void;
  onDeleteJournal: (entry: JournalEntry) => void;
  onNavigate: (page: PageId) => void;
}> = ({
  activeTab,
  onTabChange,
  interestedMethodCodes,
  customAdmissionMethods,
  onToggleMethod,
  onAddCustomMethod,
  onRemoveCustomMethod,
  journals,
  relatedHandbookEntries = [],
  onOpenHandbook,
  onCreateJournal,
  onEditJournal,
  onDeleteJournal,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<MethodFilter>('all');
  const [showRules, setShowRules] = useState(false);
  const [expandedMethodCode, setExpandedMethodCode] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');

  const selectedSet = new Set(interestedMethodCodes);
  const selectedMethods = MOET_ADMISSION_METHODS.filter((m) => selectedSet.has(m.code));

  const q = search.trim().toLowerCase();
  const filtered = MOET_ADMISSION_METHODS.filter((m) => {
    if (filter === 'selected' && !selectedSet.has(m.code)) return false;
    if (filter !== 'all' && filter !== 'selected' && m.category !== filter) return false;
    if (
      q &&
      ![m.code, m.name, m.shortName, m.summary, m.requirements, m.suitableFor].some((f) =>
        f.toLowerCase().includes(q)
      )
    ) {
      return false;
    }
    return true;
  });

  const selectedCount = selectedMethods.length + customAdmissionMethods.length;
  const highRiskCount = selectedMethods.filter((m) => m.overloadRisk === 'high').length;
  const isMethodOverloaded = selectedCount >= 4 || (selectedCount >= 3 && highRiskCount >= 1);

  const matchModalMethodLabel = (code: string) =>
    ADMISSION_METHODS.find((label) => label.includes(`Mã ${code}`)) || ADMISSION_METHODS[0];

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customInput.trim();
    if (!cleaned) return;
    onAddCustomMethod(cleaned);
    setCustomInput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-400/60 bg-gradient-to-r from-orange-700 via-orange-600 to-amber-600 p-5 text-white shadow-md">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
            Lựa chọn phương thức & nhật ký
          </div>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">
            Phương thức xét tuyển & Nhật ký
          </h2>
          <p className="mt-0.5 text-sm text-orange-50">
            Chọn phương thức theo quy định năm {MOET_REGULATION_HIGHLIGHTS.currentYear} (hiện hành)
            hoặc tự nhập phương thức riêng của bạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex gap-1 rounded-xl border border-white/20 bg-stone-950/25 p-1">
            <button
              type="button"
              onClick={() => onTabChange('methods')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                activeTab === 'methods'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-orange-50 hover:text-white'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Phương thức ({selectedCount})
            </button>
            <button
              type="button"
              onClick={() => onTabChange('journal')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                activeTab === 'journal'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-orange-50 hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Nhật ký quyết định ({journals.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('behavior')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/50 bg-stone-950 px-3.5 py-2 text-xs font-extrabold text-amber-300 shadow-sm hover:bg-stone-900"
          >
            Xem đánh giá quá tải
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Gợi ý trải nghiệm thực tế từ Sổ tay hỏi - đáp người trong cuộc */}
      {relatedHandbookEntries.length > 0 && onOpenHandbook && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
                <BookOpen className="h-4 w-4 text-orange-700" />
                Có những trải nghiệm thực tế liên quan đến lựa chọn của bạn.
              </h3>
              <p className="mt-0.5 text-xs text-stone-600">
                Tham khảo chia sẻ từ Sổ tay hỏi – đáp người trong cuộc trước khi chốt phương thức hoặc điều chỉnh nguyện vọng.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenHandbook('all')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-900"
            >
              Mở Sổ tay
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {relatedHandbookEntries.slice(0, 3).map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onOpenHandbook(entry.majorGroup, entry.id)}
                className="flex flex-col items-start rounded-xl border border-amber-200/80 bg-white p-3 text-left transition-colors hover:border-amber-500 hover:bg-amber-50/60"
              >
                <div className="flex w-full items-center justify-between gap-2 text-[11px] font-bold text-orange-700">
                  <span className="truncate">{entry.majorGroup}</span>
                  {entry.isIllustrativeSample && (
                    <span className="shrink-0 font-semibold text-stone-500">Minh họa</span>
                  )}
                </div>
                <div className="mt-1 line-clamp-2 text-xs font-bold text-stone-900">
                  {entry.question}
                </div>
                <div className="mt-1.5 text-[11px] font-semibold text-stone-500">
                  Chủ đề: {entry.topic}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'journal' ? (
        <JournalPage
          journals={journals}
          onCreate={() => onCreateJournal()}
          onEdit={onEditJournal}
          onDelete={onDeleteJournal}
          embedded
        />
      ) : (
        <div className="space-y-4">
          {/* Phương thức xét tuyển học sinh đã chọn + Ô tự nhập */}
          <section
            className={`rounded-2xl border p-4 ${
              isMethodOverloaded
                ? 'border-rose-300 bg-rose-50/50'
                : 'border-amber-200 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <BookMarked className="h-4 w-4 text-orange-700" />
                  Phương thức đã chọn ({selectedCount})
                </h3>
                <p className="mt-0.5 text-xs text-stone-600">
                  {selectedCount === 0
                    ? 'Hãy chọn 1–3 phương thức phù hợp nhất bên dưới hoặc tự nhập thêm phương thức riêng.'
                    : isMethodOverloaded
                    ? 'Cảnh báo dàn trải: vượt ngưỡng khuyến nghị 3 PT/ngành năm 2027, dễ rối lịch ôn thi.'
                    : 'Số lượng hợp lý cho kỳ tuyển sinh năm 2027 (tối đa 3 PT/ngành).'}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                {isMethodOverloaded ? (
                  <span className="inline-flex items-center gap-1 text-rose-700">
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                    Vượt 3 PT ({selectedCount})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Chuẩn 2027: ≤ 3 PT/ngành
                  </span>
                )}
              </div>
            </div>

            {(selectedMethods.length > 0 || customAdmissionMethods.length > 0) && (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {selectedMethods.map((m) => (
                  <div
                    key={m.code}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-orange-700 tabular-nums">
                        Mã {m.code}
                      </div>
                      <div className="truncate text-xs font-bold text-stone-900">{m.shortName}</div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onCreateJournal(matchModalMethodLabel(m.code))}
                        title="Ghi nhật ký cho phương thức này"
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-bold text-stone-800 hover:bg-amber-100"
                      >
                        <NotebookPen className="h-3 w-3 text-orange-700" />
                        Nhật ký
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleMethod(m.code)}
                        aria-label={`Bỏ chọn mã ${m.code}`}
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-sm font-bold text-orange-700 hover:bg-amber-100"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}

                {customAdmissionMethods.map((label) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold text-teal-700">Tự nhập riêng</div>
                      <div className="truncate text-xs font-bold text-stone-900">{label}</div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onCreateJournal(label)}
                        title="Ghi nhật ký cho phương thức này"
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-white px-2 py-1 text-[11px] font-bold text-stone-800 hover:bg-teal-50"
                      >
                        <NotebookPen className="h-3 w-3 text-teal-700" />
                        Nhật ký
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomMethod(label)}
                        aria-label={`Xóa phương thức ${label}`}
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-sm font-bold text-teal-700 hover:bg-teal-100"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Ô tự nhập phương thức xét tuyển tùy ý học sinh */}
            <form
              onSubmit={handleCustomSubmit}
              className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-200/70 pt-3"
            >
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Tự nhập phương thức xét tuyển khác (VD: Xét SAT + Phỏng vấn ĐH Bách khoa, Xét A-Level...)"
                className="min-w-[220px] flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!customInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-stone-800 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm phương thức
              </button>
            </form>
          </section>

          {/* Quy định năm 2027 (hiện hành) gọn gàng */}
          <section className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-700">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-stone-900">
                  <GraduationCap className="h-4 w-4 text-orange-700" />
                  Quy chế năm 2027 (Hiện hành):
                </span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  Tối đa {MOET_REGULATION_HIGHLIGHTS.roadmap2027PerProgram} PT/ngành
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Năm 2028 còn {MOET_REGULATION_HIGHLIGHTS.roadmap2028PerProgram} PT/ngành
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700">Bỏ xét sớm tách rời</span>
              </div>

              <button
                type="button"
                onClick={() => setShowRules((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 hover:underline"
              >
                {showRules ? (
                  <>
                    Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Chi tiết quy chế <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

            {showRules && (
              <div className="mt-2.5 space-y-1.5 border-t border-stone-100 pt-2.5 text-xs leading-relaxed text-stone-700">
                <p className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-700" />
                  <span>{MOET_REGULATION_HIGHLIGHTS.capRule}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-700" />
                  <span>{MOET_REGULATION_HIGHLIGHTS.unifiedSystemRule}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-700" />
                  <span>{MOET_REGULATION_HIGHLIGHTS.scoreRule}</span>
                </p>
              </div>
            )}
          </section>

          {/* Thanh tìm kiếm & lọc tra cứu */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tra cứu mã (100, 200, 402...) hoặc tên phương thức..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
              {(
                [
                  ['all', `Tất cả (${MOET_ADMISSION_METHODS.length})`],
                  ['selected', `Đã chọn (${selectedMethods.length})`],
                  ['core', 'THPT & Học bạ'],
                  ['separate_exam', 'Thi riêng'],
                  ['combined', 'Kết hợp'],
                  ['direct', 'Tuyển thẳng'],
                ] as [MethodFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                    filter === key
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Danh mục ô chọn gọn gàng (bớt rườm rà, bấm mở chi tiết khi cần) */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {filtered.map((m) => {
              const isSelected = selectedSet.has(m.code);
              const isExpanded = expandedMethodCode === m.code;
              return (
                <article
                  key={m.code}
                  className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50/40'
                      : 'border-stone-200 bg-white hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-stone-500 tabular-nums">
                        <span className="font-extrabold text-orange-700">Mã {m.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{m.categoryLabel}</span>
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-stone-900">{m.shortName}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-stone-600">{m.summary}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleMethod(m.code)}
                      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-orange-600 text-white hover:bg-stone-900'
                          : 'border border-stone-300 bg-white text-stone-800 hover:border-amber-400 hover:bg-amber-50'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Đã chọn
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Chọn
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 pt-2">
                    <span
                      className={`text-[11px] font-bold ${
                        m.overloadRisk === 'high'
                          ? 'text-rose-700'
                          : m.overloadRisk === 'medium'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {m.overloadRiskLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedMethodCode(isExpanded ? null : m.code)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 hover:text-orange-700"
                    >
                      {isExpanded ? 'Thu gọn chi tiết' : 'Chi tiết điều kiện'}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="space-y-1.5 rounded-xl border border-stone-200 bg-stone-50/80 p-3 text-xs text-stone-700">
                      <div>
                        <strong className="text-stone-900">Tên đầy đủ: </strong>
                        {m.name}
                      </div>
                      <div>
                        <strong className="text-stone-900">Điều kiện: </strong>
                        {m.requirements}
                      </div>
                      <div>
                        <strong className="text-stone-900">Phù hợp: </strong>
                        {m.suitableFor}
                      </div>
                      <div>
                        <strong className="text-stone-900">Lưu ý quá tải: </strong>
                        {m.overloadNote}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-10 text-center text-sm text-stone-600">
              Không tìm thấy phương thức xét tuyển phù hợp với từ khóa "{search}".
            </div>
          )}
        </div>
      )}

      {/* Thanh chuyển sang bước Đánh giá */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
        <p className="text-xs font-medium text-stone-700">
          Sau khi chọn xong phương thức và ghi Nhật ký quyết định, hãy xem kết quả{' '}
          <strong>Đánh giá quá tải & Báo cáo</strong>.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('behavior')}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
        >
          Hoàn tất & Xem đánh giá quá tải
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
