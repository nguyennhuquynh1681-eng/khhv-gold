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
} from 'lucide-react';
import {
  MOET_ADMISSION_METHODS,
  MOET_REGULATION_HIGHLIGHTS,
  MethodCategory,
  PageId,
} from '../types/unichoice';

type MethodFilter = 'all' | 'selected' | MethodCategory;

export const MethodsPage: React.FC<{
  interestedMethodCodes: string[];
  onToggleMethod: (code: string) => void;
  onNavigate: (page: PageId) => void;
}> = ({ interestedMethodCodes, onToggleMethod, onNavigate }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<MethodFilter>('all');
  const [showRules, setShowRules] = useState(true);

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

  const selectedCount = selectedMethods.length;
  const highRiskCount = selectedMethods.filter((m) => m.overloadRisk === 'high').length;
  const isMethodOverloaded = selectedCount >= 4 || (selectedCount >= 3 && highRiskCount >= 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Phương thức xét tuyển
          </h2>
          <p className="mt-0.5 text-sm text-stone-600">
            Tra cứu quy định mới nhất của Bộ GD&ĐT và chọn các phương thức bạn đang quan tâm.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('behavior')}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-300 bg-white px-4 py-2 text-xs font-bold text-orange-800 hover:bg-orange-50"
        >
          Xem mức độ quá tải
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quy định mới nhất của Bộ GD&ĐT */}
      <section className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-orange-50/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-orange-600" />
            <h3 className="text-base font-bold text-stone-900">
              Cập nhật quy định phương thức xét tuyển của Bộ GD&ĐT
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowRules((v) => !v)}
            className="text-xs font-bold text-orange-700 hover:underline"
          >
            {showRules ? 'Thu gọn' : 'Xem chi tiết'}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-white p-3.5">
            <div className="text-xs font-semibold text-stone-500">Trần phương thức / trường</div>
            <div className="mt-1 text-2xl font-extrabold text-orange-700 tabular-nums">
              Tối đa {MOET_REGULATION_HIGHLIGHTS.maxMethodsPerSchool} phương thức
            </div>
            <div className="mt-0.5 text-xs text-stone-600">
              Không tính xét tuyển thẳng & cử tuyển (Mã 301)
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-white p-3.5">
            <div className="text-xs font-semibold text-stone-500">Lộ trình tinh gọn theo ngành</div>
            <div className="mt-1 text-2xl font-extrabold text-stone-900 tabular-nums">
              {MOET_REGULATION_HIGHLIGHTS.roadmap2027PerProgram} →{' '}
              {MOET_REGULATION_HIGHLIGHTS.roadmap2028PerProgram} phương thức
            </div>
            <div className="mt-0.5 text-xs text-stone-600">
              Năm 2027 tối đa 3 PT · Năm 2028 tối đa 2 PT/ngành
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-white p-3.5">
            <div className="text-xs font-semibold text-stone-500">Xét tuyển sớm & hệ thống chung</div>
            <div className="mt-1 text-base font-extrabold text-teal-800">
              Bỏ xét sớm tách rời
            </div>
            <div className="mt-0.5 text-xs text-stone-600">
              Đồng bộ toàn bộ nguyện vọng & quy đổi điểm trên hệ thống Bộ GD&ĐT
            </div>
          </div>
        </div>

        {showRules && (
          <div className="mt-3 space-y-1.5 border-t border-amber-200/80 pt-3 text-xs leading-relaxed text-stone-700">
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
              <span>{MOET_REGULATION_HIGHLIGHTS.capRule}</span>
            </p>
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
              <span>{MOET_REGULATION_HIGHLIGHTS.unifiedSystemRule}</span>
            </p>
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
              <span>{MOET_REGULATION_HIGHLIGHTS.scoreRule}</span>
            </p>
          </div>
        )}
      </section>

      {/* Phương thức học sinh đang quan tâm */}
      <section
        className={`rounded-2xl border p-5 ${
          isMethodOverloaded
            ? 'border-orange-400 bg-orange-50/70'
            : 'border-stone-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <BookMarked className="h-4 w-4 text-orange-600" />
              Phương thức bạn đang quan tâm ({selectedCount})
            </h3>
            <p className="mt-0.5 text-xs text-stone-600">
              {selectedCount === 0
                ? 'Hãy chọn 1–3 phương thức phù hợp nhất ở danh sách tra cứu bên dưới.'
                : isMethodOverloaded
                ? 'Cảnh báo phân tán: Bạn đang theo khá nhiều phương thức cùng lúc, dễ bị quá tải lịch ôn thi và thông tin quy đổi.'
                : selectedCount <= 2
                ? 'Mức độ tập trung rất tốt: 1–2 phương thức giúp giảm tải áp lực và ôn thi hiệu quả hơn.'
                : 'Mức độ vừa phải: Nên xác định 1 phương thức chính và 1–2 phương thức bổ trợ.'}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
            {isMethodOverloaded ? (
              <span className="inline-flex items-center gap-1.5 text-orange-800">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                Nguy cơ dàn trải ({selectedCount} PT)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-teal-800">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                Khuyến nghị tối ưu: 2–3 PT
              </span>
            )}
          </div>
        </div>

        {selectedMethods.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedMethods.map((m) => (
              <button
                key={m.code}
                type="button"
                onClick={() => onToggleMethod(m.code)}
                title="Nhấn để bỏ chọn"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-100/80 px-3 py-1.5 text-xs font-bold text-stone-900 hover:bg-amber-200"
              >
                <span>Mã {m.code}: {m.shortName}</span>
                <span className="text-orange-700">×</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Thanh tìm kiếm & lọc tra cứu */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tra cứu theo mã (100, 200, 402...) hoặc tên phương thức..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-orange-600 focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
          {(
            [
              ['all', `Tất cả (${MOET_ADMISSION_METHODS.length})`],
              ['selected', `Đang chọn (${selectedCount})`],
              ['core', 'Thi THPT & Học bạ'],
              ['separate_exam', 'Kỳ thi riêng'],
              ['combined', 'Kết hợp'],
              ['direct', 'Tuyển thẳng'],
            ] as [MethodFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                filter === key
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh mục 8 mã phương thức chuẩn Bộ GD&ĐT */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((m) => {
          const isSelected = selectedSet.has(m.code);
          return (
            <article
              key={m.code}
              className={`flex flex-col justify-between gap-3.5 rounded-2xl border p-5 transition-colors ${
                isSelected
                  ? 'border-amber-500 bg-amber-50/40'
                  : 'border-stone-200 bg-white hover:border-amber-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
                      <span className="font-extrabold text-orange-700">Mã {m.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.countsTowardSchoolCap ? 'Thuộc trần 5 PT' : 'Ngoài trần 5 PT'}</span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-stone-900">{m.name}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleMethod(m.code)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-orange-600 text-white shadow-sm hover:bg-orange-700'
                        : 'border border-stone-300 bg-white text-stone-800 hover:border-amber-400 hover:bg-amber-50'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Đang quan tâm
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Chọn quan tâm
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-stone-700">{m.summary}</p>

                <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-700">
                  <div>
                    <strong className="text-stone-900">Điều kiện: </strong>
                    {m.requirements}
                  </div>
                  <div>
                    <strong className="text-stone-900">Phù hợp với: </strong>
                    {m.suitableFor}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs">
                {m.overloadRisk === 'high' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                ) : m.overloadRisk === 'medium' ? (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                )}
                <div>
                  <span
                    className={`font-bold ${
                      m.overloadRisk === 'high'
                        ? 'text-orange-800'
                        : m.overloadRisk === 'medium'
                        ? 'text-amber-800'
                        : 'text-teal-800'
                    }`}
                  >
                    {m.overloadRiskLabel}:{' '}
                  </span>
                  <span className="text-stone-600">{m.overloadNote}</span>
                </div>
              </div>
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
  );
};
