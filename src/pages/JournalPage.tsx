import React, { useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  GraduationCap,
  Heart,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  StickyNote,
  ShieldCheck,
} from 'lucide-react';
import { JournalEntry, SCALE_LABELS } from '../types/unichoice';
import { formatDateVN, getMonthKey, getWeekRangeLabel } from '../utils/storage';

type ViewMode = 'all' | 'day' | 'week' | 'month';

export const JournalPage: React.FC<{
  journals: JournalEntry[];
  onCreate: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (entry: JournalEntry) => void;
  embedded?: boolean;
}> = ({ journals, onCreate, onEdit, onDelete, embedded = false }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [search, setSearch] = useState('');

  const sorted = [...journals].sort((a, b) => b.date.localeCompare(a.date));
  const q = search.trim().toLowerCase();
  const filtered = sorted.filter((j) => {
    if (!q) return true;
    return [j.title, j.optionName, j.method, j.interestReason, j.hesitationFactors, j.notes].some((f) =>
      (f || '').toLowerCase().includes(q)
    );
  });

  const renderCard = (j: JournalEntry) => (
    <article
      key={j.id}
      className="rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-amber-300"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 tabular-nums">
            <span className="inline-flex items-center gap-1 font-bold text-orange-700">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateVN(j.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5 text-orange-700" />
              {j.method}
            </span>
            {j.durationMinutes > 0 && (
              <span className="inline-flex items-center gap-1 text-stone-500">
                <Clock className="h-3.5 w-3.5" />
                {j.durationMinutes}p
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-base font-bold text-stone-900">{j.title}</h3>
          <p className="mt-0.5 text-sm font-medium text-stone-700">{j.optionName}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(j)}
            title="Chỉnh sửa nhật ký"
            aria-label="Chỉnh sửa nhật ký"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(j)}
            title="Xóa nhật ký"
            aria-label="Xóa nhật ký"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 border-y border-stone-100 py-2.5 text-xs font-bold tabular-nums">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-teal-900">
          <ShieldCheck className="h-4 w-4 text-orange-700" />
          Tự tin: {j.confidence}/5 ({SCALE_LABELS[j.confidence]})
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
            j.confusion >= 4
              ? 'border-rose-300 bg-rose-50 text-rose-900'
              : 'border-amber-200 bg-amber-50 text-stone-900'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          Phân vân: {j.confusion}/5 ({SCALE_LABELS[j.confusion]})
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <Heart className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
          <div>
            <span className="text-xs font-bold text-stone-500">Quan tâm: </span>
            <span className="text-stone-800">{j.interestReason || '—'}</span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
          <div>
            <span className="text-xs font-bold text-stone-500">Phân vân: </span>
            <span className="text-stone-800">{j.hesitationFactors || '—'}</span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
          <div>
            <span className="text-xs font-bold text-stone-500">Chọn / loại: </span>
            <span className="text-stone-800">{j.decisionReason || '—'}</span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-orange-700" />
          <div>
            <span className="text-xs font-bold text-stone-500">Thay đổi: </span>
            <span className="text-stone-800">{j.changeFactors || '—'}</span>
          </div>
        </div>
        {j.notes && (
          <div className="flex items-start gap-2 sm:col-span-2">
            <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
            <div>
              <span className="text-xs font-bold text-stone-500">Ghi chú: </span>
              <span className="text-stone-800">{j.notes}</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );

  let groupedContent: React.ReactNode = null;
  if (!filtered.length) {
    groupedContent = (
      <div className="rounded-2xl border border-dashed border-amber-200 bg-white px-6 py-12 text-center">
        <p className="text-sm text-stone-600">Chưa có bài nhật ký phù hợp.</p>
        <button
          type="button"
          onClick={onCreate}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-sm font-bold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
        >
          <Plus className="h-4 w-4" />
          Viết nhật ký
        </button>
      </div>
    );
  } else if (viewMode === 'all') {
    groupedContent = <div className="space-y-3.5">{filtered.map(renderCard)}</div>;
  } else {
    const groups: Record<string, JournalEntry[]> = {};
    filtered.forEach((j) => {
      const key =
        viewMode === 'day'
          ? formatDateVN(j.date)
          : viewMode === 'week'
          ? `Tuần ${getWeekRangeLabel(j.date)}`
          : getMonthKey(j.date);
      groups[key] = groups[key] || [];
      groups[key].push(j);
    });

    groupedContent = (
      <div className="space-y-6">
        {Object.entries(groups).map(([label, items]) => {
          const avgConf = (items.reduce((s, x) => s + Number(x.confidence), 0) / items.length).toFixed(1);
          const avgConu = (items.reduce((s, x) => s + Number(x.confusion), 0) / items.length).toFixed(1);
          return (
            <section key={label} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
                <h3 className="text-sm font-bold text-stone-900">
                  {label} · {items.length} bài
                </h3>
                <div className="text-xs text-stone-600 tabular-nums">
                  Tự tin TB: <strong className="text-stone-900">{avgConf}/5</strong> · Phân vân TB:{' '}
                  <strong className="text-orange-700">{avgConu}/5</strong>
                </div>
              </div>
              <div className="space-y-3">{items.map(renderCard)}</div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">Nhật ký quyết định</h2>
            <p className="mt-0.5 text-sm text-stone-600">Ghi chép suy nghĩ và mức độ tự tin qua từng ngày.</p>
          </div>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-600/25 hover:from-orange-700 hover:to-amber-600"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Viết nhật ký
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/50 px-4 py-3">
          <p className="text-xs font-medium text-stone-700">
            Ghi lại lý do chọn hoặc phân vân về phương thức xét tuyển và nguyện vọng qua từng ngày.
          </p>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-orange-700 hover:to-amber-600"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            Viết nhật ký mới
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm nhật ký..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-stone-100 p-1">
          {(
            [
              ['all', 'Tất cả'],
              ['day', 'Ngày'],
              ['week', 'Tuần'],
              ['month', 'Tháng'],
            ] as [ViewMode, string][]
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                viewMode === mode
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {groupedContent}
    </div>
  );
};
